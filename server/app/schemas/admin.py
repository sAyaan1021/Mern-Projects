from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime, date
from uuid import UUID


class AdminBase(BaseModel):
    """Base schema for Admin"""
    first_name: str
    last_name: str
    email: EmailStr
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    admin_id: str
    designation: Optional[str] = None
    department: Optional[str] = None
    joining_date: Optional[date] = None
    state: str
    district: Optional[str] = None
    aadhar_number: Optional[str] = None
    pan_number: Optional[str] = None
    is_super_admin: bool = False
    user_id: UUID


class AdminCreate(BaseModel):
    """Schema for creating an Admin (user_id will be set automatically)"""
    first_name: str
    last_name: str
    email: EmailStr
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    admin_id: str
    designation: Optional[str] = None
    department: Optional[str] = None
    joining_date: Optional[date] = None
    state: str
    district: Optional[str] = None
    aadhar_number: Optional[str] = None
    pan_number: Optional[str] = None
    is_super_admin: bool = False


class AdminUpdate(BaseModel):
    """Schema for updating an Admin"""
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    designation: Optional[str] = None
    department: Optional[str] = None
    joining_date: Optional[date] = None
    state: Optional[str] = None
    district: Optional[str] = None
    aadhar_number: Optional[str] = None
    pan_number: Optional[str] = None
    user_id: Optional[UUID] = None
    is_active: Optional[bool] = None
    is_super_admin: Optional[bool] = None


class AdminResponse(AdminBase):
    """Schema for Admin response"""
    id: int
    total_institutes_managed: int
    user_id: UUID
    is_active: bool
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class AdminSummary(BaseModel):
    """Summary schema for Admin (for lists)"""
    id: int
    admin_id: str
    first_name: str
    last_name: str
    email: EmailStr
    designation: Optional[str] = None
    state: str
    district: Optional[str] = None
    is_super_admin: bool
    user_id: UUID
    total_institutes_managed: int
    is_active: bool
    
    model_config = ConfigDict(from_attributes=True)

