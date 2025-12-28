from pydantic import BaseModel, ConfigDict, field_validator
from typing import Optional, List
from datetime import datetime, date
from app.schemas.subject import SubjectSummary
from app.schemas.academic_year import AcademicYearSummary


class StudentAttendanceBase(BaseModel):
    """Base schema for StudentAttendance"""
    student_id: int
    attendance_date: date
    status: str  # "Present", "Absent", "Late", "Excused"
    subject_id: Optional[int] = None  # Optional for subject-wise attendance
    academic_year_id: int
    remarks: Optional[str] = None
    
    @field_validator('status')
    @classmethod
    def validate_status(cls, v):
        valid_statuses = ["Present", "Absent", "Late", "Excused"]
        if v not in valid_statuses:
            raise ValueError(f"Status must be one of: {', '.join(valid_statuses)}")
        return v


class StudentAttendanceCreate(BaseModel):
    """Schema for creating StudentAttendance (for teachers to mark attendance)"""
    student_id: int
    attendance_date: date
    status: str
    subject_id: Optional[int] = None
    academic_year_id: int
    remarks: Optional[str] = None
    
    @field_validator('status')
    @classmethod
    def validate_status(cls, v):
        valid_statuses = ["Present", "Absent", "Late", "Excused"]
        if v not in valid_statuses:
            raise ValueError(f"Status must be one of: {', '.join(valid_statuses)}")
        return v


class ClassAttendanceCreate(BaseModel):
    """Schema for marking attendance for entire class"""
    attendance_date: date
    academic_year_id: int
    subject_id: Optional[int] = None
    students: List[dict]  # List of {student_id, status, remarks?}
    remarks: Optional[str] = None


class StudentAttendanceBulkCreate(BaseModel):
    """Schema for bulk creating StudentAttendance"""
    attendance: List[StudentAttendanceCreate]


class StudentAttendanceUpdate(BaseModel):
    """Schema for updating StudentAttendance"""
    status: Optional[str] = None
    attendance_date: Optional[date] = None
    remarks: Optional[str] = None
    
    @field_validator('status')
    @classmethod
    def validate_status(cls, v):
        if v is not None:
            valid_statuses = ["Present", "Absent", "Late", "Excused"]
            if v not in valid_statuses:
                raise ValueError(f"Status must be one of: {', '.join(valid_statuses)}")
        return v


class StudentAttendanceResponse(StudentAttendanceBase):
    """Schema for StudentAttendance response"""
    id: int
    is_present: bool
    teacher_id: Optional[int] = None
    institute_id: int
    created_at: datetime
    updated_at: datetime
    
    # Include related objects
    subject: Optional[SubjectSummary] = None
    academic_year: Optional[AcademicYearSummary] = None
    
    model_config = ConfigDict(from_attributes=True)


class StudentAttendanceSummary(BaseModel):
    """Summary schema for StudentAttendance (for lists)"""
    id: int
    student_id: int
    attendance_date: date
    status: str
    is_present: bool
    subject_id: Optional[int] = None
    academic_year_id: int
    remarks: Optional[str] = None
    
    model_config = ConfigDict(from_attributes=True)


class AttendanceByDate(BaseModel):
    """Schema for attendance grouped by date"""
    attendance_date: date
    attendance_records: List[StudentAttendanceSummary]
    total_students: int
    present_count: int
    absent_count: int
    late_count: int
    excused_count: int
    attendance_percentage: float


class AttendanceBySubject(BaseModel):
    """Schema for attendance grouped by subject"""
    subject: Optional[SubjectSummary] = None  # None for general attendance
    attendance_records: List[StudentAttendanceSummary]
    total_days: int
    present_days: int
    absent_days: int
    late_days: int
    excused_days: int
    attendance_percentage: float


class AttendanceStatistics(BaseModel):
    """Attendance statistics for a student or class"""
    total_days: int
    present_days: int
    absent_days: int
    late_days: int
    excused_days: int
    attendance_percentage: float
    consecutive_absent_days: int
    last_attendance_date: Optional[date] = None
    first_attendance_date: Optional[date] = None
    best_month: Optional[str] = None  # Month with best attendance
    worst_month: Optional[str] = None  # Month with worst attendance


class StudentAttendanceReport(BaseModel):
    """Complete attendance report for a student"""
    student_id: int
    student_name: str
    enrollment_number: str
    current_class: Optional[str] = None
    academic_year: AcademicYearSummary
    date_range: Optional[dict] = None  # {start_date, end_date}
    overall_statistics: AttendanceStatistics
    daily_attendance: List[StudentAttendanceSummary]
    subject_wise_breakdown: List[AttendanceBySubject]
    monthly_summary: Optional[dict] = None  # Monthly statistics


