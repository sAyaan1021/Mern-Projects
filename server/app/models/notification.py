from sqlalchemy import Column, String, Text, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID, ARRAY
from sqlalchemy.orm import relationship
from app.models.base import BaseModel
from app.models.user import UserRole
import enum


class PriorityLevel(str, enum.Enum):
    """Priority level enumeration for notifications"""
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    URGENT = "urgent"


class Notification(BaseModel):
    """Notification model for sending messages to users by role"""
    __tablename__ = "notifications"
    
    # Notification content
    title = Column(String(255), nullable=False, index=True)
    message = Column(Text, nullable=False)
    priority_level = Column(Enum(PriorityLevel, native_enum=False, length=20), nullable=False, default=PriorityLevel.MEDIUM, index=True)
    
    # Target roles (array of roles that should receive this notification)
    target_roles = Column(ARRAY(String), nullable=False, index=True)
    
    # Sender information
    sender_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    
    # Relationships
    sender = relationship("User", backref="sent_notifications")
    
    def __repr__(self):
        return f"<Notification(id={self.id}, title='{self.title}', priority={self.priority_level}, target_roles={self.target_roles})>"

