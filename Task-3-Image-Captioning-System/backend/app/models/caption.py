from sqlalchemy import Column, Integer, String, Float, Text, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from app.core.database import Base

class Caption(Base):
    __tablename__ = "captions"

    id = Column(Integer, primary_key=True, index=True)
    image_id = Column(Integer, ForeignKey("images.id", ondelete="CASCADE"), unique=True, nullable=False)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    caption_text = Column(Text, nullable=False)
    confidence_score = Column(Float, default=0.0)
    suggestions = Column(JSON, nullable=True)     # Store alternate captions as a list of strings
    object_tags = Column(JSON, nullable=True)     # Store detected objects as a list of strings
    ocr_text = Column(Text, nullable=True)         # Extracted text from the image
    summary = Column(Text, nullable=True)          # AI-generated image summary
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc), nullable=False)

    user = relationship("User", back_populates="captions")
    image = relationship("Image", back_populates="caption")
