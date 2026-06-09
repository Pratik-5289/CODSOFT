import os
import uuid
import torch
import torchvision.transforms as T
from PIL import Image
from fastapi import UploadFile, HTTPException, status
from app.core.config import settings
import logging

logger = logging.getLogger(__name__)

# COCO Dataset labels for Faster R-CNN Object Detection
COCO_INSTANCE_CATEGORY_NAMES = [
    '__background__', 'person', 'bicycle', 'car', 'motorcycle', 'airplane', 'bus',
    'train', 'truck', 'boat', 'traffic light', 'fire hydrant', 'N/A', 'stop sign',
    'parking meter', 'bench', 'bird', 'cat', 'dog', 'horse', 'sheep', 'cow',
    'elephant', 'bear', 'zebra', 'giraffe', 'N/A', 'backpack', 'umbrella', 'N/A', 'N/A',
    'handbag', 'tie', 'suitcase', 'frisbee', 'skis', 'snowboard', 'sports ball',
    'kite', 'baseball bat', 'baseball glove', 'skateboard', 'surfboard', 'tennis racket',
    'bottle', 'N/A', 'wine glass', 'cup', 'fork', 'knife', 'spoon', 'bowl',
    'banana', 'apple', 'sandwich', 'orange', 'broccoli', 'carrot', 'hot dog', 'pizza',
    'donut', 'cake', 'chair', 'couch', 'potted plant', 'bed', 'N/A', 'dining table',
    'N/A', 'N/A', 'toilet', 'N/A', 'tv', 'laptop', 'mouse', 'remote', 'keyboard', 'cell phone',
    'microwave', 'oven', 'toaster', 'sink', 'refrigerator', 'N/A', 'book',
    'clock', 'vase', 'scissors', 'teddy bear', 'hair drier', 'toothbrush'
]

# Lazy-load EasyOCR Reader to avoid long startup times
_ocr_reader = None

def get_ocr_reader():
    global _ocr_reader
    if _ocr_reader is None:
        if settings.PREVENT_DOWNLOADS:
            logger.info("PREVENT_DOWNLOADS is enabled. Skipping EasyOCR loading and using simulation fallback.")
            _ocr_reader = False
            return _ocr_reader
        try:
            import easyocr
            logger.info("Initializing EasyOCR Reader...")
            # Initialize for English (can add more languages as needed)
            _ocr_reader = easyocr.Reader(['en'], gpu=torch.cuda.is_available() and settings.DEVICE == "cuda")
            logger.info("EasyOCR Reader loaded successfully.")
        except Exception as e:
            logger.error(f"Failed to initialize EasyOCR: {e}. OCR features will fall back to simulation.")
            _ocr_reader = False
    return _ocr_reader

# Lazy-load Object Detection model
_detection_model = None

def get_detection_model():
    global _detection_model
    if _detection_model is None:
        if settings.PREVENT_DOWNLOADS:
            logger.info("PREVENT_DOWNLOADS is enabled. Skipping Object Detection model loading and using simulation fallback.")
            _detection_model = False
            return _detection_model
        try:
            from torchvision.models.detection import fasterrcnn_resnet50_fpn, FasterRCNN_ResNet50_FPN_Weights
            logger.info("Loading pre-trained Faster R-CNN model for object detection...")
            device = torch.device(settings.DEVICE if torch.cuda.is_available() and settings.DEVICE == "cuda" else "cpu")
            _detection_model = fasterrcnn_resnet50_fpn(weights=FasterRCNN_ResNet50_FPN_Weights.DEFAULT).to(device)
            _detection_model.eval()
            logger.info("Faster R-CNN model loaded successfully.")
        except Exception as e:
            logger.error(f"Failed to initialize Object Detection model: {e}. Object detection will fall back to simulation.")
            _detection_model = False
    return _detection_model


