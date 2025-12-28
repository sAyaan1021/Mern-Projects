from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime, date
from uuid import UUID


class TeacherBase(BaseModel):
    """Base schema for Teacher"""
    first_name: str
    last_name: str
    email: EmailStr
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    employee_id: str
    joining_date: Optional[date] = None
    qualification: Optional[str] = None
    specialization: Optional[str] = None
    experience_years: int = 0
    department: Optional[str] = None
    designation: Optional[str] = None
    salary: Optional[float] = None
    aadhar_number: Optional[str] = None
    pan_number: Optional[str] = None
    user_id: UUID
    institute_id: int


class TeacherCreate(BaseModel):
    """Schema for creating a Teacher (user_id will be set automatically)"""
    first_name: str
    last_name: str
    email: EmailStr
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    employee_id: str
    joining_date: Optional[date] = None
    qualification: Optional[str] = None
    specialization: Optional[str] = None
    experience_years: int = 0
    department: Optional[str] = None
    designation: Optional[str] = None
    salary: Optional[float] = None
    aadhar_number: Optional[str] = None
    pan_number: Optional[str] = None
    # institute_id will be set automatically from the creating institute


class TeacherUpdate(BaseModel):
    """Schema for updating a Teacher"""
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    joining_date: Optional[date] = None
    qualification: Optional[str] = None
    specialization: Optional[str] = None
    experience_years: Optional[int] = None
    department: Optional[str] = None
    designation: Optional[str] = None
    salary: Optional[float] = None
    aadhar_number: Optional[str] = None
    pan_number: Optional[str] = None
    user_id: Optional[UUID] = None
    institute_id: Optional[int] = None
    is_active: Optional[bool] = None


class TeacherResponse(TeacherBase):
    """Schema for Teacher response"""
    id: int
    total_students: int
    average_student_attendance: float
    average_student_marks: float
    user_id: UUID
    is_active: bool
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class TeacherSummary(BaseModel):
    """Summary schema for Teacher (for lists)"""
    id: int
    employee_id: str
    first_name: str
    last_name: str
    email: EmailStr
    specialization: Optional[str] = None
    experience_years: int
    total_students: int
    user_id: UUID
    is_active: bool
    institute_id: int
    
    model_config = ConfigDict(from_attributes=True)

