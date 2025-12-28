from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional
from datetime import datetime, date
from uuid import UUID


class StudentBase(BaseModel):
    """Base schema for Student"""
    first_name: str
    last_name: str
    email: EmailStr
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    enrollment_number: str
    admission_date: Optional[date] = None
    current_class: Optional[str] = None
    roll_number: Optional[str] = None
    parent_name: Optional[str] = None
    parent_phone: Optional[str] = None
    parent_email: Optional[EmailStr] = None
    blood_group: Optional[str] = None
    aadhar_number: Optional[str] = None
    user_id: UUID
    teacher_id: Optional[int] = None
    class_teacher_id: Optional[int] = None
    institute_id: int


class StudentCreate(BaseModel):
    """Schema for creating a Student (user_id will be set automatically)"""
    first_name: str
    last_name: str
    email: EmailStr
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    enrollment_number: str
    admission_date: Optional[date] = None
    current_class: Optional[str] = None
    roll_number: Optional[str] = None
    parent_name: Optional[str] = None
    parent_phone: Optional[str] = None
    parent_email: Optional[EmailStr] = None
    blood_group: Optional[str] = None
    aadhar_number: Optional[str] = None
    class_teacher_id: Optional[int] = None  # ID of the class teacher
    # teacher_id and institute_id will be set automatically from the creating teacher


class StudentUpdate(BaseModel):
    """Schema for updating a Student"""
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    date_of_birth: Optional[date] = None
    gender: Optional[str] = None
    address: Optional[str] = None
    admission_date: Optional[date] = None
    current_class: Optional[str] = None
    roll_number: Optional[str] = None
    aggregate_attendance: Optional[float] = None
    aggregate_marks: Optional[float] = None
    total_subjects: Optional[int] = None
    passed_subjects: Optional[int] = None
    parent_name: Optional[str] = None
    parent_phone: Optional[str] = None
    parent_email: Optional[EmailStr] = None
    blood_group: Optional[str] = None
    aadhar_number: Optional[str] = None
    user_id: Optional[UUID] = None
    teacher_id: Optional[int] = None
    class_teacher_id: Optional[int] = None
    institute_id: Optional[int] = None
    is_active: Optional[bool] = None


class StudentResponse(StudentBase):
    """Schema for Student response"""
    id: int
    aggregate_attendance: float
    aggregate_marks: float
    total_subjects: int
    passed_subjects: int
    user_id: UUID
    is_active: bool
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class StudentSummary(BaseModel):
    """Summary schema for Student (for lists)"""
    id: int
    enrollment_number: str
    first_name: str
    last_name: str
    email: EmailStr
    current_class: Optional[str] = None
    aggregate_attendance: float
    aggregate_marks: float
    user_id: UUID
    is_active: bool
    teacher_id: Optional[int] = None
    class_teacher_id: Optional[int] = None
    institute_id: int
    
    model_config = ConfigDict(from_attributes=True)

