from sqlalchemy.orm import Session
from typing import Optional, List
from uuid import UUID
from app.models.student_skill import StudentSkill
from app.models.student import Student
from app.schemas.student_skill import StudentSkillCreate, StudentSkillUpdate
from loguru import logger


class StudentSkillService:
    """Service layer for Student Skill operations"""
    
    @staticmethod
    def get_by_id(db: Session, skill_id: int) -> Optional[StudentSkill]:
        """Get skill by ID"""
        try:
            return db.query(StudentSkill).filter(StudentSkill.id == skill_id).first()
        except Exception as e:
            logger.error(f"Error getting skill by id {skill_id}: {e}")
            raise
    
    @staticmethod
    def get_by_student_id(db: Session, student_id: int) -> List[StudentSkill]:
        """Get all skills for a student"""
        try:
            return db.query(StudentSkill).filter(StudentSkill.student_id == student_id).order_by(StudentSkill.created_at.desc()).all()
        except Exception as e:
            logger.error(f"Error getting skills for student {student_id}: {e}")
            raise
    
    @staticmethod
    def get_by_student_user_id(db: Session, user_id: UUID) -> List[StudentSkill]:
        """Get all skills for a student by user_id"""
        try:
            student = db.query(Student).filter(Student.user_id == user_id).first()
            if not student:
                return []
            return db.query(StudentSkill).filter(StudentSkill.student_id == student.id).order_by(StudentSkill.created_at.desc()).all()
        except Exception as e:
            logger.error(f"Error getting skills for student user {user_id}: {e}")
            raise
    
    @staticmethod
    def create_skill(
        db: Session,
        skill_data: StudentSkillCreate,
        student_id: int
    ) -> StudentSkill:
        """Create a new skill for a student"""
        try:
            # Verify student exists
            student = db.query(Student).filter(Student.id == student_id).first()
            if not student:
                raise ValueError(f"Student with id {student_id} not found")
            
            # Create skill
            db_skill = StudentSkill(
                **skill_data.model_dump(),
                student_id=student_id
            )
            
            db.add(db_skill)
            db.commit()
            db.refresh(db_skill)
            logger.info(f"Created skill with id {db_skill.id} for student {student_id}")
            return db_skill
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error creating skill: {e}")
            raise
    
    @staticmethod
    def update_skill(
        db: Session,
        skill_id: int,
        skill_data: StudentSkillUpdate
    ) -> Optional[StudentSkill]:
        """Update a skill"""
        try:
            skill = db.query(StudentSkill).filter(StudentSkill.id == skill_id).first()
            if not skill:
                return None
            
            # Update fields
            update_data = skill_data.model_dump(exclude_unset=True)
            for field, value in update_data.items():
                setattr(skill, field, value)
            
            db.commit()
            db.refresh(skill)
            logger.info(f"Updated skill with id {skill_id}")
            return skill
        except Exception as e:
            db.rollback()
            logger.error(f"Error updating skill {skill_id}: {e}")
            raise
    
    @staticmethod
    def delete_skill(db: Session, skill_id: int) -> bool:
        """Delete a skill"""
        try:
            skill = db.query(StudentSkill).filter(StudentSkill.id == skill_id).first()
            if not skill:
                return False
            
            db.delete(skill)
            db.commit()
            logger.info(f"Deleted skill with id {skill_id}")
            return True
        except Exception as e:
            db.rollback()
            logger.error(f"Error deleting skill {skill_id}: {e}")
            raise



