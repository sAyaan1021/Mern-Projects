from pydantic import BaseModel, ConfigDict, HttpUrl
from typing import Optional
from datetime import date, datetime
from uuid import UUID


class SchemeBase(BaseModel):
    """Base schema for BeneficiaryScheme"""
    title: str
    description: str
    short_description: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    eligibility_criteria: Optional[str] = None
    benefits: Optional[str] = None
    application_process: Optional[str] = None
    required_documents: Optional[str] = None
    contact_information: Optional[str] = None
    official_website: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    category: Optional[str] = None
    scheme_code: Optional[str] = None
    is_featured: Optional[bool] = False


class SchemeCreate(BaseModel):
    """Schema for creating a BeneficiaryScheme"""
    title: str
    description: str
    short_description: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    eligibility_criteria: Optional[str] = None
    benefits: Optional[str] = None
    application_process: Optional[str] = None
    required_documents: Optional[str] = None
    contact_information: Optional[str] = None
    official_website: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    category: Optional[str] = None
    scheme_code: Optional[str] = None
    is_featured: Optional[bool] = False


class SchemeUpdate(BaseModel):
    """Schema for updating a BeneficiaryScheme"""
    title: Optional[str] = None
    description: Optional[str] = None
    short_description: Optional[str] = None
    state: Optional[str] = None
    district: Optional[str] = None
    eligibility_criteria: Optional[str] = None
    benefits: Optional[str] = None
    application_process: Optional[str] = None
    required_documents: Optional[str] = None
    contact_information: Optional[str] = None
    official_website: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    category: Optional[str] = None
    scheme_code: Optional[str] = None
    is_active: Optional[bool] = None
    is_featured: Optional[bool] = None


class SchemeResponse(SchemeBase):
    """Schema for BeneficiaryScheme response"""
    id: int
    is_active: bool
    is_featured: bool
    level: str
    created_by_user_id: UUID
    created_at: datetime
    updated_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class SchemeSummary(BaseModel):
    """Summary schema for BeneficiaryScheme (for lists)"""
    id: int
    title: str
    short_description: Optional[str] = None
    state: Optional[str] = None
    category: Optional[str] = None
    level: str
    is_active: bool
    is_featured: bool
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    
    model_config = ConfigDict(from_attributes=True)

