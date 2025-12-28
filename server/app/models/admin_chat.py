from sqlalchemy import Column, String, Integer, ForeignKey, Text, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class AdminChatMessage(BaseModel):
    """Chat message model for communication between super admin and admins"""
    __tablename__ = "admin_chat_messages"
    
    # Message content
    message = Column(Text, nullable=False)
    
    # Sender and receiver (both are admin IDs)
    sender_admin_id = Column(Integer, ForeignKey("admins.id"), nullable=False, index=True)
    receiver_admin_id = Column(Integer, ForeignKey("admins.id"), nullable=False, index=True)
    
    # Read status
    is_read = Column(Boolean, default=False, nullable=False, index=True)
    
    # Relationships
    sender = relationship("Admin", foreign_keys=[sender_admin_id], backref="sent_messages")
    receiver = relationship("Admin", foreign_keys=[receiver_admin_id], backref="received_messages")
    
    def __repr__(self):
        return f"<AdminChatMessage(id={self.id}, sender={self.sender_admin_id}, receiver={self.receiver_admin_id}, created_at={self.created_at})>"

