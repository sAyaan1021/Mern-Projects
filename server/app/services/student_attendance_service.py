from sqlalchemy.orm import Session
from typing import Optional, List, Dict
from datetime import date, datetime, timedelta
from sqlalchemy import and_, func, or_
from collections import defaultdict
import calendar
from app.models.student_attendance import StudentAttendance
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.subject import Subject
from app.models.academic_year import AcademicYear
from app.models.institute import Institute
from app.schemas.student_attendance import (
    StudentAttendanceCreate, StudentAttendanceBulkCreate, ClassAttendanceCreate,
    AttendanceStatistics, StudentAttendanceReport, ClassAttendanceReport,
    AttendanceByDate, AttendanceBySubject, StudentAttendanceSummary,
    ComprehensiveStudentAttendanceAnalytics, TeacherAggregatedAttendanceAnalytics,
    MonthlyAttendanceData, WeeklyAttendanceData, DayOfWeekAttendanceData,
    SubjectWiseAnalytics, AttendanceTrendData
)
from app.schemas.subject import SubjectSummary
from loguru import logger


class StudentAttendanceService:
    """Service layer for StudentAttendance operations"""
    
    VALID_STATUSES = ["Present", "Absent", "Late", "Excused"]
    
    @staticmethod
    def _calculate_is_present(status: str) -> bool:
        """Calculate is_present from status"""
        return status in ["Present", "Late", "Excused"]
    
    @staticmethod
    def get_by_id(db: Session, attendance_id: int) -> Optional[StudentAttendance]:
        """Get attendance by ID"""
        try:
            return db.query(StudentAttendance).filter(StudentAttendance.id == attendance_id).first()
        except Exception as e:
            logger.error(f"Error getting attendance by id {attendance_id}: {e}")
            raise
    
    @staticmethod
    def validate_teacher_access(
        db: Session,
        teacher_id: int,
        student_id: int
    ) -> bool:
        """Validate if teacher has access to mark attendance for student"""
        try:
            teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
            if not teacher:
                return False
            
            student = db.query(Student).filter(Student.id == student_id).first()
            if not student:
                return False
            
            # Teacher can mark attendance if:
            # 1. Student belongs to same institute as teacher
            # 2. Student is assigned to this teacher (if teacher_id is set)
            if student.institute_id != teacher.institute_id:
                return False
            
            # If student has a teacher_id, it should match (optional check)
            # Allow class teachers to mark attendance for their students
            if student.class_teacher_id and student.class_teacher_id != teacher_id:
                # Still allow if teacher is from same institute (flexible)
                pass
            
            return True
        except Exception as e:
            logger.error(f"Error validating teacher access: {e}")
            return False
    
    @staticmethod
    def create_attendance(
        db: Session,
        attendance_data: StudentAttendanceCreate,
        teacher_id: int,
        institute_id: int
    ) -> StudentAttendance:
        """Create a single attendance record"""
        try:
            # Validate status
            if attendance_data.status not in StudentAttendanceService.VALID_STATUSES:
                raise ValueError(f"Invalid status. Must be one of: {', '.join(StudentAttendanceService.VALID_STATUSES)}")
            
            # Validate student exists
            student = db.query(Student).filter(Student.id == attendance_data.student_id).first()
            if not student:
                raise ValueError(f"Student with id {attendance_data.student_id} not found")
            
            # Validate academic year exists
            academic_year = db.query(AcademicYear).filter(
                AcademicYear.id == attendance_data.academic_year_id
            ).first()
            if not academic_year:
                raise ValueError(f"Academic year with id {attendance_data.academic_year_id} not found")
            
            # Validate subject if provided
            if attendance_data.subject_id:
                subject = db.query(Subject).filter(Subject.id == attendance_data.subject_id).first()
                if not subject:
                    raise ValueError(f"Subject with id {attendance_data.subject_id} not found")
                if subject.institute_id != institute_id:
                    raise ValueError("Subject does not belong to your institute")
            
            # Validate teacher access
            if not StudentAttendanceService.validate_teacher_access(db, teacher_id, attendance_data.student_id):
                raise ValueError("Teacher does not have access to mark attendance for this student")
            
            # Check for duplicate entry
            existing = db.query(StudentAttendance).filter(
                StudentAttendance.student_id == attendance_data.student_id,
                StudentAttendance.attendance_date == attendance_data.attendance_date,
                StudentAttendance.subject_id == attendance_data.subject_id
            ).first()
            if existing:
                raise ValueError("Attendance entry already exists for this student, date, and subject combination")
            
            # Calculate is_present from status
            is_present = StudentAttendanceService._calculate_is_present(attendance_data.status)
            
            # Create attendance record
            db_attendance = StudentAttendance(
                student_id=attendance_data.student_id,
                attendance_date=attendance_data.attendance_date,
                status=attendance_data.status,
                is_present=is_present,
                subject_id=attendance_data.subject_id,
                academic_year_id=attendance_data.academic_year_id,
                remarks=attendance_data.remarks,
                teacher_id=teacher_id,
                institute_id=institute_id
            )
            
            db.add(db_attendance)
            db.commit()
            db.refresh(db_attendance)
            
            # Update student aggregate attendance
            StudentAttendanceService._update_student_aggregate_attendance(
                db, attendance_data.student_id, attendance_data.academic_year_id
            )
            
            logger.info(f"Created attendance entry with id {db_attendance.id} for student {attendance_data.student_id}")
            return db_attendance
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error creating attendance: {e}")
            raise
    
    @staticmethod
    def create_attendance_bulk(
        db: Session,
        bulk_data: StudentAttendanceBulkCreate,
        teacher_id: int,
        institute_id: int
    ) -> List[StudentAttendance]:
        """Create multiple attendance entries in bulk"""
        try:
            created_records = []
            errors = []
            
            for attendance_data in bulk_data.attendance:
                try:
                    attendance = StudentAttendanceService.create_attendance(
                        db, attendance_data, teacher_id, institute_id
                    )
                    created_records.append(attendance)
                except ValueError as e:
                    errors.append(f"Student {attendance_data.student_id}, Date {attendance_data.attendance_date}: {str(e)}")
                    continue
            
            if errors:
                logger.warning(f"Bulk upload completed with {len(errors)} errors: {errors}")
            
            logger.info(f"Bulk created {len(created_records)} attendance entries")
            return created_records
        except Exception as e:
            db.rollback()
            logger.error(f"Error in bulk creating attendance: {e}")
            raise
    
    @staticmethod
    def create_class_attendance(
        db: Session,
        class_data: ClassAttendanceCreate,
        teacher_id: int,
        institute_id: int
    ) -> List[StudentAttendance]:
        """Mark attendance for entire class on a date"""
        try:
            created_records = []
            errors = []
            
            for student_data in class_data.students:
                try:
                    attendance_data = StudentAttendanceCreate(
                        student_id=student_data["student_id"],
                        attendance_date=class_data.attendance_date,
                        status=student_data["status"],
                        subject_id=class_data.subject_id,
                        academic_year_id=class_data.academic_year_id,
                        remarks=student_data.get("remarks") or class_data.remarks
                    )
                    
                    attendance = StudentAttendanceService.create_attendance(
                        db, attendance_data, teacher_id, institute_id
                    )
                    created_records.append(attendance)
                except ValueError as e:
                    errors.append(f"Student {student_data.get('student_id')}: {str(e)}")
                    continue
            
            if errors:
                logger.warning(f"Class attendance marking completed with {len(errors)} errors: {errors}")
            
            logger.info(f"Marked attendance for {len(created_records)} students in class")
            return created_records
        except Exception as e:
            db.rollback()
            logger.error(f"Error in creating class attendance: {e}")
            raise
    
    @staticmethod
    def get_student_attendance(
        db: Session,
        student_id: int,
        academic_year_id: Optional[int] = None,
        subject_id: Optional[int] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None
    ) -> List[StudentAttendance]:
        """Get all attendance for a student with optional filters"""
        try:
            query = db.query(StudentAttendance).filter(StudentAttendance.student_id == student_id)
            
            if academic_year_id:
                query = query.filter(StudentAttendance.academic_year_id == academic_year_id)
            if subject_id:
                query = query.filter(StudentAttendance.subject_id == subject_id)
            if start_date:
                query = query.filter(StudentAttendance.attendance_date >= start_date)
            if end_date:
                query = query.filter(StudentAttendance.attendance_date <= end_date)
            
            return query.order_by(StudentAttendance.attendance_date.desc()).all()
        except Exception as e:
            logger.error(f"Error getting student attendance: {e}")
            raise
    
    @staticmethod
    def get_attendance_by_date(
        db: Session,
        attendance_date: date,
        institute_id: int,
        subject_id: Optional[int] = None,
        academic_year_id: Optional[int] = None
    ) -> List[StudentAttendance]:
        """Get attendance for a specific date"""
        try:
            query = db.query(StudentAttendance).filter(
                StudentAttendance.attendance_date == attendance_date,
                StudentAttendance.institute_id == institute_id
            )
            
            if subject_id:
                query = query.filter(StudentAttendance.subject_id == subject_id)
            if academic_year_id:
                query = query.filter(StudentAttendance.academic_year_id == academic_year_id)
            
            return query.order_by(StudentAttendance.student_id).all()
        except Exception as e:
            logger.error(f"Error getting attendance by date: {e}")
            raise
    
    @staticmethod
    def get_class_attendance(
        db: Session,
        class_name: str,
        institute_id: int,
        attendance_date: Optional[date] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None,
        subject_id: Optional[int] = None
    ) -> List[StudentAttendance]:
        """Get attendance for entire class"""
        try:
            # Get students in the class
            students = db.query(Student).filter(
                Student.current_class == class_name,
                Student.institute_id == institute_id,
                Student.is_active == True
            ).all()
            
            if not students:
                return []
            
            student_ids = [s.id for s in students]
            
            query = db.query(StudentAttendance).filter(
                StudentAttendance.student_id.in_(student_ids),
                StudentAttendance.institute_id == institute_id
            )
            
            if attendance_date:
                query = query.filter(StudentAttendance.attendance_date == attendance_date)
            if start_date:
                query = query.filter(StudentAttendance.attendance_date >= start_date)
            if end_date:
                query = query.filter(StudentAttendance.attendance_date <= end_date)
            if subject_id:
                query = query.filter(StudentAttendance.subject_id == subject_id)
            
            return query.order_by(StudentAttendance.attendance_date.desc(), StudentAttendance.student_id).all()
        except Exception as e:
            logger.error(f"Error getting class attendance: {e}")
            raise
    
    @staticmethod
    def get_attendance_statistics(
        db: Session,
        student_id: Optional[int] = None,
        class_name: Optional[str] = None,
        institute_id: Optional[int] = None,
        academic_year_id: Optional[int] = None,
        subject_id: Optional[int] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None
    ) -> AttendanceStatistics:
        """Calculate attendance statistics"""
        try:
            query = db.query(StudentAttendance)
            
            if student_id:
                query = query.filter(StudentAttendance.student_id == student_id)
            if institute_id:
                query = query.filter(StudentAttendance.institute_id == institute_id)
            if academic_year_id:
                query = query.filter(StudentAttendance.academic_year_id == academic_year_id)
            if subject_id:
                query = query.filter(StudentAttendance.subject_id == subject_id)
            if start_date:
                query = query.filter(StudentAttendance.attendance_date >= start_date)
            if end_date:
                query = query.filter(StudentAttendance.attendance_date <= end_date)
            
            if class_name and institute_id:
                students = db.query(Student).filter(
                    Student.current_class == class_name,
                    Student.institute_id == institute_id
                ).all()
                student_ids = [s.id for s in students]
                query = query.filter(StudentAttendance.student_id.in_(student_ids))
            
            all_records = query.all()
            
            if not all_records:
                return AttendanceStatistics(
                    total_days=0,
                    present_days=0,
                    absent_days=0,
                    late_days=0,
                    excused_days=0,
                    attendance_percentage=0.0,
                    consecutive_absent_days=0
                )
            
            # Calculate statistics
            total_days = len(all_records)
            present_days = sum(1 for r in all_records if r.status == "Present")
            absent_days = sum(1 for r in all_records if r.status == "Absent")
            late_days = sum(1 for r in all_records if r.status == "Late")
            excused_days = sum(1 for r in all_records if r.status == "Excused")
            
            attendance_percentage = (present_days / total_days * 100) if total_days > 0 else 0.0
            
            # Calculate consecutive absent days (for student only)
            consecutive_absent = 0
            if student_id:
                sorted_records = sorted(all_records, key=lambda x: x.attendance_date, reverse=True)
                for record in sorted_records:
                    if record.status == "Absent":
                        consecutive_absent += 1
                    else:
                        break
            
            # Get date range
            dates = [r.attendance_date for r in all_records]
            first_date = min(dates) if dates else None
            last_date = max(dates) if dates else None
            
            # Calculate best/worst month (simplified)
            best_month = None
            worst_month = None
            if dates:
                monthly_stats = {}
                for record in all_records:
                    month_key = record.attendance_date.strftime("%Y-%m")
                    if month_key not in monthly_stats:
                        monthly_stats[month_key] = {"total": 0, "present": 0}
                    monthly_stats[month_key]["total"] += 1
                    if record.is_present:
                        monthly_stats[month_key]["present"] += 1
                
                if monthly_stats:
                    month_percentages = {
                        month: (stats["present"] / stats["total"] * 100) if stats["total"] > 0 else 0
                        for month, stats in monthly_stats.items()
                    }
                    best_month = max(month_percentages, key=month_percentages.get) if month_percentages else None
                    worst_month = min(month_percentages, key=month_percentages.get) if month_percentages else None
            
            return AttendanceStatistics(
                total_days=total_days,
                present_days=present_days,
                absent_days=absent_days,
                late_days=late_days,
                excused_days=excused_days,
                attendance_percentage=round(attendance_percentage, 2),
                consecutive_absent_days=consecutive_absent,
                last_attendance_date=last_date,
                first_attendance_date=first_date,
                best_month=best_month,
                worst_month=worst_month
            )
        except Exception as e:
            logger.error(f"Error getting attendance statistics: {e}")
            raise
    
    @staticmethod
    def get_student_attendance_report(
        db: Session,
        student_id: int,
        academic_year_id: Optional[int] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None
    ) -> StudentAttendanceReport:
        """Get complete attendance report for a student"""
        try:
            student = db.query(Student).filter(Student.id == student_id).first()
            if not student:
                raise ValueError(f"Student with id {student_id} not found")
            
            # Get current academic year if not specified
            if not academic_year_id:
                academic_year = db.query(AcademicYear).filter(
                    AcademicYear.institute_id == student.institute_id,
                    AcademicYear.is_current == True
                ).first()
                if not academic_year:
                    raise ValueError("No current academic year found")
                academic_year_id = academic_year.id
            else:
                academic_year = db.query(AcademicYear).filter(
                    AcademicYear.id == academic_year_id
                ).first()
                if not academic_year:
                    raise ValueError(f"Academic year with id {academic_year_id} not found")
            
            # Get all attendance records
            attendance_records = StudentAttendanceService.get_student_attendance(
                db, student_id, academic_year_id=academic_year_id,
                start_date=start_date, end_date=end_date
            )
            
            # Get overall statistics
            statistics = StudentAttendanceService.get_attendance_statistics(
                db, student_id=student_id, academic_year_id=academic_year_id,
                start_date=start_date, end_date=end_date
            )
            
            # Group by subject
            subject_groups: Dict[Optional[int], List[StudentAttendance]] = {}
            for record in attendance_records:
                subj_id = record.subject_id
                if subj_id not in subject_groups:
                    subject_groups[subj_id] = []
                subject_groups[subj_id].append(record)
            
            # Build subject-wise breakdown
            subject_breakdown = []
            for subj_id, records in subject_groups.items():
                subject = None
                if subj_id:
                    subject = db.query(Subject).filter(Subject.id == subj_id).first()
                
                total_days = len(records)
                present_days = sum(1 for r in records if r.status == "Present")
                absent_days = sum(1 for r in records if r.status == "Absent")
                late_days = sum(1 for r in records if r.status == "Late")
                excused_days = sum(1 for r in records if r.status == "Excused")
                percentage = (present_days / total_days * 100) if total_days > 0 else 0.0
                
                subject_breakdown.append(AttendanceBySubject(
                    subject=SubjectSummary(
                        id=subject.id,
                        name=subject.name,
                        code=subject.code,
                        max_marks=subject.max_marks,
                        is_active=subject.is_active
                    ) if subject else None,
                    attendance_records=[StudentAttendanceSummary(
                        id=r.id,
                        student_id=r.student_id,
                        attendance_date=r.attendance_date,
                        status=r.status,
                        is_present=r.is_present,
                        subject_id=r.subject_id,
                        academic_year_id=r.academic_year_id,
                        remarks=r.remarks
                    ) for r in records],
                    total_days=total_days,
                    present_days=present_days,
                    absent_days=absent_days,
                    late_days=late_days,
                    excused_days=excused_days,
                    attendance_percentage=round(percentage, 2)
                ))
            
            return StudentAttendanceReport(
                student_id=student.id,
                student_name=f"{student.first_name} {student.last_name}",
                enrollment_number=student.enrollment_number,
                current_class=student.current_class,
                academic_year=academic_year,
                date_range={"start_date": start_date, "end_date": end_date} if start_date or end_date else None,
                overall_statistics=statistics,
                daily_attendance=[StudentAttendanceSummary(
                    id=r.id,
                    student_id=r.student_id,
                    attendance_date=r.attendance_date,
                    status=r.status,
                    is_present=r.is_present,
                    subject_id=r.subject_id,
                    academic_year_id=r.academic_year_id,
                    remarks=r.remarks
                ) for r in attendance_records],
                subject_wise_breakdown=subject_breakdown,
                monthly_summary=None  # Can be enhanced later
            )
        except ValueError as e:
            raise
        except Exception as e:
            logger.error(f"Error getting student attendance report: {e}")
            raise
    
    @staticmethod
    def _update_student_aggregate_attendance(
        db: Session,
        student_id: int,
        academic_year_id: int
    ):
        """Update student's aggregate attendance percentage"""
        try:
            # Get all attendance records for student in academic year
            attendance_records = db.query(StudentAttendance).filter(
                StudentAttendance.student_id == student_id,
                StudentAttendance.academic_year_id == academic_year_id
            ).all()
            
            if not attendance_records:
                # No attendance records, set to 0
                student = db.query(Student).filter(Student.id == student_id).first()
                if student:
                    student.aggregate_attendance = 0.0
                    db.commit()
                return
            
            # Calculate statistics
            total_days = len(attendance_records)
            present_days = sum(1 for a in attendance_records if a.is_present)
            attendance_percentage = (present_days / total_days * 100) if total_days > 0 else 0.0
            
            # Update student record
            student = db.query(Student).filter(Student.id == student_id).first()
            if student:
                student.aggregate_attendance = round(attendance_percentage, 2)
                db.commit()
            
            # Update institute aggregates
            StudentAttendanceService._update_institute_aggregate_attendance(db, student.institute_id)
            
            # Update teacher aggregates
            if student.class_teacher_id:
                StudentAttendanceService._update_teacher_aggregate_attendance(db, student.class_teacher_id)
        except Exception as e:
            logger.error(f"Error updating student aggregate attendance: {e}")
            # Don't raise, as this is a background update
    
    @staticmethod
    def _update_institute_aggregate_attendance(db: Session, institute_id: int):
        """Update institute aggregate attendance fields"""
        try:
            # Get all active students in institute
            students = db.query(Student).filter(
                Student.institute_id == institute_id,
                Student.is_active == True
            ).all()
            
            if not students:
                return
            
            # Calculate sum and average
            total_attendance = sum(s.aggregate_attendance for s in students)
            average_attendance = total_attendance / len(students) if students else 0.0
            
            # Update institute
            institute = db.query(Institute).filter(Institute.id == institute_id).first()
            if institute:
                institute.total_students_aggregate_attendance = total_attendance
                institute.average_students_aggregate_attendance = round(average_attendance, 2)
                db.commit()
        except Exception as e:
            logger.error(f"Error updating institute aggregate attendance: {e}")
            # Don't raise, as this is a background update
    
    @staticmethod
    def _update_teacher_aggregate_attendance(db: Session, teacher_id: int):
        """Update teacher's average student attendance"""
        try:
            # Get all students assigned to teacher
            students = db.query(Student).filter(
                Student.class_teacher_id == teacher_id,
                Student.is_active == True
            ).all()
            
            if not students:
                teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
                if teacher:
                    teacher.average_student_attendance = 0.0
                    db.commit()
                return
            
            # Calculate average
            total_attendance = sum(s.aggregate_attendance for s in students)
            average_attendance = total_attendance / len(students) if students else 0.0
            
            # Update teacher
            teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
            if teacher:
                teacher.average_student_attendance = round(average_attendance, 2)
                db.commit()
        except Exception as e:
            logger.error(f"Error updating teacher aggregate attendance: {e}")
            # Don't raise, as this is a background update
    
    @staticmethod
    def update_attendance(
        db: Session,
        attendance_id: int,
        attendance_data: dict
    ) -> Optional[StudentAttendance]:
        """Update an attendance record"""
        try:
            attendance = db.query(StudentAttendance).filter(StudentAttendance.id == attendance_id).first()
            if not attendance:
                return None
            
            # Validate status if provided
            if "status" in attendance_data and attendance_data["status"]:
                if attendance_data["status"] not in StudentAttendanceService.VALID_STATUSES:
                    raise ValueError(f"Invalid status. Must be one of: {', '.join(StudentAttendanceService.VALID_STATUSES)}")
                attendance.status = attendance_data["status"]
                attendance.is_present = StudentAttendanceService._calculate_is_present(attendance_data["status"])
            
            # Update other fields
            if "attendance_date" in attendance_data and attendance_data["attendance_date"]:
                attendance.attendance_date = attendance_data["attendance_date"]
            if "remarks" in attendance_data:
                attendance.remarks = attendance_data["remarks"]
            
            db.commit()
            db.refresh(attendance)
            
            # Update student aggregates
            StudentAttendanceService._update_student_aggregate_attendance(
                db, attendance.student_id, attendance.academic_year_id
            )
            
            logger.info(f"Updated attendance entry with id {attendance_id}")
            return attendance
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error updating attendance {attendance_id}: {e}")
            raise
    
    @staticmethod
    def delete_attendance(db: Session, attendance_id: int) -> bool:
        """Delete an attendance record"""
        try:
            attendance = db.query(StudentAttendance).filter(StudentAttendance.id == attendance_id).first()
            if not attendance:
                return False
            
            student_id = attendance.student_id
            academic_year_id = attendance.academic_year_id
            
            db.delete(attendance)
            db.commit()
            
            # Update student aggregates
            StudentAttendanceService._update_student_aggregate_attendance(db, student_id, academic_year_id)
            
            logger.info(f"Deleted attendance entry with id {attendance_id}")
            return True
        except Exception as e:
            db.rollback()
            logger.error(f"Error deleting attendance {attendance_id}: {e}")
            raise
    
    @staticmethod
    def get_comprehensive_student_analytics(
        db: Session,
        student_id: int,
        academic_year_id: Optional[int] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None
    ) -> ComprehensiveStudentAttendanceAnalytics:
        """Get comprehensive attendance analytics for a student - suitable for graphs and visualizations"""
        try:
            student = db.query(Student).filter(Student.id == student_id).first()
            if not student:
                raise ValueError(f"Student with id {student_id} not found")
            
            # Get current academic year if not specified
            if not academic_year_id:
                academic_year = db.query(AcademicYear).filter(
                    AcademicYear.institute_id == student.institute_id,
                    AcademicYear.is_current == True
                ).first()
                if not academic_year:
                    raise ValueError("No current academic year found")
                academic_year_id = academic_year.id
            else:
                academic_year = db.query(AcademicYear).filter(
                    AcademicYear.id == academic_year_id
                ).first()
                if not academic_year:
                    raise ValueError(f"Academic year with id {academic_year_id} not found")
            
            # Get all attendance records
            attendance_records = StudentAttendanceService.get_student_attendance(
                db, student_id, academic_year_id=academic_year_id,
                start_date=start_date, end_date=end_date
            )
            
            if not attendance_records:
                # Return empty analytics
                return ComprehensiveStudentAttendanceAnalytics(
                    student_id=student.id,
                    student_name=f"{student.first_name} {student.last_name}",
                    enrollment_number=student.enrollment_number,
                    current_class=student.current_class,
                    academic_year=academic_year,
                    date_range={"start_date": start_date, "end_date": end_date} if start_date or end_date else None,
                    overall_statistics=AttendanceStatistics(
                        total_days=0, present_days=0, absent_days=0,
                        late_days=0, excused_days=0, attendance_percentage=0.0,
                        consecutive_absent_days=0
                    ),
                    subject_wise_analytics=[],
                    monthly_breakdown=[],
                    weekly_breakdown=[],
                    day_of_week_breakdown=[],
                    attendance_trend=[],
                    longest_present_streak=0,
                    longest_absent_streak=0,
                    current_streak_type="present",
                    current_streak_days=0,
                    is_at_risk=True,
                    risk_score=100.0,
                    improvement_needed=True,
                    summary={}
                )
            
            # Get overall statistics
            statistics = StudentAttendanceService.get_attendance_statistics(
                db, student_id=student_id, academic_year_id=academic_year_id,
                start_date=start_date, end_date=end_date
            )
            
            # Calculate streaks
            sorted_records = sorted(attendance_records, key=lambda x: x.attendance_date)
            longest_present_streak, longest_absent_streak, current_streak_type, current_streak_days = \
                StudentAttendanceService._calculate_streaks(sorted_records)
            
            # Monthly breakdown
            monthly_data = StudentAttendanceService._calculate_monthly_breakdown(attendance_records)
            
            # Weekly breakdown
            weekly_data = StudentAttendanceService._calculate_weekly_breakdown(attendance_records)
            
            # Day of week breakdown
            day_of_week_data = StudentAttendanceService._calculate_day_of_week_breakdown(attendance_records)
            
            # Subject-wise analytics
            subject_analytics = StudentAttendanceService._calculate_subject_wise_analytics(
                db, attendance_records
            )
            
            # Attendance trend (daily)
            trend_data = StudentAttendanceService._calculate_attendance_trend(attendance_records)
            
            # Risk assessment
            is_at_risk = statistics.attendance_percentage < 75.0
            risk_score = max(0, min(100, 100 - statistics.attendance_percentage))
            improvement_needed = statistics.attendance_percentage < 80.0
            
            # Summary
            summary = {
                "total_days": statistics.total_days,
                "attendance_percentage": statistics.attendance_percentage,
                "present_days": statistics.present_days,
                "absent_days": statistics.absent_days,
                "best_month": statistics.best_month,
                "worst_month": statistics.worst_month,
                "current_streak": f"{current_streak_days} days {current_streak_type}",
                "is_at_risk": is_at_risk
            }
            
            return ComprehensiveStudentAttendanceAnalytics(
                student_id=student.id,
                student_name=f"{student.first_name} {student.last_name}",
                enrollment_number=student.enrollment_number,
                current_class=student.current_class,
                academic_year=academic_year,
                date_range={"start_date": start_date, "end_date": end_date} if start_date or end_date else None,
                overall_statistics=statistics,
                subject_wise_analytics=subject_analytics,
                monthly_breakdown=monthly_data,
                weekly_breakdown=weekly_data,
                day_of_week_breakdown=day_of_week_data,
                attendance_trend=trend_data,
                longest_present_streak=longest_present_streak,
                longest_absent_streak=longest_absent_streak,
                current_streak_type=current_streak_type,
                current_streak_days=current_streak_days,
                is_at_risk=is_at_risk,
                risk_score=round(risk_score, 2),
                improvement_needed=improvement_needed,
                summary=summary
            )
        except ValueError as e:
            raise
        except Exception as e:
            logger.error(f"Error getting comprehensive student analytics: {e}")
            raise
    
    @staticmethod
    def get_teacher_aggregated_analytics(
        db: Session,
        teacher_id: int,
        academic_year_id: Optional[int] = None,
        start_date: Optional[date] = None,
        end_date: Optional[date] = None
    ) -> TeacherAggregatedAttendanceAnalytics:
        """Get aggregated attendance analytics for all students under a teacher"""
        try:
            teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
            if not teacher:
                raise ValueError(f"Teacher with id {teacher_id} not found")
            
            # Get all students assigned to this teacher
            students = db.query(Student).filter(
                Student.class_teacher_id == teacher_id,
                Student.is_active == True
            ).all()
            
            if not students:
                # Return empty analytics
                return TeacherAggregatedAttendanceAnalytics(
                    teacher_id=teacher.id,
                    teacher_name=f"{teacher.first_name} {teacher.last_name}",
                    total_students=0,
                    overall_statistics=AttendanceStatistics(
                        total_days=0, present_days=0, absent_days=0,
                        late_days=0, excused_days=0, attendance_percentage=0.0,
                        consecutive_absent_days=0
                    ),
                    subject_wise_aggregated=[],
                    monthly_aggregated=[],
                    weekly_aggregated=[],
                    day_of_week_aggregated=[],
                    attendance_trend=[],
                    attendance_distribution={},
                    at_risk_students_count=0,
                    excellent_students_count=0,
                    class_wise_breakdown=[],
                    summary={}
                )
            
            student_ids = [s.id for s in students]
            
            # Get all attendance records for these students
            query = db.query(StudentAttendance).filter(
                StudentAttendance.student_id.in_(student_ids),
                StudentAttendance.institute_id == teacher.institute_id
            )
            
            if academic_year_id:
                query = query.filter(StudentAttendance.academic_year_id == academic_year_id)
            if start_date:
                query = query.filter(StudentAttendance.attendance_date >= start_date)
            if end_date:
                query = query.filter(StudentAttendance.attendance_date <= end_date)
            
            all_records = query.all()
            
            if not all_records:
                # Return empty analytics
                academic_year = None
                if academic_year_id:
                    academic_year = db.query(AcademicYear).filter(
                        AcademicYear.id == academic_year_id
                    ).first()
                
                return TeacherAggregatedAttendanceAnalytics(
                    teacher_id=teacher.id,
                    teacher_name=f"{teacher.first_name} {teacher.last_name}",
                    total_students=len(students),
                    academic_year=academic_year,
                    date_range={"start_date": start_date, "end_date": end_date} if start_date or end_date else None,
                    overall_statistics=AttendanceStatistics(
                        total_days=0, present_days=0, absent_days=0,
                        late_days=0, excused_days=0, attendance_percentage=0.0,
                        consecutive_absent_days=0
                    ),
                    subject_wise_aggregated=[],
                    monthly_aggregated=[],
                    weekly_aggregated=[],
                    day_of_week_aggregated=[],
                    attendance_trend=[],
                    attendance_distribution={},
                    at_risk_students_count=0,
                    excellent_students_count=0,
                    class_wise_breakdown=[],
                    summary={}
                )
            
            # Calculate aggregated statistics
            total_days = len(all_records)
            present_days = sum(1 for r in all_records if r.status == "Present")
            absent_days = sum(1 for r in all_records if r.status == "Absent")
            late_days = sum(1 for r in all_records if r.status == "Late")
            excused_days = sum(1 for r in all_records if r.status == "Excused")
            attendance_percentage = (present_days / total_days * 100) if total_days > 0 else 0.0
            
            dates = [r.attendance_date for r in all_records]
            first_date = min(dates) if dates else None
            last_date = max(dates) if dates else None
            
            # Get academic year
            academic_year = None
            if academic_year_id:
                academic_year = db.query(AcademicYear).filter(
                    AcademicYear.id == academic_year_id
                ).first()
            
            overall_stats = AttendanceStatistics(
                total_days=total_days,
                present_days=present_days,
                absent_days=absent_days,
                late_days=late_days,
                excused_days=excused_days,
                attendance_percentage=round(attendance_percentage, 2),
                consecutive_absent_days=0,  # Not applicable for aggregated
                last_attendance_date=last_date,
                first_attendance_date=first_date,
                best_month=None,  # Will calculate separately
                worst_month=None
            )
            
            # Monthly aggregated
            monthly_aggregated = StudentAttendanceService._calculate_monthly_breakdown(all_records)
            
            # Weekly aggregated
            weekly_aggregated = StudentAttendanceService._calculate_weekly_breakdown(all_records)
            
            # Day of week aggregated
            day_of_week_aggregated = StudentAttendanceService._calculate_day_of_week_breakdown(all_records)
            
            # Subject-wise aggregated
            subject_aggregated = StudentAttendanceService._calculate_subject_wise_analytics(
                db, all_records, aggregated=True
            )
            
            # Attendance trend (aggregated daily)
            trend_data = StudentAttendanceService._calculate_attendance_trend(all_records, aggregated=True)
            
            # Student distribution
            student_stats = {}
            for student in students:
                student_records = [r for r in all_records if r.student_id == student.id]
                if student_records:
                    student_present = sum(1 for r in student_records if r.is_present)
                    student_total = len(student_records)
                    student_percentage = (student_present / student_total * 100) if student_total > 0 else 0.0
                    student_stats[student.id] = student_percentage
            
            # Attendance distribution
            distribution = defaultdict(int)
            for percentage in student_stats.values():
                if percentage >= 90:
                    distribution["90-100"] += 1
                elif percentage >= 80:
                    distribution["80-90"] += 1
                elif percentage >= 75:
                    distribution["75-80"] += 1
                elif percentage >= 60:
                    distribution["60-75"] += 1
                else:
                    distribution["0-60"] += 1
            
            at_risk_count = sum(1 for p in student_stats.values() if p < 75)
            excellent_count = sum(1 for p in student_stats.values() if p >= 90)
            
            # Class-wise breakdown
            class_breakdown = []
            class_groups = defaultdict(list)
            for student in students:
                class_groups[student.current_class or "Unknown"].append(student.id)
            
            for class_name, class_student_ids in class_groups.items():
                class_records = [r for r in all_records if r.student_id in class_student_ids]
                if class_records:
                    class_present = sum(1 for r in class_records if r.is_present)
                    class_total = len(class_records)
                    class_percentage = (class_present / class_total * 100) if class_total > 0 else 0.0
                    class_breakdown.append({
                        "class_name": class_name,
                        "total_students": len(class_student_ids),
                        "average_attendance": round(class_percentage, 2)
                    })
            
            # Summary
            summary = {
                "total_students": len(students),
                "average_attendance_percentage": round(attendance_percentage, 2),
                "at_risk_students": at_risk_count,
                "excellent_students": excellent_count,
                "total_attendance_records": total_days,
                "date_range": {
                    "start": first_date.isoformat() if first_date else None,
                    "end": last_date.isoformat() if last_date else None
                }
            }
            
            return TeacherAggregatedAttendanceAnalytics(
                teacher_id=teacher.id,
                teacher_name=f"{teacher.first_name} {teacher.last_name}",
                total_students=len(students),
                academic_year=academic_year,
                date_range={"start_date": start_date, "end_date": end_date} if start_date or end_date else None,
                overall_statistics=overall_stats,
                subject_wise_aggregated=subject_aggregated,
                monthly_aggregated=monthly_aggregated,
                weekly_aggregated=weekly_aggregated,
                day_of_week_aggregated=day_of_week_aggregated,
                attendance_trend=trend_data,
                attendance_distribution=dict(distribution),
                at_risk_students_count=at_risk_count,
                excellent_students_count=excellent_count,
                class_wise_breakdown=class_breakdown,
                summary=summary
            )
        except ValueError as e:
            raise
        except Exception as e:
            logger.error(f"Error getting teacher aggregated analytics: {e}")
            raise
    
    # Helper methods for analytics calculations
    @staticmethod
    def _calculate_streaks(records: List[StudentAttendance]) -> tuple:
        """Calculate longest present/absent streaks and current streak"""
        if not records:
            return 0, 0, "present", 0
        
        sorted_records = sorted(records, key=lambda x: x.attendance_date)
        
        longest_present = 0
        longest_absent = 0
        current_present = 0
        current_absent = 0
        max_present = 0
        max_absent = 0
        
        for record in sorted_records:
            if record.is_present:
                current_present += 1
                current_absent = 0
                max_present = max(max_present, current_present)
            else:
                current_absent += 1
                current_present = 0
                max_absent = max(max_absent, current_absent)
        
        # Current streak (from most recent)
        sorted_reverse = sorted(records, key=lambda x: x.attendance_date, reverse=True)
        current_streak_type = "present"
        current_streak_days = 0
        
        for record in sorted_reverse:
            if record.is_present and current_streak_type == "present":
                current_streak_days += 1
            elif not record.is_present and current_streak_type == "absent":
                current_streak_days += 1
            else:
                break
        
        return max_present, max_absent, current_streak_type, current_streak_days
    
    @staticmethod
    def _calculate_monthly_breakdown(records: List[StudentAttendance]) -> List[MonthlyAttendanceData]:
        """Calculate monthly attendance breakdown"""
        monthly_stats = defaultdict(lambda: {"total": 0, "present": 0, "absent": 0, "late": 0, "excused": 0})
        
        for record in records:
            month_key = record.attendance_date.strftime("%Y-%m")
            monthly_stats[month_key]["total"] += 1
            if record.status == "Present":
                monthly_stats[month_key]["present"] += 1
            elif record.status == "Absent":
                monthly_stats[month_key]["absent"] += 1
            elif record.status == "Late":
                monthly_stats[month_key]["late"] += 1
            elif record.status == "Excused":
                monthly_stats[month_key]["excused"] += 1
        
        monthly_data = []
        for month, stats in sorted(monthly_stats.items()):
            percentage = (stats["present"] / stats["total"] * 100) if stats["total"] > 0 else 0.0
            monthly_data.append(MonthlyAttendanceData(
                month=month,
                total_days=stats["total"],
                present_days=stats["present"],
                absent_days=stats["absent"],
                late_days=stats["late"],
                excused_days=stats["excused"],
                attendance_percentage=round(percentage, 2)
            ))
        
        return monthly_data
    
    @staticmethod
    def _calculate_weekly_breakdown(records: List[StudentAttendance]) -> List[WeeklyAttendanceData]:
        """Calculate weekly attendance breakdown"""
        if not records:
            return []
        
        weekly_stats = defaultdict(lambda: {"total": 0, "present": 0, "absent": 0, "late": 0, "excused": 0, "dates": []})
        
        for record in records:
            # Get week start (Monday)
            days_since_monday = record.attendance_date.weekday()
            week_start = record.attendance_date - timedelta(days=days_since_monday)
            week_key = week_start.isoformat()
            
            weekly_stats[week_key]["total"] += 1
            weekly_stats[week_key]["dates"].append(record.attendance_date)
            if record.status == "Present":
                weekly_stats[week_key]["present"] += 1
            elif record.status == "Absent":
                weekly_stats[week_key]["absent"] += 1
            elif record.status == "Late":
                weekly_stats[week_key]["late"] += 1
            elif record.status == "Excused":
                weekly_stats[week_key]["excused"] += 1
        
        weekly_data = []
        for week_start_str, stats in sorted(weekly_stats.items()):
            week_start_date = date.fromisoformat(week_start_str)
            week_end_date = week_start_date + timedelta(days=6)
            dates = stats["dates"]
            week_number = week_start_date.isocalendar()[1]
            
            percentage = (stats["present"] / stats["total"] * 100) if stats["total"] > 0 else 0.0
            weekly_data.append(WeeklyAttendanceData(
                week_start=week_start_date,
                week_end=week_end_date,
                week_number=week_number,
                total_days=stats["total"],
                present_days=stats["present"],
                absent_days=stats["absent"],
                late_days=stats["late"],
                excused_days=stats["excused"],
                attendance_percentage=round(percentage, 2)
            ))
        
        return weekly_data
    
    @staticmethod
    def _calculate_day_of_week_breakdown(records: List[StudentAttendance]) -> List[DayOfWeekAttendanceData]:
        """Calculate day of week attendance breakdown"""
        day_stats = defaultdict(lambda: {"total": 0, "present": 0, "absent": 0, "late": 0, "excused": 0})
        day_names = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
        
        for record in records:
            day_num = record.attendance_date.weekday()
            day_stats[day_num]["total"] += 1
            if record.status == "Present":
                day_stats[day_num]["present"] += 1
            elif record.status == "Absent":
                day_stats[day_num]["absent"] += 1
            elif record.status == "Late":
                day_stats[day_num]["late"] += 1
            elif record.status == "Excused":
                day_stats[day_num]["excused"] += 1
        
        day_data = []
        for day_num in range(7):
            stats = day_stats[day_num]
            percentage = (stats["present"] / stats["total"] * 100) if stats["total"] > 0 else 0.0
            day_data.append(DayOfWeekAttendanceData(
                day_name=day_names[day_num],
                day_number=day_num,
                total_days=stats["total"],
                present_days=stats["present"],
                absent_days=stats["absent"],
                late_days=stats["late"],
                excused_days=stats["excused"],
                attendance_percentage=round(percentage, 2)
            ))
        
        return day_data
    
    @staticmethod
    def _calculate_subject_wise_analytics(
        db: Session,
        records: List[StudentAttendance],
        aggregated: bool = False
    ) -> List[SubjectWiseAnalytics]:
        """Calculate subject-wise analytics"""
        subject_stats = defaultdict(lambda: {"total": 0, "present": 0, "absent": 0, "late": 0, "excused": 0, "records": []})
        
        for record in records:
            subj_id = record.subject_id
            subject_stats[subj_id]["total"] += 1
            subject_stats[subj_id]["records"].append(record)
            if record.status == "Present":
                subject_stats[subj_id]["present"] += 1
            elif record.status == "Absent":
                subject_stats[subj_id]["absent"] += 1
            elif record.status == "Late":
                subject_stats[subj_id]["late"] += 1
            elif record.status == "Excused":
                subject_stats[subj_id]["excused"] += 1
        
        subject_analytics = []
        for subj_id, stats in subject_stats.items():
            subject = None
            if subj_id:
                subject = db.query(Subject).filter(Subject.id == subj_id).first()
            
            percentage = (stats["present"] / stats["total"] * 100) if stats["total"] > 0 else 0.0
            
            # Calculate trend (simplified - compare first half vs second half)
            trend = "stable"
            if len(stats["records"]) > 4:
                sorted_records = sorted(stats["records"], key=lambda x: x.attendance_date)
                mid = len(sorted_records) // 2
                first_half = sorted_records[:mid]
                second_half = sorted_records[mid:]
                
                first_present = sum(1 for r in first_half if r.is_present)
                second_present = sum(1 for r in second_half if r.is_present)
                first_pct = (first_present / len(first_half) * 100) if first_half else 0
                second_pct = (second_present / len(second_half) * 100) if second_half else 0
                
                if second_pct > first_pct + 5:
                    trend = "improving"
                elif second_pct < first_pct - 5:
                    trend = "declining"
            
            if subject:
                subject_summary = SubjectSummary(
                    id=subject.id,
                    name=subject.name,
                    code=subject.code,
                    max_marks=subject.max_marks,
                    is_active=subject.is_active
                )
            else:
                subject_summary = None
            
            subject_analytics.append(SubjectWiseAnalytics(
                subject=subject_summary,
                total_days=stats["total"],
                present_days=stats["present"],
                absent_days=stats["absent"],
                late_days=stats["late"],
                excused_days=stats["excused"],
                attendance_percentage=round(percentage, 2),
                trend=trend
            ))
        
        return sorted(subject_analytics, key=lambda x: x.attendance_percentage, reverse=True)
    
    @staticmethod
    def _calculate_attendance_trend(
        records: List[StudentAttendance],
        aggregated: bool = False
    ) -> List[AttendanceTrendData]:
        """Calculate daily attendance trend"""
        if not records:
            return []
        
        daily_stats = defaultdict(lambda: {"total": 0, "present": 0})
        
        for record in records:
            date_key = record.attendance_date
            daily_stats[date_key]["total"] += 1
            if record.is_present:
                daily_stats[date_key]["present"] += 1
        
        trend_data = []
        for date_key in sorted(daily_stats.keys()):
            stats = daily_stats[date_key]
            percentage = (stats["present"] / stats["total"] * 100) if stats["total"] > 0 else 0.0
            trend_data.append(AttendanceTrendData(
                date=date_key,
                attendance_percentage=round(percentage, 2),
                present_count=stats["present"],
                total_count=stats["total"]
            ))
        
        return trend_data

