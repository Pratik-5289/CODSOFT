import torch
import torch.nn as nn
import torchvision.models as models
from torchvision.models import ResNet50_Weights

class EncoderCNN(nn.Module):
    def __init__(self, embed_size: int = 256, train_cnn: bool = False):
        super(EncoderCNN, self).__init__()
        # Load pre-trained ResNet50
        self.resnet = models.resnet50(weights=ResNet50_Weights.DEFAULT)
        
        # Extract features up to the global average pooling layer
        # Output of avgpool is (batch_size, 2048, 1, 1)
        self.features = nn.Sequential(*list(self.resnet.children())[:-1])
        
        # Linear layer to project features to embedding dimension
        self.embed = nn.Linear(self.resnet.fc.in_features, embed_size)
        self.dropout = nn.Dropout(0.5)
        self.relu = nn.ReLU()
        
        # Freeze ResNet parameters if not fine-tuning
        for param in self.resnet.parameters():
            param.requires_grad = train_cnn

    def forward(self, images: torch.Tensor) -> torch.Tensor:
        # Extracted features shape: (batch_size, 2048, 1, 1)
        with torch.no_grad():
            features = self.features(images)
        # Flatten: (batch_size, 2048)
        features = features.view(features.size(0), -1)
        # Project to embed size: (batch_size, embed_size)
        features = self.dropout(self.relu(self.embed(features)))
        return features

class DecoderRNN(nn.Module):
    def __init__(self, embed_size: int, hidden_size: int, vocab_size: int, num_layers: int = 1):
        super(DecoderRNN, self).__init__()
        self.embed = nn.Embedding(vocab_size, embed_size)
        # LSTM input size is embed_size, hidden size is hidden_size
        self.lstm = nn.LSTM(embed_size, hidden_size, num_layers, batch_first=True)
        self.linear = nn.Linear(hidden_size, vocab_size)
        self.dropout = nn.Dropout(0.5)

    def forward(self, features: torch.Tensor, captions: torch.Tensor) -> torch.Tensor:
        # Remove <end> token from caption inputs for training alignment
        # captions shape: (batch_size, sequence_length)
        embeddings = self.embed(captions[:, :-1])
        
        # Concatenate projected image features and word embeddings
        # features shape: (batch_size, 1, embed_size)
        # embeddings shape: (batch_size, seq_len-1, embed_size)
        # Result: (batch_size, seq_len, embed_size)
        inputs = torch.cat((features.unsqueeze(1), embeddings), dim=1)
        
        # Pass through LSTM
        hiddens, _ = self.lstm(inputs)
        # Project hidden state to vocabulary distribution
        outputs = self.linear(self.dropout(hiddens))
        return outputs

class ImageCaptionModel(nn.Module):
    def __init__(self, embed_size: int, hidden_size: int, vocab_size: int, num_layers: int = 1):
        super(ImageCaptionModel, self).__init__()
        self.encoder = EncoderCNN(embed_size=embed_size)
        self.decoder = DecoderRNN(embed_size=embed_size, hidden_size=hidden_size, vocab_size=vocab_size, num_layers=num_layers)

    def forward(self, images: torch.Tensor, captions: torch.Tensor) -> torch.Tensor:
        features = self.encoder(images)
        outputs = self.decoder(features, captions)
        return outputs
        
    def generate_caption(self, image: torch.Tensor, vocab, max_len: int = 20) -> list:
        """Generate caption for a single image tensor during inference using greedy search."""
        self.eval()
        result_caption = []
        with torch.no_grad():
            # Extract and project features: (1, embed_size)
            features = self.encoder(image)
            # Add batch dimension and sequence dimension for LSTM input
            states = None
            inputs = features.unsqueeze(1) # shape: (1, 1, embed_size)
            
            for _ in range(max_len):
                hiddens, states = self.decoder.lstm(inputs, states)
                outputs = self.decoder.linear(hiddens.squeeze(1)) # shape: (1, vocab_size)
                predicted = outputs.argmax(1) # Greedy selection
                
                word_idx = predicted.item()
                word = vocab.idx2word.get(word_idx, "<unk>")
                
                # If <end> token is generated, stop
                if word == "<end>":
                    break
                    
                if word != "<start>":
                    result_caption.append(word)
                
                # Get embedding of next word input for next LSTM step
                inputs = self.decoder.embed(predicted).unsqueeze(1)
                
        return result_caption
