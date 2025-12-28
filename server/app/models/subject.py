from sqlalchemy import Column, String, Integer, Float, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class Subject(BaseModel):
    """Subject model for defining subjects in the institute"""
    __tablename__ = "subjects"
    
    name = Column(String(100), nullable=False, index=True)  # e.g., "Mathematics", "Physics"
    code = Column(String(20), nullable=True, index=True)  # e.g., "MATH101"
    description = Column(String(500), nullable=True)
    max_marks = Column(Integer, default=100, nullable=False)  # Maximum marks for the subject
    is_active = Column(Boolean, default=True, nullable=False)
    
    # Relationships
    institute_id = Column(Integer, ForeignKey("institutes.id"), nullable=False, index=True)
    institute = relationship("Institute", back_populates="subjects")
    
    # Relationship to marks
    student_marks = relationship("StudentMarks", back_populates="subject", cascade="all, delete-orphan")
    # Relationship to attendance
    attendance = relationship("StudentAttendance", back_populates="subject", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Subject(id={self.id}, name='{self.name}', code='{self.code}')>"

