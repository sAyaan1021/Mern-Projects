from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import date
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_teacher, require_admin, require_institute
from app.models.institute import Institute
from app.models.user import User, UserRole
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.subject import Subject
from app.models.academic_year import AcademicYear
from app.schemas.student_attendance import (
    StudentAttendanceCreate, StudentAttendanceBulkCreate, ClassAttendanceCreate,
    StudentAttendanceUpdate, StudentAttendanceResponse, AttendanceStatistics,
    StudentAttendanceReport, ClassAttendanceReport,
    ComprehensiveStudentAttendanceAnalytics, TeacherAggregatedAttendanceAnalytics
)
from app.services.student_attendance_service import StudentAttendanceService
from loguru import logger
import csv
import io

router = APIRouter(prefix="/attendance", tags=["attendance"])


def get_institute_id_for_user(db: Session, current_user: User) -> Optional[int]:
    """Helper function to get institute_id based on user role"""
    if current_user.role == UserRole.TEACHER:
        teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if teacher:
            return teacher.institute_id
    elif current_user.role == UserRole.INSTITUTE:
        institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
        if institute:
            return institute.id
    elif current_user.role in [UserRole.ADMIN, UserRole.SUPER_ADMIN]:
        # Admins can access any institute, so return None to indicate no restriction
        return None
    return None


# ==================== TEACHER/INSTITUTE/ADMIN ENDPOINTS ====================

@router.post("/mark", response_model=StudentAttendanceResponse, status_code=status.HTTP_201_CREATED)
def mark_attendance(
    attendance_data: StudentAttendanceCreate,
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """Mark single attendance record (Teacher only)"""
    try:
        # Get teacher record
        teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher record not found"
            )
        
        # Create attendance entry
        attendance = StudentAttendanceService.create_attendance(
            db=db,
            attendance_data=attendance_data,
            teacher_id=teacher.id,
            institute_id=teacher.institute_id
        )
        
        logger.info(f"Teacher {current_user.id} marked attendance entry {attendance.id}")
        return attendance
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in mark_attendance endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.post("/mark-bulk", response_model=List[StudentAttendanceResponse], status_code=status.HTTP_201_CREATED)
def mark_attendance_bulk(
    bulk_data: StudentAttendanceBulkCreate,
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """Mark attendance for multiple students in bulk (Teacher only)"""
    try:
        # Get teacher record
        teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher record not found"
            )
        
        # Create attendance entries
        attendance_list = StudentAttendanceService.create_attendance_bulk(
            db=db,
            bulk_data=bulk_data,
            teacher_id=teacher.id,
            institute_id=teacher.institute_id
        )
        
        logger.info(f"Teacher {current_user.id} bulk marked {len(attendance_list)} attendance entries")
        return attendance_list
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in mark_attendance_bulk endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.post("/mark-class", response_model=List[StudentAttendanceResponse], status_code=status.HTTP_201_CREATED)
def mark_class_attendance(
    class_data: ClassAttendanceCreate,
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """Mark attendance for entire class on a date (Teacher only)"""
    try:
        # Get teacher record
        teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher record not found"
            )
        
        # Create class attendance entries
        attendance_list = StudentAttendanceService.create_class_attendance(
            db=db,
            class_data=class_data,
            teacher_id=teacher.id,
            institute_id=teacher.institute_id
        )
        
        logger.info(f"Teacher {current_user.id} marked class attendance for {len(attendance_list)} students")
        return attendance_list
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in mark_class_attendance endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/generate-csv-template")
def generate_csv_template(
    academic_year_id: int,
    subject_id: Optional[int] = None,
    class_name: Optional[str] = None,
    attendance_date: Optional[date] = None,
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """
    Generate a pre-filled CSV template for attendance upload (Teacher only)
    
    Query Parameters:
    - academic_year_id: Required - Academic Year ID
    - subject_id: Optional - Subject ID (for subject-wise attendance)
    - class_name: Optional - Filter students by class
    - attendance_date: Optional - Pre-fill attendance date
    """
    try:
        # Get teacher record
        teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher record not found"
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
        
        if academic_year.institute_id != teacher.institute_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Academic year does not belong to your institute"
            )
        
        # Validate subject if provided
        subject = None
        if subject_id:
            subject = db.query(Subject).filter(Subject.id == subject_id).first()
            if not subject:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Subject with id {subject_id} not found"
                )
            if subject.institute_id != teacher.institute_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Subject does not belong to your institute"
                )
        
        # Get students
        query = db.query(Student).filter(Student.institute_id == teacher.institute_id)
        
        if class_name:
            query = query.filter(Student.current_class == class_name)
        
        query = query.filter(Student.is_active == True)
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
            'attendance_date',
            'status',
            'subject_id',
            'academic_year_id',
            'remarks'
        ]
        writer.writerow(header)
        
        # Write data rows
        default_date = attendance_date.isoformat() if attendance_date else ""
        for student in students:
            row = [
                student.id,
                f"{student.first_name} {student.last_name}",
                student.enrollment_number,
                student.roll_number or "",
                default_date,
                "",  # status (empty - teacher fills)
                subject_id if subject_id else "",
                academic_year_id,
                ""  # remarks (empty - teacher fills)
            ]
            writer.writerow(row)
        
        # Prepare response
        output.seek(0)
        csv_content = output.getvalue()
        output.close()
        
        # Generate filename
        filename = f"attendance_template_{academic_year.name}"
        if subject:
            filename += f"_{subject.name}"
        if class_name:
            filename += f"_{class_name}"
        filename += ".csv"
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


