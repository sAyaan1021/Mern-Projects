from sqlalchemy import Column, String, Integer, Float, Boolean, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class Institute(BaseModel):
    """Institute model with district, state, and rollup aggregate fields"""
    __tablename__ = "institutes"
    
    # Basic Information
    name = Column(String(255), nullable=False, index=True)
    code = Column(String(50), unique=True, nullable=False, index=True)
    email = Column(String(255), unique=True, nullable=True, index=True)
    phone = Column(String(20), nullable=True)
    address = Column(String(500), nullable=True)
    
    # Location Information
    district = Column(String(100), nullable=False, index=True)
    state = Column(String(100), nullable=False, index=True)
    pincode = Column(String(10), nullable=True)
    
    # Institute Details
    institute_type = Column(String(50), nullable=False)  # "School" or "College"
    affiliation_number = Column(String(100), nullable=True)
    establishment_year = Column(Integer, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    
    # Rollup Aggregate Fields - Student Statistics
    total_students = Column(Integer, default=0, nullable=False)
    active_students = Column(Integer, default=0, nullable=False)
    total_students_aggregate_marks = Column(Float, default=0.0, nullable=False)  # Sum of all student marks
    average_students_aggregate_marks = Column(Float, default=0.0, nullable=False)  # Average percentage
    total_students_aggregate_attendance = Column(Float, default=0.0, nullable=False)  # Sum of all attendance
    average_students_aggregate_attendance = Column(Float, default=0.0, nullable=False)  # Average percentage
    
    # Rollup Aggregate Fields - Teacher Statistics
    total_teachers_enrolled = Column(Integer, default=0, nullable=False)
    active_teachers = Column(Integer, default=0, nullable=False)
    average_teacher_experience = Column(Float, default=0.0, nullable=False)  # Average years of experience
    
    # Additional Rollup Fields
    total_passed_students = Column(Integer, default=0, nullable=False)
    pass_percentage = Column(Float, default=0.0, nullable=False)  # Percentage of students who passed
    
    # User Authentication Relationship
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), unique=True, nullable=False, index=True)
    
    # Relationships
    user = relationship("User", backref="institute")
    students = relationship("Student", back_populates="institute", cascade="all, delete-orphan")
    teachers = relationship("Teacher", back_populates="institute", cascade="all, delete-orphan")
    subjects = relationship("Subject", back_populates="institute", cascade="all, delete-orphan")
    academic_years = relationship("AcademicYear", back_populates="institute", cascade="all, delete-orphan")
    exam_types = relationship("ExamType", back_populates="institute", cascade="all, delete-orphan")
    student_marks = relationship("StudentMarks", back_populates="institute", cascade="all, delete-orphan")
    student_attendance = relationship("StudentAttendance", back_populates="institute", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Institute(id={self.id}, code='{self.code}', name='{self.name}', state='{self.state}')>"