class ImageService:
    @staticmethod
    def validate_image(file: UploadFile) -> str:
        """Validate uploaded image file format and size constraints."""
        # 1. Validate extension
        filename = file.filename
        ext = filename.split(".")[-1].lower() if "." in filename else ""
        if ext not in settings.ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Unsupported file format. Allowed formats: {', '.join(settings.ALLOWED_EXTENSIONS)}"
            )
        return ext

    @staticmethod
    async def save_image(file: UploadFile) -> tuple:
        """Save file to storage upload folder and return file metadata."""
        ext = ImageService.validate_image(file)
        
        # Read file contents to verify size
        content = await file.read()
        file_size = len(content)
        max_bytes = settings.MAX_IMAGE_SIZE_MB * 1024 * 1024
        
        if file_size > max_bytes:
            raise HTTPException(
                status_code=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
                detail=f"Image size exceeds maximum limit of {settings.MAX_IMAGE_SIZE_MB}MB."
            )
            
        # Reset file cursor after reading
        await file.seek(0)
        
        # Generate unique file name
        unique_fn = f"{uuid.uuid4().hex}.{ext}"
        save_path = os.path.join(settings.UPLOAD_DIR, unique_fn)
        
        # Write to local disk
        with open(save_path, "wb") as f:
            f.write(content)
            
        return unique_fn, save_path, file_size, file.content_type

    @staticmethod
    def detect_objects(image_path: str, confidence_threshold: float = 0.7) -> list:
        """Detect objects inside an image and return unique categories."""
        model = get_detection_model()
        if not model:
            # Fallback mock object tags based on file hints
            fn = os.path.basename(image_path).lower()
            if "dog" in fn:
                return ["dog", "grass", "outdoor"]
            elif "cat" in fn:
                return ["cat", "windowsill", "indoor"]
            elif "food" in fn:
                return ["pasta", "bowl", "basil"]
            return ["nature", "mountain", "sky"]

        try:
            device = torch.device(settings.DEVICE if torch.cuda.is_available() and settings.DEVICE == "cuda" else "cpu")
            img = Image.open(image_path).convert("RGB")
            transform = T.Compose([T.ToTensor()])
            img_tensor = transform(img).to(device)
            
            with torch.no_grad():
                predictions = model([img_tensor])
                
            prediction = predictions[0]
            scores = prediction['scores'].tolist()
            labels = prediction['labels'].tolist()
            
            detected_tags = set()
            for score, label_idx in zip(scores, labels):
                if score >= confidence_threshold:
                    label_name = COCO_INSTANCE_CATEGORY_NAMES[label_idx]
                    if label_name != '__background__' and label_name != 'N/A':
                        detected_tags.add(label_name)
                        
            return list(detected_tags)
        except Exception as e:
            logger.error(f"Error executing object detection: {e}")
            return ["detected object"]

    @staticmethod
    def extract_text(image_path: str) -> str:
        """Extract OCR text from an image."""
        reader = get_ocr_reader()
        if not reader:
            # Fallback mock OCR text based on file keywords
            fn = os.path.basename(image_path).lower()
            if "receipt" in fn or "bill" in fn:
                return "CAFE DE FLORE\n172 Boulevard Saint-Germain\nTOTAL: EUR 24.50\nTHANK YOU!"
            elif "sign" in fn:
                return "CAUTION: WET FLOOR"
            return ""

        try:
            results = reader.readtext(image_path)
            # Extracted text segments: each result is a tuple (bbox, text, confidence)
            text_lines = [res[1] for res in results if res[2] > 0.4]
            return "\n".join(text_lines)
        except Exception as e:
            logger.error(f"Error executing OCR text extraction: {e}")
            return ""
            
    @staticmethod
    def delete_image(image_path: str):
        """Remove image from storage when deleted."""
        try:
            if os.path.exists(image_path):
                os.remove(image_path)
                logger.info(f"Deleted image file: {image_path}")
        except Exception as e:
            logger.error(f"Failed to delete image {image_path}: {e}")
