from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_admin
from app.models.user import User, UserRole
from app.schemas.notification import NotificationCreate, NotificationResponse, RolesResponse, RoleInfo
from app.services.notification_service import NotificationService
from loguru import logger

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.post("", response_model=NotificationResponse, status_code=status.HTTP_201_CREATED)
def send_notification(
    notification_data: NotificationCreate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """
    Send a notification to specified roles.
    
    Requires: admin or super_admin role
    """
    try:
        notification = NotificationService.send_notification(
            db=db,
            sender_id=current_user.id,
            notification_data=notification_data
        )
        return notification
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in send_notification: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/roles", response_model=RolesResponse)
def get_available_roles():
    """
    Get all available user roles in the system.
    
    This endpoint does not require authentication and returns role information
    including value, label, and hierarchy level.
    """
    try:
        # Define role information with labels and hierarchy levels
        role_mapping = {
            UserRole.STUDENT: {"label": "Student", "level": 5},
            UserRole.TEACHER: {"label": "Teacher", "level": 4},
            UserRole.INSTITUTE: {"label": "Institute", "level": 3},
            UserRole.ADMIN: {"label": "Admin", "level": 2},
            UserRole.SUPER_ADMIN: {"label": "Super Admin", "level": 1},
        }
        
        roles = [
            RoleInfo(
                value=role.value,
                label=role_mapping[role]["label"],
                level=role_mapping[role]["level"]
            )
            for role in UserRole
        ]
        
        return RolesResponse(roles=roles)
    except Exception as e:
        logger.error(f"Error in get_available_roles: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("", response_model=List[NotificationResponse])
def get_notifications(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get all notifications for the current user's role, ordered by created_at descending.
    
    Returns notifications where the user's role is included in the target_roles array.
    """
    try:
        notifications = NotificationService.get_notifications_by_role(
            db=db,
            user_role=current_user.role,
            skip=skip,
            limit=limit
        )
        return notifications
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_notifications: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )

