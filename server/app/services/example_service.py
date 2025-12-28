from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.example import Example
from app.schemas.example import ExampleCreate, ExampleUpdate
from loguru import logger


class ExampleService:
    """Service layer for Example model operations"""
    
    @staticmethod
    def get_by_id(db: Session, example_id: int) -> Optional[Example]:
        """Get example by ID"""
        try:
            return db.query(Example).filter(Example.id == example_id).first()
        except Exception as e:
            logger.error(f"Error getting example by id {example_id}: {e}")
            raise
    
    @staticmethod
    def get_all(db: Session, skip: int = 0, limit: int = 100) -> List[Example]:
        """Get all examples with pagination"""
        try:
            return db.query(Example).offset(skip).limit(limit).all()
        except Exception as e:
            logger.error(f"Error getting all examples: {e}")
            raise
    
    @staticmethod
    def create(db: Session, example_data: ExampleCreate) -> Example:
        """Create a new example"""
        try:
            db_example = Example(**example_data.model_dump())
            db.add(db_example)
            db.commit()
            db.refresh(db_example)
            logger.info(f"Created example with id {db_example.id}")
            return db_example
        except Exception as e:
            db.rollback()
            logger.error(f"Error creating example: {e}")
            raise
    
    @staticmethod
    def update(db: Session, example_id: int, example_data: ExampleUpdate) -> Optional[Example]:
        """Update an existing example"""
        try:
            db_example = db.query(Example).filter(Example.id == example_id).first()
            if not db_example:
                return None
            
            update_data = example_data.model_dump(exclude_unset=True)
            for field, value in update_data.items():
                setattr(db_example, field, value)
            
            db.commit()
            db.refresh(db_example)
            logger.info(f"Updated example with id {example_id}")
            return db_example
        except Exception as e:
            db.rollback()
            logger.error(f"Error updating example {example_id}: {e}")
            raise
    
    @staticmethod
    def delete(db: Session, example_id: int) -> bool:
        """Delete an example"""
        try:
            db_example = db.query(Example).filter(Example.id == example_id).first()
            if not db_example:
                return False
            
            db.delete(db_example)
            db.commit()
            logger.info(f"Deleted example with id {example_id}")
            return True
        except Exception as e:
            db.rollback()
            logger.error(f"Error deleting example {example_id}: {e}")
            raise




