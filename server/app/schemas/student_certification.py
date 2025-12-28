from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime, date


class StudentCertificationBase(BaseModel):
    """Base schema for Student Certification"""
    title: str = Field(..., min_length=1, max_length=200)
    issuing_organization: str = Field(..., min_length=1, max_length=200)
    issue_date: date
    verification_status: bool = False
    certificate_url: Optional[str] = Field(None, max_length=500)
    credential_id: Optional[str] = Field(None, max_length=100)


class StudentCertificationCreate(StudentCertificationBase):
    """Schema for creating a Student Certification"""
    pass


class StudentCertificationUpdate(BaseModel):
    """Schema for updating a Student Certification"""
    title: Optional[str] = Field(None, min_length=1, max_length=200)
    issuing_organization: Optional[str] = Field(None, min_length=1, max_length=200)
    issue_date: Optional[date] = None
    verification_status: Optional[bool] = None
    certificate_url: Optional[str] = Field(None, max_length=500)
    credential_id: Optional[str] = Field(None, max_length=100)


class StudentCertificationResponse(StudentCertificationBase):
    """Schema for Student Certification response"""
    id: int
    student_id: int
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)



