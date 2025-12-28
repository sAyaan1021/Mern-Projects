from sqlalchemy import Column, String, Integer, ForeignKey, Date, Boolean
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class AcademicYear(BaseModel):
    """Academic Year/Class model to track academic sessions"""
    __tablename__ = "academic_years"
    
    name = Column(String(100), nullable=False, index=True)  # e.g., "2024-2025", "2023-2024"
    class_name = Column(String(50), nullable=False, index=True)  # e.g., "10th", "12th", "1st Year"
    start_date = Column(Date, nullable=False)
    end_date = Column(Date, nullable=False)
    is_current = Column(Boolean, default=False, nullable=False, index=True)  # Current academic year
    is_active = Column(Boolean, default=True, nullable=False)
    
    # Relationships
    institute_id = Column(Integer, ForeignKey("institutes.id"), nullable=False, index=True)
    institute = relationship("Institute", back_populates="academic_years")
    
    # Relationship to marks
    student_marks = relationship("StudentMarks", back_populates="academic_year", cascade="all, delete-orphan")
    # Relationship to attendance
    attendance = relationship("StudentAttendance", back_populates="academic_year", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<AcademicYear(id={self.id}, name='{self.name}', class_name='{self.class_name}')>"

