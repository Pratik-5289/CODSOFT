import json
import os
from collections import Counter
import re

class Vocabulary:
    def __init__(self):
        self.word2idx = {}
        self.idx2word = {}
        self.idx = 0
        
        # Add special tokens
        self.add_word("<pad>")
        self.add_word("<start>")
        self.add_word("<end>")
        self.add_word("<unk>")

    def add_word(self, word: str):
        if word not in self.word2idx:
            self.word2idx[word] = self.idx
            self.idx2word[self.idx] = word
            self.idx += 1

    def __call__(self, word: str) -> int:
        if word not in self.word2idx:
            return self.word2idx["<unk>"]
        return self.word2idx[word]

    def __len__(self) -> int:
        return len(self.word2idx)

    @staticmethod
    def clean_text(text: str) -> str:
        text = text.lower()
        text = re.sub(r"[^\w\s]", "", text) # Remove punctuation
        return text

    def build_vocab(self, captions_list: list, threshold: int = 3):
        """Build vocabulary from a list of caption strings."""
        counter = Counter()
        for caption in captions_list:
            tokens = self.clean_text(caption).split()
            counter.update(tokens)

        for word, count in counter.items():
            if count >= threshold:
                self.add_word(word)
        print(f"Vocabulary built successfully. Total size: {len(self)}")

    def save_vocab(self, filepath: str):
        """Save vocabulary to a JSON file."""
        os.makedirs(os.path.dirname(filepath), exist_ok=True)
        with open(filepath, "w") as f:
            json.dump({"word2idx": self.word2idx, "idx2word": {str(k): v for k, v in self.idx2word.items()}}, f)
        print(f"Vocabulary saved to {filepath}")

    def load_vocab(self, filepath: str):
        """Load vocabulary from a JSON file."""
        if not os.path.exists(filepath):
            raise FileNotFoundError(f"Vocab file not found at {filepath}")
        with open(filepath, "r") as f:
            data = json.load(f)
            self.word2idx = data["word2idx"]
            self.idx2word = {int(k): v for k, v in data["idx2word"].items()}
            self.idx = len(self.word2idx)
        print(f"Vocabulary loaded. Total size: {len(self)}")

    def numericalize(self, text: str) -> list:
        """Convert a sentence of tokens to list of index integers."""
        tokens = self.clean_text(text).split()
        numericalized = [self.word2idx["<start>"]]
        for token in tokens:
            numericalized.append(self(token))
        numericalized.append(self.word2idx["<end>"])
        return numericalized
