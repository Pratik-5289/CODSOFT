import os
import argparse
import torch
import torch.nn as nn
import torch.optim as optim
from torch.utils.tensorboard import SummaryWriter
import pandas as pd
from app.ml.vocab import Vocabulary
from app.ml.dataset import get_loader, get_resnet_transform
from app.ml.resnet_lstm import ImageCaptionModel

def train():
    parser = argparse.ArgumentParser(description="AI Image Captioning Training Pipeline")
    parser.add_argument("--root_dir", type=str, default="./data/images", help="Directory for images")
    parser.add_argument("--captions_file", type=str, default="./data/captions.txt", help="Path to captions text file")
    parser.add_argument("--checkpoint_dir", type=str, default="./static/models", help="Directory to save checkpoints")
    parser.add_argument("--vocab_path", type=str, default="./static/models/vocab.json", help="Path to save/load vocab")
    parser.add_argument("--embed_size", type=int, default=256, help="Embedding dimension size")
    parser.add_argument("--hidden_size", type=int, default=512, help="LSTM hidden layer dimension")
    parser.add_argument("--num_layers", type=int, default=1, help="Number of LSTM layers")
    parser.add_argument("--lr", type=float, default=3e-4, help="Learning rate")
    parser.add_argument("--batch_size", type=int, default=32, help="Training batch size")
    parser.add_argument("--epochs", type=int, default=10, help="Number of training epochs")
    parser.add_argument("--save_freq", type=int, default=1, help="Save checkpoint frequency (epochs)")
    parser.add_argument("--log_dir", type=str, default="./runs/caption_experiment", help="TensorBoard log directory")
    
    # Parse args (ignore unknown arguments since this might run inside environments like notebook/fastapi test scripts)
    args, unknown = parser.parse_known_args()
    
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Using device for training: {device}")
    
    # 1. Create Directories
    os.makedirs(args.checkpoint_dir, exist_ok=True)
    
    # 2. Build or Load Vocabulary
    vocab = Vocabulary()
    if os.path.exists(args.vocab_path):
        print(f"Loading existing vocabulary from {args.vocab_path}...")
        vocab.load_vocab(args.vocab_path)
    else:
        print("Vocabulary not found. Building vocabulary from captions...")
        if not os.path.exists(args.captions_file):
            # Create a mock captions file for dev environment testing if none exists
            os.makedirs(os.path.dirname(args.captions_file), exist_ok=True)
            mock_data = {
                "image": ["mock1.jpg", "mock2.jpg"],
                "caption": ["a dog playing in a grassy yard", "a cat sitting on a brown window sill"]
            }
            pd.DataFrame(mock_data).to_csv(args.captions_file, index=False)
            print(f"Created dummy captions file at {args.captions_file}")
            # Ensure mock images exist
            os.makedirs(args.root_dir, exist_ok=True)
            from PIL import Image
            Image.new("RGB", (224, 224), (200, 200, 200)).save(os.path.join(args.root_dir, "mock1.jpg"))
            Image.new("RGB", (224, 224), (100, 100, 100)).save(os.path.join(args.root_dir, "mock2.jpg"))
            
        df = pd.read_csv(args.captions_file)
        caption_col = "caption" if "caption" in df.columns else df.columns[1]
        captions = df[caption_col].tolist()
        vocab.build_vocab(captions)
        vocab.save_vocab(args.vocab_path)

    # 3. Create Data Loader
    transform = get_resnet_transform(is_training=True)
    loader = get_loader(
        root_dir=args.root_dir,
        captions_file=args.captions_file,
        vocab=vocab,
        transform=transform,
        batch_size=args.batch_size,
        shuffle=True
    )
    
    # 4. Initialize Models
    vocab_size = len(vocab)
    model = ImageCaptionModel(
        embed_size=args.embed_size,
        hidden_size=args.hidden_size,
        vocab_size=vocab_size,
        num_layers=args.num_layers
    ).to(device)
    
    # 5. Define Loss & Optimizer
    criterion = nn.CrossEntropyLoss(ignore_index=vocab.word2idx["<pad>"])
    optimizer = optim.Adam(model.parameters(), lr=args.lr)
    
    # 6. TensorBoard logging
    writer = SummaryWriter(log_dir=args.log_dir)
    
    # 7. Training Loop
    model.train()
    print("Starting model training...")
    for epoch in range(1, args.epochs + 1):
        epoch_loss = 0.0
        for batch_idx, (images, captions) in enumerate(loader):
            images = images.to(device)
            captions = captions.to(device)
            
            # Forward pass
            outputs = model(images, captions)
            
            # Loss computation
            # outputs shape: (batch_size, seq_len, vocab_size)
            # targets (captions) shape: (batch_size, seq_len)
            # Reshape for cross entropy
            loss = criterion(outputs.view(-1, vocab_size), captions.view(-1))
            
            # Backward pass & Optimizer step
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
            
            epoch_loss += loss.item()
            
            if (batch_idx + 1) % 50 == 0:
                print(f"Epoch [{epoch}/{args.epochs}], Step [{batch_idx+1}/{len(loader)}], Loss: {loss.item():.4f}")
        
        avg_loss = epoch_loss / len(loader)
        print(f"Epoch [{epoch}/{args.epochs}] Completed. Average Loss: {avg_loss:.4f}")
        
        # Log to tensorboard
        writer.add_scalar("Loss/Train", avg_loss, epoch)
        
        # Save checkpoints
        if epoch % args.save_freq == 0:
            checkpoint = {
                "epoch": epoch,
                "model_state_dict": model.state_dict(),
                "optimizer_state_dict": optimizer.state_dict(),
                "vocab": vocab,
                "embed_size": args.embed_size,
                "hidden_size": args.hidden_size,
                "num_layers": args.num_layers,
                "loss": avg_loss,
            }
            checkpoint_path = os.path.join(args.checkpoint_dir, f"checkpoint_epoch_{epoch}.pth")
            torch.save(checkpoint, checkpoint_path)
            # Also save as latest
            torch.save(checkpoint, os.path.join(args.checkpoint_dir, "resnet_lstm_latest.pth"))
            print(f"Checkpoint saved to {checkpoint_path}")
            
    writer.close()
    print("Training pipeline finished successfully!")

if __name__ == "__main__":
    train()