@router.post("/upload-csv", response_model=List[StudentAttendanceResponse], status_code=status.HTTP_201_CREATED)
async def upload_attendance_csv(
    file: UploadFile = File(...),
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """Upload attendance from CSV file (Teacher only)"""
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
        
        # Parse CSV and create attendance entries
        attendance_list = []
        errors = []
        
        for row_num, row in enumerate(csv_reader, start=2):
            try:
                # Extract required fields
                student_id = row.get('student_id')
                attendance_date = row.get('attendance_date')
                status = row.get('status')
                academic_year_id = row.get('academic_year_id')
                
                # Validate required fields
                required_fields = {
                    'student_id': student_id,
                    'attendance_date': attendance_date,
                    'status': status,
                    'academic_year_id': academic_year_id
                }
                
                missing_fields = [field for field, value in required_fields.items() if not value or value == ""]
                if missing_fields:
                    raise ValueError(f"Missing required fields: {', '.join(missing_fields)}")
                
                # Create attendance entry
                attendance_data = StudentAttendanceCreate(
                    student_id=int(student_id),
                    attendance_date=attendance_date,
                    status=status.strip(),
                    subject_id=int(row.get('subject_id')) if row.get('subject_id') and row.get('subject_id').strip() else None,
                    academic_year_id=int(academic_year_id),
                    remarks=row.get('remarks') if row.get('remarks') and row.get('remarks').strip() else None
                )
                
                attendance = StudentAttendanceService.create_attendance(
                    db=db,
                    attendance_data=attendance_data,
                    teacher_id=teacher.id,
                    institute_id=teacher.institute_id
                )
                attendance_list.append(attendance)
                
            except Exception as e:
                errors.append(f"Row {row_num}: {str(e)}")
                continue
        
        if errors:
            logger.warning(f"CSV upload completed with {len(errors)} errors: {errors}")
        
        logger.info(f"Teacher {current_user.id} uploaded {len(attendance_list)} attendance entries from CSV")
        return attendance_list
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in upload_attendance_csv endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )


@router.put("/{attendance_id}", response_model=StudentAttendanceResponse)
def update_attendance(
    attendance_id: int,
    attendance_data: StudentAttendanceUpdate,
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """Update an attendance record (Teacher only)"""
    try:
        # Get teacher record
        teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher record not found"
            )
        
        # Get attendance entry
        attendance = StudentAttendanceService.get_by_id(db, attendance_id)
        if not attendance:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Attendance entry with id {attendance_id} not found"
            )
        
        # Verify teacher owns this entry or has access
        if attendance.teacher_id != teacher.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only update attendance entries you created"
            )
        
        # Update attendance
        updated_attendance = StudentAttendanceService.update_attendance(
            db=db,
            attendance_id=attendance_id,
            attendance_data=attendance_data.model_dump(exclude_unset=True)
        )
        
        logger.info(f"Teacher {current_user.id} updated attendance entry {attendance_id}")
        return updated_attendance
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in update_attendance endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.delete("/{attendance_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_attendance(
    attendance_id: int,
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """Delete an attendance record (Teacher only)"""
    try:
        # Get teacher record
        teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher record not found"
            )
        
        # Get attendance entry
        attendance = StudentAttendanceService.get_by_id(db, attendance_id)
        if not attendance:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Attendance entry with id {attendance_id} not found"
            )
        
        # Verify teacher owns this entry
        if attendance.teacher_id != teacher.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="You can only delete attendance entries you created"
            )
        
        # Delete attendance
        success = StudentAttendanceService.delete_attendance(db, attendance_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Attendance entry with id {attendance_id} not found"
            )
        
        logger.info(f"Teacher {current_user.id} deleted attendance entry {attendance_id}")
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in delete_attendance endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/student/{student_id}", response_model=List[StudentAttendanceResponse])
def get_student_attendance(
    student_id: int,
    academic_year_id: Optional[int] = None,
    subject_id: Optional[int] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all attendance for a student (Teacher/Institute/Admin view)"""
    try:
        # Verify student exists
        student = db.query(Student).filter(Student.id == student_id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Student with id {student_id} not found"
            )
        
        # Access control
        if current_user.role == UserRole.STUDENT:
            # Students can only see their own attendance
            if student.user_id != current_user.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. You can only view your own attendance"
                )
        else:
            # For teachers, institutes, admins - check institute access
            user_institute_id = get_institute_id_for_user(db, current_user)
            if user_institute_id is not None and student.institute_id != user_institute_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. Student does not belong to your institute"
                )
        
        # Get attendance
        attendance = StudentAttendanceService.get_student_attendance(
            db=db,
            student_id=student_id,
            academic_year_id=academic_year_id,
            subject_id=subject_id,
            start_date=start_date,
            end_date=end_date
        )
        
        return attendance
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_student_attendance endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/class/{class_name}", response_model=List[StudentAttendanceResponse])
def get_class_attendance(
    class_name: str,
    attendance_date: Optional[date] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    subject_id: Optional[int] = None,
    institute_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get attendance for entire class (Teacher/Institute/Admin view)"""
    try:
        # Access control - determine institute_id
        if current_user.role == UserRole.STUDENT:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Student role cannot access class attendance"
            )
        
        # Get institute_id based on user role
        user_institute_id = get_institute_id_for_user(db, current_user)
        
        # For admins, they can specify institute_id, otherwise use their own
        if current_user.role in [UserRole.ADMIN, UserRole.SUPER_ADMIN]:
            target_institute_id = institute_id if institute_id else user_institute_id
            if target_institute_id is None:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Institute ID required for admin users"
                )
        else:
            target_institute_id = user_institute_id
            if target_institute_id is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Institute record not found"
                )
        
        # Get class attendance
        attendance = StudentAttendanceService.get_class_attendance(
            db=db,
            class_name=class_name,
            institute_id=target_institute_id,
            attendance_date=attendance_date,
            start_date=start_date,
            end_date=end_date,
            subject_id=subject_id
        )
        
        return attendance
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_class_attendance endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/date/{attendance_date}", response_model=List[StudentAttendanceResponse])
def get_attendance_by_date(
    attendance_date: date,
    subject_id: Optional[int] = None,
    academic_year_id: Optional[int] = None,
    institute_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get attendance for a specific date (Teacher/Institute/Admin view)"""
    try:
        # Access control - determine institute_id
        if current_user.role == UserRole.STUDENT:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Student role cannot access date-based attendance"
            )
        
        # Get institute_id based on user role
        user_institute_id = get_institute_id_for_user(db, current_user)
        
        # For admins, they can specify institute_id, otherwise use their own
        if current_user.role in [UserRole.ADMIN, UserRole.SUPER_ADMIN]:
            target_institute_id = institute_id if institute_id else user_institute_id
            if target_institute_id is None:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Institute ID required for admin users"
                )
        else:
            target_institute_id = user_institute_id
            if target_institute_id is None:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Institute record not found"
                )
        
        # Get attendance by date
        attendance = StudentAttendanceService.get_attendance_by_date(
            db=db,
            attendance_date=attendance_date,
            institute_id=target_institute_id,
            subject_id=subject_id,
            academic_year_id=academic_year_id
        )
        
        return attendance
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_attendance_by_date endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/statistics/student/{student_id}", response_model=AttendanceStatistics)
def get_student_attendance_statistics(
    student_id: int,
    academic_year_id: Optional[int] = None,
    subject_id: Optional[int] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get attendance statistics for a student (Teacher/Institute/Admin view)"""
    try:
        # Verify student exists
        student = db.query(Student).filter(Student.id == student_id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Student with id {student_id} not found"
            )
        
        # Access control
        if current_user.role == UserRole.STUDENT:
            # Students can only see their own statistics
            if student.user_id != current_user.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. You can only view your own attendance statistics"
                )
        else:
            # For teachers, institutes, admins - check institute access
            user_institute_id = get_institute_id_for_user(db, current_user)
            if user_institute_id is not None and student.institute_id != user_institute_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. Student does not belong to your institute"
                )
        
        # Get statistics
        statistics = StudentAttendanceService.get_attendance_statistics(
            db=db,
            student_id=student_id,
            academic_year_id=academic_year_id,
            subject_id=subject_id,
            start_date=start_date,
            end_date=end_date
        )
        
        return statistics
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_student_attendance_statistics endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


