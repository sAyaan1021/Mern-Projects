from sqlalchemy import Column, String, Integer, Boolean, Date, Text, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class BeneficiaryScheme(BaseModel):
    """Beneficiary Scheme model for state and national level schemes"""
    __tablename__ = "beneficiary_schemes"
    
    # Basic Information
    title = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=False)
    short_description = Column(String(500), nullable=True)
    
    # Location Information
    state = Column(String(100), nullable=True, index=True)  # null for national schemes
    district = Column(String(100), nullable=True, index=True)
    
    # Scheme Details
    eligibility_criteria = Column(Text, nullable=True)
    benefits = Column(Text, nullable=True)
    application_process = Column(Text, nullable=True)
    required_documents = Column(Text, nullable=True)
    contact_information = Column(Text, nullable=True)
    official_website = Column(String(500), nullable=True)
    
    # Dates
    start_date = Column(Date, nullable=True, index=True)
    end_date = Column(Date, nullable=True, index=True)
    
    # Categorization
    category = Column(String(100), nullable=True, index=True)  # e.g., "Scholarship", "Certificate", etc.
    scheme_code = Column(String(100), unique=True, nullable=True, index=True)
    
    # Status Flags
    is_active = Column(Boolean, default=True, nullable=False, index=True)
    is_featured = Column(Boolean, default=False, nullable=False, index=True)
    
    # Creator Information
    created_by_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)
    level = Column(String(20), nullable=False, index=True)  # "state" or "national"
    
    # Relationships
    created_by_user = relationship("User", backref="created_schemes")
    
    def __repr__(self):
        level_str = "National" if self.level == "national" else f"State ({self.state})"
        return f"<BeneficiaryScheme(id={self.id}, title='{self.title}', level='{level_str}', category='{self.category}')>"



