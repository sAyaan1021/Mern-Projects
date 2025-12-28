from sqlalchemy.orm import Session
from typing import Optional, Tuple, List, Dict
from sqlalchemy import func, case
from uuid import UUID
from datetime import datetime
from app.models.institute import Institute
from app.models.user import User
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.student_marks import StudentMarks
from app.models.student_attendance import StudentAttendance
from app.models.subject import Subject
from app.schemas.institute import InstituteCreate
from loguru import logger


class InstituteService:
    """Service layer for Institute operations"""
    
    @staticmethod
    def get_by_id(db: Session, institute_id: int) -> Optional[Institute]:
        """Get institute by ID"""
        try:
            return db.query(Institute).filter(Institute.id == institute_id).first()
        except Exception as e:
            logger.error(f"Error getting institute by id {institute_id}: {e}")
            raise
    
    @staticmethod
    def get_by_user_id(db: Session, user_id: UUID) -> Optional[Institute]:
        """Get institute by user_id"""
        try:
            return db.query(Institute).filter(Institute.user_id == user_id).first()
        except Exception as e:
            logger.error(f"Error getting institute by user_id {user_id}: {e}")
            raise
    
    @staticmethod
    def create_institute(
        db: Session,
        institute_data: InstituteCreate,
        user_id: UUID
    ) -> Institute:
        """Create a new institute (called by admin)"""
        try:
            # Verify user exists and is valid
            user = db.query(User).filter(User.id == user_id).first()
            if not user:
                raise ValueError(f"User with id {user_id} not found")
            
            # Check if user already has an institute
            existing_institute = db.query(Institute).filter(Institute.user_id == user_id).first()
            if existing_institute:
                raise ValueError(f"User {user_id} already has an institute")
            
            # Check if code already exists
            existing_code = db.query(Institute).filter(Institute.code == institute_data.code).first()
            if existing_code:
                raise ValueError(f"Institute with code '{institute_data.code}' already exists")
            
            # Create institute
            db_institute = Institute(
                **institute_data.model_dump(),
                user_id=user_id
            )
            
            db.add(db_institute)
            db.commit()
            db.refresh(db_institute)
            logger.info(f"Created institute with id {db_institute.id} for user {user_id}")
            return db_institute
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error creating institute: {e}")
            raise
    
    @staticmethod
    def get_all_institutes(
        db: Session,
        state: Optional[str] = None,
        district: Optional[str] = None,
        institute_type: Optional[str] = None,
        is_active: Optional[bool] = None,
        skip: int = 0,
        limit: int = 100
    ) -> Tuple[List[Institute], int]:
        """Get all institutes with optional filters (for super admin)"""
        try:
            query = db.query(Institute)
            
            # Apply filters
            if state:
                query = query.filter(Institute.state == state)
            
            if district:
                query = query.filter(Institute.district == district)
            
            if institute_type:
                query = query.filter(Institute.institute_type == institute_type)
            
            if is_active is not None:
                query = query.filter(Institute.is_active == is_active)
            
            # Get total count before pagination
            total = query.count()
            
            # Apply pagination and ordering
            institutes = query.order_by(Institute.created_at.desc()).offset(skip).limit(limit).all()
            
            return institutes, total
        except Exception as e:
            logger.error(f"Error getting all institutes: {e}")
            raise
    
    @staticmethod
    def get_comprehensive_institute_analytics(db: Session, institute_id: int) -> Dict:
        """Get comprehensive analytics for a single institute"""
        try:
            # Get institute
            institute = db.query(Institute).filter(Institute.id == institute_id).first()
            if not institute:
                raise ValueError(f"Institute with id {institute_id} not found")
            
            # ========== BASIC INFORMATION ==========
            basic_info = {
                "id": institute.id,
                "name": institute.name,
                "code": institute.code,
                "email": institute.email,
                "phone": institute.phone,
                "address": institute.address,
                "district": institute.district,
                "state": institute.state,
                "pincode": institute.pincode,
                "institute_type": institute.institute_type,
                "affiliation_number": institute.affiliation_number,
                "establishment_year": institute.establishment_year,
                "is_active": institute.is_active,
                "created_at": institute.created_at.isoformat() if institute.created_at else None,
                "updated_at": institute.updated_at.isoformat() if institute.updated_at else None
            }
            
            # ========== STUDENT STATISTICS ==========
            students = db.query(Student).filter(
                Student.institute_id == institute_id,
                Student.is_active == True
            ).all()
            total_students = len(students)
            
            # Student breakdowns
            gender_breakdown = db.query(
                Student.gender,
                func.count(Student.id).label('count')
            ).filter(
                Student.institute_id == institute_id,
                Student.is_active == True
            ).group_by(Student.gender).all()
            
            class_breakdown = db.query(
                Student.current_class,
                func.count(Student.id).label('count')
            ).filter(
                Student.institute_id == institute_id,
                Student.is_active == True
            ).group_by(Student.current_class).all()
            
            # Average student metrics
            avg_student_marks = db.query(func.avg(Student.aggregate_marks)).filter(
                Student.institute_id == institute_id,
                Student.is_active == True
            ).scalar() or 0.0
            
            avg_student_attendance = db.query(func.avg(Student.aggregate_attendance)).filter(
                Student.institute_id == institute_id,
                Student.is_active == True
            ).scalar() or 0.0
            
            # ========== TEACHER STATISTICS ==========
            teachers = db.query(Teacher).filter(
                Teacher.institute_id == institute_id,
                Teacher.is_active == True
            ).all()
            total_teachers = len(teachers)
            
            # Teacher breakdowns
            teacher_gender_breakdown = db.query(
                Teacher.gender,
                func.count(Teacher.id).label('count')
            ).filter(
                Teacher.institute_id == institute_id,
                Teacher.is_active == True
            ).group_by(Teacher.gender).all()
            
            # Average teacher experience
            avg_teacher_experience = db.query(func.avg(Teacher.experience_years)).filter(
                Teacher.institute_id == institute_id,
                Teacher.is_active == True
            ).scalar() or 0.0
            
            # Teacher qualifications breakdown
            qualification_breakdown = db.query(
                Teacher.qualification,
                func.count(Teacher.id).label('count')
            ).filter(
                Teacher.institute_id == institute_id,
                Teacher.is_active == True,
                Teacher.qualification.isnot(None)
            ).group_by(Teacher.qualification).all()
            
            # ========== SUBJECT ANALYTICS ==========
            subject_stats = db.query(
                Subject.id,
                Subject.name,
                Subject.code,
                func.avg(StudentMarks.percentage).label('avg_percentage'),
                func.count(StudentMarks.id).label('total_exams'),
                func.sum(case((StudentMarks.is_pass == True, 1), else_=0)).label('passed_exams'),
                func.min(StudentMarks.percentage).label('min_percentage'),
                func.max(StudentMarks.percentage).label('max_percentage')
            ).join(
                StudentMarks, StudentMarks.subject_id == Subject.id
            ).filter(
                StudentMarks.institute_id == institute_id
            ).group_by(
                Subject.id, Subject.name, Subject.code
            ).all()
            
            subject_analytics = [
                {
                    "subject_id": subj_id,
                    "subject_name": subj_name,
                    "subject_code": subj_code or "",
                    "average_score": round(float(avg_percentage or 0), 2),
                    "total_exams": total_exams or 0,
                    "passed_exams": passed_exams or 0,
                    "pass_rate": round((passed_exams / total_exams * 100) if total_exams > 0 else 0, 2),
                    "min_score": round(float(min_percentage or 0), 2),
                    "max_score": round(float(max_percentage or 0), 2)
                }
                for subj_id, subj_name, subj_code, avg_percentage, total_exams, passed_exams, min_percentage, max_percentage in subject_stats
            ]
            
            # ========== ATTENDANCE STATISTICS ==========
            total_attendance_records = db.query(StudentAttendance).filter(
                StudentAttendance.institute_id == institute_id
            ).count()
            
            present_count = db.query(StudentAttendance).filter(
                StudentAttendance.institute_id == institute_id,
                StudentAttendance.is_present == True
            ).count()
            
            status_breakdown = db.query(
                StudentAttendance.status,
                func.count(StudentAttendance.id).label('count')
            ).filter(
                StudentAttendance.institute_id == institute_id
            ).group_by(StudentAttendance.status).all()
            
            overall_attendance_percentage = (present_count / total_attendance_records * 100) if total_attendance_records > 0 else 0
            
            attendance_stats = {
                "total_attendance_records": total_attendance_records,
                "present_count": present_count,
                "absent_count": total_attendance_records - present_count,
                "overall_attendance_percentage": round(overall_attendance_percentage, 2),
                "status_breakdown": {status: count for status, count in status_breakdown}
            }
            
            # ========== MARKS STATISTICS ==========
            marks_query = db.query(StudentMarks).filter(
                StudentMarks.institute_id == institute_id
            )
            
            total_exams = marks_query.count()
            passed_count = marks_query.filter(StudentMarks.is_pass == True).count()
            failed_count = total_exams - passed_count
            
            avg_marks = db.query(func.avg(StudentMarks.percentage)).filter(
                StudentMarks.institute_id == institute_id
            ).scalar() or 0.0
            
            grade_distribution = db.query(
                StudentMarks.grade,
                func.count(StudentMarks.id).label('count')
            ).filter(
                StudentMarks.institute_id == institute_id
            ).group_by(StudentMarks.grade).all()
            
            marks_stats = {
                "total_exams": total_exams,
                "passed_exams": passed_count,
                "failed_exams": failed_count,
                "pass_rate": round((passed_count / total_exams * 100) if total_exams > 0 else 0, 2),
                "average_percentage": round(float(avg_marks), 2),
                "grade_distribution": {grade or "Not Graded": count for grade, count in grade_distribution}
            }
            
            # ========== RATIOS AND RATES ==========
            teacher_student_ratio = round(total_students / total_teachers, 2) if total_teachers > 0 else 0
            
            return {
                "institute": basic_info,
                "generated_at": datetime.now().isoformat(),
                
                # Student Statistics
                "student_statistics": {
                    "total_students": total_students,
                    "active_students": institute.active_students,
                    "average_marks": round(float(avg_student_marks), 2),
                    "average_attendance": round(float(avg_student_attendance), 2),
                    "gender_distribution": {gender or "Not Specified": count for gender, count in gender_breakdown},
                    "class_distribution": {cls or "Not Specified": count for cls, count in class_breakdown},
                    "total_passed_students": institute.total_passed_students,
                    "pass_percentage": round(float(institute.pass_percentage), 2)
                },
                
                # Teacher Statistics
                "teacher_statistics": {
                    "total_teachers": total_teachers,
                    "active_teachers": institute.active_teachers,
                    "average_experience_years": round(float(avg_teacher_experience), 2),
                    "gender_distribution": {gender or "Not Specified": count for gender, count in teacher_gender_breakdown},
                    "qualification_distribution": {qual or "Not Specified": count for qual, count in qualification_breakdown}
                },
                
                # Ratios and Rates
                "ratios_and_rates": {
                    "teacher_student_ratio": teacher_student_ratio
                },
                
                # Institute Statistics (from rollup fields)
                "institute_statistics": {
                    "average_marks": round(float(institute.average_students_aggregate_marks), 2),
                    "average_attendance": round(float(institute.average_students_aggregate_attendance), 2),
                    "average_teacher_experience": round(float(institute.average_teacher_experience), 2)
                },
                
                # Subject Analytics
                "subject_analytics": subject_analytics,
                
                # Attendance Statistics
                "attendance_statistics": attendance_stats,
                
                # Marks Statistics
                "marks_statistics": marks_stats
            }
        except ValueError as e:
            raise
        except Exception as e:
            logger.error(f"Error getting comprehensive institute analytics: {e}")
            raise




