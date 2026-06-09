import os
import pandas as pd
from PIL import Image
import torch
from torch.utils.data import Dataset, DataLoader
import torchvision.transforms as transforms
from app.ml.vocab import Vocabulary

class FlickrDataset(Dataset):
    def __init__(self, root_dir: str, captions_file: str, vocab: Vocabulary, transform=None):
        self.root_dir = root_dir
        self.vocab = vocab
        self.transform = transform
        
        # Load dataset annotations
        # Supports CSV files with image_name, caption or image, caption headers
        self.df = pd.read_csv(captions_file)
        # Determine columns
        if "image" in self.df.columns:
            self.image_col = "image"
        elif "image_name" in self.df.columns:
            self.image_col = "image_name"
        else:
            self.image_col = self.df.columns[0]
            
        if "caption" in self.df.columns:
            self.caption_col = "caption"
        else:
            self.caption_col = self.df.columns[1]

    def __len__(self) -> int:
        return len(self.df)

    def __getitem__(self, idx: int):
        caption_str = str(self.df.iloc[idx][self.caption_col])
        img_name = self.df.iloc[idx][self.image_col]
        img_path = os.path.join(self.root_dir, img_name)
        
        # Open image
        try:
            image = Image.open(img_path).convert("RGB")
        except Exception as e:
            # Fallback if image file is corrupted or missing
            image = Image.new("RGB", (224, 224), color=(128, 128, 128))
            
        if self.transform:
            image = self.transform(image)
            
        # Numericalize caption
        numericalized_caption = self.vocab.numericalize(caption_str)
        
        return image, torch.tensor(numericalized_caption)

class CollateCaps:
    """Collate class to pad sequences in a batch of captions."""
    def __init__(self, pad_idx: int):
        self.pad_idx = pad_idx

    def __call__(self, batch: list) -> tuple:
        images = [item[0].unsqueeze(0) for item in batch]
        images = torch.cat(images, dim=0)
        
        targets = [item[1] for item in batch]
        # Pad target sequences
        targets = torch.nn.utils.rnn.pad_sequence(targets, batch_first=True, padding_value=self.pad_idx)
        
        return images, targets

def get_loader(
    root_dir: str,
    captions_file: str,
    vocab: Vocabulary,
    transform,
    batch_size: int = 32,
    num_workers: int = 0,
    shuffle: bool = True,
    pin_memory: bool = True
) -> DataLoader:
    """Get PyTorch DataLoader for the Flickr Dataset."""
    dataset = FlickrDataset(root_dir, captions_file, vocab, transform=transform)
    pad_idx = vocab.word2idx["<pad>"]
    
    loader = DataLoader(
        dataset=dataset,
        batch_size=batch_size,
        num_workers=num_workers,
        shuffle=shuffle,
        pin_memory=pin_memory,
        collate_fn=CollateCaps(pad_idx=pad_idx)
    )
    
    return loader

# Default transformations for ResNet50
get_resnet_transform = lambda is_training: transforms.Compose([
    transforms.Resize((256, 256)),
    transforms.RandomCrop((224, 224)) if is_training else transforms.CenterCrop((224, 224)),
    transforms.RandomHorizontalFlip() if is_training else transforms.Lambda(lambda x: x),
    transforms.ToTensor(),
    transforms.Normalize(mean=[0.485, 0.456, 0.406], std=[0.229, 0.224, 0.225])
])
