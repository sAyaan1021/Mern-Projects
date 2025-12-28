from sqlalchemy.orm import Session
from typing import Optional
from uuid import UUID
from app.models.user import User, UserRole
from app.schemas.user import UserCreate
from app.core.security import get_password_hash, verify_password
from loguru import logger


class UserService:
    """Service layer for User operations"""
    
    @staticmethod
    def get_by_id(db: Session, user_id: UUID) -> Optional[User]:
        """Get user by ID"""
        try:
            return db.query(User).filter(User.id == user_id).first()
        except Exception as e:
            logger.error(f"Error getting user by id {user_id}: {e}")
            raise
    
    @staticmethod
    def get_by_email(db: Session, email: str) -> Optional[User]:
        """Get user by email"""
        try:
            return db.query(User).filter(User.email == email).first()
        except Exception as e:
            logger.error(f"Error getting user by email {email}: {e}")
            raise
    
    @staticmethod
    def get_by_username(db: Session, username: str) -> Optional[User]:
        """Get user by username"""
        try:
            return db.query(User).filter(User.username == username).first()
        except Exception as e:
            logger.error(f"Error getting user by username {username}: {e}")
            raise
    
    @staticmethod
    def create_user(
        db: Session,
        user_data: UserCreate,
        is_verified: bool = False,
        is_superuser: bool = False
    ) -> User:
        """Create a new user"""
        try:
            # Check if username or email already exists
            existing_user = db.query(User).filter(
                (User.username == user_data.username) | (User.email == user_data.email)
            ).first()
            
            if existing_user:
                raise ValueError(f"User with username '{user_data.username}' or email '{user_data.email}' already exists")
            
            # Hash password
            logger.debug(f"Creating user - username: {user_data.username}, password length: {len(user_data.password)}, password: '{user_data.password}'")
            hashed_password = get_password_hash(user_data.password)
            logger.debug(f"Generated hash: {hashed_password[:30]}...")
            
            # Create user (is_active defaults to True in model)
            db_user = User(
                username=user_data.username,
                email=user_data.email,
                hashed_password=hashed_password,
                role=user_data.role,
                is_verified=is_verified,
                is_superuser=is_superuser,
                is_active=True  # Explicitly set to True
            )
            
            db.add(db_user)
            db.commit()
            db.refresh(db_user)
            logger.info(f"Created user with id {db_user.id} and role {db_user.role}")
            return db_user
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error creating user: {e}")
            raise
    
    @staticmethod
    def authenticate_user(db: Session, username: str, password: str) -> Optional[User]:
        """Authenticate a user by username/email and password"""
        try:
            # Try username first, then email
            user = db.query(User).filter(User.username == username).first()
            if not user:
                user = db.query(User).filter(User.email == username).first()
            
            if not user:
                logger.warning(f"User not found: {username}")
                return None
            
            logger.debug(f"User found: {user.username}, is_active: {user.is_active}, is_verified: {user.is_verified}")
            
            if not verify_password(password, user.hashed_password):
                logger.warning(f"Password verification failed for user: {user.username}")
                return None
            
            if not user.is_active:
                logger.warning(f"User is not active: {user.username}")
                return None
            
            logger.info(f"Authentication successful for user: {user.username}")
            return user
        except Exception as e:
            logger.error(f"Error authenticating user: {e}")
            raise
    
    @staticmethod
    def update_last_login(db: Session, user_id: UUID) -> None:
        """Update user's last login timestamp"""
        try:
            from datetime import datetime
            user = db.query(User).filter(User.id == user_id).first()
            if user:
                user.last_login = datetime.utcnow()
                db.commit()
        except Exception as e:
            db.rollback()
            logger.error(f"Error updating last login for user {user_id}: {e}")




