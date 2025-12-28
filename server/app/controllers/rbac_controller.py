from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session
from typing import Optional, List
from app.core.database import get_db
from app.core.dependencies import require_admin, require_institute, require_teacher, require_super_admin, get_current_user
from app.models.user import User
from app.models.admin import Admin
from app.models.institute import Institute
from app.models.student import Student
from app.schemas.institute import InstituteCreate, InstituteCreateByAdmin, InstituteResponse, InstituteSummary, InstituteListResponse
from app.schemas.teacher import TeacherCreate, TeacherResponse
from app.schemas.student import StudentCreate, StudentResponse
from app.schemas.admin import AdminCreate, AdminResponse, AdminUpdate, AdminSummary
from app.schemas.user import UserCreate, UserResponse
from app.services.institute_service import InstituteService
from app.services.admin_service import AdminService
from app.services.teacher_service import TeacherService
from app.services.student_service import StudentService
from app.services.admin_service import AdminService
from app.services.user_service import UserService
from app.services.email_service import EmailService
from app.models.user import UserRole
from loguru import logger

router = APIRouter(prefix="/rbac", tags=["rbac"])


@router.post("/super-admin/create-admin", response_model=AdminResponse, status_code=status.HTTP_201_CREATED)
def super_admin_create_admin(
    admin_data: AdminCreate,
    user_data: UserCreate,  # User data for the admin user
    current_user: User = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    """
    Super Admin can create an admin.
    This endpoint creates both a User (with ADMIN role) and an Admin record.
    """
    try:
        # Log the received data for debugging
        logger.debug(f"Creating admin - user_data.password length: {len(user_data.password)}, password: '{user_data.password}'")
        
        # Validate that user_data has ADMIN role
        if user_data.role != UserRole.ADMIN:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User role must be 'admin' for creating an admin"
            )
        
        # Validate that admin_data.is_super_admin is False (only one super admin should exist)
        if admin_data.is_super_admin:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot create another super admin. Use is_super_admin=false for regular admins"
            )
        
        # Create the user first
        user = UserService.create_user(
            db=db,
            user_data=user_data,
            is_verified=True
        )
        
        # Create the admin linked to the user
        admin = AdminService.create_admin(
            db=db,
            admin_data=admin_data,
            user_id=user.id
        )
        
        logger.info(f"Super Admin {current_user.id} created admin {admin.id} with user {user.id}")
        
        # Send credentials email
        try:
            EmailService.send_credentials_email(
                recipient_email=user.email,
                username=user.username,
                password=user_data.password,
                role="admin",
                additional_info={
                    "state": admin.state,
                    "name": admin_data.name if hasattr(admin_data, 'name') else None
                }
            )
        except Exception as e:
            logger.error(f"Failed to send credentials email to {user.email}: {e}")
            # Don't fail the request if email fails
        
        return admin
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in super_admin_create_admin endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/super-admin/admins", response_model=List[AdminSummary])
def super_admin_list_admins(
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    state: Optional[str] = Query(None, description="Filter by state"),
    is_active: Optional[bool] = Query(None, description="Filter by active status"),
    current_user: User = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    """
    Super Admin can list all admins.
    Returns a list of admins (excluding super admins by default).
    """
    try:
        # Build query - exclude super admins by default
        query = db.query(Admin).filter(Admin.is_super_admin == False)
        
        # Apply filters
        if state:
            query = query.filter(Admin.state == state)
        
        if is_active is not None:
            query = query.filter(Admin.is_active == is_active)
        
        # Get total count
        total = query.count()
        
        # Apply pagination and ordering
        admins = query.order_by(Admin.created_at.desc()).offset(skip).limit(limit).all()
        
        logger.info(f"Super Admin {current_user.id} listed {len(admins)} admins (total: {total})")
        
        return admins
    except Exception as e:
        logger.error(f"Error in super_admin_list_admins endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/super-admin/admins/{admin_id}", response_model=AdminResponse)
def super_admin_get_admin(
    admin_id: int,
    current_user: User = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    """
    Super Admin can get a single admin by ID.
    """
    try:
        admin = db.query(Admin).filter(Admin.id == admin_id).first()
        
        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Admin with id {admin_id} not found"
            )
        
        # Prevent accessing super admin records through this endpoint
        if admin.is_super_admin:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cannot access super admin records through this endpoint"
            )
        
        logger.info(f"Super Admin {current_user.id} retrieved admin {admin_id}")
        
        return admin
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in super_admin_get_admin endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.put("/super-admin/admins/{admin_id}", response_model=AdminResponse)
def super_admin_update_admin(
    admin_id: int,
    admin_data: AdminUpdate,
    current_user: User = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    """
    Super Admin can update an admin's details.
    """
    try:
        admin = db.query(Admin).filter(Admin.id == admin_id).first()
        
        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Admin with id {admin_id} not found"
            )
        
        # Prevent updating super admin records through this endpoint
        if admin.is_super_admin:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cannot update super admin records through this endpoint"
            )
        
        # Prevent changing is_super_admin flag through update
        if admin_data.is_super_admin is not None and admin_data.is_super_admin:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Cannot change admin to super admin through update endpoint"
            )
        
        # Update admin fields
        update_data = admin_data.model_dump(exclude_unset=True, exclude={'is_super_admin'})
        for field, value in update_data.items():
            if value is not None:
                setattr(admin, field, value)
        
        db.commit()
        db.refresh(admin)
        
        logger.info(f"Super Admin {current_user.id} updated admin {admin_id}")
        
        return admin
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error in super_admin_update_admin endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.delete("/super-admin/admins/{admin_id}", status_code=status.HTTP_204_NO_CONTENT)
def super_admin_delete_admin(
    admin_id: int,
    current_user: User = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    """
    Super Admin can delete (deactivate) an admin.
    This performs a soft delete by setting is_active to False.
    """
    try:
        admin = db.query(Admin).filter(Admin.id == admin_id).first()
        
        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Admin with id {admin_id} not found"
            )
        
        # Prevent deleting super admin records
        if admin.is_super_admin:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Cannot delete super admin records"
            )
        
        # Soft delete - deactivate admin and associated user
        admin.is_active = False
        
        # Also deactivate the associated user
        user = db.query(User).filter(User.id == admin.user_id).first()
        if user:
            user.is_active = False
        
        db.commit()
        
        logger.info(f"Super Admin {current_user.id} deleted (deactivated) admin {admin_id}")
        
        return None
    except HTTPException:
        raise
    except Exception as e:
        db.rollback()
        logger.error(f"Error in super_admin_delete_admin endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/super-admin/dashboard/india")
