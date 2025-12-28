from sqlalchemy.orm import Session
from sqlalchemy import desc
from typing import List
from uuid import UUID
from app.models.notification import Notification, PriorityLevel
from app.models.user import UserRole
from app.schemas.notification import NotificationCreate
from loguru import logger


class NotificationService:
    """Service layer for notification operations"""
    
    @staticmethod
    def send_notification(
        db: Session,
        sender_id: UUID,
        notification_data: NotificationCreate
    ) -> Notification:
        """Send a notification to specified roles"""
        try:
            # Convert UserRole enum to string values for storage
            target_roles_str = [role.value for role in notification_data.target_roles]
            
            # Create notification
            db_notification = Notification(
                title=notification_data.title,
                message=notification_data.message,
                priority_level=notification_data.priority_level,
                target_roles=target_roles_str,
                sender_id=sender_id
            )
            
            db.add(db_notification)
            db.commit()
            db.refresh(db_notification)
            
            logger.info(f"Notification sent by user {sender_id} to roles {target_roles_str}")
            return db_notification
        except Exception as e:
            db.rollback()
            logger.error(f"Error sending notification: {e}")
            raise
    
    @staticmethod
    def get_notifications_by_role(
        db: Session,
        user_role: UserRole,
        skip: int = 0,
        limit: int = 100
    ) -> List[Notification]:
        """Get all notifications for a specific role, ordered by created_at descending"""
        try:
            # Query notifications where the user's role is in the target_roles array
            # Using .any() to check if the role value exists in the array
            notifications = db.query(Notification).filter(
                Notification.target_roles.any(user_role.value)
            ).order_by(desc(Notification.created_at)).offset(skip).limit(limit).all()
            
            return notifications
        except Exception as e:
            logger.error(f"Error getting notifications for role {user_role.value}: {e}")
            raise

