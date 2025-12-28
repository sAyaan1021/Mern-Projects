from sqlalchemy.orm import Session
from sqlalchemy import or_, desc, func
from typing import List, Optional
from datetime import datetime
from app.models.admin_chat import AdminChatMessage
from app.models.admin import Admin
from app.schemas.admin_chat import AdminChatMessageCreate, AdminWithLastMessage, LastMessageInfo
from loguru import logger


class AdminChatService:
    """Service layer for admin chat operations"""
    
    @staticmethod
    def send_message(
        db: Session,
        sender_admin_id: int,
        message_data: AdminChatMessageCreate
    ) -> AdminChatMessage:
        """Send a message from sender to receiver"""
        try:
            # Verify receiver exists
            receiver = db.query(Admin).filter(Admin.id == message_data.receiver_admin_id).first()
            if not receiver:
                raise ValueError(f"Receiver admin with id {message_data.receiver_admin_id} not found")
            
            # Create message
            db_message = AdminChatMessage(
                sender_admin_id=sender_admin_id,
                receiver_admin_id=message_data.receiver_admin_id,
                message=message_data.message
            )
            db.add(db_message)
            db.commit()
            db.refresh(db_message)
            logger.info(f"Message sent from admin {sender_admin_id} to admin {message_data.receiver_admin_id}")
            return db_message
        except Exception as e:
            db.rollback()
            logger.error(f"Error sending message: {e}")
            raise
    
    @staticmethod
    def get_conversation(
        db: Session,
        admin1_id: int,
        admin2_id: int,
        skip: int = 0,
        limit: int = 50
    ) -> List[AdminChatMessage]:
        """Get all messages between two admins"""
        try:
            messages = db.query(AdminChatMessage).filter(
                or_(
                    (AdminChatMessage.sender_admin_id == admin1_id) & (AdminChatMessage.receiver_admin_id == admin2_id),
                    (AdminChatMessage.sender_admin_id == admin2_id) & (AdminChatMessage.receiver_admin_id == admin1_id)
                )
            ).order_by(desc(AdminChatMessage.created_at)).offset(skip).limit(limit).all()
            
            return messages
        except Exception as e:
            logger.error(f"Error getting conversation: {e}")
            raise
    
    @staticmethod
    def get_super_admin_id(db: Session) -> Optional[int]:
        """Get the super admin ID"""
        super_admin = db.query(Admin).filter(Admin.is_super_admin == True).first()
        return super_admin.id if super_admin else None
    
    @staticmethod
    def get_all_admins_with_last_message(
        db: Session,
        current_admin_id: int
    ) -> List[AdminWithLastMessage]:
        """Get all admins (excluding super admins) with their last message, ordered by latest message"""
        try:
            # Get all non-super-admin admins
            all_admins = db.query(Admin).filter(
                Admin.is_super_admin == False,
                Admin.id != current_admin_id
            ).all()
            
            result = []
            
            for admin in all_admins:
                # Get the last message between current admin and this admin
                last_message = db.query(AdminChatMessage).filter(
                    or_(
                        (AdminChatMessage.sender_admin_id == current_admin_id) & (AdminChatMessage.receiver_admin_id == admin.id),
                        (AdminChatMessage.sender_admin_id == admin.id) & (AdminChatMessage.receiver_admin_id == current_admin_id)
                    )
                ).order_by(desc(AdminChatMessage.created_at)).first()
                
                # Build last message info
                last_message_info = None
                if last_message:
                    last_message_info = LastMessageInfo(
                        id=last_message.id,
                        message=last_message.message,
                        created_at=last_message.created_at,
                        is_read=last_message.is_read,
                        sender_admin_id=last_message.sender_admin_id
                    )
                
                # Build admin with last message
                admin_with_message = AdminWithLastMessage(
                    id=admin.id,
                    admin_id=admin.admin_id,
                    first_name=admin.first_name,
                    last_name=admin.last_name,
                    email=admin.email,
                    state=admin.state,
                    district=admin.district,
                    is_super_admin=admin.is_super_admin,
                    last_message=last_message_info
                )
                result.append(admin_with_message)
            
            # Sort by last message created_at (most recent first), then by admin name if no message
            # Use a tuple with a sentinel value for None to ensure proper sorting
            result.sort(
                key=lambda x: (
                    x.last_message.created_at if x.last_message and x.last_message.created_at else datetime.min,
                    f"{x.first_name} {x.last_name}"
                ),
                reverse=True
            )
            
            return result
        except Exception as e:
            logger.error(f"Error getting admins with last message: {e}")
            raise
    
    @staticmethod
    def mark_messages_as_read(
        db: Session,
        receiver_admin_id: int,
        sender_admin_id: int
    ) -> int:
        """Mark all messages from sender to receiver as read"""
        try:
            updated = db.query(AdminChatMessage).filter(
                AdminChatMessage.sender_admin_id == sender_admin_id,
                AdminChatMessage.receiver_admin_id == receiver_admin_id,
                AdminChatMessage.is_read == False
            ).update({"is_read": True})
            db.commit()
            logger.info(f"Marked {updated} messages as read from admin {sender_admin_id} to admin {receiver_admin_id}")
            return updated
        except Exception as e:
            db.rollback()
            logger.error(f"Error marking messages as read: {e}")
            raise

