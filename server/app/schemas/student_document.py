from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime
from uuid import UUID


class StudentDocumentBase(BaseModel):
    """Base schema for StudentDocument"""
    name: str
    description: Optional[str] = None
    is_public: bool = False


class StudentDocumentCreate(StudentDocumentBase):
    """Schema for creating a StudentDocument"""
    pass


class StudentDocumentResponse(StudentDocumentBase):
    """Schema for StudentDocument response"""
    id: int
    file_url: str
    file_type: Optional[str] = None
    file_size: Optional[str] = None
    student_id: int
    user_id: UUID
    uploaded_by_user_id: UUID
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class StudentDocumentSummary(BaseModel):
    """Summary schema for StudentDocument (for lists)"""
    id: int
    name: str
    description: Optional[str] = None
    file_url: str
    file_type: Optional[str] = None
    file_size: Optional[str] = None
    is_public: bool
    uploaded_by_user_id: UUID
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)

