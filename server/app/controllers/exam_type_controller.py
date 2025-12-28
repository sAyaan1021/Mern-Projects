from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_institute
from app.models.user import User, UserRole
from app.models.institute import Institute
from app.models.teacher import Teacher
from app.schemas.exam_type import ExamTypeCreate, ExamTypeUpdate, ExamTypeResponse, ExamTypeSummary
from app.services.exam_type_service import ExamTypeService
from loguru import logger

router = APIRouter(prefix="/exam-types", tags=["exam-types"])


@router.post("/", response_model=ExamTypeResponse, status_code=status.HTTP_201_CREATED)
def create_exam_type(
    exam_type_data: ExamTypeCreate,
    current_user: User = Depends(require_institute),
    db: Session = Depends(get_db)
):
    """Create a new exam type (Institute only)"""
    try:
        # Get institute
        institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
        if not institute:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Institute record not found"
            )
        
        # Create exam type
        exam_type = ExamTypeService.create_exam_type(
            db=db,
            exam_type_data=exam_type_data,
            institute_id=institute.id
        )
        
        logger.info(f"User {current_user.id} created exam type {exam_type.id}")
        return exam_type
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in create_exam_type endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/", response_model=List[ExamTypeSummary])
def get_exam_types(
    institute_id: int = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all exam types (filtered by institute if provided)"""
    try:
        # Determine institute_id
        if institute_id:
            target_institute_id = institute_id
        elif current_user.role == UserRole.INSTITUTE:
            institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
            if not institute:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Institute record not found"
                )
            target_institute_id = institute.id
        elif current_user.role == UserRole.TEACHER:
            teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
            if not teacher:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Teacher record not found"
                )
            target_institute_id = teacher.institute_id
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Institute ID required or user must be Institute/Teacher"
            )
        
        exam_types = ExamTypeService.get_by_institute(db, target_institute_id)
        return exam_types
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_exam_types endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/{exam_type_id}", response_model=ExamTypeResponse)
def get_exam_type(
    exam_type_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get exam type by ID"""
    try:
        exam_type = ExamTypeService.get_by_id(db, exam_type_id)
        if not exam_type:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Exam type with id {exam_type_id} not found"
            )
        return exam_type
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_exam_type endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.put("/{exam_type_id}", response_model=ExamTypeResponse)
def update_exam_type(
    exam_type_id: int,
    exam_type_data: ExamTypeUpdate,
    current_user: User = Depends(require_institute),
    db: Session = Depends(get_db)
):
    """Update an exam type (Institute only)"""
    try:
        # Get institute
        institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
        if not institute:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Institute record not found"
            )
        
        # Verify exam type belongs to institute
        exam_type = ExamTypeService.get_by_id(db, exam_type_id)
        if not exam_type:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Exam type with id {exam_type_id} not found"
            )
        
        if exam_type.institute_id != institute.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Exam type does not belong to your institute"
            )
        
        # Update exam type
        updated_exam_type = ExamTypeService.update_exam_type(
            db=db,
            exam_type_id=exam_type_id,
            exam_type_data=exam_type_data.model_dump(exclude_unset=True)
        )
        
        logger.info(f"User {current_user.id} updated exam type {exam_type_id}")
        return updated_exam_type
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in update_exam_type endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.delete("/{exam_type_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_exam_type(
    exam_type_id: int,
    current_user: User = Depends(require_institute),
    db: Session = Depends(get_db)
):
    """Delete an exam type (Institute only)"""
    try:
        # Get institute
        institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
        if not institute:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Institute record not found"
            )
        
        # Verify exam type belongs to institute
        exam_type = ExamTypeService.get_by_id(db, exam_type_id)
        if not exam_type:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Exam type with id {exam_type_id} not found"
            )
        
        if exam_type.institute_id != institute.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Exam type does not belong to your institute"
            )
        
        # Delete exam type
        success = ExamTypeService.delete_exam_type(db, exam_type_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Exam type with id {exam_type_id} not found"
            )
        
        logger.info(f"User {current_user.id} deleted exam type {exam_type_id}")
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in delete_exam_type endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )



