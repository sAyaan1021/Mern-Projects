from sqlalchemy.orm import Session
from typing import Optional, Dict, Any
from uuid import UUID
from app.models.user import User, UserRole
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.institute import Institute
from app.models.admin import Admin
from app.core.security import create_access_token
from loguru import logger


class AuthService:
    """Service layer for authentication and user data retrieval"""
    
    @staticmethod
    def get_user_with_role_data(db: Session, user: User) -> Dict[str, Any]:
        """Get user data with role-specific information"""
        try:
            user_data = {
                "id": str(user.id),
                "username": user.username,
                "email": user.email,
                "role": user.role.value,
                "is_active": user.is_active,
                "is_verified": user.is_verified,
                "is_superuser": user.is_superuser,
                "created_at": user.created_at.isoformat() if user.created_at else None,
                "last_login": user.last_login.isoformat() if user.last_login else None,
            }
            
            # Get role-specific data
            if user.role == UserRole.STUDENT:
                student = db.query(Student).filter(Student.user_id == user.id).first()
                if student:
                    # Get institute to fetch institute_type
                    institute = db.query(Institute).filter(Institute.id == student.institute_id).first()
                    user_data["student_data"] = {
                        "id": student.id,
                        "enrollment_number": student.enrollment_number,
                        "first_name": student.first_name,
                        "last_name": student.last_name,
                        "current_class": student.current_class,
                        "institute_id": student.institute_id,
                        "teacher_id": student.teacher_id,
                        "institute_type": institute.institute_type if institute else None,
                    }
            
            elif user.role == UserRole.TEACHER:
                teacher = db.query(Teacher).filter(Teacher.user_id == user.id).first()
                if teacher:
                    user_data["teacher_data"] = {
                        "id": teacher.id,
                        "employee_id": teacher.employee_id,
                        "first_name": teacher.first_name,
                        "last_name": teacher.last_name,
                        "specialization": teacher.specialization,
                        "institute_id": teacher.institute_id,
                        "total_students": teacher.total_students,
                    }
            
            elif user.role == UserRole.INSTITUTE:
                institute = db.query(Institute).filter(Institute.user_id == user.id).first()
                if institute:
                    user_data["institute_data"] = {
                        "id": institute.id,
                        "code": institute.code,
                        "name": institute.name,
                        "district": institute.district,
                        "state": institute.state,
                        "total_students": institute.total_students,
                        "total_teachers_enrolled": institute.total_teachers_enrolled,
                    }
            
            elif user.role in [UserRole.ADMIN, UserRole.SUPER_ADMIN]:
                admin = db.query(Admin).filter(Admin.user_id == user.id).first()
                if admin:
                    user_data["admin_data"] = {
                        "id": admin.id,
                        "admin_id": admin.admin_id,
                        "first_name": admin.first_name,
                        "last_name": admin.last_name,
                        "state": admin.state,
                        "district": admin.district,
                        "is_super_admin": admin.is_super_admin,
                        "total_institutes_managed": admin.total_institutes_managed,
                    }
                    # Add state field at top level for admin users
                    user_data["state"] = admin.state
            
            return user_data
        except Exception as e:
            logger.error(f"Error getting user with role data: {e}")
            raise


