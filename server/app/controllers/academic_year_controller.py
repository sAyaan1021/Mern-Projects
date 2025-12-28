from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_institute
from app.models.user import User, UserRole
from app.models.institute import Institute
from app.models.teacher import Teacher
from app.schemas.academic_year import AcademicYearCreate, AcademicYearUpdate, AcademicYearResponse, AcademicYearSummary
from app.services.academic_year_service import AcademicYearService
from loguru import logger

router = APIRouter(prefix="/academic-years", tags=["academic-years"])


@router.post("/", response_model=AcademicYearResponse, status_code=status.HTTP_201_CREATED)
def create_academic_year(
    academic_year_data: AcademicYearCreate,
    current_user: User = Depends(require_institute),
    db: Session = Depends(get_db)
):
    """Create a new academic year (Institute only)"""
    try:
        # Get institute
        institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
        if not institute:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Institute record not found"
            )
        
        # Create academic year
        academic_year = AcademicYearService.create_academic_year(
            db=db,
            academic_year_data=academic_year_data,
            institute_id=institute.id
        )
        
        logger.info(f"User {current_user.id} created academic year {academic_year.id}")
        return academic_year
        
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in create_academic_year endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/", response_model=List[AcademicYearSummary])
def get_academic_years(
    institute_id: int = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all academic years (filtered by institute if provided)"""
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
        
        academic_years = AcademicYearService.get_by_institute(db, target_institute_id)
        return academic_years
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_academic_years endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/current", response_model=AcademicYearResponse)
def get_current_academic_year(
    institute_id: int = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get current academic year"""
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
        elif current_user.role == UserRole.STUDENT:
            from app.models.student import Student
            student = db.query(Student).filter(Student.user_id == current_user.id).first()
            if not student:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Student record not found"
                )
            target_institute_id = student.institute_id
        else:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Institute ID required"
            )
        
        academic_year = AcademicYearService.get_current_academic_year(db, target_institute_id)
        if not academic_year:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No current academic year found"
            )
        return academic_year
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_current_academic_year endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.put("/{academic_year_id}", response_model=AcademicYearResponse)
def update_academic_year(
    academic_year_id: int,
    academic_year_data: AcademicYearUpdate,
    current_user: User = Depends(require_institute),
    db: Session = Depends(get_db)
):
    """Update an academic year (Institute only)"""
    try:
        # Get institute
        institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
        if not institute:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Institute record not found"
            )
        
        # Verify academic year belongs to institute
        academic_year = AcademicYearService.get_by_id(db, academic_year_id)
        if not academic_year:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Academic year with id {academic_year_id} not found"
            )
        
        if academic_year.institute_id != institute.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Academic year does not belong to your institute"
            )
        
        # Update academic year
        updated_academic_year = AcademicYearService.update_academic_year(
            db=db,
            academic_year_id=academic_year_id,
            academic_year_data=academic_year_data.model_dump(exclude_unset=True)
        )
        
        logger.info(f"User {current_user.id} updated academic year {academic_year_id}")
        return updated_academic_year
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in update_academic_year endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.put("/{academic_year_id}/set-current", response_model=AcademicYearResponse)
def set_current_academic_year(
    academic_year_id: int,
    current_user: User = Depends(require_institute),
    db: Session = Depends(get_db)
):
    """Set an academic year as current (Institute only)"""
    try:
        # Get institute
        institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
        if not institute:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Institute record not found"
            )
        
        # Verify academic year belongs to institute
        academic_year = AcademicYearService.get_by_id(db, academic_year_id)
        if not academic_year:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Academic year with id {academic_year_id} not found"
            )
        
        if academic_year.institute_id != institute.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Academic year does not belong to your institute"
            )
        
        # Set as current
        success = AcademicYearService.set_current_academic_year(db, academic_year_id)
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Academic year with id {academic_year_id} not found"
            )
        
        # Return updated academic year
        updated_academic_year = AcademicYearService.get_by_id(db, academic_year_id)
        logger.info(f"User {current_user.id} set academic year {academic_year_id} as current")
        return updated_academic_year
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in set_current_academic_year endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )



