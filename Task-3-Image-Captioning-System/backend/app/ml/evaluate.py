import os
import torch
import torchvision.transforms as transforms
import pandas as pd
from PIL import Image
from nltk.translate.bleu_score import sentence_bleu, SmoothingFunction
from app.ml.vocab import Vocabulary
from app.ml.resnet_lstm import ImageCaptionModel
from app.ml.dataset import get_resnet_transform

def evaluate_model(checkpoint_path: str = "./static/models/resnet_lstm_latest.pth", test_captions_file: str = "./data/captions.txt", test_images_dir: str = "./data/images"):
    """Evaluate trained ResNet50-LSTM model using BLEU scores on dataset."""
    if not os.path.exists(checkpoint_path):
        print(f"No checkpoint found at {checkpoint_path} to evaluate.")
        return
        
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Loading checkpoint for evaluation: {checkpoint_path} on {device}")
    
    checkpoint = torch.load(checkpoint_path, map_location=device)
    vocab = checkpoint["vocab"]
    embed_size = checkpoint["embed_size"]
    hidden_size = checkpoint["hidden_size"]
    num_layers = checkpoint["num_layers"]
    
    model = ImageCaptionModel(
        embed_size=embed_size,
        hidden_size=hidden_size,
        vocab_size=len(vocab),
        num_layers=num_layers
    ).to(device)
    model.load_state_dict(checkpoint["model_state_dict"])
    model.eval()
    
    # Load test annotations
    if not os.path.exists(test_captions_file):
        print("Test captions file not found. Skipping evaluation.")
        return
        
    df = pd.read_csv(test_captions_file)
    image_col = "image" if "image" in df.columns else df.columns[0]
    caption_col = "caption" if "caption" in df.columns else df.columns[1]
    
    transform = get_resnet_transform(is_training=False)
    
    bleu_1_scores = []
    bleu_2_scores = []
    bleu_3_scores = []
    bleu_4_scores = []
    
    smoothing = SmoothingFunction().method1
    
    # Take a sample size for evaluation (e.g., first 500 samples if dataset is large)
    sample_df = df.head(100)
    print(f"Evaluating {len(sample_df)} samples...")
    
    for idx, row in sample_df.iterrows():
        img_name = row[image_col]
        reference_caption = str(row[caption_col]).lower().split()
        
        img_path = os.path.join(test_images_dir, img_name)
        if not os.path.exists(img_path):
            continue
            
        # Preprocess Image
        try:
            image = Image.open(img_path).convert("RGB")
            image_tensor = transform(image).unsqueeze(0).to(device) # Shape: (1, 3, 224, 224)
        except Exception:
            continue
            
        # Generate Caption
        predicted_tokens = model.generate_caption(image_tensor, vocab)
        
        # Calculate BLEU score
        b1 = sentence_bleu([reference_caption], predicted_tokens, weights=(1.0, 0, 0, 0), smoothing_function=smoothing)
        b2 = sentence_bleu([reference_caption], predicted_tokens, weights=(0.5, 0.5, 0, 0), smoothing_function=smoothing)
        b3 = sentence_bleu([reference_caption], predicted_tokens, weights=(0.33, 0.33, 0.33, 0), smoothing_function=smoothing)
        b4 = sentence_bleu([reference_caption], predicted_tokens, weights=(0.25, 0.25, 0.25, 0.25), smoothing_function=smoothing)
        
        bleu_1_scores.append(b1)
        bleu_2_scores.append(b2)
        bleu_3_scores.append(b3)
        bleu_4_scores.append(b4)
        
    avg_bleu_1 = sum(bleu_1_scores) / len(bleu_1_scores) if bleu_1_scores else 0
    avg_bleu_2 = sum(bleu_2_scores) / len(bleu_2_scores) if bleu_2_scores else 0
    avg_bleu_3 = sum(bleu_3_scores) / len(bleu_3_scores) if bleu_3_scores else 0
    avg_bleu_4 = sum(bleu_4_scores) / len(bleu_4_scores) if bleu_4_scores else 0
    
    print("\n--- MODEL EVALUATION RESULTS ---")
    print(f"BLEU-1 (Unigram): {avg_bleu_1:.4f}")
    print(f"BLEU-2 (Bigram):  {avg_bleu_2:.4f}")
    print(f"BLEU-3 (Trigram): {avg_bleu_3:.4f}")
    print(f"BLEU-4 (4-gram):  {avg_bleu_4:.4f}")
    print("--------------------------------")
    
    return {
        "bleu_1": avg_bleu_1,
        "bleu_2": avg_bleu_2,
        "bleu_3": avg_bleu_3,
        "bleu_4": avg_bleu_4
    }

if __name__ == "__main__":
    evaluate_model()
