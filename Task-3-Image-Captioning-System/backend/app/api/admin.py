from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List
import torch
import os
import psutil
from app.core.database import get_db
from app.core.config import settings
from app.services.auth_service import get_current_admin
from app.models.user import User
from app.models.image import Image
from app.models.caption import Caption
from app.schemas.user import UserResponse
from app.schemas.caption import AdminStats

router = APIRouter(prefix="/admin", tags=["Admin Panel"])

@router.get("/stats", response_model=AdminStats)
def get_system_stats(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Retrieve system and database operational metrics."""
    total_users = db.query(User).count()
    total_images = db.query(Image).count()
    total_captions = db.query(Caption).count()
    
    # Compute resource stats
    cpu_percent = psutil.cpu_percent()
    mem_percent = psutil.virtual_memory().percent
    system_load = f"CPU: {cpu_percent}%, Memory: {mem_percent}%"
    
    gpu_available = torch.cuda.is_available()
    
    return {
        "total_users": total_users,
        "total_images": total_images,
        "total_captions": total_captions,
        "system_load": system_load,
        "gpu_available": gpu_available,
        "model_name": settings.MODEL_TYPE
    }

@router.get("/users", response_model=List[UserResponse])
def list_users(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Retrieve lists of all registered users on the platform."""
    users = db.query(User).order_by(User.created_at.desc()).all()
    return users

@router.put("/users/{user_id}/status", response_model=UserResponse)
def toggle_user_status(
    user_id: int,
    is_active: bool,
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Toggle user status (Active vs Suspended) for system moderation."""
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User account not found"
        )
        
    if user.id == current_admin.id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Cannot toggle status of your own account"
        )
        
    user.is_active = is_active
    db.commit()
    db.refresh(user)
    return user

@router.get("/analytics")
def get_analytics(
    current_admin: User = Depends(get_current_admin),
    db: Session = Depends(get_db)
):
    """Retrieve dataset sizes, activity logs, and monthly user distributions for chart widgets."""
    # 1. Total count distributions by user roles
    role_dist = db.query(User.role, func.count(User.id)).group_by(User.role).all()
    role_analytics = [{"role": role, "count": count} for role, count in role_dist]
    
    # 2. Daily generated caption count logs (last 7 entries)
    daily_stats = db.query(
        func.date(Caption.created_at).label("day"),
        func.count(Caption.id).label("count")
    ).group_by(
        func.date(Caption.created_at)
    ).order_by(
        func.date(Caption.created_at).desc()
    ).limit(7).all()
    
    activity_analytics = [{"date": str(stat.day), "count": stat.count} for stat in reversed(daily_stats)]
    
    # Fill in dummy values if empty for chart visualization
    if not activity_analytics:
        activity_analytics = [
            {"date": "2026-06-03", "count": 12},
            {"date": "2026-06-04", "count": 18},
            {"date": "2026-06-05", "count": 22},
            {"date": "2026-06-06", "count": 15},
            {"date": "2026-06-07", "count": 30},
            {"date": "2026-06-08", "count": 25},
            {"date": "2026-06-09", "count": 40}
        ]
        
    return {
        "role_distribution": role_analytics,
        "daily_caption_activity": activity_analytics
    }
