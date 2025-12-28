from fastapi import APIRouter, Depends, HTTPException, status, Query, Body
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.core.security import create_access_token
from app.core.config import settings
from app.schemas.user import UserLogin, UserCreate
from app.schemas.admin import AdminCreate, AdminResponse
from app.services.user_service import UserService
from app.services.auth_service import AuthService
from app.services.admin_service import AdminService
from app.models.user import UserRole, User
from app.models.admin import Admin
from loguru import logger
from datetime import timedelta
from uuid import UUID

router = APIRouter(prefix="/auth", tags=["authentication"])


@router.post("/login")
def login(
    login_data: UserLogin,
    db: Session = Depends(get_db)
):
    """Login endpoint that returns JWT token and user data"""
    try:
        # Authenticate user
        username = login_data.username or login_data.email
        if not username:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Username or email is required"
            )
        
        user = UserService.authenticate_user(db, username, login_data.password)
        
        if not user:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Incorrect username/email or password"
            )
        
        # Create access token
        access_token_expires = timedelta(minutes=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES)
        access_token = create_access_token(
            data={"sub": str(user.id), "role": user.role.value},
            expires_delta=access_token_expires
        )
        
        # Update last login
        UserService.update_last_login(db, user.id)
        
        # Get user data with role-specific information
        user_data = AuthService.get_user_with_role_data(db, user)
        
        return {
            "access_token": access_token,
            "token_type": "bearer",
            "expires_in": settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES * 60,
            "user": user_data
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in login endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error during login"
        )


@router.post("/create-user-secret")
def create_user_secret(
    user_data: UserCreate,
    secret_key: str = Query(..., description="Secret key for creating users"),
    db: Session = Depends(get_db)
):
    """Secret endpoint to create any user of any role (for initial setup)"""
    try:
        # Validate secret key
        if secret_key != settings.SECRET_CREATE_KEY:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid secret key"
            )
        
        # Validate role
        allowed_roles = [role.value for role in UserRole]
        if user_data.role.value not in allowed_roles:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid role. Allowed roles: {allowed_roles}"
            )
        
        # Create user
        user = UserService.create_user(
            db=db,
            user_data=user_data,
            is_verified=True,  # Auto-verify for secret endpoint
            is_superuser=(user_data.role == UserRole.SUPER_ADMIN)
        )
        
        # Get user data
        user_response = AuthService.get_user_with_role_data(db, user)
        
        logger.info(f"User created via secret endpoint: {user.id} with role {user.role}")
        
        return {
            "message": "User created successfully",
            "user": user_response
        }
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error in create_user_secret endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.post("/create-super-admin-record-secret", response_model=AdminResponse, status_code=status.HTTP_201_CREATED)
def create_super_admin_record_secret(
    user_id: UUID = Query(..., description="User ID of the super admin user"),
    admin_data: AdminCreate = Body(..., description="Admin data for the record"),
    secret_key: str = Query(..., description="Secret key for creating admin records"),
    db: Session = Depends(get_db)
):
    """Secret endpoint to create an Admin record for an existing super admin user (for initial setup)"""
    try:
        # Validate secret key
        if secret_key != settings.SECRET_CREATE_KEY:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Invalid secret key"
            )
        
        # Verify user exists and is a super admin
        user = db.query(User).filter(User.id == user_id).first()
        if not user:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"User with id {user_id} not found"
            )
        
        if user.role != UserRole.SUPER_ADMIN:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"User {user_id} is not a super admin. User role is {user.role.value}"
            )
        
        # Check if admin record already exists
        existing_admin = db.query(Admin).filter(Admin.user_id == user_id).first()
        if existing_admin:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Admin record already exists for user {user_id} (Admin ID: {existing_admin.id})"
            )
        
        # Verify that admin_data.is_super_admin is True
        if not admin_data.is_super_admin:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Admin record for super admin user must have is_super_admin=True"
            )
        
        # Verify email matches
        if admin_data.email != user.email:
            logger.warning(f"Admin email {admin_data.email} does not match user email {user.email}")
        
        # Create admin record
        admin = AdminService.create_admin(
            db=db,
            admin_data=admin_data,
            user_id=user_id
        )
        
        logger.info(f"Created Admin record {admin.id} for super admin user {user_id}")
        
        return admin
    except HTTPException:
        raise
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Error in create_super_admin_record_secret endpoint: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )

