from sqlalchemy import Column, String, Integer, Float, ForeignKey, Date, Boolean, Text, UniqueConstraint
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class StudentMarks(BaseModel):
    """Student Marks model for storing class-wise, subject-wise marks"""
    __tablename__ = "student_marks"
    
    # Marks Information
    marks_obtained = Column(Float, nullable=False)  # Marks obtained by student
    max_marks = Column(Float, nullable=False)  # Maximum marks for this exam
    percentage = Column(Float, nullable=False)  # Calculated percentage
    grade = Column(String(10), nullable=True)  # e.g., "A+", "B", "C"
    is_pass = Column(Boolean, default=True, nullable=False)  # Pass/Fail status
    remarks = Column(Text, nullable=True)  # Teacher remarks
    
    # Exam Date
    exam_date = Column(Date, nullable=True)
    
    # Relationships
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=False, index=True)
    academic_year_id = Column(Integer, ForeignKey("academic_years.id"), nullable=False, index=True)
    exam_type_id = Column(Integer, ForeignKey("exam_types.id"), nullable=False, index=True)
    teacher_id = Column(Integer, ForeignKey("teachers.id"), nullable=True, index=True)  # Teacher who entered marks
    institute_id = Column(Integer, ForeignKey("institutes.id"), nullable=False, index=True)
    
    # Relationships
    student = relationship("Student", back_populates="marks")
    subject = relationship("Subject", back_populates="student_marks")
    academic_year = relationship("AcademicYear", back_populates="student_marks")
    exam_type = relationship("ExamType", back_populates="student_marks")
    teacher = relationship("Teacher", back_populates="entered_marks")
    institute = relationship("Institute", back_populates="student_marks")
    
    # Composite unique constraint to prevent duplicate entries
    __table_args__ = (
        UniqueConstraint('student_id', 'subject_id', 'academic_year_id', 'exam_type_id', 
                        name='unique_student_subject_year_exam'),
    )
    
    def __repr__(self):
        return f"<StudentMarks(id={self.id}, student_id={self.student_id}, subject_id={self.subject_id}, marks={self.marks_obtained}/{self.max_marks})>"