class ClassAttendanceReport(BaseModel):
    """Attendance report for an entire class"""
    class_name: str
    academic_year: AcademicYearSummary
    date_range: Optional[dict] = None
    total_students: int
    overall_statistics: AttendanceStatistics
    student_wise_breakdown: List[dict]  # List of {student_id, student_name, statistics}
    daily_summary: List[AttendanceByDate]
    low_attendance_students: List[dict]  # Students with attendance < 75%


# ==================== COMPREHENSIVE ANALYTICS SCHEMAS ====================

class MonthlyAttendanceData(BaseModel):
    """Monthly attendance data for analytics"""
    month: str  # YYYY-MM format
    total_days: int
    present_days: int
    absent_days: int
    late_days: int
    excused_days: int
    attendance_percentage: float


class WeeklyAttendanceData(BaseModel):
    """Weekly attendance data for analytics"""
    week_start: date
    week_end: date
    week_number: int
    total_days: int
    present_days: int
    absent_days: int
    late_days: int
    excused_days: int
    attendance_percentage: float


class DayOfWeekAttendanceData(BaseModel):
    """Attendance data by day of week"""
    day_name: str  # Monday, Tuesday, etc.
    day_number: int  # 0-6 (Monday=0)
    total_days: int
    present_days: int
    absent_days: int
    late_days: int
    excused_days: int
    attendance_percentage: float


class SubjectWiseAnalytics(BaseModel):
    """Subject-wise attendance analytics"""
    subject: Optional[SubjectSummary] = None
    total_days: int
    present_days: int
    absent_days: int
    late_days: int
    excused_days: int
    attendance_percentage: float
    trend: Optional[str] = None  # "improving", "declining", "stable"


class AttendanceTrendData(BaseModel):
    """Trend data for attendance over time"""
    date: date
    attendance_percentage: float
    present_count: int
    total_count: int


class ComprehensiveStudentAttendanceAnalytics(BaseModel):
    """Comprehensive attendance analytics for a single student - suitable for graphs and visualizations"""
    student_id: int
    student_name: str
    enrollment_number: str
    current_class: Optional[str] = None
    academic_year: AcademicYearSummary
    date_range: Optional[dict] = None  # {start_date, end_date}
    
    # Overall Statistics
    overall_statistics: AttendanceStatistics
    
    # Subject-wise breakdown
    subject_wise_analytics: List[SubjectWiseAnalytics]
    
    # Temporal Analytics
    monthly_breakdown: List[MonthlyAttendanceData]
    weekly_breakdown: List[WeeklyAttendanceData]
    day_of_week_breakdown: List[DayOfWeekAttendanceData]
    
    # Trend Data (for line charts)
    attendance_trend: List[AttendanceTrendData]  # Daily trend
    
    # Additional Insights
    longest_present_streak: int
    longest_absent_streak: int
    current_streak_type: str  # "present" or "absent"
    current_streak_days: int
    
    # Risk Indicators
    is_at_risk: bool  # Attendance < 75%
    risk_score: float  # 0-100, higher = more risk
    improvement_needed: bool
    
    # Summary for frontend
    summary: dict  # Key metrics for quick display


class TeacherAggregatedAttendanceAnalytics(BaseModel):
    """Aggregated attendance analytics for all students under a teacher - combined data"""
    teacher_id: int
    teacher_name: str
    total_students: int
    academic_year: Optional[AcademicYearSummary] = None
    date_range: Optional[dict] = None  # {start_date, end_date}
    
    # Overall Aggregated Statistics (all students combined)
    overall_statistics: AttendanceStatistics
    
    # Subject-wise Aggregated Analytics (combined across all students)
    subject_wise_aggregated: List[SubjectWiseAnalytics]
    
    # Temporal Aggregated Analytics
    monthly_aggregated: List[MonthlyAttendanceData]
    weekly_aggregated: List[WeeklyAttendanceData]
    day_of_week_aggregated: List[DayOfWeekAttendanceData]
    
    # Trend Data (aggregated)
    attendance_trend: List[AttendanceTrendData]  # Daily trend (aggregated)
    
    # Student Distribution Analytics
    attendance_distribution: dict  # {percentage_range: count} e.g., {"90-100": 10, "80-90": 5}
    at_risk_students_count: int  # Students with attendance < 75%
    excellent_students_count: int  # Students with attendance >= 90%
    
    # Class-wise Breakdown (if teacher has multiple classes)
    class_wise_breakdown: List[dict]  # {class_name, total_students, average_attendance}
    
    # Summary for frontend
    summary: dict  # Key aggregated metrics for quick display


