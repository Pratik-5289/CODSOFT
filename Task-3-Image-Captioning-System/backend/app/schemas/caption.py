from pydantic import BaseModel
from datetime import datetime
from typing import List, Optional
from app.schemas.image import ImageResponse

class CaptionBase(BaseModel):
    caption_text: str
    confidence_score: float

class CaptionCreate(CaptionBase):
    image_id: int
    user_id: int
    suggestions: Optional[List[str]] = []
    object_tags: Optional[List[str]] = []
    ocr_text: Optional[str] = None
    summary: Optional[str] = None

class CaptionResponse(CaptionBase):
    id: int
    image_id: int
    user_id: int
    suggestions: Optional[List[str]] = []
    object_tags: Optional[List[str]] = []
    ocr_text: Optional[str] = None
    summary: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

class CaptionTranslationRequest(BaseModel):
    target_language: str # e.g. 'es', 'fr', 'de', 'zh', 'hi', 'ar'

class CaptionTranslationResponse(BaseModel):
    original_text: str
    translated_text: str
    target_language: str

class CaptionDetailsResponse(BaseModel):
    id: int
    caption: CaptionResponse
    image: ImageResponse
    
    class Config:
        from_attributes = True

# Dashboard statistics schema
class DashboardStats(BaseModel):
    total_images: int
    total_captions: int
    total_ocr_runs: int
    recent_activity: List[CaptionDetailsResponse]

# Admin management stats
class AdminStats(BaseModel):
    total_users: int
    total_images: int
    total_captions: int
    system_load: str
    gpu_available: bool
    model_name: str
