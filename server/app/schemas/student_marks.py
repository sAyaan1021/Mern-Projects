from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime, date
from app.schemas.subject import SubjectSummary
from app.schemas.academic_year import AcademicYearSummary
from app.schemas.exam_type import ExamTypeSummary


class StudentMarksBase(BaseModel):
    """Base schema for StudentMarks"""
    student_id: int
    subject_id: int
    academic_year_id: int
    exam_type_id: int
    marks_obtained: float
    max_marks: float
    exam_date: Optional[date] = None
    remarks: Optional[str] = None


class StudentMarksCreate(BaseModel):
    """Schema for creating StudentMarks (for teachers to upload)"""
    student_id: int
    subject_id: int
    academic_year_id: int
    exam_type_id: int
    marks_obtained: float
    max_marks: float
    exam_date: Optional[date] = None
    remarks: Optional[str] = None


class StudentMarksBulkCreate(BaseModel):
    """Schema for bulk creating StudentMarks"""
    marks: List[StudentMarksCreate]


class StudentMarksUpdate(BaseModel):
    """Schema for updating StudentMarks"""
    marks_obtained: Optional[float] = None
    max_marks: Optional[float] = None
    exam_date: Optional[date] = None
    remarks: Optional[str] = None


class StudentMarksResponse(StudentMarksBase):
    """Schema for StudentMarks response"""
    id: int
    percentage: float
    grade: Optional[str] = None
    is_pass: bool
    teacher_id: Optional[int] = None
    institute_id: int
    created_at: datetime
    updated_at: datetime
    
    # Include related objects
    subject: Optional[SubjectSummary] = None
    academic_year: Optional[AcademicYearSummary] = None
    exam_type: Optional[ExamTypeSummary] = None
    
    model_config = ConfigDict(from_attributes=True)


class StudentMarksSummary(BaseModel):
    """Summary schema for StudentMarks (for lists)"""
    id: int
    student_id: int
    subject_id: int
    academic_year_id: int
    exam_type_id: int
    marks_obtained: float
    max_marks: float
    percentage: float
    grade: Optional[str] = None
    is_pass: bool
    exam_date: Optional[date] = None
    
    model_config = ConfigDict(from_attributes=True)


class StudentMarksBySubject(BaseModel):
    """Schema for marks grouped by subject"""
    subject: SubjectSummary
    marks: List[StudentMarksSummary]
    subject_total: float
    subject_max: float
    subject_percentage: float


class StudentMarksByExamType(BaseModel):
    """Schema for marks grouped by exam type"""
    exam_type: ExamTypeSummary
    marks: List[StudentMarksSummary]
    exam_total: float
    exam_max: float
    exam_percentage: float


class SubjectMarksDetail(BaseModel):
    """Detailed marks for a subject in academic report"""
    subject: SubjectSummary
    marks_by_exam: List[StudentMarksSummary]
    total_marks: float
    max_marks: float
    percentage: float
    grade: Optional[str] = None


class AggregateMarks(BaseModel):
    """Aggregate marks information"""
    total_marks_obtained: float
    total_max_marks: float
    aggregate_percentage: float
    overall_grade: Optional[str] = None
    total_subjects: int
    passed_subjects: int
    pass_percentage: float


class StudentAcademicReport(BaseModel):
    """Complete academic report for a student"""
    student_id: int
    student_name: str
    enrollment_number: str
    current_class: Optional[str] = None
    academic_year: AcademicYearSummary
    subjects: List[SubjectMarksDetail]
    aggregate: AggregateMarks


# ==================== COMPREHENSIVE MARKS SCHEMAS ====================

class ExamTypePerformance(BaseModel):
    """Performance metrics for a specific exam type"""
    exam_type: ExamTypeSummary
    total_marks_obtained: float
    total_max_marks: float
    average_percentage: float
    exam_count: int
    passed_exams: int
    failed_exams: int
    best_subject: Optional[str] = None
    worst_subject: Optional[str] = None


