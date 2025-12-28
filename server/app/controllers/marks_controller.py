from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List, Optional
from uuid import UUID
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_teacher
from app.models.user import User, UserRole
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.subject import Subject
from app.models.academic_year import AcademicYear
from app.models.exam_type import ExamType
from app.schemas.student_marks import (
    StudentMarksCreate, StudentMarksBulkCreate, StudentMarksUpdate,
    StudentMarksResponse, StudentMarksSummary, StudentMarksBySubject,
    StudentAcademicReport, ComprehensiveStudentMarksResponse
)
from app.services.student_marks_service import StudentMarksService
from loguru import logger
import csv
import io

router = APIRouter(prefix="/marks", tags=["marks"])


# ==================== TEACHER ENDPOINTS ====================

@router.post("/upload", response_model=StudentMarksResponse, status_code=status.HTTP_201_CREATED)
def upload_marks(
    marks_data: StudentMarksCreate,
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """Upload single marks entry (Teacher only)"""
    try:
        # Get teacher record
        teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher record not found"
            )
        
        # Create marks entry
        marks = StudentMarksService.create_marks(
            db=db,
            marks_data=marks_data,
            teacher_id=teacher.id,
            institute_id=teacher.institute_id
        )
        
        logger.info(f"Teacher {current_user.id} uploaded marks entry {marks.id}")
        return marks
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in upload_marks endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.post("/upload-bulk", response_model=List[StudentMarksResponse], status_code=status.HTTP_201_CREATED)
def upload_marks_bulk(
    bulk_data: StudentMarksBulkCreate,
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """Upload multiple marks entries in bulk (Teacher only)"""
    try:
        # Get teacher record
        teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher record not found"
            )
        
        # Create marks entries
        marks_list = StudentMarksService.create_marks_bulk(
            db=db,
            bulk_data=bulk_data,
            teacher_id=teacher.id,
            institute_id=teacher.institute_id
        )
        
        logger.info(f"Teacher {current_user.id} bulk uploaded {len(marks_list)} marks entries")
        return marks_list
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in upload_marks_bulk endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/generate-csv-template")
def generate_csv_template(
    subject_id: int,
    academic_year_id: int,
    exam_type_id: int,
    class_name: Optional[str] = None,
    class_teacher_id: Optional[int] = None,
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """
    Generate a pre-filled CSV template for marks upload (Teacher only)
    
    The CSV will have:
    - All students under the teacher (or filtered by class/class_teacher)
    - Pre-filled: student_id, student_name, enrollment_number, subject_id, 
                   academic_year_id, exam_type_id, max_marks (from exam_type)
    - Empty fields for teacher to fill: marks_obtained, exam_date, remarks
    
    Query Parameters:
    - subject_id: Required - Subject ID
    - academic_year_id: Required - Academic Year ID  
    - exam_type_id: Required - Exam Type ID
    - class_name: Optional - Filter students by class
    - class_teacher_id: Optional - Filter students by class teacher
    """
    try:
        # Get teacher record
        teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher record not found"
            )
        
        # Validate subject exists
        subject = db.query(Subject).filter(Subject.id == subject_id).first()
        if not subject:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Subject with id {subject_id} not found"
            )
        
        # Validate academic year exists
        academic_year = db.query(AcademicYear).filter(
            AcademicYear.id == academic_year_id
        ).first()
        if not academic_year:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Academic year with id {academic_year_id} not found"
            )
        
        # Validate exam type exists
        exam_type = db.query(ExamType).filter(ExamType.id == exam_type_id).first()
        if not exam_type:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Exam type with id {exam_type_id} not found"
            )
        
        # Verify all belong to same institute
        if subject.institute_id != teacher.institute_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Subject does not belong to your institute"
            )
        if academic_year.institute_id != teacher.institute_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Academic year does not belong to your institute"
            )
        if exam_type.institute_id != teacher.institute_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Exam type does not belong to your institute"
            )
        
        # Get students - filter by teacher's institute
        query = db.query(Student).filter(Student.institute_id == teacher.institute_id)
        
        # Apply optional filters
        if class_name:
            query = query.filter(Student.current_class == class_name)
        
        if class_teacher_id:
            # Verify class teacher belongs to same institute
            class_teacher = db.query(Teacher).filter(Teacher.id == class_teacher_id).first()
            if not class_teacher or class_teacher.institute_id != teacher.institute_id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid class teacher ID"
                )
            query = query.filter(Student.class_teacher_id == class_teacher_id)
        
        # Get only active students
        query = query.filter(Student.is_active == True)
        
        # Order by enrollment number or name
        students = query.order_by(Student.enrollment_number).all()
        
        if not students:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No students found matching the criteria"
            )
        
        # Create CSV in memory
        output = io.StringIO()
        writer = csv.writer(output)
        
        # Write header row
        header = [
            'student_id',
            'student_name',
            'enrollment_number',
            'roll_number',
            'subject_id',
            'subject_name',
            'academic_year_id',
            'academic_year_name',
            'exam_type_id',
            'exam_type_name',
            'max_marks',
            'marks_obtained',
            'exam_date',
            'remarks'
        ]
        writer.writerow(header)
        
        # Get max_marks from exam_type (or use subject max_marks as fallback)
        default_max_marks = exam_type.max_marks if exam_type.max_marks else subject.max_marks
        
        # Write data rows
        for student in students:
            row = [
                student.id,                                    # student_id
                f"{student.first_name} {student.last_name}",   # student_name
                student.enrollment_number,                     # enrollment_number
                student.roll_number or "",                     # roll_number
                subject_id,                                    # subject_id (pre-filled)
                subject.name,                                  # subject_name (for reference)
                academic_year_id,                              # academic_year_id (pre-filled)
                academic_year.name,                            # academic_year_name (for reference)
                exam_type_id,                                  # exam_type_id (pre-filled)
                exam_type.name,                                # exam_type_name (for reference)
                default_max_marks,                             # max_marks (pre-filled)
                "",                                            # marks_obtained (empty - teacher fills)
                "",                                            # exam_date (empty - teacher fills)
                ""                                             # remarks (empty - teacher fills)
            ]
            writer.writerow(row)
        
        # Prepare response
        output.seek(0)
        csv_content = output.getvalue()
        output.close()
        
        # Generate filename
        filename = f"marks_template_{subject.name}_{exam_type.name}_{academic_year.name}.csv"
        # Clean filename (remove special characters)
        filename = "".join(c for c in filename if c.isalnum() or c in (' ', '-', '_', '.')).strip()
        filename = filename.replace(' ', '_')
        
        # Return CSV as download
        return StreamingResponse(
            io.BytesIO(csv_content.encode('utf-8')),
            media_type="text/csv",
            headers={
                "Content-Disposition": f"attachment; filename={filename}"
            }
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in generate_csv_template endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.post("/upload-csv", response_model=List[StudentMarksResponse], status_code=status.HTTP_201_CREATED)
async def upload_marks_csv(
    file: UploadFile = File(...),
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """Upload marks from CSV file (Teacher only)
    
    Supports both formats:
    - Old format: student_id, subject_id, academic_year_id, exam_type_id, marks_obtained, max_marks, exam_date, remarks
    - New format: Includes additional columns like student_name, enrollment_number, etc. (these are ignored)
    """
    try:
        # Get teacher record
        teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher record not found"
            )
        
        # Read CSV file
        contents = await file.read()
        csv_content = contents.decode('utf-8')
        csv_reader = csv.DictReader(io.StringIO(csv_content))
        
        # Parse CSV and create marks entries
        marks_list = []
        errors = []
        
        for row_num, row in enumerate(csv_reader, start=2):  # Start at 2 (header is row 1)
            try:
                # Extract required fields (handle both old and new CSV formats)
                # The new format has extra columns which we'll ignore
                student_id = row.get('student_id')
                subject_id = row.get('subject_id')
                academic_year_id = row.get('academic_year_id')
                exam_type_id = row.get('exam_type_id')
                marks_obtained = row.get('marks_obtained')
                max_marks = row.get('max_marks')
                
                # Validate required fields
                required_fields = {
                    'student_id': student_id,
                    'subject_id': subject_id,
                    'academic_year_id': academic_year_id,
                    'exam_type_id': exam_type_id,
                    'marks_obtained': marks_obtained,
                    'max_marks': max_marks
                }
                
                missing_fields = [field for field, value in required_fields.items() if not value or value == ""]
                if missing_fields:
                    raise ValueError(f"Missing required fields: {', '.join(missing_fields)}")
                
                # Create marks entry
                marks_data = StudentMarksCreate(
                    student_id=int(student_id),
                    subject_id=int(subject_id),
                    academic_year_id=int(academic_year_id),
                    exam_type_id=int(exam_type_id),
                    marks_obtained=float(marks_obtained),
                    max_marks=float(max_marks),
                    exam_date=row.get('exam_date') if row.get('exam_date') and row.get('exam_date').strip() else None,
                    remarks=row.get('remarks') if row.get('remarks') and row.get('remarks').strip() else None
                )
                
                marks = StudentMarksService.create_marks(
                    db=db,
                    marks_data=marks_data,
                    teacher_id=teacher.id,
                    institute_id=teacher.institute_id
                )
                marks_list.append(marks)
                
            except Exception as e:
                errors.append(f"Row {row_num}: {str(e)}")
                continue
        
        if errors:
            logger.warning(f"CSV upload completed with {len(errors)} errors: {errors}")
        
        logger.info(f"Teacher {current_user.id} uploaded {len(marks_list)} marks entries from CSV")
        return marks_list
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in upload_marks_csv endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )


