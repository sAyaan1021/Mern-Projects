from sqlalchemy import Column, String, Integer, Float, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class ExamType(BaseModel):
    """Exam Type model for different types of examinations"""
    __tablename__ = "exam_types"
    
    name = Column(String(100), nullable=False, index=True)  # e.g., "Unit Test 1", "Mid-Term", "Final Exam"
    code = Column(String(20), nullable=True, index=True)  # e.g., "UT1", "MT", "FE"
    weightage = Column(Float, default=1.0, nullable=False)  # Weightage in overall calculation
    max_marks = Column(Integer, nullable=True)  # Maximum marks for this exam type
    is_active = Column(Boolean, default=True, nullable=False)
    
    # Relationships
    institute_id = Column(Integer, ForeignKey("institutes.id"), nullable=False, index=True)
    institute = relationship("Institute", back_populates="exam_types")
    
    # Relationship to marks
    student_marks = relationship("StudentMarks", back_populates="exam_type", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<ExamType(id={self.id}, name='{self.name}', code='{self.code}')>"



