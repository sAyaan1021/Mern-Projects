from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime


class ExamTypeBase(BaseModel):
    """Base schema for ExamType"""
    name: str
    code: Optional[str] = None
    weightage: float = 1.0
    max_marks: Optional[int] = None
    institute_id: int


class ExamTypeCreate(BaseModel):
    """Schema for creating an ExamType"""
    name: str
    code: Optional[str] = None
    weightage: float = 1.0
    max_marks: Optional[int] = None


class ExamTypeUpdate(BaseModel):
    """Schema for updating an ExamType"""
    name: Optional[str] = None
    code: Optional[str] = None
    weightage: Optional[float] = None
    max_marks: Optional[int] = None
    is_active: Optional[bool] = None


class ExamTypeResponse(ExamTypeBase):
    """Schema for ExamType response"""
    id: int
    is_active: bool
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class ExamTypeSummary(BaseModel):
    """Summary schema for ExamType (for lists)"""
    id: int
    name: str
    code: Optional[str] = None
    weightage: float
    max_marks: Optional[int] = None
    is_active: bool
    
    model_config = ConfigDict(from_attributes=True)