@router.put("/{marks_id}", response_model=StudentMarksResponse)
def update_marks(
    marks_id: int,
    marks_data: StudentMarksUpdate,
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """Update a marks entry (Teacher only)"""
    try:
        # Get teacher record
        teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher record not found"
            )
        
        # Get marks entry
        marks = StudentMarksService.get_by_id(db, marks_id)
        if not marks:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Marks entry with id {marks_id} not found"
            )
        
        # Verify teacher owns this entry or has access
        if marks.teacher_id != teacher.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only update marks entries you created"
            )
        
        # Update marks
        updated_marks = StudentMarksService.update_marks(
            db=db,
            marks_id=marks_id,
            marks_data=marks_data.model_dump(exclude_unset=True)
        )
        
        logger.info(f"Teacher {current_user.id} updated marks entry {marks_id}")
        return updated_marks
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in update_marks endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.delete("/{marks_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_marks(
    marks_id: int,
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """Delete a marks entry (Teacher only)"""
    try:
        # Get teacher record
        teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher record not found"
            )
        
        # Get marks entry
        marks = StudentMarksService.get_by_id(db, marks_id)
        if not marks:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Marks entry with id {marks_id} not found"
            )
        
        # Verify teacher owns this entry
        if marks.teacher_id != teacher.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only delete marks entries you created"
            )
        
        # Delete marks
        success = StudentMarksService.delete_marks(db, marks_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Marks entry with id {marks_id} not found"
            )
        
        logger.info(f"Teacher {current_user.id} deleted marks entry {marks_id}")
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in delete_marks endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/student/{student_id}", response_model=List[StudentMarksResponse])
def get_student_marks(
    student_id: int,
    academic_year_id: Optional[int] = None,
    subject_id: Optional[int] = None,
    exam_type_id: Optional[int] = None,
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """Get all marks for a student (Teacher view)"""
    try:
        # Get teacher record
        teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher record not found"
            )
        
        # Verify student exists and belongs to same institute
        student = db.query(Student).filter(Student.id == student_id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Student with id {student_id} not found"
            )
        
        if student.institute_id != teacher.institute_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Student does not belong to your institute"
            )
        
        # Get marks
        marks = StudentMarksService.get_student_marks(
            db=db,
            student_id=student_id,
            academic_year_id=academic_year_id,
            subject_id=subject_id,
            exam_type_id=exam_type_id
        )
        
        return marks
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_student_marks endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/student/{student_id}/comprehensive", response_model=ComprehensiveStudentMarksResponse)
def get_student_comprehensive_marks(
    student_id: int,
    academic_year_id: Optional[int] = None,
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """
    Get comprehensive marks data for a student in current academic year (Teacher view)
    
    Returns complete marks data including:
    - Subject-wise detailed performance with exam type breakdowns
    - Exam type performance analysis
    - Overall aggregate metrics
    - Grade distribution
    - Performance indicators (best/worst subjects, needs improvement, etc.)
    - Completion statistics
    """
    try:
        # Get teacher record
        teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher record not found"
            )
        
        # Verify student exists and belongs to same institute
        student = db.query(Student).filter(Student.id == student_id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Student with id {student_id} not found"
            )
        
        if student.institute_id != teacher.institute_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Student does not belong to your institute"
            )
        
        # Get comprehensive marks data
        comprehensive_data = StudentMarksService.get_comprehensive_student_marks(
            db=db,
            student_id=student_id,
            academic_year_id=academic_year_id
        )
        
        return comprehensive_data
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_student_comprehensive_marks endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


