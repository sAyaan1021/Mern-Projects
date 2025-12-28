from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from uuid import UUID
from app.core.database import get_db
from app.core.dependencies import (
    get_current_user, require_admin, require_super_admin, require_teacher
)
from app.models.user import User, UserRole
from app.models.admin import Admin
from app.models.institute import Institute
from app.schemas.scheme import SchemeCreate, SchemeUpdate, SchemeResponse, SchemeSummary
from app.services.scheme_service import SchemeService
from loguru import logger

router = APIRouter(prefix="/schemes", tags=["schemes"])


# ==================== ADMIN ENDPOINTS (STATE-LEVEL) ====================

@router.post("/state", response_model=SchemeResponse, status_code=status.HTTP_201_CREATED)
def create_state_scheme(
    scheme_data: SchemeCreate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Create a state-level beneficiary scheme (Admin only)"""
    try:
        # Get admin record to get state
        admin = db.query(Admin).filter(Admin.user_id == current_user.id).first()
        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin record not found"
            )
        
        # Super admins cannot create state schemes (only national)
        if current_user.role == UserRole.SUPER_ADMIN:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Super Admins can only create national schemes. Use /schemes/national endpoint."
            )
        
        scheme = SchemeService.create_state_scheme(
            db=db,
            scheme_data=scheme_data,
            user_id=current_user.id,
            admin_state=admin.state
        )
        
        logger.info(f"Admin {current_user.id} created state scheme {scheme.id}")
        return scheme
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in create_state_scheme endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.put("/state/{scheme_id}", response_model=SchemeResponse)
def update_state_scheme(
    scheme_id: int,
    scheme_data: SchemeUpdate,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Update a state-level scheme (Admin only - own schemes)"""
    try:
        # Get admin record
        admin = db.query(Admin).filter(Admin.user_id == current_user.id).first()
        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin record not found"
            )
        
        is_super_admin = current_user.role == UserRole.SUPER_ADMIN
        
        scheme = SchemeService.update_scheme(
            db=db,
            scheme_id=scheme_id,
            scheme_data=scheme_data,
            user_id=current_user.id,
            is_super_admin=is_super_admin
        )
        
        if not scheme:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Scheme with id {scheme_id} not found"
            )
        
        logger.info(f"Admin {current_user.id} updated state scheme {scheme_id}")
        return scheme
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in update_state_scheme endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.delete("/state/{scheme_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_state_scheme(
    scheme_id: int,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Delete a state-level scheme (Admin only - own schemes)"""
    try:
        is_super_admin = current_user.role == UserRole.SUPER_ADMIN
        
        SchemeService.delete_scheme(
            db=db,
            scheme_id=scheme_id,
            user_id=current_user.id,
            is_super_admin=is_super_admin
        )
        
        logger.info(f"Admin {current_user.id} deleted state scheme {scheme_id}")
        return None
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in delete_state_scheme endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/state/my-schemes", response_model=List[SchemeSummary])
def get_my_state_schemes(
    category: Optional[str] = None,
    is_active: Optional[bool] = None,
    is_featured: Optional[bool] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """Get all state-level schemes created by the current admin"""
    try:
        schemes = SchemeService.get_admin_schemes(
            db=db,
            user_id=current_user.id,
            category=category,
            is_active=is_active,
            is_featured=is_featured,
            search=search,
            skip=skip,
            limit=limit
        )
        return schemes
    except Exception as e:
        logger.error(f"Error in get_my_state_schemes endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


# ==================== SUPER ADMIN ENDPOINTS (NATIONAL-LEVEL) ====================

@router.post("/national", response_model=SchemeResponse, status_code=status.HTTP_201_CREATED)
def create_national_scheme(
    scheme_data: SchemeCreate,
    current_user: User = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    """Create a national-level beneficiary scheme (Super Admin only)"""
    try:
        scheme = SchemeService.create_national_scheme(
            db=db,
            scheme_data=scheme_data,
            user_id=current_user.id
        )
        
        logger.info(f"Super Admin {current_user.id} created national scheme {scheme.id}")
        return scheme
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in create_national_scheme endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.put("/national/{scheme_id}", response_model=SchemeResponse)
def update_national_scheme(
    scheme_id: int,
    scheme_data: SchemeUpdate,
    current_user: User = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    """Update a national-level scheme (Super Admin only)"""
    try:
        scheme = SchemeService.update_scheme(
            db=db,
            scheme_id=scheme_id,
            scheme_data=scheme_data,
            user_id=current_user.id,
            is_super_admin=True
        )
        
        if not scheme:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Scheme with id {scheme_id} not found"
            )
        
        logger.info(f"Super Admin {current_user.id} updated national scheme {scheme_id}")
        return scheme
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in update_national_scheme endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.delete("/national/{scheme_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_national_scheme(
    scheme_id: int,
    current_user: User = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    """Delete a national-level scheme (Super Admin only)"""
    try:
        SchemeService.delete_scheme(
            db=db,
            scheme_id=scheme_id,
            user_id=current_user.id,
            is_super_admin=True
        )
        
        logger.info(f"Super Admin {current_user.id} deleted national scheme {scheme_id}")
        return None
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in delete_national_scheme endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/national/all", response_model=List[SchemeSummary])
def get_all_national_schemes(
    category: Optional[str] = None,
    is_active: Optional[bool] = None,
    is_featured: Optional[bool] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    """Get all national-level schemes (Super Admin only)"""
    try:
        schemes = SchemeService.get_national_schemes(
            db=db,
            category=category,
            is_active=is_active,
            is_featured=is_featured,
            search=search,
            skip=skip,
            limit=limit
        )
        return schemes
    except Exception as e:
        logger.error(f"Error in get_all_national_schemes endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


# ==================== STUDENT & TEACHER ENDPOINTS (VIEW ONLY) ====================

@router.get("/", response_model=List[SchemeResponse])
def get_all_schemes(
    level: Optional[str] = None,
    state: Optional[str] = None,
    category: Optional[str] = None,
    is_active: Optional[bool] = None,
    is_featured: Optional[bool] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all beneficiary schemes with filters (Student/Teacher/Admin/Institute)"""
    try:
        # For students and teachers, filter by their state + show all national
        if current_user.role in [UserRole.STUDENT, UserRole.TEACHER]:
            from app.models.student import Student
            from app.models.teacher import Teacher
            
            # Get institute - for teachers directly, for students through teacher
            institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
            if not institute and current_user.role == UserRole.STUDENT:
                student = db.query(Student).filter(Student.user_id == current_user.id).first()
                if student:
                    teacher = db.query(Teacher).filter(Teacher.id == student.teacher_id).first()
                    if teacher:
                        institute = db.query(Institute).filter(Institute.id == teacher.institute_id).first()
            
            # If filtering by level="national", allow it
            if level == "national":
                schemes = SchemeService.get_national_schemes(
                    db=db,
                    category=category,
                    is_active=is_active,
                    is_featured=is_featured,
                    search=search,
                    skip=skip,
                    limit=limit
                )
                return schemes
            
            # If filtering by state, verify it's their state
            if state and institute and institute.state != state:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Access denied. You can only view schemes for your state: {institute.state}"
                )
            
            # If filtering by level="state" and state matches, or no filters, use my-state logic
            if (not level or level == "state") and (not state or (institute and state == institute.state)):
                schemes = SchemeService.get_my_state_schemes(
                    db=db,
                    user_id=current_user.id,
                    category=category,
                    is_active=is_active,
                    is_featured=is_featured,
                    search=search,
                    skip=skip,
                    limit=limit
                )
                return schemes
            
            # If specific state filter that doesn't match, return empty
            if state and institute and state != institute.state:
                return []
        
        # For admins, institutes, and super admins, show all schemes
        schemes = SchemeService.get_schemes(
            db=db,
            level=level,
            state=state,
            category=category,
            is_active=is_active,
            is_featured=is_featured,
            search=search,
            skip=skip,
            limit=limit
        )
        return schemes
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_all_schemes endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


