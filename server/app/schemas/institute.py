from pydantic import BaseModel, EmailStr, ConfigDict
from typing import Optional, Literal, List
from datetime import datetime
from uuid import UUID


class InstituteBase(BaseModel):
    """Base schema for Institute"""
    name: str
    code: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    district: str
    state: str
    pincode: Optional[str] = None
    institute_type: Literal["School", "College"]
    affiliation_number: Optional[str] = None
    establishment_year: Optional[int] = None
    user_id: UUID


class InstituteCreate(BaseModel):
    """Schema for creating an Institute (user_id will be set automatically)"""
    name: str
    code: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    district: str
    state: str
    pincode: Optional[str] = None
    institute_type: Literal["School", "College"]
    affiliation_number: Optional[str] = None
    establishment_year: Optional[int] = None


class InstituteCreateByAdmin(BaseModel):
    """Schema for creating an Institute by Admin (state is automatically inferred from admin account)"""
    name: str
    code: str
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    district: str
    pincode: Optional[str] = None
    institute_type: Literal["School", "College"]
    affiliation_number: Optional[str] = None
    establishment_year: Optional[int] = None


class InstituteUpdate(BaseModel):
    """Schema for updating an Institute"""
    name: Optional[str] = None
    code: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    address: Optional[str] = None
    district: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    institute_type: Optional[Literal["School", "College"]] = None
    affiliation_number: Optional[str] = None
    establishment_year: Optional[int] = None
    user_id: Optional[UUID] = None
    is_active: Optional[bool] = None


class InstituteResponse(InstituteBase):
    """Schema for Institute response with rollup fields"""
    id: int
    total_students: int
    active_students: int
    total_students_aggregate_marks: float
    average_students_aggregate_marks: float
    total_students_aggregate_attendance: float
    average_students_aggregate_attendance: float
    total_teachers_enrolled: int
    active_teachers: int
    average_teacher_experience: float
    total_passed_students: int
    pass_percentage: float
    user_id: UUID
    is_active: bool
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class InstituteSummary(BaseModel):
    """Summary schema for Institute (for lists)"""
    id: int
    code: str
    name: str
    district: str
    state: str
    total_students: int
    total_teachers_enrolled: int
    average_students_aggregate_marks: float
    average_students_aggregate_attendance: float
    user_id: UUID
    is_active: bool
    
    model_config = ConfigDict(from_attributes=True)


class InstituteListResponse(BaseModel):
    """Schema for paginated list of institutes"""
    institutes: List[InstituteResponse]
    total: int
    skip: int
    limit: int


class InstituteRollupUpdate(BaseModel):
    """Schema for updating rollup fields (usually done by system)"""
    total_students: Optional[int] = None
    active_students: Optional[int] = None
    total_students_aggregate_marks: Optional[float] = None
    average_students_aggregate_marks: Optional[float] = None
    total_students_aggregate_attendance: Optional[float] = None
    average_students_aggregate_attendance: Optional[float] = None
    total_teachers_enrolled: Optional[int] = None
    active_teachers: Optional[int] = None
    average_teacher_experience: Optional[float] = None
    total_passed_students: Optional[int] = None
    pass_percentage: Optional[float] = None

