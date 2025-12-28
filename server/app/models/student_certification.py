from sqlalchemy import Column, String, Integer, Date, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class StudentCertification(BaseModel):
    """Student certification model for certifications section"""
    __tablename__ = "student_certifications"
    
    # Certification Information
    title = Column(String(200), nullable=False)
    issuing_organization = Column(String(200), nullable=False)
    issue_date = Column(Date, nullable=False)
    verification_status = Column(Boolean, default=False, nullable=False)  # Verified or not
    certificate_url = Column(String(500), nullable=True)  # Optional URL to certificate
    credential_id = Column(String(100), nullable=True)  # Optional credential ID
    
    # Foreign Key to Student
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Relationships
    student = relationship("Student", backref="certifications")
    
    def __repr__(self):
        return f"<StudentCertification(id={self.id}, title='{self.title}', verified={self.verification_status})>"



