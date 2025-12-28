from sqlalchemy.orm import Session
from typing import Optional, List, Dict, Any
from uuid import UUID
from sqlalchemy import or_, and_
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.user import User
from app.models.institute import Institute
from app.schemas.student import StudentCreate, StudentUpdate
from loguru import logger


class StudentService:
    """Service layer for Student operations"""
    
    @staticmethod
    def get_by_id(db: Session, student_id: int) -> Optional[Student]:
        """Get student by ID"""
        try:
            return db.query(Student).filter(Student.id == student_id).first()
        except Exception as e:
            logger.error(f"Error getting student by id {student_id}: {e}")
            raise
    
    @staticmethod
    def get_by_user_id(db: Session, user_id: UUID) -> Optional[Student]:
        """Get student by user_id"""
        try:
            return db.query(Student).filter(Student.user_id == user_id).first()
        except Exception as e:
            logger.error(f"Error getting student by user_id {user_id}: {e}")
            raise
    
    @staticmethod
    def create_student(
        db: Session,
        student_data: StudentCreate,
        user_id: UUID,
        teacher_user_id: UUID  # The teacher user who is creating this student
    ) -> Student:
        """Create a new student (called by teacher)"""
        try:
            # Verify teacher user exists and get teacher
            teacher = db.query(Teacher).filter(Teacher.user_id == teacher_user_id).first()
            if not teacher:
                raise ValueError(f"Teacher with user_id {teacher_user_id} not found")
            
            # Verify student user exists
            user = db.query(User).filter(User.id == user_id).first()
            if not user:
                raise ValueError(f"User with id {user_id} not found")
            
            # Check if user already has a student record
            existing_student = db.query(Student).filter(Student.user_id == user_id).first()
            if existing_student:
                raise ValueError(f"User {user_id} already has a student record")
            
            # Check if enrollment_number already exists
            existing_enrollment = db.query(Student).filter(Student.enrollment_number == student_data.enrollment_number).first()
            if existing_enrollment:
                raise ValueError(f"Student with enrollment_number '{student_data.enrollment_number}' already exists")
            
            # Validate class_teacher_id if provided
            class_teacher_id = None
            if student_data.class_teacher_id:
                class_teacher = db.query(Teacher).filter(Teacher.id == student_data.class_teacher_id).first()
                if not class_teacher:
                    raise ValueError(f"Class teacher with id {student_data.class_teacher_id} not found")
                # Ensure class teacher belongs to the same institute
                if class_teacher.institute_id != teacher.institute_id:
                    raise ValueError(f"Class teacher must belong to the same institute as the creating teacher")
                class_teacher_id = class_teacher.id
            
            # Create student associated with the teacher and institute
            student_dict = student_data.model_dump()
            student_dict["user_id"] = user_id
            student_dict["teacher_id"] = teacher.id  # Use the teacher's ID (creating teacher)
            student_dict["class_teacher_id"] = class_teacher_id  # Use the provided class teacher ID or None
            student_dict["institute_id"] = teacher.institute_id  # Use the teacher's institute
            
            db_student = Student(**student_dict)
            
            db.add(db_student)
            db.commit()
            db.refresh(db_student)
            logger.info(f"Created student with id {db_student.id} for user {user_id} under teacher {teacher.id}")
            return db_student
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error creating student: {e}")
            raise
    
    @staticmethod
    def create_student_by_institute(
        db: Session,
        student_data: StudentCreate,
        user_id: UUID,
        institute_user_id: UUID,  # The institute user who is creating this student
        teacher_id: Optional[int] = None  # Optional teacher_id to assign the student to
    ) -> Student:
        """Create a new student (called by institute)"""
        try:
            # Verify institute user exists and get institute
            institute = db.query(Institute).filter(Institute.user_id == institute_user_id).first()
            if not institute:
                raise ValueError(f"Institute with user_id {institute_user_id} not found")
            
            # Verify student user exists
            user = db.query(User).filter(User.id == user_id).first()
            if not user:
                raise ValueError(f"User with id {user_id} not found")
            
            # Check if user already has a student record
            existing_student = db.query(Student).filter(Student.user_id == user_id).first()
            if existing_student:
                raise ValueError(f"User {user_id} already has a student record")
            
            # Check if enrollment_number already exists
            existing_enrollment = db.query(Student).filter(Student.enrollment_number == student_data.enrollment_number).first()
            if existing_enrollment:
                raise ValueError(f"Student with enrollment_number '{student_data.enrollment_number}' already exists")
            
            # Validate teacher_id if provided
            assigned_teacher_id = None
            if teacher_id:
                teacher = db.query(Teacher).filter(Teacher.id == teacher_id).first()
                if not teacher:
                    raise ValueError(f"Teacher with id {teacher_id} not found")
                # Ensure teacher belongs to the same institute
                if teacher.institute_id != institute.id:
                    raise ValueError(f"Teacher must belong to the same institute")
                assigned_teacher_id = teacher.id
            
            # Validate class_teacher_id if provided
            class_teacher_id = None
            if student_data.class_teacher_id:
                class_teacher = db.query(Teacher).filter(Teacher.id == student_data.class_teacher_id).first()
                if not class_teacher:
                    raise ValueError(f"Class teacher with id {student_data.class_teacher_id} not found")
                # Ensure class teacher belongs to the same institute
                if class_teacher.institute_id != institute.id:
                    raise ValueError(f"Class teacher must belong to the same institute")
                class_teacher_id = class_teacher.id
            
            # Create student associated with the institute
            student_dict = student_data.model_dump()
            student_dict["user_id"] = user_id
            student_dict["teacher_id"] = assigned_teacher_id  # Use the provided teacher ID or None
            student_dict["class_teacher_id"] = class_teacher_id  # Use the provided class teacher ID or None
            student_dict["institute_id"] = institute.id  # Use the institute's ID
            
            db_student = Student(**student_dict)
            
            db.add(db_student)
            db.commit()
            db.refresh(db_student)
            logger.info(f"Created student with id {db_student.id} for user {user_id} in institute {institute.id}")
            return db_student
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error creating student by institute: {e}")
            raise
    
    @staticmethod
    def update_student(
        db: Session,
        student_id: int,
        student_data: StudentUpdate
    ) -> Optional[Student]:
        """Update a student"""
        try:
            student = db.query(Student).filter(Student.id == student_id).first()
            if not student:
                return None
            
            # Get update data (exclude None values)
            update_data = student_data.model_dump(exclude_unset=True)
            
            # Validate class_teacher_id if provided
            if "class_teacher_id" in update_data and update_data["class_teacher_id"] is not None:
                class_teacher = db.query(Teacher).filter(Teacher.id == update_data["class_teacher_id"]).first()
                if not class_teacher:
                    raise ValueError(f"Class teacher with id {update_data['class_teacher_id']} not found")
                # Ensure class teacher belongs to the same institute
                if class_teacher.institute_id != student.institute_id:
                    raise ValueError(f"Class teacher must belong to the same institute as the student")
            
            # Validate teacher_id if provided
            if "teacher_id" in update_data and update_data["teacher_id"] is not None:
                teacher = db.query(Teacher).filter(Teacher.id == update_data["teacher_id"]).first()
                if not teacher:
                    raise ValueError(f"Teacher with id {update_data['teacher_id']} not found")
                # Ensure teacher belongs to the same institute
                if teacher.institute_id != student.institute_id:
                    raise ValueError(f"Teacher must belong to the same institute as the student")
            
            # Validate institute_id if provided (should not be changed usually)
            if "institute_id" in update_data and update_data["institute_id"] is not None:
                if update_data["institute_id"] != student.institute_id:
                    raise ValueError("Cannot change student's institute")
            
            # Update fields
            for key, value in update_data.items():
                setattr(student, key, value)
            
            db.commit()
            db.refresh(student)
            logger.info(f"Updated student with id {student_id}")
            return student
        except ValueError as e:
            db.rollback()
            raise
        except Exception as e:
            db.rollback()
            logger.error(f"Error updating student {student_id}: {e}")
            raise
    
    @staticmethod
    def delete_student(db: Session, student_id: int) -> bool:
        """Delete a student (soft delete - sets is_active to false)"""
        try:
            student = db.query(Student).filter(Student.id == student_id).first()
            if not student:
                return False
            
            student.is_active = False
            db.commit()
            logger.info(f"Deleted (deactivated) student with id {student_id}")
            return True
        except Exception as e:
            db.rollback()
            logger.error(f"Error deleting student {student_id}: {e}")
            raise
    
    @staticmethod
    def get_students_list(
        db: Session,
        institute_id: Optional[int] = None,
        teacher_id: Optional[int] = None,
        current_class: Optional[str] = None,
        is_active: Optional[bool] = None,
        search_query: Optional[str] = None,
        skip: int = 0,
        limit: int = 100
    ) -> tuple[List[Student], int]:
        """Get list of students with filters and pagination"""
        try:
            query = db.query(Student)
            
            # Apply filters
            if institute_id:
                query = query.filter(Student.institute_id == institute_id)
            
            if teacher_id:
                query = query.filter(Student.teacher_id == teacher_id)
            
            if current_class:
                query = query.filter(Student.current_class == current_class)
            
            if is_active is not None:
                query = query.filter(Student.is_active == is_active)
            
            # Search query (searches in name, email, enrollment_number)
            if search_query:
                search_filter = or_(
                    Student.first_name.ilike(f"%{search_query}%"),
                    Student.last_name.ilike(f"%{search_query}%"),
                    Student.email.ilike(f"%{search_query}%"),
                    Student.enrollment_number.ilike(f"%{search_query}%")
                )
                query = query.filter(search_filter)
            
            # Get total count
            total = query.count()
            
            # Apply pagination and ordering
            students = query.order_by(Student.created_at.desc()).offset(skip).limit(limit).all()
            
            return students, total
        except Exception as e:
            logger.error(f"Error getting students list: {e}")
            raise
    
    @staticmethod
    def get_students_by_class_teacher(
        db: Session,
        class_teacher_id: int,
        skip: int = 0,
        limit: int = 100
    ) -> tuple[List[Student], int]:
        """Get all students under a specific class teacher"""
        try:
            # Verify teacher exists
            teacher = db.query(Teacher).filter(Teacher.id == class_teacher_id).first()
            if not teacher:
                raise ValueError(f"Teacher with id {class_teacher_id} not found")
            
            # Query students by class_teacher_id
            query = db.query(Student).filter(Student.class_teacher_id == class_teacher_id)
            
            # Get total count
            total = query.count()
            
            # Apply pagination and ordering
            students = query.order_by(Student.created_at.desc()).offset(skip).limit(limit).all()
            
            return students, total
        except ValueError as e:
            raise
        except Exception as e:
            logger.error(f"Error getting students by class teacher {class_teacher_id}: {e}")
            raise


