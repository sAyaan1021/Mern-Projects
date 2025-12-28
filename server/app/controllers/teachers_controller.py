from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_teacher, require_institute
from app.models.user import User, UserRole
from app.models.institute import Institute
from app.models.teacher import Teacher
from app.schemas.teacher import TeacherResponse, TeacherSummary, TeacherUpdate
from app.services.teacher_service import TeacherService
from loguru import logger

router = APIRouter(prefix="/teachers", tags=["teachers"])


@router.get("/institute", response_model=List[TeacherSummary])
def get_teachers_in_my_institute(
    is_active: Optional[bool] = None,
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """Get all teachers in the same institute as the current teacher (including themselves)"""
    try:
        # Get current teacher's record
        current_teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if not current_teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher record not found"
            )
        
        # Get all teachers in the same institute
        teachers = TeacherService.get_teachers_by_institute(
            db=db,
            institute_id=current_teacher.institute_id,
            is_active=is_active
        )
        
        return teachers
        
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error in get_teachers_in_my_institute endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/institute/{institute_id}", response_model=List[TeacherSummary])
def get_teachers_by_institute(
    institute_id: int,
    is_active: Optional[bool] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all teachers in a specific institute (Institute/Admin only)"""
    try:
        # Access control
        if current_user.role == UserRole.INSTITUTE:
            # Institutes can only see teachers from their own institute
            institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
            if not institute:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Institute record not found"
                )
            if institute.id != institute_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. You can only view teachers from your institute"
                )
        elif current_user.role == UserRole.TEACHER:
            # Teachers can see teachers from their own institute
            teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
            if not teacher:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Teacher record not found"
                )
            if teacher.institute_id != institute_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. You can only view teachers from your institute"
                )
        elif current_user.role not in [UserRole.ADMIN, UserRole.SUPER_ADMIN]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Teacher, Institute, or Admin role required"
            )
        
        # Get all teachers in the institute
        teachers = TeacherService.get_teachers_by_institute(
            db=db,
            institute_id=institute_id,
            is_active=is_active
        )
        
        return teachers
        
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error in get_teachers_by_institute endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/{teacher_id}", response_model=TeacherResponse)
def get_teacher(
    teacher_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get teacher by ID (Teacher/Institute/Admin only)"""
    try:
        teacher = TeacherService.get_by_id(db, teacher_id)
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Teacher with id {teacher_id} not found"
            )
        
        # Access control
        if current_user.role == UserRole.TEACHER:
            # Teachers can see teachers from their own institute
            current_teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
            if not current_teacher:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Teacher record not found"
                )
            if teacher.institute_id != current_teacher.institute_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. You can only view teachers from your institute"
                )
        elif current_user.role == UserRole.INSTITUTE:
            # Institutes can see teachers from their own institute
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
        # Admin and Super Admin can see all teachers
        
        return teacher
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_teacher endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.put("/{teacher_id}", response_model=TeacherResponse)
def update_teacher(
    teacher_id: int,
    teacher_data: TeacherUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a teacher (Institute only)"""
    try:
        # Get teacher
        teacher = TeacherService.get_by_id(db, teacher_id)
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Teacher with id {teacher_id} not found"
            )
        
        # Access control
        if current_user.role == UserRole.INSTITUTE:
            # Institutes can update teachers from their own institute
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
                detail="Access denied. Institute or Admin role required"
            )
        
        # Update teacher
        updated_teacher = TeacherService.update_teacher(
            db=db,
            teacher_id=teacher_id,
            teacher_data=teacher_data
        )
        
        if not updated_teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Teacher with id {teacher_id} not found"
            )
        
        logger.info(f"User {current_user.id} updated teacher {teacher_id}")
        return updated_teacher
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in update_teacher endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.delete("/{teacher_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_teacher(
    teacher_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a teacher (soft delete - Institute only)"""
    try:
        # Get teacher
        teacher = TeacherService.get_by_id(db, teacher_id)
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Teacher with id {teacher_id} not found"
            )
        
        # Access control
        if current_user.role == UserRole.INSTITUTE:
            # Institutes can delete teachers from their own institute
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
                detail="Access denied. Institute or Admin role required"
            )
        
        # Delete teacher
        success = TeacherService.delete_teacher(db, teacher_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Teacher with id {teacher_id} not found"
            )
        
        logger.info(f"User {current_user.id} deleted teacher {teacher_id}")
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in delete_teacher endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


