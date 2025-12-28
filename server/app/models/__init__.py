from app.models.base import BaseModel
from app.models.user import User, UserRole
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.institute import Institute
from app.models.admin import Admin
from app.models.student_document import StudentDocument
from app.models.subject import Subject
from app.models.academic_year import AcademicYear
from app.models.exam_type import ExamType
from app.models.student_marks import StudentMarks
from app.models.student_attendance import StudentAttendance
from app.models.student_skill import StudentSkill
from app.models.student_certification import StudentCertification
from app.models.beneficiary_scheme import BeneficiaryScheme
from app.models.admin_chat import AdminChatMessage
from app.models.notification import Notification
# Import all models here so SQLAlchemy can discover them

__all__ = ["BaseModel", "User", "UserRole", "Student", "Teacher", "Institute", "Admin", "StudentDocument", 
           "Subject", "AcademicYear", "ExamType", "StudentMarks", "StudentAttendance", "StudentSkill", 
           "StudentCertification", "BeneficiaryScheme", "AdminChatMessage", "Notification"]

