from sqlalchemy.orm import Session
from typing import Optional, List
from uuid import UUID
from app.models.subject import Subject
from app.models.institute import Institute
from app.schemas.subject import SubjectCreate
from loguru import logger


class SubjectService:
    """Service layer for Subject operations"""
    
    @staticmethod
    def get_by_id(db: Session, subject_id: int) -> Optional[Subject]:
        """Get subject by ID"""
        try:
            return db.query(Subject).filter(Subject.id == subject_id).first()
        except Exception as e:
            logger.error(f"Error getting subject by id {subject_id}: {e}")
            raise
    
    @staticmethod
    def get_by_institute(db: Session, institute_id: int, active_only: bool = True) -> List[Subject]:
        """Get all subjects for an institute"""
        try:
            query = db.query(Subject).filter(Subject.institute_id == institute_id)
            if active_only:
                query = query.filter(Subject.is_active == True)
            return query.all()
        except Exception as e:
            logger.error(f"Error getting subjects for institute {institute_id}: {e}")
            raise
    
    @staticmethod
    def create_subject(
        db: Session,
        subject_data: SubjectCreate,
        institute_id: int
    ) -> Subject:
        """Create a new subject"""
        try:
            # Verify institute exists
            institute = db.query(Institute).filter(Institute.id == institute_id).first()
            if not institute:
                raise ValueError(f"Institute with id {institute_id} not found")
            
            # Check if subject with same name already exists in institute
            existing = db.query(Subject).filter(
                Subject.institute_id == institute_id,
                Subject.name == subject_data.name
            ).first()
            if existing:
                raise ValueError(f"Subject '{subject_data.name}' already exists in this institute")
            
            # Create subject
            db_subject = Subject(
                **subject_data.model_dump(),
                institute_id=institute_id
            )
            
            db.add(db_subject)
            db.commit()
            db.refresh(db_subject)
            logger.info(f"Created subject with id {db_subject.id} for institute {institute_id}")
            return db_subject
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error creating subject: {e}")
            raise
    
    @staticmethod
    def update_subject(
        db: Session,
        subject_id: int,
        subject_data: dict
    ) -> Optional[Subject]:
        """Update a subject"""
        try:
            subject = db.query(Subject).filter(Subject.id == subject_id).first()
            if not subject:
                return None
            
            for key, value in subject_data.items():
                if value is not None:
                    setattr(subject, key, value)
            
            db.commit()
            db.refresh(subject)
            logger.info(f"Updated subject with id {subject_id}")
            return subject
        except Exception as e:
            db.rollback()
            logger.error(f"Error updating subject {subject_id}: {e}")
            raise
    
    @staticmethod
    def delete_subject(db: Session, subject_id: int) -> bool:
        """Soft delete a subject (set is_active to False)"""
        try:
            subject = db.query(Subject).filter(Subject.id == subject_id).first()
            if not subject:
                return False
            
            subject.is_active = False
            db.commit()
            logger.info(f"Soft deleted subject with id {subject_id}")
            return True
        except Exception as e:
            db.rollback()
            logger.error(f"Error deleting subject {subject_id}: {e}")
            raise



