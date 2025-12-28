from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime
from uuid import UUID
from app.models.user import UserRole


class UserBase(BaseModel):
    """Base schema for User"""
    username: str
    email: EmailStr
    role: UserRole


class UserCreate(UserBase):
    """Schema for creating a User"""
    password: str


class UserUpdate(BaseModel):
    """Schema for updating a User"""
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    password: Optional[str] = None
    is_active: Optional[bool] = None
    is_verified: Optional[bool] = None
    is_superuser: Optional[bool] = None
    role: Optional[UserRole] = None


class UserResponse(UserBase):
    """Schema for User response"""
    id: UUID
    is_active: bool
    is_verified: bool
    is_superuser: bool
    created_at: datetime
    updated_at: datetime
    last_login: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)


class UserSummary(BaseModel):
    """Summary schema for User (for lists)"""
    id: UUID
    username: str
    email: EmailStr
    role: UserRole
    is_active: bool
    is_verified: bool
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class UserLogin(BaseModel):
    """Schema for user login"""
    username: Optional[str] = None
    email: Optional[EmailStr] = None
    password: str


class UserPasswordReset(BaseModel):
    """Schema for password reset request"""
    email: EmailStr


class UserPasswordResetConfirm(BaseModel):
    """Schema for password reset confirmation"""
    token: str
    new_password: str


class UserEmailVerification(BaseModel):
    """Schema for email verification"""
    token: str


class UserChangePassword(BaseModel):
    """Schema for changing password"""
    current_password: str
    new_password: str




