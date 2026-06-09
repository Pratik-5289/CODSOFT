from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.auth_service import get_current_active_user
from app.services.image_service import ImageService
from app.ml.transformer_service import transformer_caption_service
from app.models.image import Image
from app.models.caption import Caption
from app.models.user import User
from app.schemas.caption import CaptionResponse

router = APIRouter(prefix="/generate-caption", tags=["Captioning AI"])

def run_ml_pipeline(image: Image, user_id: int, db: Session) -> Caption:
    """Helper function to run model inference, OCR, and object detection on an image, and save to DB."""
    # 1. Run Caption Generator Model (BLIP / ViT-GPT2 fallback)
    try:
        model_result = transformer_caption_service.generate(image.file_path)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Inference error during caption generation: {str(e)}"
        )
        
    # 2. Run Object Detection
    tags = ImageService.detect_objects(image.file_path)
    
    # 3. Run OCR Text Extraction
    ocr = ImageService.extract_text(image.file_path)
    
    # 4. Generate AI-generated Summary
    # Combine caption details, tags, and OCR to create a professional summary paragraph
    tags_str = ", ".join(tags) if tags else "no prominent objects"
    ocr_desc = f" containing text: '{ocr.replace(chr(10), ' ')}'" if ocr else ""
    summary = f"This image depicts {model_result['caption'].lower()} with detected elements including {tags_str}{ocr_desc}. Overall, it is characterized by clear visual content suited for descriptive indexing."
    
    # 5. Create or Update Caption record
    db_caption = db.query(Caption).filter(Caption.image_id == image.id).first()
    if not db_caption:
        db_caption = Caption(
            image_id=image.id,
            user_id=user_id,
            caption_text=model_result['caption'],
            confidence_score=model_result['confidence'],
            suggestions=model_result['suggestions'],
            object_tags=tags,
            ocr_text=ocr if ocr else None,
            summary=summary
        )
        db.add(db_caption)
    else:
        db_caption.caption_text = model_result['caption']
        db_caption.confidence_score = model_result['confidence']
        db_caption.suggestions = model_result['suggestions']
        db_caption.object_tags = tags
        db_caption.ocr_text = ocr if ocr else None
        db_caption.summary = summary
        
    db.commit()
    db.refresh(db_caption)
    return db_caption


@router.post("/{image_id}", response_model=CaptionResponse)
def generate_caption(
    image_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Generate and store AI caption, OCR text, object tags, and summary for an image ID."""
    # Find image
    image = db.query(Image).filter(Image.id == image_id).first()
    if not image:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Image record not found"
        )
        
    # Check permissions
    if image.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this image"
        )
        
    # Check if caption already exists
    existing = db.query(Caption).filter(Caption.image_id == image_id).first()
    if existing:
        return existing
        
    # Run ML and save
    return run_ml_pipeline(image, current_user.id, db)


@router.post("/regenerate/{image_id}", response_model=CaptionResponse)
def regenerate_caption(
    image_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Force re-run the caption generation pipeline for an image ID."""
    image = db.query(Image).filter(Image.id == image_id).first()
    if not image:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Image record not found"
        )
        
    if image.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You do not have access to this image"
        )
        
    # Run pipeline to overwrite existing caption
    return run_ml_pipeline(image, current_user.id, db)
