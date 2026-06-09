from fastapi import APIRouter, Depends, UploadFile, File, HTTPException, status
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.auth_service import get_current_active_user
from app.services.image_service import ImageService
from app.models.image import Image
from app.models.user import User
from app.schemas.image import ImageResponse

router = APIRouter(prefix="/upload-image", tags=["Image Management"])

@router.post("", response_model=ImageResponse, status_code=status.HTTP_201_CREATED)
async def upload_image(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Upload an image file and save its metadata to the database."""
    # Validate and save image to local folder
    try:
        unique_fn, save_path, file_size, file_type = await ImageService.save_image(file)
    except HTTPException as he:
        raise he
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to upload image: {str(e)}"
        )
        
    # Create image record in database
    db_image = Image(
        user_id=current_user.id,
        filename=unique_fn,
        file_path=save_path,
        file_size=file_size,
        file_type=file_type
    )
    db.add(db_image)
    db.commit()
    db.refresh(db_image)
    
    return db_image
