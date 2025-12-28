from sqlalchemy import Column, String, Integer, Float, ForeignKey, Date, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class Student(BaseModel):
    """Student model with all student-related information"""
    __tablename__ = "students"
    
    # Basic Information
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    phone = Column(String(20), nullable=True)
    date_of_birth = Column(Date, nullable=True)
    gender = Column(String(10), nullable=True)  # M, F, Other
    address = Column(String(500), nullable=True)
    
    # Academic Information
    enrollment_number = Column(String(50), unique=True, nullable=False, index=True)
    admission_date = Column(Date, nullable=True)
    current_class = Column(String(50), nullable=True)  # e.g., "10th", "12th"
    roll_number = Column(String(50), nullable=True)
    
    # Aggregate Fields
    aggregate_attendance = Column(Float, default=0.0, nullable=False)  # Percentage
    aggregate_marks = Column(Float, default=0.0, nullable=False)  # Percentage or total marks
    total_subjects = Column(Integer, default=0, nullable=False)
    passed_subjects = Column(Integer, default=0, nullable=False)
    
    # Additional Student Fields
    parent_name = Column(String(200), nullable=True)
    parent_phone = Column(String(20), nullable=True)
    parent_email = Column(String(255), nullable=True)
    blood_group = Column(String(10), nullable=True)
    aadhar_number = Column(String(20), unique=True, nullable=True, index=True)
    is_active = Column(Boolean, default=True, nullable=False)
    
    # User Authentication Relationship
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), unique=True, nullable=False, index=True)
    
    # Relationships
    teacher_id = Column(Integer, ForeignKey("teachers.id"), nullable=True)
    class_teacher_id = Column(Integer, ForeignKey("teachers.id"), nullable=True, index=True)
    institute_id = Column(Integer, ForeignKey("institutes.id"), nullable=False)
    
    # Relationships
    user = relationship("User", backref="student")
    teacher = relationship("Teacher", foreign_keys=[teacher_id], back_populates="students")
    class_teacher = relationship("Teacher", foreign_keys=[class_teacher_id])
    institute = relationship("Institute", back_populates="students")
    marks = relationship("StudentMarks", back_populates="student", cascade="all, delete-orphan")
    attendance = relationship("StudentAttendance", back_populates="student", cascade="all, delete-orphan")
    
    def __repr__(self):
        return f"<Student(id={self.id}, enrollment_number='{self.enrollment_number}', name='{self.first_name} {self.last_name}')>"

