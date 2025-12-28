from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class SubjectBase(BaseModel):
    """Base schema for Subject"""
    name: str
    code: Optional[str] = None
    description: Optional[str] = None
    max_marks: int = 100
    institute_id: int


class SubjectCreate(BaseModel):
    """Schema for creating a Subject"""
    name: str
    code: Optional[str] = None
    description: Optional[str] = None
    max_marks: int = 100


class SubjectUpdate(BaseModel):
    """Schema for updating a Subject"""
    name: Optional[str] = None
    code: Optional[str] = None
    description: Optional[str] = None
    max_marks: Optional[int] = None
    is_active: Optional[bool] = None


class SubjectResponse(SubjectBase):
    """Schema for Subject response"""
    id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class SubjectSummary(BaseModel):
    """Summary schema for Subject (for lists)"""
    id: int
    name: str
    code: Optional[str] = None
    max_marks: int
    is_active: bool
    
    model_config = ConfigDict(from_attributes=True)



