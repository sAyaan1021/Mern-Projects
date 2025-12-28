from sqlalchemy.orm import Session
from typing import Optional, List, Dict, Any
from uuid import UUID
from app.models.teacher import Teacher
from app.models.institute import Institute
from app.models.user import User
from app.schemas.teacher import TeacherCreate, TeacherUpdate
from loguru import logger


class TeacherService:
    """Service layer for Teacher operations"""
    
    @staticmethod
    def get_by_id(db: Session, teacher_id: int) -> Optional[Teacher]:
        """Get teacher by ID"""
        try:
            return db.query(Teacher).filter(Teacher.id == teacher_id).first()
        except Exception as e:
            logger.error(f"Error getting teacher by id {teacher_id}: {e}")
            raise
    
    @staticmethod
    def get_by_user_id(db: Session, user_id: UUID) -> Optional[Teacher]:
        """Get teacher by user_id"""
        try:
            return db.query(Teacher).filter(Teacher.user_id == user_id).first()
        except Exception as e:
            logger.error(f"Error getting teacher by user_id {user_id}: {e}")
            raise
    
    @staticmethod
    def create_teacher(
        db: Session,
        teacher_data: TeacherCreate,
        user_id: UUID,
        institute_user_id: UUID  # The institute user who is creating this teacher
    ) -> Teacher:
        """Create a new teacher (called by institute)"""
        try:
            # Verify institute user exists and get institute
            institute = db.query(Institute).filter(Institute.user_id == institute_user_id).first()
            if not institute:
                raise ValueError(f"Institute with user_id {institute_user_id} not found")
            
            # Verify teacher user exists
            user = db.query(User).filter(User.id == user_id).first()
            if not user:
                raise ValueError(f"User with id {user_id} not found")
            
            # Check if user already has a teacher record
            existing_teacher = db.query(Teacher).filter(Teacher.user_id == user_id).first()
            if existing_teacher:
                raise ValueError(f"User {user_id} already has a teacher record")
            
            # Check if employee_id already exists
            existing_employee = db.query(Teacher).filter(Teacher.employee_id == teacher_data.employee_id).first()
            if existing_employee:
                raise ValueError(f"Teacher with employee_id '{teacher_data.employee_id}' already exists")
            
            # Create teacher associated with the institute
            teacher_dict = teacher_data.model_dump()
            teacher_dict["user_id"] = user_id
            teacher_dict["institute_id"] = institute.id  # Use the institute's ID
            
            db_teacher = Teacher(**teacher_dict)
            
            db.add(db_teacher)
            db.commit()
            db.refresh(db_teacher)
            logger.info(f"Created teacher with id {db_teacher.id} for user {user_id} in institute {institute.id}")
            return db_teacher
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error creating teacher: {e}")
            raise
    
    @staticmethod
    def get_teachers_by_institute(
        db: Session,
        institute_id: int,
        is_active: Optional[bool] = None
    ) -> List[Teacher]:
        """Get all teachers in an institute"""
        try:
            # Verify institute exists
            institute = db.query(Institute).filter(Institute.id == institute_id).first()
            if not institute:
                raise ValueError(f"Institute with id {institute_id} not found")
            
            # Query teachers by institute_id
            query = db.query(Teacher).filter(Teacher.institute_id == institute_id)
            
            # Filter by active status if provided
            if is_active is not None:
                query = query.filter(Teacher.is_active == is_active)
            
            # Order by name
            teachers = query.order_by(Teacher.first_name, Teacher.last_name).all()
            
            return teachers
        except ValueError as e:
            raise
        except Exception as e:
            logger.error(f"Error getting teachers by institute {institute_id}: {e}")
            raise
    
    @staticmethod
    def update_teacher(
        db: Session,
        teacher_id: int,
        teacher_data: TeacherUpdate
    ) -> Optional[Teacher]:
        """Update a teacher"""
        try:
            teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
            if not teacher:
                return None
            
            # Get update data (exclude None values)
            update_data = teacher_data.model_dump(exclude_unset=True)
            
            # Validate institute_id if provided (should not be changed usually)
            if "institute_id" in update_data and update_data["institute_id"] is not None:
                if update_data["institute_id"] != teacher.institute_id:
                    raise ValueError("Cannot change teacher's institute")
            
            # Update fields
            for key, value in update_data.items():
                setattr(teacher, key, value)
            
            db.commit()
            db.refresh(teacher)
            logger.info(f"Updated teacher with id {teacher_id}")
            return teacher
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error updating teacher {teacher_id}: {e}")
            raise
    
    @staticmethod
    def delete_teacher(db: Session, teacher_id: int) -> bool:
        """Delete a teacher (soft delete - sets is_active to false)"""
        try:
            teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
            if not teacher:
                return False
            
            teacher.is_active = False
            db.commit()
            logger.info(f"Deleted (deactivated) teacher with id {teacher_id}")
            return True
        except Exception as e:
            db.rollback()
            logger.error(f"Error deleting teacher {teacher_id}: {e}")
            raise


