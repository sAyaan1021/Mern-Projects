from sqlalchemy import Column, String, Integer, Float, ForeignKey
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class StudentSkill(BaseModel):
    """Student skill model for technical skills section"""
    __tablename__ = "student_skills"
    
    # Skill Information
    name = Column(String(100), nullable=False)
    sub_category = Column(String(100), nullable=False)  # e.g., "Programming", "Web Development", "AI/ML"
    proficiency = Column(Float, nullable=False)  # Percentage (0-100)
    
    # Foreign Key to Student
    student_id = Column(Integer, ForeignKey("students.id", ondelete="CASCADE"), nullable=False, index=True)
    
    # Relationships
    student = relationship("Student", backref="skills")
    
    def __repr__(self):
        return f"<StudentSkill(id={self.id}, name='{self.name}', proficiency={self.proficiency}%)>"