def super_admin_get_india_dashboard(
    current_user: User = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    """
    Super Admin can get comprehensive India-level (national) dashboard statistics.
    Returns all available national-level statistics, state-wise breakdowns, top performers,
    and detailed analytics across all states.
    """
    try:
        stats = AdminService.get_india_dashboard_stats(db)
        
        logger.info(f"Super Admin {current_user.id} accessed India-level dashboard")
        return stats
    except Exception as e:
        logger.error(f"Error in super_admin_get_india_dashboard endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/super-admin/states/{state_name}/analytics")
def super_admin_get_state_analytics(
    state_name: str,
    current_user: User = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    """
    Super Admin can get comprehensive analytics for any state.
    Returns all available state-level statistics, breakdowns, and detailed analytics.
    """
    try:
        stats = AdminService.get_state_dashboard_stats(db, state_name)
        
        logger.info(f"Super Admin {current_user.id} accessed analytics for state {state_name}")
        return stats
    except Exception as e:
        logger.error(f"Error in super_admin_get_state_analytics endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/super-admin/institutes/{institute_id}/analytics")
def super_admin_get_institute_analytics(
    institute_id: int,
    current_user: User = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    """
    Super Admin can get comprehensive analytics for any institute.
    Returns all available data including statistics, breakdowns, and detailed analytics.
    """
    try:
        institute = InstituteService.get_by_id(db, institute_id)
        if not institute:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Institute with id {institute_id} not found"
            )
        
        analytics = InstituteService.get_comprehensive_institute_analytics(db, institute_id)
        
        logger.info(f"Super Admin {current_user.id} accessed analytics for institute {institute_id}")
        return analytics
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in super_admin_get_institute_analytics endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/super-admin/institutes", response_model=InstituteListResponse)
def super_admin_list_institutes(
    state: Optional[str] = Query(None, description="Filter by state name"),
    district: Optional[str] = Query(None, description="Filter by district name"),
    institute_type: Optional[str] = Query(None, description="Filter by institute type (School/College)"),
    is_active: Optional[bool] = Query(None, description="Filter by active status"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(100, ge=1, le=1000, description="Maximum number of records to return"),
    current_user: User = Depends(require_super_admin),
    db: Session = Depends(get_db)
):
    """
    Super Admin can list all institutes with filtering by state and district.
    Supports filtering by state, district, institute_type, and is_active status.
    Returns paginated response with total count.
    """
    try:
        institutes, total = InstituteService.get_all_institutes(
            db=db,
            state=state,
            district=district,
            institute_type=institute_type,
            is_active=is_active,
            skip=skip,
            limit=limit
        )
        
        logger.info(
            f"Super Admin {current_user.id} listed {len(institutes)} institutes "
            f"(total: {total}, filters: state={state}, district={district}, "
            f"type={institute_type}, active={is_active})"
        )
        
        return InstituteListResponse(
            institutes=institutes,
            total=total,
            skip=skip,
            limit=limit
        )
    except Exception as e:
        logger.error(f"Error in super_admin_list_institutes endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.post("/admin/create-institute", response_model=InstituteResponse, status_code=status.HTTP_201_CREATED)
def admin_create_institute(
    institute_data: InstituteCreateByAdmin,
    user_data: UserCreate,  # User data for the institute user
    current_user: User = Depends(require_admin),
    db: Session = Depends(get_db)
):
    """
    Admin can create an institute.
    This endpoint creates both a User (with INSTITUTE role) and an Institute record.
    The state is automatically inferred from the admin's account.
    """
    try:
        # Get admin's state
        admin = db.query(Admin).filter(Admin.user_id == current_user.id).first()
        if not admin:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Admin record not found"
            )
        
        # Validate that user_data has INSTITUTE role
        if user_data.role != UserRole.INSTITUTE:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User role must be 'institute' for creating an institute"
            )
        
        # Convert to InstituteCreate with admin's state (automatically inferred)
        institute_dict = institute_data.model_dump()
        institute_dict["state"] = admin.state
        
        # Create the user first
        user = UserService.create_user(
            db=db,
            user_data=user_data,
            is_verified=True
        )
        
        # Create the institute linked to the user with admin's state
        institute = InstituteService.create_institute(
            db=db,
            institute_data=InstituteCreate(**institute_dict),
            user_id=user.id
        )
        
        logger.info(f"Admin {current_user.id} created institute {institute.id} with user {user.id} in state {admin.state}")
        
        # Send credentials email
        try:
            EmailService.send_credentials_email(
                recipient_email=user.email,
                username=user.username,
                password=user_data.password,
                role="institute",
                additional_info={
                    "institute_name": institute.name,
                    "state": institute.state,
                    "district": institute.district,
                    "institute_type": institute.institute_type
                }
            )
        except Exception as e:
            logger.error(f"Failed to send credentials email to {user.email}: {e}")
            # Don't fail the request if email fails
        
        return institute
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in admin_create_institute endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.post("/institute/create-teacher", response_model=TeacherResponse, status_code=status.HTTP_201_CREATED)
def institute_create_teacher(
    teacher_data: TeacherCreate,
    user_data: UserCreate,  # User data for the teacher user
    current_user: User = Depends(require_institute),
    db: Session = Depends(get_db)
):
    """
    Institute can create a teacher.
    This endpoint creates both a User (with TEACHER role) and a Teacher record.
    """
    try:
        # Validate that user_data has TEACHER role
        if user_data.role != UserRole.TEACHER:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User role must be 'teacher' for creating a teacher"
            )
        
        # Create the user first
        user = UserService.create_user(
            db=db,
            user_data=user_data,
            is_verified=True
        )
        
        # Create the teacher linked to the user and institute
        teacher = TeacherService.create_teacher(
            db=db,
            teacher_data=teacher_data,
            user_id=user.id,
            institute_user_id=current_user.id  # Current user is the institute
        )
        
        logger.info(f"Institute {current_user.id} created teacher {teacher.id} with user {user.id}")
        
        # Get institute info for email
        institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
        
        # Send credentials email
        try:
            additional_info = {
                "name": f"{teacher_data.first_name} {teacher_data.last_name}".strip()
            }
            if institute:
                additional_info["institute_name"] = institute.name
                additional_info["state"] = institute.state
                additional_info["district"] = institute.district
            
            EmailService.send_credentials_email(
                recipient_email=user.email,
                username=user.username,
                password=user_data.password,
                role="teacher",
                additional_info=additional_info if additional_info else None
            )
        except Exception as e:
            logger.error(f"Failed to send credentials email to {user.email}: {e}")
            # Don't fail the request if email fails
        
        return teacher
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in institute_create_teacher endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.post("/teacher/create-student", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
def teacher_create_student(
    student_data: StudentCreate,
    user_data: UserCreate,  # User data for the student user
    current_user: User = Depends(require_teacher),
    db: Session = Depends(get_db)
):
    """
    Teacher can create a student.
    This endpoint creates both a User (with STUDENT role) and a Student record.
    """
    try:
        # Validate that user_data has STUDENT role
        if user_data.role != UserRole.STUDENT:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User role must be 'student' for creating a student"
            )
        
        # Create the user first
        user = UserService.create_user(
            db=db,
            user_data=user_data,
            is_verified=True
        )
        
        # Create the student linked to the user and teacher
        student = StudentService.create_student(
            db=db,
            student_data=student_data,
            user_id=user.id,
            teacher_user_id=current_user.id  # Current user is the teacher
        )
        
        logger.info(f"Teacher {current_user.id} created student {student.id} with user {user.id}")
        
        # Get institute info for email
        institute = None
        if student.institute_id:
            institute = db.query(Institute).filter(Institute.id == student.institute_id).first()
        
        # Send credentials email
        try:
            additional_info = {
                "name": f"{student_data.first_name} {student_data.last_name}".strip()
            }
            if student_data.current_class:
                additional_info["class"] = student_data.current_class
            if institute:
                additional_info["institute_name"] = institute.name
                additional_info["state"] = institute.state
                additional_info["district"] = institute.district
            
            EmailService.send_credentials_email(
                recipient_email=user.email,
                username=user.username,
                password=user_data.password,
                role="student",
                additional_info=additional_info
            )
        except Exception as e:
            logger.error(f"Failed to send credentials email to {user.email}: {e}")
            # Don't fail the request if email fails
        
        return student
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in teacher_create_student endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.post("/institute/create-student", response_model=StudentResponse, status_code=status.HTTP_201_CREATED)
def institute_create_student(
    student_data: StudentCreate,
    user_data: UserCreate,  # User data for the student user
    teacher_id: Optional[int] = None,  # Optional teacher_id to assign the student to
    current_user: User = Depends(require_institute),
    db: Session = Depends(get_db)
):
    """
    Institute can create a student.
    This endpoint creates both a User (with STUDENT role) and a Student record.
    """
    try:
        # Validate that user_data has STUDENT role
        if user_data.role != UserRole.STUDENT:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="User role must be 'student' for creating a student"
            )
        
        # Create the user first
        user = UserService.create_user(
            db=db,
            user_data=user_data,
            is_verified=True
        )
        
        # Create the student linked to the user and institute
        student = StudentService.create_student_by_institute(
            db=db,
            student_data=student_data,
            user_id=user.id,
            institute_user_id=current_user.id,  # Current user is the institute
            teacher_id=teacher_id
        )
        
        logger.info(f"Institute {current_user.id} created student {student.id} with user {user.id}")
        
        # Get institute info for email
        institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
        
        # Send credentials email
        try:
            additional_info = {
                "name": f"{student_data.first_name} {student_data.last_name}".strip()
            }
            if student_data.current_class:
                additional_info["class"] = student_data.current_class
            if institute:
                additional_info["institute_name"] = institute.name
                additional_info["state"] = institute.state
                additional_info["district"] = institute.district
            
            EmailService.send_credentials_email(
                recipient_email=user.email,
                username=user.username,
                password=user_data.password,
                role="student",
                additional_info=additional_info
            )
        except Exception as e:
            logger.error(f"Failed to send credentials email to {user.email}: {e}")
            # Don't fail the request if email fails
        
        return student
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in institute_create_student endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )



