from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_admin, require_institute
from app.models.user import User, UserRole
from app.models.institute import Institute
from app.models.teacher import Teacher
from app.schemas.subject import SubjectCreate, SubjectUpdate, SubjectResponse, SubjectSummary
from app.services.subject_service import SubjectService
from loguru import logger

router = APIRouter(prefix="/subjects", tags=["subjects"])


@router.post("/", response_model=SubjectResponse, status_code=status.HTTP_201_CREATED)
def create_subject(
    subject_data: SubjectCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new subject (Institute/Admin only)"""
    try:
        # Get institute_id based on user role
        institute_id = None
        if current_user.role == UserRole.INSTITUTE:
            institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
            if not institute:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Institute record not found"
                )
            institute_id = institute.id
        elif current_user.role in [UserRole.ADMIN, UserRole.SUPER_ADMIN]:
            # Admin needs to specify institute_id in request
            # For now, we'll require it in the schema or get from teacher
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Institute ID required for admin users"
            )
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Institute or Admin role required"
            )
        
        # Create subject
        subject = SubjectService.create_subject(
            db=db,
            subject_data=subject_data,
            institute_id=institute_id
        )
        
        logger.info(f"User {current_user.id} created subject {subject.id}")
        return subject
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in create_subject endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/", response_model=List[SubjectSummary])
def get_subjects(
    institute_id: int = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all subjects (filtered by institute if provided)"""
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
        
        subjects = SubjectService.get_by_institute(db, target_institute_id)
        return subjects
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_subjects endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/{subject_id}", response_model=SubjectResponse)
def get_subject(
    subject_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get subject by ID"""
    try:
        subject = SubjectService.get_by_id(db, subject_id)
        if not subject:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Subject with id {subject_id} not found"
            )
        return subject
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_subject endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.put("/{subject_id}", response_model=SubjectResponse)
def update_subject(
    subject_id: int,
    subject_data: SubjectUpdate,
    current_user: User = Depends(require_institute),
    db: Session = Depends(get_db)
):
    """Update a subject (Institute only)"""
    try:
        # Get institute
        institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
        if not institute:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Institute record not found"
            )
        
        # Verify subject belongs to institute
        subject = SubjectService.get_by_id(db, subject_id)
        if not subject:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Subject with id {subject_id} not found"
            )
        
        if subject.institute_id != institute.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Subject does not belong to your institute"
            )
        
        # Update subject
        updated_subject = SubjectService.update_subject(
            db=db,
            subject_id=subject_id,
            subject_data=subject_data.model_dump(exclude_unset=True)
        )
        
        logger.info(f"User {current_user.id} updated subject {subject_id}")
        return updated_subject
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in update_subject endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.delete("/{subject_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_subject(
    subject_id: int,
    current_user: User = Depends(require_institute),
    db: Session = Depends(get_db)
):
    """Delete a subject (Institute only)"""
    try:
        # Get institute
        institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
        if not institute:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Institute record not found"
            )
        
        # Verify subject belongs to institute
        subject = SubjectService.get_by_id(db, subject_id)
        if not subject:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Subject with id {subject_id} not found"
            )
        
        if subject.institute_id != institute.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Subject does not belong to your institute"
            )
        
        # Delete subject
        success = SubjectService.delete_subject(db, subject_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Subject with id {subject_id} not found"
            )
        
        logger.info(f"User {current_user.id} deleted subject {subject_id}")
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in delete_subject endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )



