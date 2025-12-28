from pydantic import BaseModel, ConfigDict, Field
from typing import List
from datetime import datetime
from uuid import UUID
from app.models.user import UserRole
from app.models.notification import PriorityLevel


class NotificationCreate(BaseModel):
    """Schema for creating a notification"""
    title: str = Field(..., min_length=1, max_length=255, description="Notification title")
    message: str = Field(..., min_length=1, description="Notification message content")
    target_roles: List[UserRole] = Field(..., min_items=1, description="Array of roles that should receive this notification")
    priority_level: PriorityLevel = Field(default=PriorityLevel.MEDIUM, description="Priority level of the notification")


class NotificationResponse(BaseModel):
    """Schema for notification response"""
    id: int
    title: str
    message: str
    priority_level: str
    target_roles: List[str]
    sender_id: UUID
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class RoleInfo(BaseModel):
    """Schema for role information"""
    value: str
    label: str
    level: int


class RolesResponse(BaseModel):
    """Schema for available roles response"""
    roles: List[RoleInfo]