# ==================== STUDENT ENDPOINTS ====================

@router.get("/my-attendance", response_model=List[StudentAttendanceResponse])
def get_my_attendance(
    academic_year_id: Optional[int] = None,
    subject_id: Optional[int] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get own attendance records (Student only)"""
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
        
        # Get attendance
        attendance = StudentAttendanceService.get_student_attendance(
            db=db,
            student_id=student.id,
            academic_year_id=academic_year_id,
            subject_id=subject_id,
            start_date=start_date,
            end_date=end_date
        )
        
        return attendance
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_my_attendance endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/my-attendance/statistics", response_model=AttendanceStatistics)
def get_my_attendance_statistics(
    academic_year_id: Optional[int] = None,
    subject_id: Optional[int] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get own attendance statistics (Student only)"""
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
        
        # Get statistics
        statistics = StudentAttendanceService.get_attendance_statistics(
            db=db,
            student_id=student.id,
            academic_year_id=academic_year_id,
            subject_id=subject_id,
            start_date=start_date,
            end_date=end_date
        )
        
        return statistics
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_my_attendance_statistics endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/my-attendance/report", response_model=StudentAttendanceReport)
def get_my_attendance_report(
    academic_year_id: Optional[int] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get complete attendance report (Student only)"""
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
        
        # Get attendance report
        report = StudentAttendanceService.get_student_attendance_report(
            db=db,
            student_id=student.id,
            academic_year_id=academic_year_id,
            start_date=start_date,
            end_date=end_date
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
        logger.error(f"Error in get_my_attendance_report endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


# ==================== COMPREHENSIVE ANALYTICS ENDPOINTS ====================

@router.get("/analytics/student/{student_id}", response_model=ComprehensiveStudentAttendanceAnalytics)
def get_student_attendance_analytics(
    student_id: int,
    academic_year_id: Optional[int] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get comprehensive attendance analytics for a student.
    
    Access Control:
    - Students: Can only view their own analytics
    - Teachers: Can view analytics for students in their institute
    - Institutes: Can view analytics for students in their institute
    - Admins/Super Admins: Can view analytics for any student
    """
    try:
        # Get student record
        student = db.query(Student).filter(Student.id == student_id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Student with id {student_id} not found"
            )
        
        # Access control
        if current_user.role == UserRole.STUDENT:
            # Students can only see their own analytics
            student_user = db.query(Student).filter(
                Student.id == student_id,
                Student.user_id == current_user.id
            ).first()
            if not student_user:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. You can only view your own attendance analytics"
                )
        elif current_user.role == UserRole.TEACHER:
            # Teachers can see students from their institute
            teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
            if not teacher:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Teacher record not found"
                )
            if student.institute_id != teacher.institute_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. Student does not belong to your institute"
                )
        elif current_user.role == UserRole.INSTITUTE:
            # Institutes can see students from their institute
            from app.models.institute import Institute
            institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
            if not institute:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Institute record not found"
                )
            if student.institute_id != institute.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. Student does not belong to your institute"
                )
        elif current_user.role not in [UserRole.ADMIN, UserRole.SUPER_ADMIN]:
            # Admins and Super Admins can see all students
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Insufficient permissions"
            )
        
        # Get comprehensive analytics
        analytics = StudentAttendanceService.get_comprehensive_student_analytics(
            db=db,
            student_id=student_id,
            academic_year_id=academic_year_id,
            start_date=start_date,
            end_date=end_date
        )
        
        logger.info(f"User {current_user.id} accessed analytics for student {student_id}")
        return analytics
        
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error in get_student_attendance_analytics endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/my-analytics", response_model=ComprehensiveStudentAttendanceAnalytics)
def get_my_attendance_analytics(
    academic_year_id: Optional[int] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get comprehensive attendance analytics for the current student (own analytics).
    
    Access Control: Student role only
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
        
        # Get comprehensive analytics
        analytics = StudentAttendanceService.get_comprehensive_student_analytics(
            db=db,
            student_id=student.id,
            academic_year_id=academic_year_id,
            start_date=start_date,
            end_date=end_date
        )
        
        logger.info(f"Student {current_user.id} accessed own attendance analytics")
        return analytics
        
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error in get_my_attendance_analytics endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/teacher/analytics", response_model=TeacherAggregatedAttendanceAnalytics)
def get_teacher_aggregated_analytics(
    academic_year_id: Optional[int] = None,
    class_name: Optional[str] = None,
    start_date: Optional[date] = None,
    end_date: Optional[date] = None,
    teacher_id: Optional[int] = None,
    institute_id: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get aggregated attendance analytics for all students under a teacher or institute.
    
    This endpoint returns COMBINED/AGGREGATED data for all students, not individual student data.
    Suitable for dashboard visualizations showing overall class performance.
    
    Access Control:
    - Teachers: Can view analytics for their own students
    - Institutes: Can view analytics for any teacher in their institute (teacher_id optional)
    - Admins/Super Admins: Can view analytics for any teacher (teacher_id or institute_id required)
    """
    try:
        # Access control
        if current_user.role == UserRole.STUDENT:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Student role cannot access teacher analytics"
            )
        
        target_teacher_id = teacher_id
        target_institute_id = institute_id
        
        if current_user.role == UserRole.TEACHER:
            # Teachers can only view their own analytics
            teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
            if not teacher:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Teacher record not found"
                )
            target_teacher_id = teacher.id
            target_institute_id = teacher.institute_id
            
        elif current_user.role == UserRole.INSTITUTE:
            # Institutes can view analytics for teachers in their institute
            institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
            if not institute:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Institute record not found"
                )
            target_institute_id = institute.id
            
            # For institutes, teacher_id is optional - if not provided, use first teacher or require it
            if not target_teacher_id:
                # Get first teacher in the institute for aggregation
                first_teacher = db.query(Teacher).filter(
                    Teacher.institute_id == target_institute_id,
                    Teacher.is_active == True
                ).first()
                if not first_teacher:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail="No active teachers found in your institute"
                    )
                target_teacher_id = first_teacher.id
            else:
                # If teacher_id is provided, verify it belongs to the institute
                teacher = db.query(Teacher).filter(Teacher.id == target_teacher_id).first()
                if not teacher:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail=f"Teacher with id {target_teacher_id} not found"
                    )
                if teacher.institute_id != target_institute_id:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="Access denied. Teacher does not belong to your institute"
                    )
        
        elif current_user.role in [UserRole.ADMIN, UserRole.SUPER_ADMIN]:
            # Admins need to specify teacher_id or institute_id
            if not target_teacher_id and not target_institute_id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="teacher_id or institute_id required for admin users"
                )
            # If teacher_id provided, verify it exists
            if target_teacher_id:
                teacher = db.query(Teacher).filter(Teacher.id == target_teacher_id).first()
                if not teacher:
                    raise HTTPException(
                        status_code=status.HTTP_404_NOT_FOUND,
                        detail=f"Teacher with id {target_teacher_id} not found"
                    )
                target_institute_id = teacher.institute_id
        
        # Get aggregated analytics (service method requires teacher_id)
        if not target_teacher_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="teacher_id is required"
            )
        
        analytics = StudentAttendanceService.get_teacher_aggregated_analytics(
            db=db,
            teacher_id=target_teacher_id,
            academic_year_id=academic_year_id,
            start_date=start_date,
            end_date=end_date
        )
        
        logger.info(f"User {current_user.id} accessed aggregated attendance analytics")
        return analytics
        
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error in get_teacher_aggregated_analytics endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


