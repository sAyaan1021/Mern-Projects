from sqlalchemy import Column, String, Integer, ForeignKey, Date, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class Admin(BaseModel):
    """Admin model associated with a state and admin details"""
    __tablename__ = "admins"
    
    # Basic Information
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    phone = Column(String(20), nullable=True)
    date_of_birth = Column(Date, nullable=True)
    gender = Column(String(10), nullable=True)  # M, F, Other
    address = Column(String(500), nullable=True)
    
    # Admin Information
    admin_id = Column(String(50), unique=True, nullable=False, index=True)
    designation = Column(String(100), nullable=True)  # e.g., "State Admin", "District Admin"
    department = Column(String(100), nullable=True)
    joining_date = Column(Date, nullable=True)
    
    # State Association
    state = Column(String(100), nullable=False, index=True)  # State this admin is responsible for
    district = Column(String(100), nullable=True, index=True)  # Optional: specific district
    
    # Admin-specific Fields
    aadhar_number = Column(String(20), unique=True, nullable=True, index=True)
    pan_number = Column(String(20), unique=True, nullable=True, index=True)
    is_active = Column(Boolean, default=True, nullable=False)
    is_super_admin = Column(Boolean, default=False, nullable=False)  # Flag for super admin role
    
    # User Authentication Relationship
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), unique=True, nullable=False, index=True)
    
    # Statistics (can track institutes under this admin's state)
    total_institutes_managed = Column(Integer, default=0, nullable=False)
    
    # Relationships
    user = relationship("User", backref="admin")
    
    def __repr__(self):
        admin_type = "Super Admin" if self.is_super_admin else "Admin"
        return f"<Admin(id={self.id}, admin_id='{self.admin_id}', name='{self.first_name} {self.last_name}', state='{self.state}', type='{admin_type}')>"

