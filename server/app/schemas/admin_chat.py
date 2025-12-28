from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class AdminChatMessageCreate(BaseModel):
    """Schema for creating a chat message"""
    receiver_admin_id: int
    message: str


class AdminChatMessageResponse(BaseModel):
    """Schema for chat message response"""
    id: int
    message: str
    sender_admin_id: int
    receiver_admin_id: int
    is_read: bool
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class LastMessageInfo(BaseModel):
    """Schema for last message information"""
    id: Optional[int] = None
    message: Optional[str] = None
    created_at: Optional[datetime] = None
    is_read: Optional[bool] = None
    sender_admin_id: Optional[int] = None


class AdminWithLastMessage(BaseModel):
    """Schema for admin with last message info"""
    id: int
    admin_id: str
    first_name: str
    last_name: str
    email: str
    state: str
    district: Optional[str] = None
    is_super_admin: bool
    last_message: Optional[LastMessageInfo] = None
    
    model_config = ConfigDict(from_attributes=True)


class AdminListResponse(BaseModel):
    """Schema for list of admins with last messages"""
    admins: list[AdminWithLastMessage]
    total: int

