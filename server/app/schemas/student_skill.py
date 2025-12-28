from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime


class StudentSkillBase(BaseModel):
    """Base schema for Student Skill"""
    name: str = Field(..., min_length=1, max_length=100)
    sub_category: str = Field(..., min_length=1, max_length=100)
    proficiency: float = Field(..., ge=0, le=100)  # Between 0 and 100


class StudentSkillCreate(StudentSkillBase):
    """Schema for creating a Student Skill"""
    pass


class StudentSkillUpdate(BaseModel):
    """Schema for updating a Student Skill"""
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    sub_category: Optional[str] = Field(None, min_length=1, max_length=100)
    proficiency: Optional[float] = Field(None, ge=0, le=100)


class StudentSkillResponse(StudentSkillBase):
    """Schema for Student Skill response"""
    id: int
    student_id: int
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)



