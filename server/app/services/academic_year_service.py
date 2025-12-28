from sqlalchemy.orm import Session
from typing import Optional, List
from app.models.academic_year import AcademicYear
from app.models.institute import Institute
from app.schemas.academic_year import AcademicYearCreate
from loguru import logger


class AcademicYearService:
    """Service layer for AcademicYear operations"""
    
    @staticmethod
    def get_by_id(db: Session, academic_year_id: int) -> Optional[AcademicYear]:
        """Get academic year by ID"""
        try:
            return db.query(AcademicYear).filter(AcademicYear.id == academic_year_id).first()
        except Exception as e:
            logger.error(f"Error getting academic year by id {academic_year_id}: {e}")
            raise
    
    @staticmethod
    def get_current_academic_year(db: Session, institute_id: int) -> Optional[AcademicYear]:
        """Get current academic year for an institute"""
        try:
            return db.query(AcademicYear).filter(
                AcademicYear.institute_id == institute_id,
                AcademicYear.is_current == True,
                AcademicYear.is_active == True
            ).first()
        except Exception as e:
            logger.error(f"Error getting current academic year for institute {institute_id}: {e}")
            raise
    
    @staticmethod
    def get_by_institute(db: Session, institute_id: int, active_only: bool = True) -> List[AcademicYear]:
        """Get all academic years for an institute"""
        try:
            query = db.query(AcademicYear).filter(AcademicYear.institute_id == institute_id)
            if active_only:
                query = query.filter(AcademicYear.is_active == True)
            return query.order_by(AcademicYear.start_date.desc()).all()
        except Exception as e:
            logger.error(f"Error getting academic years for institute {institute_id}: {e}")
            raise
    
    @staticmethod
    def create_academic_year(
        db: Session,
        academic_year_data: AcademicYearCreate,
        institute_id: int
    ) -> AcademicYear:
        """Create a new academic year"""
        try:
            # Verify institute exists
            institute = db.query(Institute).filter(Institute.id == institute_id).first()
            if not institute:
                raise ValueError(f"Institute with id {institute_id} not found")
            
            # If setting as current, unset other current academic years
            if academic_year_data.is_current:
                db.query(AcademicYear).filter(
                    AcademicYear.institute_id == institute_id,
                    AcademicYear.is_current == True
                ).update({"is_current": False})
            
            # Create academic year
            db_academic_year = AcademicYear(
                **academic_year_data.model_dump(),
                institute_id=institute_id
            )
            
            db.add(db_academic_year)
            db.commit()
            db.refresh(db_academic_year)
            logger.info(f"Created academic year with id {db_academic_year.id} for institute {institute_id}")
            return db_academic_year
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error creating academic year: {e}")
            raise
    
    @staticmethod
    def update_academic_year(
        db: Session,
        academic_year_id: int,
        academic_year_data: dict
    ) -> Optional[AcademicYear]:
        """Update an academic year"""
        try:
            academic_year = db.query(AcademicYear).filter(AcademicYear.id == academic_year_id).first()
            if not academic_year:
                return None
            
            # If setting as current, unset other current academic years
            if academic_year_data.get("is_current") is True:
                db.query(AcademicYear).filter(
                    AcademicYear.institute_id == academic_year.institute_id,
                    AcademicYear.id != academic_year_id,
                    AcademicYear.is_current == True
                ).update({"is_current": False})
            
            for key, value in academic_year_data.items():
                if value is not None:
                    setattr(academic_year, key, value)
            
            db.commit()
            db.refresh(academic_year)
            logger.info(f"Updated academic year with id {academic_year_id}")
            return academic_year
        except Exception as e:
            db.rollback()
            logger.error(f"Error updating academic year {academic_year_id}: {e}")
            raise
    
    @staticmethod
    def set_current_academic_year(db: Session, academic_year_id: int) -> bool:
        """Set an academic year as current"""
        try:
            academic_year = db.query(AcademicYear).filter(AcademicYear.id == academic_year_id).first()
            if not academic_year:
                return False
            
            # Unset other current academic years
            db.query(AcademicYear).filter(
                AcademicYear.institute_id == academic_year.institute_id,
                AcademicYear.id != academic_year_id,
                AcademicYear.is_current == True
            ).update({"is_current": False})
            
            # Set this as current
            academic_year.is_current = True
            db.commit()
            logger.info(f"Set academic year {academic_year_id} as current")
            return True
        except Exception as e:
            db.rollback()
            logger.error(f"Error setting current academic year {academic_year_id}: {e}")
            raise



