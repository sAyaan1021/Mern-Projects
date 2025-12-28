from sqlalchemy.orm import Session
from sqlalchemy import or_, and_
from typing import Optional, List
from uuid import UUID
from datetime import date
from app.models.beneficiary_scheme import BeneficiaryScheme
from app.models.admin import Admin
from app.models.institute import Institute
from app.models.user import User
from app.schemas.scheme import SchemeCreate, SchemeUpdate
from loguru import logger


class SchemeService:
    """Service layer for BeneficiaryScheme operations"""
    
    @staticmethod
    def get_by_id(db: Session, scheme_id: int) -> Optional[BeneficiaryScheme]:
        """Get scheme by ID"""
        try:
            return db.query(BeneficiaryScheme).filter(BeneficiaryScheme.id == scheme_id).first()
        except Exception as e:
            logger.error(f"Error getting scheme by id {scheme_id}: {e}")
            raise
    
    @staticmethod
    def create_state_scheme(
        db: Session,
        scheme_data: SchemeCreate,
        user_id: UUID,
        admin_state: str
    ) -> BeneficiaryScheme:
        """Create a state-level scheme (called by admin)"""
        try:
            # Verify user exists
            user = db.query(User).filter(User.id == user_id).first()
            if not user:
                raise ValueError(f"User with id {user_id} not found")
            
            # Get admin record to verify state
            admin = db.query(Admin).filter(Admin.user_id == user_id).first()
            if not admin:
                raise ValueError(f"Admin record not found for user {user_id}")
            
            # Validate state matches admin's state
            if scheme_data.state and scheme_data.state != admin_state:
                raise ValueError(f"State '{scheme_data.state}' does not match admin's assigned state '{admin_state}'")
            
            # Use admin's state if not provided
            state = scheme_data.state or admin_state
            
            # Check if scheme_code already exists
            if scheme_data.scheme_code:
                existing_code = db.query(BeneficiaryScheme).filter(
                    BeneficiaryScheme.scheme_code == scheme_data.scheme_code
                ).first()
                if existing_code:
                    raise ValueError(f"Scheme with code '{scheme_data.scheme_code}' already exists")
            
            # Create scheme
            scheme_dict = scheme_data.model_dump()
            scheme_dict["state"] = state
            scheme_dict["level"] = "state"
            scheme_dict["created_by_user_id"] = user_id
            
            db_scheme = BeneficiaryScheme(**scheme_dict)
            
            db.add(db_scheme)
            db.commit()
            db.refresh(db_scheme)
            logger.info(f"Created state scheme with id {db_scheme.id} for user {user_id}")
            return db_scheme
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error creating state scheme: {e}")
            raise
    
    @staticmethod
    def create_national_scheme(
        db: Session,
        scheme_data: SchemeCreate,
        user_id: UUID
    ) -> BeneficiaryScheme:
        """Create a national-level scheme (called by super_admin)"""
        try:
            # Verify user exists
            user = db.query(User).filter(User.id == user_id).first()
            if not user:
                raise ValueError(f"User with id {user_id} not found")
            
            # Validate state is null for national schemes
            if scheme_data.state is not None:
                raise ValueError("State must be null for national schemes")
            
            # Check if scheme_code already exists
            if scheme_data.scheme_code:
                existing_code = db.query(BeneficiaryScheme).filter(
                    BeneficiaryScheme.scheme_code == scheme_data.scheme_code
                ).first()
                if existing_code:
                    raise ValueError(f"Scheme with code '{scheme_data.scheme_code}' already exists")
            
            # Create scheme
            scheme_dict = scheme_data.model_dump()
            scheme_dict["state"] = None
            scheme_dict["district"] = None
            scheme_dict["level"] = "national"
            scheme_dict["created_by_user_id"] = user_id
            
            db_scheme = BeneficiaryScheme(**scheme_dict)
            
            db.add(db_scheme)
            db.commit()
            db.refresh(db_scheme)
            logger.info(f"Created national scheme with id {db_scheme.id} for user {user_id}")
            return db_scheme
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error creating national scheme: {e}")
            raise
    
    @staticmethod
    def update_scheme(
        db: Session,
        scheme_id: int,
        scheme_data: SchemeUpdate,
        user_id: UUID,
        is_super_admin: bool = False
    ) -> Optional[BeneficiaryScheme]:
        """Update a scheme"""
        try:
            scheme = db.query(BeneficiaryScheme).filter(BeneficiaryScheme.id == scheme_id).first()
            if not scheme:
                raise ValueError(f"Scheme with id {scheme_id} not found")
            
            # Check permissions
            if not is_super_admin and scheme.created_by_user_id != user_id:
                raise ValueError("You can only update schemes you created")
            
            # Update fields
            update_data = scheme_data.model_dump(exclude_unset=True)
            
            # For state schemes, ensure state doesn't change if admin is updating
            if not is_super_admin and scheme.level == "state" and "state" in update_data:
                admin = db.query(Admin).filter(Admin.user_id == user_id).first()
                if admin and update_data["state"] != admin.state:
                    raise ValueError(f"State cannot be changed. Your assigned state is '{admin.state}'")
            
            # For national schemes, ensure state remains null
            if scheme.level == "national" and "state" in update_data and update_data["state"] is not None:
                raise ValueError("State must be null for national schemes")
            
            for key, value in update_data.items():
                setattr(scheme, key, value)
            
            db.commit()
            db.refresh(scheme)
            logger.info(f"Updated scheme with id {scheme_id}")
            return scheme
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error updating scheme: {e}")
            raise
    
    @staticmethod
    def delete_scheme(
        db: Session,
        scheme_id: int,
        user_id: UUID,
        is_super_admin: bool = False
    ) -> bool:
        """Delete a scheme"""
        try:
            scheme = db.query(BeneficiaryScheme).filter(BeneficiaryScheme.id == scheme_id).first()
            if not scheme:
                raise ValueError(f"Scheme with id {scheme_id} not found")
            
            # Check permissions
            if not is_super_admin and scheme.created_by_user_id != user_id:
                raise ValueError("You can only delete schemes you created")
            
            db.delete(scheme)
            db.commit()
            logger.info(f"Deleted scheme with id {scheme_id}")
            return True
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error deleting scheme: {e}")
            raise
    
    @staticmethod
    def get_schemes(
        db: Session,
        level: Optional[str] = None,
        state: Optional[str] = None,
        category: Optional[str] = None,
        is_active: Optional[bool] = None,
        is_featured: Optional[bool] = None,
        search: Optional[str] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[BeneficiaryScheme]:
        """Get schemes with filters"""
        try:
            query = db.query(BeneficiaryScheme)
            
            # Apply filters
            if level:
                query = query.filter(BeneficiaryScheme.level == level)
            
            if state:
                query = query.filter(BeneficiaryScheme.state == state)
            
            if category:
                query = query.filter(BeneficiaryScheme.category == category)
            
            if is_active is not None:
                query = query.filter(BeneficiaryScheme.is_active == is_active)
            
            if is_featured is not None:
                query = query.filter(BeneficiaryScheme.is_featured == is_featured)
            
            if search:
                search_filter = or_(
                    BeneficiaryScheme.title.ilike(f"%{search}%"),
                    BeneficiaryScheme.description.ilike(f"%{search}%"),
                    BeneficiaryScheme.short_description.ilike(f"%{search}%")
                )
                query = query.filter(search_filter)
            
            # Order by featured first, then by created_at desc
            query = query.order_by(
                BeneficiaryScheme.is_featured.desc(),
                BeneficiaryScheme.created_at.desc()
            )
            
            # Pagination
            return query.offset(skip).limit(limit).all()
        except Exception as e:
            logger.error(f"Error getting schemes: {e}")
            raise
    
    @staticmethod
    def get_state_schemes(
        db: Session,
        state: str,
        category: Optional[str] = None,
        is_active: Optional[bool] = None,
        is_featured: Optional[bool] = None,
        search: Optional[str] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[BeneficiaryScheme]:
        """Get all state-level schemes for a specific state"""
        return SchemeService.get_schemes(
            db=db,
            level="state",
            state=state,
            category=category,
            is_active=is_active,
            is_featured=is_featured,
            search=search,
            skip=skip,
            limit=limit
        )
    
    @staticmethod
    def get_national_schemes(
        db: Session,
        category: Optional[str] = None,
        is_active: Optional[bool] = None,
        is_featured: Optional[bool] = None,
        search: Optional[str] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[BeneficiaryScheme]:
        """Get all national-level schemes"""
        return SchemeService.get_schemes(
            db=db,
            level="national",
            category=category,
            is_active=is_active,
            is_featured=is_featured,
            search=search,
            skip=skip,
            limit=limit
        )
    
    @staticmethod
    def get_my_state_schemes(
        db: Session,
        user_id: UUID,
        category: Optional[str] = None,
        is_active: Optional[bool] = None,
        is_featured: Optional[bool] = None,
        search: Optional[str] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[BeneficiaryScheme]:
        """Get schemes for user's state (from institute) + all national schemes"""
        try:
            from app.models.student import Student
            from app.models.teacher import Teacher
            
            # Get user's institute to determine state
            # For teachers: direct relationship
            # For students: through teacher -> institute
            institute = db.query(Institute).filter(Institute.user_id == user_id).first()
            
            # If not found, try student -> teacher -> institute
            if not institute:
                student = db.query(Student).filter(Student.user_id == user_id).first()
                if student:
                    teacher = db.query(Teacher).filter(Teacher.id == student.teacher_id).first()
                    if teacher:
                        institute = db.query(Institute).filter(Institute.id == teacher.institute_id).first()
            
            schemes = []
            
            # Get state-level schemes if institute exists
            if institute and institute.state:
                state_schemes = SchemeService.get_state_schemes(
                    db=db,
                    state=institute.state,
                    category=category,
                    is_active=is_active,
                    is_featured=is_featured,
                    search=search,
                    skip=0,  # Don't skip for state schemes
                    limit=limit  # Use full limit for state schemes
                )
                schemes.extend(state_schemes)
            
            # Get all national schemes
            national_schemes = SchemeService.get_national_schemes(
                db=db,
                category=category,
                is_active=is_active,
                is_featured=is_featured,
                search=search,
                skip=0,
                limit=limit
            )
            schemes.extend(national_schemes)
            
            # Sort by featured first, then by created_at desc
            schemes.sort(key=lambda x: (not x.is_featured, x.created_at), reverse=True)
            
            # Apply pagination
            return schemes[skip:skip + limit]
        except Exception as e:
            logger.error(f"Error getting my state schemes: {e}")
            raise
    
    @staticmethod
    def get_admin_schemes(
        db: Session,
        user_id: UUID,
        category: Optional[str] = None,
        is_active: Optional[bool] = None,
        is_featured: Optional[bool] = None,
        search: Optional[str] = None,
        skip: int = 0,
        limit: int = 100
    ) -> List[BeneficiaryScheme]:
        """Get all schemes created by the current admin"""
        try:
            query = db.query(BeneficiaryScheme).filter(
                BeneficiaryScheme.created_by_user_id == user_id
            )
            
            if category:
                query = query.filter(BeneficiaryScheme.category == category)
            
            if is_active is not None:
                query = query.filter(BeneficiaryScheme.is_active == is_active)
            
            if is_featured is not None:
                query = query.filter(BeneficiaryScheme.is_featured == is_featured)
            
            if search:
                search_filter = or_(
                    BeneficiaryScheme.title.ilike(f"%{search}%"),
                    BeneficiaryScheme.description.ilike(f"%{search}%"),
                    BeneficiaryScheme.short_description.ilike(f"%{search}%")
                )
                query = query.filter(search_filter)
            
            query = query.order_by(
                BeneficiaryScheme.is_featured.desc(),
                BeneficiaryScheme.created_at.desc()
            )
            
            return query.offset(skip).limit(limit).all()
        except Exception as e:
            logger.error(f"Error getting admin schemes: {e}")
            raise

