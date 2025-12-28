from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime, date


class AcademicYearBase(BaseModel):
    """Base schema for AcademicYear"""
    name: str
    class_name: str
    start_date: date
    end_date: date
    institute_id: int


class AcademicYearCreate(BaseModel):
    """Schema for creating an AcademicYear"""
    name: str
    class_name: str
    start_date: date
    end_date: date
    is_current: bool = False


class AcademicYearUpdate(BaseModel):
    """Schema for updating an AcademicYear"""
    name: Optional[str] = None
    class_name: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    is_current: Optional[bool] = None
    is_active: Optional[bool] = None


class AcademicYearResponse(AcademicYearBase):
    """Schema for AcademicYear response"""
    id: int
    is_current: bool
    is_active: bool
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class AcademicYearSummary(BaseModel):
    """Summary schema for AcademicYear (for lists)"""
    id: int
    name: str
    class_name: str
    start_date: date
    end_date: date
    is_current: bool
    is_active: bool
    
    model_config = ConfigDict(from_attributes=True)



