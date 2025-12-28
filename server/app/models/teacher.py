from sqlalchemy import Column, String, Integer, Float, ForeignKey, Date, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class Teacher(BaseModel):
    """Teacher model with teacher-related information and student mappings"""
    __tablename__ = "teachers"
    
    # Basic Information
    first_name = Column(String(100), nullable=False)
    last_name = Column(String(100), nullable=False)
    email = Column(String(255), unique=True, nullable=False, index=True)
    phone = Column(String(20), nullable=True)
    date_of_birth = Column(Date, nullable=True)
    gender = Column(String(10), nullable=True)  # M, F, Other
    address = Column(String(500), nullable=True)
    
    # Professional Information
    employee_id = Column(String(50), unique=True, nullable=False, index=True)
    joining_date = Column(Date, nullable=True)
    qualification = Column(String(200), nullable=True)  # e.g., "M.Sc. Mathematics"
    specialization = Column(String(200), nullable=True)  # Subject specialization
    experience_years = Column(Integer, default=0, nullable=False)
    
    # Teacher-specific Fields
    department = Column(String(100), nullable=True)
    designation = Column(String(100), nullable=True)  # e.g., "Senior Teacher", "Head of Department"
    salary = Column(Float, nullable=True)
    aadhar_number = Column(String(20), unique=True, nullable=True, index=True)
    pan_number = Column(String(20), unique=True, nullable=True, index=True)
    is_active = Column(Boolean, default=True, nullable=False)
    
    # Statistics (can be calculated or stored)
    total_students = Column(Integer, default=0, nullable=False)  # Count of assigned students
    average_student_attendance = Column(Float, default=0.0, nullable=False)  # Average across all students
    average_student_marks = Column(Float, default=0.0, nullable=False)  # Average across all students
    
    # User Authentication Relationship
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), unique=True, nullable=False, index=True)
    
    # Relationships
    institute_id = Column(Integer, ForeignKey("institutes.id"), nullable=False)
    
    # Relationships
    user = relationship("User", backref="teacher")
    students = relationship("Student", foreign_keys="Student.teacher_id", back_populates="teacher", cascade="all, delete-orphan")
    class_students = relationship("Student", foreign_keys="Student.class_teacher_id")
    institute = relationship("Institute", back_populates="teachers")
    entered_marks = relationship("StudentMarks", back_populates="teacher")
    marked_attendance = relationship("StudentAttendance", back_populates="teacher")
    
    def __repr__(self):
        return f"<Teacher(id={self.id}, employee_id='{self.employee_id}', name='{self.first_name} {self.last_name}')>"

