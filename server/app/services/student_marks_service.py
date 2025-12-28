from sqlalchemy.orm import Session
from typing import Optional, List, Dict
from uuid import UUID
from sqlalchemy import and_, func
from app.models.student_marks import StudentMarks
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.subject import Subject
from app.models.academic_year import AcademicYear
from app.models.exam_type import ExamType
from app.schemas.student_marks import (
    StudentMarksCreate, StudentMarksBulkCreate, 
    StudentMarksBySubject, StudentMarksByExamType,
    SubjectMarksDetail, AggregateMarks, StudentAcademicReport,
    ComprehensiveStudentMarksResponse, SubjectPerformanceMetrics,
    ExamTypePerformance, GradeDistribution, PerformanceIndicators,
    ComprehensiveAggregateMetrics, StudentMarksSummary,
    ExamTypeWiseMarksDetail, SubjectMarksByExamType
)
from loguru import logger


class StudentMarksService:
    """Service layer for StudentMarks operations"""
    
    # Grade calculation thresholds (can be made configurable)
    GRADE_THRESHOLDS = {
        "A+": 90,
        "A": 80,
        "B+": 70,
        "B": 60,
        "C": 50,
        "D": 40,
        "F": 0
    }
    PASSING_PERCENTAGE = 40.0
    
    @staticmethod
    def _calculate_percentage(marks_obtained: float, max_marks: float) -> float:
        """Calculate percentage"""
        if max_marks == 0:
            return 0.0
        return round((marks_obtained / max_marks) * 100, 2)
    
    @staticmethod
    def _calculate_grade(percentage: float) -> str:
        """Calculate grade based on percentage"""
        for grade, threshold in StudentMarksService.GRADE_THRESHOLDS.items():
            if percentage >= threshold:
                return grade
        return "F"
    
    @staticmethod
    def _is_pass(percentage: float) -> bool:
        """Determine pass/fail status"""
        return percentage >= StudentMarksService.PASSING_PERCENTAGE
    
    @staticmethod
    def get_by_id(db: Session, marks_id: int) -> Optional[StudentMarks]:
        """Get marks by ID"""
        try:
            return db.query(StudentMarks).filter(StudentMarks.id == marks_id).first()
        except Exception as e:
            logger.error(f"Error getting marks by id {marks_id}: {e}")
            raise
    
    @staticmethod
    def validate_teacher_access(
        db: Session,
        teacher_id: int,
        student_id: int
    ) -> bool:
        """Validate if teacher has access to enter marks for student"""
        try:
            teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
            if not teacher:
                return False
            
            student = db.query(Student).filter(Student.id == student_id).first()
            if not student:
                return False
            
            # Teacher can enter marks if:
            # 1. Student belongs to same institute as teacher
            # 2. Student is assigned to this teacher (if teacher_id is set)
            if student.institute_id != teacher.institute_id:
                return False
            
            # If student has a teacher_id, it must match
            if student.teacher_id and student.teacher_id != teacher_id:
                return False
            
            return True
        except Exception as e:
            logger.error(f"Error validating teacher access: {e}")
            return False
    
    @staticmethod
    def create_marks(
        db: Session,
        marks_data: StudentMarksCreate,
        teacher_id: int,
        institute_id: int
    ) -> StudentMarks:
        """Create a single marks entry"""
        try:
            # Validate marks
            if marks_data.marks_obtained < 0:
                raise ValueError("Marks obtained cannot be negative")
            if marks_data.marks_obtained > marks_data.max_marks:
                raise ValueError("Marks obtained cannot exceed maximum marks")
            
            # Validate student exists
            student = db.query(Student).filter(Student.id == marks_data.student_id).first()
            if not student:
                raise ValueError(f"Student with id {marks_data.student_id} not found")
            
            # Validate subject exists
            subject = db.query(Subject).filter(Subject.id == marks_data.subject_id).first()
            if not subject:
                raise ValueError(f"Subject with id {marks_data.subject_id} not found")
            
            # Validate academic year exists
            academic_year = db.query(AcademicYear).filter(
                AcademicYear.id == marks_data.academic_year_id
            ).first()
            if not academic_year:
                raise ValueError(f"Academic year with id {marks_data.academic_year_id} not found")
            
            # Validate exam type exists
            exam_type = db.query(ExamType).filter(ExamType.id == marks_data.exam_type_id).first()
            if not exam_type:
                raise ValueError(f"Exam type with id {marks_data.exam_type_id} not found")
            
            # Validate teacher access
            if not StudentMarksService.validate_teacher_access(db, teacher_id, marks_data.student_id):
                raise ValueError("Teacher does not have access to enter marks for this student")
            
            # Check for duplicate entry
            existing = db.query(StudentMarks).filter(
                StudentMarks.student_id == marks_data.student_id,
                StudentMarks.subject_id == marks_data.subject_id,
                StudentMarks.academic_year_id == marks_data.academic_year_id,
                StudentMarks.exam_type_id == marks_data.exam_type_id
            ).first()
            if existing:
                raise ValueError("Marks entry already exists for this student, subject, academic year, and exam type")
            
            # Calculate percentage, grade, and pass status
            percentage = StudentMarksService._calculate_percentage(
                marks_data.marks_obtained, 
                marks_data.max_marks
            )
            grade = StudentMarksService._calculate_grade(percentage)
            is_pass = StudentMarksService._is_pass(percentage)
            
            # Create marks entry
            db_marks = StudentMarks(
                student_id=marks_data.student_id,
                subject_id=marks_data.subject_id,
                academic_year_id=marks_data.academic_year_id,
                exam_type_id=marks_data.exam_type_id,
                marks_obtained=marks_data.marks_obtained,
                max_marks=marks_data.max_marks,
                percentage=percentage,
                grade=grade,
                is_pass=is_pass,
                exam_date=marks_data.exam_date,
                remarks=marks_data.remarks,
                teacher_id=teacher_id,
                institute_id=institute_id
            )
            
            db.add(db_marks)
            db.commit()
            db.refresh(db_marks)
            
            # Update student aggregate marks
            StudentMarksService._update_student_aggregates(db, marks_data.student_id, marks_data.academic_year_id)
            
            logger.info(f"Created marks entry with id {db_marks.id} for student {marks_data.student_id}")
            return db_marks
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error creating marks: {e}")
            raise
    
    @staticmethod
    def create_marks_bulk(
        db: Session,
        bulk_data: StudentMarksBulkCreate,
        teacher_id: int,
        institute_id: int
    ) -> List[StudentMarks]:
        """Create multiple marks entries in bulk"""
        try:
            created_marks = []
            errors = []
            
            for marks_data in bulk_data.marks:
                try:
                    marks = StudentMarksService.create_marks(
                        db, marks_data, teacher_id, institute_id
                    )
                    created_marks.append(marks)
                except ValueError as e:
                    errors.append(f"Student {marks_data.student_id}, Subject {marks_data.subject_id}: {str(e)}")
                    continue
            
            if errors:
                logger.warning(f"Bulk upload completed with {len(errors)} errors: {errors}")
            
            logger.info(f"Bulk created {len(created_marks)} marks entries")
            return created_marks
        except Exception as e:
            db.rollback()
            logger.error(f"Error in bulk creating marks: {e}")
            raise
    
    @staticmethod
    def get_student_marks(
        db: Session,
        student_id: int,
        academic_year_id: Optional[int] = None,
        subject_id: Optional[int] = None,
        exam_type_id: Optional[int] = None
    ) -> List[StudentMarks]:
        """Get all marks for a student with optional filters"""
        try:
            query = db.query(StudentMarks).filter(StudentMarks.student_id == student_id)
            
            if academic_year_id:
                query = query.filter(StudentMarks.academic_year_id == academic_year_id)
            if subject_id:
                query = query.filter(StudentMarks.subject_id == subject_id)
            if exam_type_id:
                query = query.filter(StudentMarks.exam_type_id == exam_type_id)
            
            return query.order_by(StudentMarks.exam_date.desc(), StudentMarks.created_at.desc()).all()
        except Exception as e:
            logger.error(f"Error getting student marks: {e}")
            raise
    
    @staticmethod
    def get_student_marks_by_class(
        db: Session,
        student_id: int,
        class_name: str
    ) -> List[StudentMarks]:
        """Get marks for a student in a specific class"""
        try:
            # Find academic year by class name
            academic_year = db.query(AcademicYear).filter(
                AcademicYear.class_name == class_name
            ).first()
            
            if not academic_year:
                return []
            
            return StudentMarksService.get_student_marks(
                db, student_id, academic_year_id=academic_year.id
            )
        except Exception as e:
            logger.error(f"Error getting student marks by class: {e}")
            raise
    
    @staticmethod
    def get_student_marks_by_subject(
        db: Session,
        student_id: int,
        academic_year_id: Optional[int] = None
    ) -> List[StudentMarksBySubject]:
        """Get marks grouped by subject"""
        try:
            query = db.query(StudentMarks).filter(StudentMarks.student_id == student_id)
            
            if academic_year_id:
                query = query.filter(StudentMarks.academic_year_id == academic_year_id)
            
            all_marks = query.all()
            
            # Group by subject
            subject_groups: Dict[int, List[StudentMarks]] = {}
            for marks in all_marks:
                if marks.subject_id not in subject_groups:
                    subject_groups[marks.subject_id] = []
                subject_groups[marks.subject_id].append(marks)
            
            # Build response
            result = []
            for subject_id, marks_list in subject_groups.items():
                subject = db.query(Subject).filter(Subject.id == subject_id).first()
                if not subject:
                    continue
                
                total_obtained = sum(m.marks_obtained for m in marks_list)
                total_max = sum(m.max_marks for m in marks_list)
                percentage = StudentMarksService._calculate_percentage(total_obtained, total_max)
                
                result.append(StudentMarksBySubject(
                    subject=subject,
                    marks=marks_list,
                    subject_total=total_obtained,
                    subject_max=total_max,
                    subject_percentage=percentage
                ))
            
            return result
        except Exception as e:
            logger.error(f"Error getting student marks by subject: {e}")
            raise
    
    @staticmethod
    def get_student_academic_report(
        db: Session,
        student_id: int,
        academic_year_id: Optional[int] = None
    ) -> StudentAcademicReport:
        """Get complete academic report for a student"""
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
            
            # Get all marks for the academic year
            all_marks = StudentMarksService.get_student_marks(
                db, student_id, academic_year_id=academic_year_id
            )
            
            # Group by subject
            subject_groups: Dict[int, List[StudentMarks]] = {}
            for marks in all_marks:
                if marks.subject_id not in subject_groups:
                    subject_groups[marks.subject_id] = []
                subject_groups[marks.subject_id].append(marks)
            
            # Build subject details
            subject_details = []
            total_obtained = 0.0
            total_max = 0.0
            passed_subjects = 0
            
            for subject_id, marks_list in subject_groups.items():
                subject = db.query(Subject).filter(Subject.id == subject_id).first()
                if not subject:
                    continue
                
                subj_total = sum(m.marks_obtained for m in marks_list)
                subj_max = sum(m.max_marks for m in marks_list)
                subj_percentage = StudentMarksService._calculate_percentage(subj_total, subj_max)
                subj_grade = StudentMarksService._calculate_grade(subj_percentage)
                
                if StudentMarksService._is_pass(subj_percentage):
                    passed_subjects += 1
                
                total_obtained += subj_total
                total_max += subj_max
                
                subject_details.append(SubjectMarksDetail(
                    subject=subject,
                    marks_by_exam=marks_list,
                    total_marks=subj_total,
                    max_marks=subj_max,
                    percentage=subj_percentage,
                    grade=subj_grade
                ))
            
            # Calculate aggregate
            aggregate_percentage = StudentMarksService._calculate_percentage(total_obtained, total_max) if total_max > 0 else 0.0
            overall_grade = StudentMarksService._calculate_grade(aggregate_percentage)
            total_subjects = len(subject_details)
            pass_percentage = (passed_subjects / total_subjects * 100) if total_subjects > 0 else 0.0
            
            aggregate = AggregateMarks(
                total_marks_obtained=total_obtained,
                total_max_marks=total_max,
                aggregate_percentage=aggregate_percentage,
                overall_grade=overall_grade,
                total_subjects=total_subjects,
                passed_subjects=passed_subjects,
                pass_percentage=round(pass_percentage, 2)
            )
            
            return StudentAcademicReport(
                student_id=student.id,
                student_name=f"{student.first_name} {student.last_name}",
                enrollment_number=student.enrollment_number,
                current_class=student.current_class,
                academic_year=academic_year,
                subjects=subject_details,
                aggregate=aggregate
            )
        except ValueError as e:
            raise
        except Exception as e:
            logger.error(f"Error getting academic report: {e}")
            raise
    
    @staticmethod
    def _update_student_aggregates(
        db: Session,
        student_id: int,
        academic_year_id: int
    ):
        """Update student aggregate marks based on all marks in academic year"""
        try:
            # Get all marks for student in this academic year
            marks = db.query(StudentMarks).filter(
                StudentMarks.student_id == student_id,
                StudentMarks.academic_year_id == academic_year_id
            ).all()
            
            if not marks:
                return
            
            # Calculate aggregates
            total_obtained = sum(m.marks_obtained for m in marks)
            total_max = sum(m.max_marks for m in marks)
            aggregate_percentage = StudentMarksService._calculate_percentage(total_obtained, total_max) if total_max > 0 else 0.0
            
            # Count subjects and passed subjects
            subject_ids = set(m.subject_id for m in marks)
            total_subjects = len(subject_ids)
            
            # Calculate passed subjects (based on subject-wise aggregates)
            passed_subjects = 0
            for subject_id in subject_ids:
                subject_marks = [m for m in marks if m.subject_id == subject_id]
                subj_total = sum(m.marks_obtained for m in subject_marks)
                subj_max = sum(m.max_marks for m in subject_marks)
                subj_percentage = StudentMarksService._calculate_percentage(subj_total, subj_max) if subj_max > 0 else 0.0
                if StudentMarksService._is_pass(subj_percentage):
                    passed_subjects += 1
            
            # Update student record
            student = db.query(Student).filter(Student.id == student_id).first()
            if student:
                student.aggregate_marks = aggregate_percentage
                student.total_subjects = total_subjects
                student.passed_subjects = passed_subjects
                db.commit()
        except Exception as e:
            logger.error(f"Error updating student aggregates: {e}")
            # Don't raise, as this is a background update
    
    @staticmethod
    def update_marks(
        db: Session,
        marks_id: int,
        marks_data: dict
    ) -> Optional[StudentMarks]:
        """Update a marks entry"""
        try:
            marks = db.query(StudentMarks).filter(StudentMarks.id == marks_id).first()
            if not marks:
                return None
            
            # Update fields
            marks_obtained = marks_data.get("marks_obtained", marks.marks_obtained)
            max_marks = marks_data.get("max_marks", marks.max_marks)
            
            # Validate
            if marks_obtained < 0:
                raise ValueError("Marks obtained cannot be negative")
            if marks_obtained > max_marks:
                raise ValueError("Marks obtained cannot exceed maximum marks")
            
            # Update fields
            for key, value in marks_data.items():
                if value is not None and key not in ["marks_obtained", "max_marks"]:
                    setattr(marks, key, value)
            
            # Recalculate if marks changed
            if "marks_obtained" in marks_data or "max_marks" in marks_data:
                marks.marks_obtained = marks_obtained
                marks.max_marks = max_marks
                marks.percentage = StudentMarksService._calculate_percentage(marks_obtained, max_marks)
                marks.grade = StudentMarksService._calculate_grade(marks.percentage)
                marks.is_pass = StudentMarksService._is_pass(marks.percentage)
            
            db.commit()
            db.refresh(marks)
            
            # Update student aggregates
            StudentMarksService._update_student_aggregates(db, marks.student_id, marks.academic_year_id)
            
            logger.info(f"Updated marks entry with id {marks_id}")
            return marks
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error updating marks {marks_id}: {e}")
            raise
    
    @staticmethod
    def delete_marks(db: Session, marks_id: int) -> bool:
        """Delete a marks entry"""
        try:
            marks = db.query(StudentMarks).filter(StudentMarks.id == marks_id).first()
            if not marks:
                return False
            
            student_id = marks.student_id
            academic_year_id = marks.academic_year_id
            
            db.delete(marks)
            db.commit()
            
            # Update student aggregates
            StudentMarksService._update_student_aggregates(db, student_id, academic_year_id)
            
            logger.info(f"Deleted marks entry with id {marks_id}")
            return True
        except Exception as e:
            db.rollback()
            logger.error(f"Error deleting marks {marks_id}: {e}")
            raise
    
    @staticmethod
    def get_comprehensive_student_marks(
        db: Session,
        student_id: int,
        academic_year_id: Optional[int] = None
    ) -> ComprehensiveStudentMarksResponse:
        """Get comprehensive marks data for a student in current academic year with all metrics"""
        try:
            # Get student
            student = db.query(Student).filter(Student.id == student_id).first()
            if not student:
                raise ValueError(f"Student with id {student_id} not found")
            
            # Get current academic year if not specified
            if not academic_year_id:
                academic_year = db.query(AcademicYear).filter(
                    AcademicYear.institute_id == student.institute_id,
                    AcademicYear.is_current == True,
                    AcademicYear.is_active == True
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
            
            # Get all marks for the academic year
            all_marks = StudentMarksService.get_student_marks(
                db, student_id, academic_year_id=academic_year_id
            )
            
            # Get all subjects for the institute
            all_subjects = db.query(Subject).filter(
                Subject.institute_id == student.institute_id,
                Subject.is_active == True
            ).all()
            
            # Get all exam types for the institute
            all_exam_types = db.query(ExamType).filter(
                ExamType.institute_id == student.institute_id,
                ExamType.is_active == True
            ).all()
            
            # Group marks by subject
            marks_by_subject: Dict[int, List[StudentMarks]] = {}
            for marks in all_marks:
                if marks.subject_id not in marks_by_subject:
                    marks_by_subject[marks.subject_id] = []
                marks_by_subject[marks.subject_id].append(marks)
            
            # Group marks by exam type
            marks_by_exam_type: Dict[int, List[StudentMarks]] = {}
            for marks in all_marks:
                if marks.exam_type_id not in marks_by_exam_type:
                    marks_by_exam_type[marks.exam_type_id] = []
                marks_by_exam_type[marks.exam_type_id].append(marks)
            
            # Build subject performance metrics
            subject_performances = []
            total_obtained = 0.0
            total_max = 0.0
            passed_subjects = 0
            grade_counts = {"A+": 0, "A": 0, "B+": 0, "B": 0, "C": 0, "D": 0, "F": 0}
            subject_percentages: Dict[str, float] = {}
            
            for subject in all_subjects:
                subject_marks = marks_by_subject.get(subject.id, [])
                
                if not subject_marks:
                    # Subject with no marks
                    subject_performances.append(SubjectPerformanceMetrics(
                        subject=subject,
                        total_marks_obtained=0.0,
                        total_max_marks=0.0,
                        overall_percentage=0.0,
                        overall_grade=None,
                        is_pass=False,
                        exam_type_breakdown=[],
                        exam_count=0,
                        passed_exams=0,
                        failed_exams=0,
                        best_exam_percentage=None,
                        worst_exam_percentage=None,
                        best_exam_type=None,
                        worst_exam_type=None,
                        all_marks=[]
                    ))
                    continue
                
                # Calculate subject totals
                subj_total = sum(m.marks_obtained for m in subject_marks)
                subj_max = sum(m.max_marks for m in subject_marks)
                subj_percentage = StudentMarksService._calculate_percentage(subj_total, subj_max)
                subj_grade = StudentMarksService._calculate_grade(subj_percentage)
                is_pass = StudentMarksService._is_pass(subj_percentage)
                
                # Exam type breakdown for this subject
                exam_type_breakdown = []
                exam_percentages = []
                passed_exams = 0
                failed_exams = 0
                best_exam_pct = None
                worst_exam_pct = None
                best_exam_type_name = None
                worst_exam_type_name = None
                
                for marks_entry in subject_marks:
                    exam_type = next((et for et in all_exam_types if et.id == marks_entry.exam_type_id), None)
                    if exam_type:
                        exam_pct = marks_entry.percentage
                        exam_percentages.append(exam_pct)
                        if best_exam_pct is None or exam_pct > best_exam_pct:
                            best_exam_pct = exam_pct
                            best_exam_type_name = exam_type.name
                        if worst_exam_pct is None or exam_pct < worst_exam_pct:
                            worst_exam_pct = exam_pct
                            worst_exam_type_name = exam_type.name
                        
                        exam_type_breakdown.append({
                            "exam_type_id": exam_type.id,
                            "exam_type_name": exam_type.name,
                            "exam_type_code": exam_type.code,
                            "marks_obtained": marks_entry.marks_obtained,
                            "max_marks": marks_entry.max_marks,
                            "percentage": marks_entry.percentage,
                            "grade": marks_entry.grade,
                            "is_pass": marks_entry.is_pass,
                            "exam_date": marks_entry.exam_date.isoformat() if marks_entry.exam_date else None
                        })
                        
                        if marks_entry.is_pass:
                            passed_exams += 1
                        else:
                            failed_exams += 1
                
                # Update aggregates
                total_obtained += subj_total
                total_max += subj_max
                if is_pass:
                    passed_subjects += 1
                
                # Update grade counts
                if subj_grade in grade_counts:
                    grade_counts[subj_grade] += 1
                
                subject_percentages[subject.name] = subj_percentage
                
                # Create marks summaries - convert to StudentMarksSummary objects
                marks_summaries = []
                for m in subject_marks:
                    marks_summaries.append(StudentMarksSummary(
                        id=m.id,
                        student_id=m.student_id,
                        subject_id=m.subject_id,
                        academic_year_id=m.academic_year_id,
                        exam_type_id=m.exam_type_id,
                        marks_obtained=m.marks_obtained,
                        max_marks=m.max_marks,
                        percentage=m.percentage,
                        grade=m.grade,
                        is_pass=m.is_pass,
                        exam_date=m.exam_date
                    ))
                
                subject_performances.append(SubjectPerformanceMetrics(
                    subject=subject,
                    total_marks_obtained=subj_total,
                    total_max_marks=subj_max,
                    overall_percentage=subj_percentage,
                    overall_grade=subj_grade,
                    is_pass=is_pass,
                    exam_type_breakdown=exam_type_breakdown,
                    exam_count=len(subject_marks),
                    passed_exams=passed_exams,
                    failed_exams=failed_exams,
                    best_exam_percentage=best_exam_pct,
                    worst_exam_percentage=worst_exam_pct,
                    best_exam_type=best_exam_type_name,
                    worst_exam_type=worst_exam_type_name,
                    all_marks=marks_summaries
                ))
            
            # Build exam type performance
            exam_type_performances = []
            for exam_type in all_exam_types:
                exam_marks = marks_by_exam_type.get(exam_type.id, [])
                
                if not exam_marks:
                    continue
                
                exam_total = sum(m.marks_obtained for m in exam_marks)
                exam_max = sum(m.max_marks for m in exam_marks)
                exam_avg_pct = StudentMarksService._calculate_percentage(exam_total, exam_max)
                passed_count = sum(1 for m in exam_marks if m.is_pass)
                failed_count = len(exam_marks) - passed_count
                
                # Find best and worst subject for this exam type
                best_subj = None
                worst_subj = None
                best_pct = None
                worst_pct = None
                
                for marks_entry in exam_marks:
                    subject = next((s for s in all_subjects if s.id == marks_entry.subject_id), None)
                    if subject:
                        if best_pct is None or marks_entry.percentage > best_pct:
                            best_pct = marks_entry.percentage
                            best_subj = subject.name
                        if worst_pct is None or marks_entry.percentage < worst_pct:
                            worst_pct = marks_entry.percentage
                            worst_subj = subject.name
                
                exam_type_performances.append(ExamTypePerformance(
                    exam_type=exam_type,
                    total_marks_obtained=exam_total,
                    total_max_marks=exam_max,
                    average_percentage=exam_avg_pct,
                    exam_count=len(exam_marks),
                    passed_exams=passed_count,
                    failed_exams=failed_count,
                    best_subject=best_subj,
                    worst_subject=worst_subj
                ))
            
            # Calculate aggregate metrics
            aggregate_percentage = StudentMarksService._calculate_percentage(total_obtained, total_max) if total_max > 0 else 0.0
            overall_grade = StudentMarksService._calculate_grade(aggregate_percentage)
            total_subjects = len(all_subjects)
            subjects_with_marks = len([s for s in subject_performances if s.exam_count > 0])
            subjects_without_marks = total_subjects - subjects_with_marks
            completion_pct = (subjects_with_marks / total_subjects * 100) if total_subjects > 0 else 0.0
            
            # Count total exams
            total_exams = len(all_marks)
            passed_exams = sum(1 for m in all_marks if m.is_pass)
            failed_exams = total_exams - passed_exams
            exam_pass_pct = (passed_exams / total_exams * 100) if total_exams > 0 else 0.0
            
            # Build performance indicators
            if subject_percentages:
                best_subj_name = max(subject_percentages, key=subject_percentages.get)
                worst_subj_name = min(subject_percentages, key=subject_percentages.get)
                best_subj_pct = subject_percentages[best_subj_name]
                worst_subj_pct = subject_percentages[worst_subj_name]
                
                # Categorize subjects
                excellent = [name for name, pct in subject_percentages.items() if pct >= 80]
                good = [name for name, pct in subject_percentages.items() if 60 <= pct < 80]
                average = [name for name, pct in subject_percentages.items() if 40 <= pct < 60]
                failing = [name for name, pct in subject_percentages.items() if pct < 40]
                
                # Needs improvement (below 50%)
                needs_improvement = [name for name, pct in subject_percentages.items() if pct < 50]
            else:
                best_subj_name = None
                worst_subj_name = None
                best_subj_pct = None
                worst_subj_pct = None
                excellent = []
                good = []
                average = []
                failing = []
                needs_improvement = []
            
            performance_indicators = PerformanceIndicators(
                best_subject=best_subj_name,
                best_subject_percentage=best_subj_pct,
                worst_subject=worst_subj_name,
                worst_subject_percentage=worst_subj_pct,
                most_improved_subject=None,  # Would need historical data
                needs_improvement_subjects=needs_improvement,
                excellent_subjects=excellent,
                good_subjects=good,
                average_subjects=average,
                failing_subjects=failing
            )
            
            grade_distribution = GradeDistribution(
                a_plus_count=grade_counts["A+"],
                a_count=grade_counts["A"],
                b_plus_count=grade_counts["B+"],
                b_count=grade_counts["B"],
                c_count=grade_counts["C"],
                d_count=grade_counts["D"],
                f_count=grade_counts["F"],
                total_subjects=subjects_with_marks
            )
            
            aggregate_metrics = ComprehensiveAggregateMetrics(
                total_marks_obtained=total_obtained,
                total_max_marks=total_max,
                aggregate_percentage=aggregate_percentage,
                overall_grade=overall_grade,
                total_subjects=subjects_with_marks,
                passed_subjects=passed_subjects,
                failed_subjects=subjects_with_marks - passed_subjects,
                pass_percentage=round((passed_subjects / subjects_with_marks * 100) if subjects_with_marks > 0 else 0.0, 2),
                total_exams=total_exams,
                passed_exams=passed_exams,
                failed_exams=failed_exams,
                exam_pass_percentage=round(exam_pass_pct, 2),
                grade_distribution=grade_distribution,
                performance_indicators=performance_indicators
            )
            
            # Build exam type wise marks breakdown (shows each exam type with all subjects)
            exam_type_wise_marks_list = []
            for exam_type in all_exam_types:
                # Get all marks for this exam type
                exam_marks = marks_by_exam_type.get(exam_type.id, [])
                
                # Build subject marks list for this exam type
                subject_marks_list = []
                exam_total_obtained = 0.0
                exam_total_max = 0.0
                passed_subjects_count = 0
                failed_subjects_count = 0
                
                # Create a map of subject_id to marks for this exam type
                subject_marks_map: Dict[int, StudentMarks] = {}
                for marks_entry in exam_marks:
                    subject_marks_map[marks_entry.subject_id] = marks_entry
                
                # For each subject, get marks for this exam type (or None if no marks)
                for subject in all_subjects:
                    marks_entry = subject_marks_map.get(subject.id)
                    if marks_entry:
                        subject_marks_list.append(SubjectMarksByExamType(
                            subject_id=subject.id,
                            subject_name=subject.name,
                            subject_code=subject.code,
                            marks_obtained=marks_entry.marks_obtained,
                            max_marks=marks_entry.max_marks,
                            percentage=marks_entry.percentage,
                            grade=marks_entry.grade,
                            is_pass=marks_entry.is_pass,
                            exam_date=marks_entry.exam_date,
                            marks_entry_id=marks_entry.id
                        ))
                        exam_total_obtained += marks_entry.marks_obtained
                        exam_total_max += marks_entry.max_marks
                        if marks_entry.is_pass:
                            passed_subjects_count += 1
                        else:
                            failed_subjects_count += 1
                    else:
                        # Subject has no marks for this exam type
                        subject_marks_list.append(SubjectMarksByExamType(
                            subject_id=subject.id,
                            subject_name=subject.name,
                            subject_code=subject.code,
                            marks_obtained=0.0,
                            max_marks=0.0,
                            percentage=0.0,
                            grade=None,
                            is_pass=False,
                            exam_date=None,
                            marks_entry_id=None
                        ))
                
                # Calculate average percentage for this exam type
                exam_avg_pct = StudentMarksService._calculate_percentage(exam_total_obtained, exam_total_max) if exam_total_max > 0 else 0.0
                
                exam_type_wise_marks_list.append(ExamTypeWiseMarksDetail(
                    exam_type=exam_type,
                    subject_marks=subject_marks_list,
                    total_marks_obtained=exam_total_obtained,
                    total_max_marks=exam_total_max,
                    average_percentage=exam_avg_pct,
                    subjects_count=len([sm for sm in subject_marks_list if sm.marks_entry_id is not None]),
                    passed_subjects=passed_subjects_count,
                    failed_subjects=failed_subjects_count
                ))
            
            # Get last updated timestamp
            last_updated = None
            if all_marks:
                last_updated = max(m.updated_at for m in all_marks)
            
            return ComprehensiveStudentMarksResponse(
                student_id=student.id,
                student_name=f"{student.first_name} {student.last_name}",
                enrollment_number=student.enrollment_number,
                current_class=student.current_class,
                roll_number=student.roll_number,
                academic_year=academic_year,
                subjects=subject_performances,
                exam_type_performance=exam_type_performances,
                exam_type_wise_marks=exam_type_wise_marks_list,
                aggregate_metrics=aggregate_metrics,
                total_exam_entries=total_exams,
                subjects_with_marks=subjects_with_marks,
                subjects_without_marks=subjects_without_marks,
                completion_percentage=round(completion_pct, 2),
                last_updated=last_updated
            )
            
        except ValueError as e:
            raise
        except Exception as e:
            logger.error(f"Error getting comprehensive student marks: {e}")
            raise

