from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_teacher, require_institute
from app.models.user import User, UserRole
from app.models.institute import Institute
from app.models.teacher import Teacher
from app.models.student import Student
from app.schemas.student import StudentResponse, StudentSummary, StudentUpdate
from app.services.student_service import StudentService
from loguru import logger

router = APIRouter(prefix="/students", tags=["students"])


@router.get("/", response_model=List[StudentSummary])
def get_students_list(
    institute_id: Optional[int] = None,
    teacher_id: Optional[int] = None,
    current_class: Optional[str] = None,
    is_active: Optional[bool] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get list of students with filters (Teacher/Institute/Admin only)"""
    try:
        # Determine institute_id and teacher_id based on user role
        target_institute_id = institute_id
        target_teacher_id = teacher_id
        
        if current_user.role == UserRole.TEACHER:
            teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
            if not teacher:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Teacher record not found"
                )
            # Teachers can only see students from their institute
            # If teacher_id is not specified, default to their own students
            target_institute_id = teacher.institute_id
            if not target_teacher_id:
                target_teacher_id = teacher.id
        
        elif current_user.role == UserRole.INSTITUTE:
            institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
            if not institute:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Institute record not found"
                )
            # Institutes can see all students in their institute
            target_institute_id = institute.id
        
        elif current_user.role in [UserRole.ADMIN, UserRole.SUPER_ADMIN]:
            # Admins can see all students, but need to specify institute_id
            if not target_institute_id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Institute ID required for admin users"
                )
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Teacher, Institute, or Admin role required"
            )
        
        # Get students list
        students, total = StudentService.get_students_list(
            db=db,
            institute_id=target_institute_id,
            teacher_id=target_teacher_id,
            current_class=current_class,
            is_active=is_active,
            search_query=search,
            skip=skip,
            limit=limit
        )
        
        return students
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_students_list endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/{student_id}", response_model=StudentResponse)
def get_student(
    student_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get student by ID (Teacher/Institute/Admin or own student)"""
    try:
        student = StudentService.get_by_id(db, student_id)
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Student with id {student_id} not found"
            )
        
        # Access control
        if current_user.role == UserRole.STUDENT:
            # Students can only see their own record
            student_user = db.query(Student).filter(
                Student.id == student_id,
                Student.user_id == current_user.id
            ).first()
            if not student_user:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. You can only view your own record"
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
        # Admin and Super Admin can see all students
        
        return student
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_student endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/by-class-teacher/{teacher_id}", response_model=List[StudentSummary])
def get_students_by_class_teacher(
    teacher_id: int,
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all students under a specific class teacher"""
    try:
        # Verify teacher exists
        teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Teacher with id {teacher_id} not found"
            )
        
        # Access control
        if current_user.role == UserRole.TEACHER:
            # Teachers can only see students from their own institute
            current_teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
            if not current_teacher:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Teacher record not found"
                )
            if teacher.institute_id != current_teacher.institute_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. You can only view students from your institute"
                )
        elif current_user.role == UserRole.INSTITUTE:
            # Institutes can see students from their institute
            institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
            if not institute:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Institute record not found"
                )
            if teacher.institute_id != institute.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. Teacher does not belong to your institute"
                )
        elif current_user.role not in [UserRole.ADMIN, UserRole.SUPER_ADMIN]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Teacher, Institute, or Admin role required"
            )
        
        # Get students by class teacher
        students, total = StudentService.get_students_by_class_teacher(
            db=db,
            class_teacher_id=teacher_id,
            skip=skip,
            limit=limit
        )
        
        return students
        
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error in get_students_by_class_teacher endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.put("/{student_id}", response_model=StudentResponse)
def update_student(
    student_id: int,
    student_data: StudentUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a student (Teacher/Institute only)"""
    try:
        # Get student
        student = StudentService.get_by_id(db, student_id)
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Student with id {student_id} not found"
            )
        
        # Access control
        if current_user.role == UserRole.TEACHER:
            # Teachers can update students from their institute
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
            # Institutes can update students from their institute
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
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Teacher, Institute, or Admin role required"
            )
        
        # Update student
        updated_student = StudentService.update_student(
            db=db,
            student_id=student_id,
            student_data=student_data
        )
        
        if not updated_student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Student with id {student_id} not found"
            )
        
        logger.info(f"User {current_user.id} updated student {student_id}")
        return updated_student
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in update_student endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.delete("/{student_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_student(
    student_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a student (soft delete - Teacher/Institute only)"""
    try:
        # Get student
        student = StudentService.get_by_id(db, student_id)
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Student with id {student_id} not found"
            )
        
        # Access control
        if current_user.role == UserRole.TEACHER:
            # Teachers can delete students from their institute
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
            # Institutes can delete students from their institute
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
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Teacher, Institute, or Admin role required"
            )
        
        # Delete student
        success = StudentService.delete_student(db, student_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Student with id {student_id} not found"
            )
        
        logger.info(f"User {current_user.id} deleted student {student_id}")
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in delete_student endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )

