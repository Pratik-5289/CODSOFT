from pydantic import BaseModel
from datetime import datetime

class ImageBase(BaseModel):
    filename: str
    file_size: int
    file_type: str

class ImageCreate(ImageBase):
    user_id: int
    file_path: str

class ImageResponse(ImageBase):
    id: int
    user_id: int
    upload_time: datetime

    class Config:
        from_attributes = True