# IMPORTANT: Specific routes must be defined BEFORE parameterized routes
# to avoid route matching conflicts (e.g., /my-state vs /{scheme_id})

@router.get("/my-state", response_model=List[SchemeResponse])
def get_my_state_schemes(
    category: Optional[str] = None,
    is_active: Optional[bool] = None,
    is_featured: Optional[bool] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get schemes relevant to the user's state (auto-detected from institute) + all national schemes"""
    try:
        schemes = SchemeService.get_my_state_schemes(
            db=db,
            user_id=current_user.id,
            category=category,
            is_active=is_active,
            is_featured=is_featured,
            search=search,
            skip=skip,
            limit=limit
        )
        return schemes
    except Exception as e:
        logger.error(f"Error in get_my_state_schemes endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/national", response_model=List[SchemeResponse])
def get_national_schemes(
    category: Optional[str] = None,
    is_active: Optional[bool] = None,
    is_featured: Optional[bool] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all national-level schemes"""
    try:
        schemes = SchemeService.get_national_schemes(
            db=db,
            category=category,
            is_active=is_active,
            is_featured=is_featured,
            search=search,
            skip=skip,
            limit=limit
        )
        return schemes
    except Exception as e:
        logger.error(f"Error in get_national_schemes endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/state/{state_name}", response_model=List[SchemeResponse])
def get_state_schemes(
    state_name: str,
    category: Optional[str] = None,
    is_active: Optional[bool] = None,
    is_featured: Optional[bool] = None,
    search: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all state-level schemes for a specific state"""
    try:
        # For students and teachers, verify they can access this state
        if current_user.role in [UserRole.STUDENT, UserRole.TEACHER]:
            from app.models.student import Student
            from app.models.teacher import Teacher
            
            # Get institute - for teachers directly, for students through teacher
            institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
            if not institute and current_user.role == UserRole.STUDENT:
                student = db.query(Student).filter(Student.user_id == current_user.id).first()
                if student:
                    teacher = db.query(Teacher).filter(Teacher.id == student.teacher_id).first()
                    if teacher:
                        institute = db.query(Institute).filter(Institute.id == teacher.institute_id).first()
            
            if institute and institute.state != state_name:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Access denied. You can only view schemes for your state: {institute.state}"
                )
        
        schemes = SchemeService.get_state_schemes(
            db=db,
            state=state_name,
            category=category,
            is_active=is_active,
            is_featured=is_featured,
            search=search,
            skip=skip,
            limit=limit
        )
        return schemes
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_state_schemes endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/{scheme_id}", response_model=SchemeResponse)
def get_scheme_by_id(
    scheme_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get detailed information about a specific scheme"""
    try:
        scheme = SchemeService.get_by_id(db=db, scheme_id=scheme_id)
        if not scheme:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Scheme with id {scheme_id} not found"
            )
        
        # For students and teachers, verify they can access this scheme
        if current_user.role in [UserRole.STUDENT, UserRole.TEACHER]:
            from app.models.student import Student
            from app.models.teacher import Teacher
            
            # Get institute - for teachers directly, for students through teacher
            institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
            if not institute and current_user.role == UserRole.STUDENT:
                student = db.query(Student).filter(Student.user_id == current_user.id).first()
                if student:
                    teacher = db.query(Teacher).filter(Teacher.id == student.teacher_id).first()
                    if teacher:
                        institute = db.query(Institute).filter(Institute.id == teacher.institute_id).first()
            
            if institute:
                # Can access if: national scheme OR state scheme matches their state
                if scheme.level == "state" and scheme.state != institute.state:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="Access denied. This scheme is not available for your state"
                    )
        
        return scheme
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_scheme_by_id endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )

