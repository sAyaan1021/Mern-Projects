from sqlalchemy.orm import Session
from typing import Optional, List
from uuid import UUID
from app.models.student_certification import StudentCertification
from app.models.student import Student
from app.schemas.student_certification import StudentCertificationCreate, StudentCertificationUpdate
from loguru import logger


class StudentCertificationService:
    """Service layer for Student Certification operations"""
    
    @staticmethod
    def get_by_id(db: Session, certification_id: int) -> Optional[StudentCertification]:
        """Get certification by ID"""
        try:
            return db.query(StudentCertification).filter(StudentCertification.id == certification_id).first()
        except Exception as e:
            logger.error(f"Error getting certification by id {certification_id}: {e}")
            raise
    
    @staticmethod
    def get_by_student_id(db: Session, student_id: int) -> List[StudentCertification]:
        """Get all certifications for a student"""
        try:
            return db.query(StudentCertification).filter(StudentCertification.student_id == student_id).order_by(StudentCertification.issue_date.desc()).all()
        except Exception as e:
            logger.error(f"Error getting certifications for student {student_id}: {e}")
            raise
    
    @staticmethod
    def get_by_student_user_id(db: Session, user_id: UUID) -> List[StudentCertification]:
        """Get all certifications for a student by user_id"""
        try:
            student = db.query(Student).filter(Student.user_id == user_id).first()
            if not student:
                return []
            return db.query(StudentCertification).filter(StudentCertification.student_id == student.id).order_by(StudentCertification.issue_date.desc()).all()
        except Exception as e:
            logger.error(f"Error getting certifications for student user {user_id}: {e}")
            raise
    
    @staticmethod
    def create_certification(
        db: Session,
        certification_data: StudentCertificationCreate,
        student_id: int
    ) -> StudentCertification:
        """Create a new certification for a student"""
        try:
            # Verify student exists
            student = db.query(Student).filter(Student.id == student_id).first()
            if not student:
                raise ValueError(f"Student with id {student_id} not found")
            
            # Create certification
            db_certification = StudentCertification(
                **certification_data.model_dump(),
                student_id=student_id
            )
            
            db.add(db_certification)
            db.commit()
            db.refresh(db_certification)
            logger.info(f"Created certification with id {db_certification.id} for student {student_id}")
            return db_certification
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error creating certification: {e}")
            raise
    
    @staticmethod
    def update_certification(
        db: Session,
        certification_id: int,
        certification_data: StudentCertificationUpdate
    ) -> Optional[StudentCertification]:
        """Update a certification"""
        try:
            certification = db.query(StudentCertification).filter(StudentCertification.id == certification_id).first()
            if not certification:
                return None
            
            # Update fields
            update_data = certification_data.model_dump(exclude_unset=True)
            for field, value in update_data.items():
                setattr(certification, field, value)
            
            db.commit()
            db.refresh(certification)
            logger.info(f"Updated certification with id {certification_id}")
            return certification
        except Exception as e:
            db.rollback()
            logger.error(f"Error updating certification {certification_id}: {e}")
            raise
    
    @staticmethod
    def delete_certification(db: Session, certification_id: int) -> bool:
        """Delete a certification"""
        try:
            certification = db.query(StudentCertification).filter(StudentCertification.id == certification_id).first()
            if not certification:
                return False
            
            db.delete(certification)
            db.commit()
            logger.info(f"Deleted certification with id {certification_id}")
            return True
        except Exception as e:
            db.rollback()
            logger.error(f"Error deleting certification {certification_id}: {e}")
            raise