# ==================== STUDENT ENDPOINTS ====================

@router.get("/my-marks", response_model=List[StudentMarksResponse])
def get_my_marks(
    academic_year_id: Optional[int] = None,
    subject_id: Optional[int] = None,
    exam_type_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get own marks (Student only)"""
    try:
        if current_user.role != UserRole.STUDENT:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Student role required"
            )
        
        # Get student record
        student = db.query(Student).filter(Student.user_id == current_user.id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Student record not found"
            )
        
        # Get marks
        marks = StudentMarksService.get_student_marks(
            db=db,
            student_id=student.id,
            academic_year_id=academic_year_id,
            subject_id=subject_id,
            exam_type_id=exam_type_id
        )
        
        return marks
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_my_marks endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/my-marks/by-subject", response_model=List[StudentMarksBySubject])
def get_my_marks_by_subject(
    academic_year_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get own marks grouped by subject (Student only)"""
    try:
        if current_user.role != UserRole.STUDENT:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Student role required"
            )
        
        # Get student record
        student = db.query(Student).filter(Student.user_id == current_user.id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Student record not found"
            )
        
        # Get marks by subject
        marks_by_subject = StudentMarksService.get_student_marks_by_subject(
            db=db,
            student_id=student.id,
            academic_year_id=academic_year_id
        )
        
        return marks_by_subject
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_my_marks_by_subject endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/my-marks/academic-report", response_model=StudentAcademicReport)
def get_my_academic_report(
    academic_year_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get complete academic report (Student only)"""
    try:
        if current_user.role != UserRole.STUDENT:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Student role required"
            )
        
        # Get student record
        student = db.query(Student).filter(Student.user_id == current_user.id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Student record not found"
            )
        
        # Get academic report
        report = StudentMarksService.get_student_academic_report(
            db=db,
            student_id=student.id,
            academic_year_id=academic_year_id
        )
        
        return report
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_my_academic_report endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/my-marks/class/{class_name}", response_model=List[StudentMarksResponse])
def get_my_marks_by_class(
    class_name: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get own marks for a specific class (Student only)"""
    try:
        if current_user.role != UserRole.STUDENT:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Student role required"
            )
        
        # Get student record
        student = db.query(Student).filter(Student.user_id == current_user.id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Student record not found"
            )
        
        # Get marks by class
        marks = StudentMarksService.get_student_marks_by_class(
            db=db,
            student_id=student.id,
            class_name=class_name
        )
        
        return marks
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_my_marks_by_class endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/my-marks/comprehensive", response_model=ComprehensiveStudentMarksResponse)
def get_my_comprehensive_marks(
    academic_year_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get comprehensive marks data for current academic year (Student only)
    
    Returns complete marks data including:
    - Subject-wise detailed performance with exam type breakdowns
    - Exam type performance analysis
    - Overall aggregate metrics
    - Grade distribution
    - Performance indicators (best/worst subjects, needs improvement, etc.)
    - Completion statistics
    """
    try:
        if current_user.role != UserRole.STUDENT:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Student role required"
            )
        
        # Get student record
        student = db.query(Student).filter(Student.user_id == current_user.id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Student record not found"
            )
        
        # Get comprehensive marks data
        comprehensive_data = StudentMarksService.get_comprehensive_student_marks(
            db=db,
            student_id=student.id,
            academic_year_id=academic_year_id
        )
        
        return comprehensive_data
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_my_comprehensive_marks endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )

