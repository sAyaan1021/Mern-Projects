from sqlalchemy.orm import Session
from typing import Optional, List
from app.models.exam_type import ExamType
from app.models.institute import Institute
from app.schemas.exam_type import ExamTypeCreate
from loguru import logger


class ExamTypeService:
    """Service layer for ExamType operations"""
    
    @staticmethod
    def get_by_id(db: Session, exam_type_id: int) -> Optional[ExamType]:
        """Get exam type by ID"""
        try:
            return db.query(ExamType).filter(ExamType.id == exam_type_id).first()
        except Exception as e:
            logger.error(f"Error getting exam type by id {exam_type_id}: {e}")
            raise
    
    @staticmethod
    def get_by_institute(db: Session, institute_id: int, active_only: bool = True) -> List[ExamType]:
        """Get all exam types for an institute"""
        try:
            query = db.query(ExamType).filter(ExamType.institute_id == institute_id)
            if active_only:
                query = query.filter(ExamType.is_active == True)
            return query.all()
        except Exception as e:
            logger.error(f"Error getting exam types for institute {institute_id}: {e}")
            raise
    
    @staticmethod
    def create_exam_type(
        db: Session,
        exam_type_data: ExamTypeCreate,
        institute_id: int
    ) -> ExamType:
        """Create a new exam type"""
        try:
            # Verify institute exists
            institute = db.query(Institute).filter(Institute.id == institute_id).first()
            if not institute:
                raise ValueError(f"Institute with id {institute_id} not found")
            
            # Check if exam type with same name already exists in institute
            existing = db.query(ExamType).filter(
                ExamType.institute_id == institute_id,
                ExamType.name == exam_type_data.name
            ).first()
            if existing:
                raise ValueError(f"Exam type '{exam_type_data.name}' already exists in this institute")
            
            # Create exam type
            db_exam_type = ExamType(
                **exam_type_data.model_dump(),
                institute_id=institute_id
            )
            
            db.add(db_exam_type)
            db.commit()
            db.refresh(db_exam_type)
            logger.info(f"Created exam type with id {db_exam_type.id} for institute {institute_id}")
            return db_exam_type
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error creating exam type: {e}")
            raise
    
    @staticmethod
    def update_exam_type(
        db: Session,
        exam_type_id: int,
        exam_type_data: dict
    ) -> Optional[ExamType]:
        """Update an exam type"""
        try:
            exam_type = db.query(ExamType).filter(ExamType.id == exam_type_id).first()
            if not exam_type:
                return None
            
            for key, value in exam_type_data.items():
                if value is not None:
                    setattr(exam_type, key, value)
            
            db.commit()
            db.refresh(exam_type)
            logger.info(f"Updated exam type with id {exam_type_id}")
            return exam_type
        except Exception as e:
            db.rollback()
            logger.error(f"Error updating exam type {exam_type_id}: {e}")
            raise
    
    @staticmethod
    def delete_exam_type(db: Session, exam_type_id: int) -> bool:
        """Soft delete an exam type (set is_active to False)"""
        try:
            exam_type = db.query(ExamType).filter(ExamType.id == exam_type_id).first()
            if not exam_type:
                return False
            
            exam_type.is_active = False
            db.commit()
            logger.info(f"Soft deleted exam type with id {exam_type_id}")
            return True
        except Exception as e:
            db.rollback()
            logger.error(f"Error deleting exam type {exam_type_id}: {e}")
            raise



