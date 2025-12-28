from sqlalchemy import Column, String, Integer, Float, ForeignKey, Date, Boolean, Text, UniqueConstraint
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class StudentAttendance(BaseModel):
    """Student Attendance model for storing date-wise attendance records"""
    __tablename__ = "student_attendance"
    
    # Attendance Information
    attendance_date = Column(Date, nullable=False, index=True)  # Date of attendance
    status = Column(String(20), nullable=False)  # "Present", "Absent", "Late", "Excused"
    is_present = Column(Boolean, default=True, nullable=False)  # Calculated from status (Present/Late/Excused = True, Absent = False)
    remarks = Column(Text, nullable=True)  # Teacher remarks
    
    # Optional: Subject-wise attendance (null for general/class-level attendance)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=True, index=True)
    
    # Relationships
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False, index=True)
    academic_year_id = Column(Integer, ForeignKey("academic_years.id"), nullable=False, index=True)
    teacher_id = Column(Integer, ForeignKey("teachers.id"), nullable=True, index=True)  # Teacher who marked attendance
    institute_id = Column(Integer, ForeignKey("institutes.id"), nullable=False, index=True)
    
    # Relationships
    student = relationship("Student", back_populates="attendance")
    subject = relationship("Subject", back_populates="attendance")
    academic_year = relationship("AcademicYear", back_populates="attendance")
    teacher = relationship("Teacher", back_populates="marked_attendance")
    institute = relationship("Institute", back_populates="student_attendance")
    
    # Composite unique constraint to prevent duplicate entries
    # Same student cannot be marked twice on same date for same subject
    __table_args__ = (
        UniqueConstraint('student_id', 'attendance_date', 'subject_id', 
                        name='unique_student_date_subject_attendance'),
    )
    
    def __repr__(self):
        return f"<StudentAttendance(id={self.id}, student_id={self.student_id}, date={self.attendance_date}, status='{self.status}')>"



