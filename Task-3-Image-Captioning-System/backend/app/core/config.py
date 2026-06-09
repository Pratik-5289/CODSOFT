import os
from typing import List
from pydantic import AnyHttpUrl
from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), ".env"),
        env_file_encoding="utf-8",
        extra="ignore"
    )

    APP_NAME: str = "AI Image Caption Generator"
    DEBUG: bool = True
    API_PREFIX: str = "/api"
    
    # JWT Auth
    SECRET_KEY: str = "super-secret-developer-key-replace-in-production"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 1440
    
    # Database
    DATABASE_URL: str = "postgresql://postgres:postgres@localhost:5432/caption_db"
    
    # ML settings
    MODEL_TYPE: str = "blip"  # Options: 'blip', 'resnet_lstm', 'vit_gpt2'
    PREVENT_DOWNLOADS: bool = False
    DEVICE: str = "cpu"  # Options: 'cuda', 'cpu'
    UPLOAD_DIR: str = "./static/uploads"
    MODEL_CHECKPOINT_DIR: str = "./static/models"
    ALLOWED_EXTENSIONS: List[str] = ["jpg", "jpeg", "png", "webp"]
    MAX_IMAGE_SIZE_MB: int = 10

    # Ensure Upload Dir and checkpoint dir exist
    def create_directories(self):
        os.makedirs(self.UPLOAD_DIR, exist_ok=True)
        os.makedirs(self.MODEL_CHECKPOINT_DIR, exist_ok=True)

settings = Settings()
settings.create_directories()

# Propagate settings value to os.environ for backward compatibility with os.getenv checks
os.environ["PREVENT_DOWNLOADS"] = str(settings.PREVENT_DOWNLOADS).lower()

