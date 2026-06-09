from fastapi import APIRouter, Depends, HTTPException, Query, status
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List, Optional
from app.core.database import get_db
from app.services.auth_service import get_current_active_user
from app.services.translation_service import TranslationService
from app.services.pdf_service import PDFService
from app.services.image_service import ImageService
from app.models.caption import Caption
from app.models.image import Image
from app.models.user import User
from app.schemas.caption import CaptionDetailsResponse, CaptionTranslationRequest, CaptionTranslationResponse

router = APIRouter(prefix="/history", tags=["History & Downloads"])

@router.get("", response_model=List[CaptionDetailsResponse])
def get_history(
    search: Optional[str] = Query(None, description="Search by caption, object tag, or OCR text"),
    page: int = Query(1, ge=1),
    limit: int = Query(10, ge=1, le=100),
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Retrieve history logs of generated captions with search filters and pagination."""
    query = db.query(Caption)
    
    # Filter by user unless admin
    if current_user.role != "admin":
        query = query.filter(Caption.user_id == current_user.id)
        
    # Search filter
    if search:
        search_filter = f"%{search}%"
        # Search in caption text, object tags (JSON array contains search), or ocr text
        query = query.filter(
            or_(
                Caption.caption_text.ilike(search_filter),
                Caption.ocr_text.ilike(search_filter),
                Caption.summary.ilike(search_filter),
                # String conversion search for tags
                Caption.object_tags.cast(db.query(Caption.object_tags).type).ilike(search_filter)
            )
        )
        
    # Sort by newest
    query = query.order_index = query.order_by(Caption.created_at.desc())
    
    # Pagination
    offset = (page - 1) * limit
    captions = query.offset(offset).limit(limit).all()
    
    # Pack into response models
    results = []
    for caption in captions:
        results.append({
            "id": caption.id,
            "caption": caption,
            "image": caption.image
        })
        
    return results


@router.get("/{caption_id}", response_model=CaptionDetailsResponse)
def get_caption_details(
    caption_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Retrieve details for a single historical caption."""
    caption = db.query(Caption).filter(Caption.id == caption_id).first()
    if not caption:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Caption record not found"
        )
        
    if caption.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
        
    return {
        "id": caption.id,
        "caption": caption,
        "image": caption.image
    }


@router.post("/{caption_id}/translate", response_model=CaptionTranslationResponse)
def translate_caption(
    caption_id: int,
    request: CaptionTranslationRequest,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Translate a generated caption into a target language."""
    caption = db.query(Caption).filter(Caption.id == caption_id).first()
    if not caption:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Caption record not found"
        )
        
    # Translate
    translated_text = TranslationService.translate(caption.caption_text, request.target_language)
    
    return {
        "original_text": caption.caption_text,
        "translated_text": translated_text,
        "target_language": request.target_language
    }


@router.get("/{caption_id}/download-pdf")
def download_pdf(
    caption_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Download analysis details as a PDF file."""
    caption = db.query(Caption).filter(Caption.id == caption_id).first()
    if not caption:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Caption record not found"
        )
        
    if caption.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
        
    # Build PDF using ReportLab service
    pdf_buffer = PDFService.generate_caption_pdf(
        image_path=caption.image.file_path,
        caption_text=caption.caption_text,
        confidence=caption.confidence_score,
        suggestions=caption.suggestions or [],
        tags=caption.object_tags or [],
        ocr_text=caption.ocr_text or "",
        username=current_user.username
    )
    
    # Stream PDF file response
    filename = f"caption_report_{caption_id}.pdf"
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename={filename}"}
    )


@router.delete("/{caption_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_history_item(
    caption_id: int,
    current_user: User = Depends(get_current_active_user),
    db: Session = Depends(get_db)
):
    """Delete a caption history item and its associated physical file."""
    caption = db.query(Caption).filter(Caption.id == caption_id).first()
    if not caption:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Caption record not found"
        )
        
    if caption.user_id != current_user.id and current_user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Access denied"
        )
        
    # Find associated image
    image = caption.image
    
    # Delete database caption (will cascade delete or we delete explicitly)
    db.delete(caption)
    
    if image:
        # Delete image file from upload folder
        ImageService.delete_image(image.file_path)
        # Delete image database record
        db.delete(image)
        
    db.commit()
    return None