class SubjectMarksByExamType(BaseModel):
    """Marks for a subject in a specific exam type"""
    subject_id: int
    subject_name: str
    subject_code: Optional[str] = None
    marks_obtained: float
    max_marks: float
    percentage: float
    grade: Optional[str] = None
    is_pass: bool
    exam_date: Optional[date] = None
    marks_entry_id: Optional[int] = None


class ExamTypeWiseMarksDetail(BaseModel):
    """Detailed exam type wise marks breakdown showing all subjects"""
    exam_type: ExamTypeSummary
    subject_marks: List[SubjectMarksByExamType]  # Marks for each subject in this exam type
    total_marks_obtained: float
    total_max_marks: float
    average_percentage: float
    subjects_count: int
    passed_subjects: int
    failed_subjects: int


class SubjectPerformanceMetrics(BaseModel):
    """Comprehensive performance metrics for a subject"""
    subject: SubjectSummary
    # Overall subject metrics
    total_marks_obtained: float
    total_max_marks: float
    overall_percentage: float
    overall_grade: Optional[str] = None
    is_pass: bool
    # Exam type breakdown
    exam_type_breakdown: List[dict]  # List of {exam_type, marks_obtained, max_marks, percentage, grade}
    # Performance indicators
    exam_count: int
    passed_exams: int
    failed_exams: int
    # Best and worst exam performance
    best_exam_percentage: Optional[float] = None
    worst_exam_percentage: Optional[float] = None
    best_exam_type: Optional[str] = None
    worst_exam_type: Optional[str] = None
    # All marks entries
    all_marks: List[StudentMarksSummary]


class GradeDistribution(BaseModel):
    """Grade distribution across all subjects"""
    a_plus_count: int = 0
    a_count: int = 0
    b_plus_count: int = 0
    b_count: int = 0
    c_count: int = 0
    d_count: int = 0
    f_count: int = 0
    total_subjects: int = 0


class PerformanceIndicators(BaseModel):
    """Overall performance indicators"""
    best_subject: Optional[str] = None
    best_subject_percentage: Optional[float] = None
    worst_subject: Optional[str] = None
    worst_subject_percentage: Optional[float] = None
    most_improved_subject: Optional[str] = None
    needs_improvement_subjects: List[str] = []
    excellent_subjects: List[str] = []  # Subjects with A+ or A
    good_subjects: List[str] = []  # Subjects with B+ or B
    average_subjects: List[str] = []  # Subjects with C or D
    failing_subjects: List[str] = []  # Subjects with F


class ComprehensiveAggregateMetrics(BaseModel):
    """Comprehensive aggregate metrics"""
    # Basic aggregates
    total_marks_obtained: float
    total_max_marks: float
    aggregate_percentage: float
    overall_grade: Optional[str] = None
    # Subject counts
    total_subjects: int
    passed_subjects: int
    failed_subjects: int
    pass_percentage: float
    # Exam counts
    total_exams: int
    passed_exams: int
    failed_exams: int
    exam_pass_percentage: float
    # Grade distribution
    grade_distribution: GradeDistribution
    # Performance indicators
    performance_indicators: PerformanceIndicators


class ComprehensiveStudentMarksResponse(BaseModel):
    """Comprehensive marks data for a student in current academic year"""
    # Student information
    student_id: int
    student_name: str
    enrollment_number: str
    current_class: Optional[str] = None
    roll_number: Optional[str] = None
    
    # Academic year information
    academic_year: AcademicYearSummary
    
    # Subject-wise comprehensive data
    subjects: List[SubjectPerformanceMetrics]
    
    # Exam type performance breakdown
    exam_type_performance: List[ExamTypePerformance]
    
    # Exam type wise marks breakdown (shows each exam type with all subjects)
    exam_type_wise_marks: List[ExamTypeWiseMarksDetail]
    
    # Overall aggregates and metrics
    aggregate_metrics: ComprehensiveAggregateMetrics
    
    # Additional statistics
    total_exam_entries: int
    subjects_with_marks: int
    subjects_without_marks: int
    completion_percentage: float  # Percentage of subjects with marks entered
    
    # Timestamps
    last_updated: Optional[datetime] = None