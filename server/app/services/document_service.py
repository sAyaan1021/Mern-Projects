from sqlalchemy.orm import Session
from typing import List, Optional
from uuid import UUID
from app.models.student_document import StudentDocument
from app.models.student import Student
from app.schemas.student_document import StudentDocumentCreate
from loguru import logger
import os


class DocumentService:
    """Service layer for StudentDocument operations"""
    
    @staticmethod
    def get_by_id(db: Session, document_id: int) -> Optional[StudentDocument]:
        """Get document by ID"""
        try:
            return db.query(StudentDocument).filter(StudentDocument.id == document_id).first()
        except Exception as e:
            logger.error(f"Error getting document by id {document_id}: {e}")
            raise
    
    @staticmethod
    def get_by_user_id(db: Session, user_id: UUID) -> List[StudentDocument]:
        """Get all documents for a user"""
        try:
            return db.query(StudentDocument).filter(StudentDocument.user_id == user_id).all()
        except Exception as e:
            logger.error(f"Error getting documents by user_id {user_id}: {e}")
            raise
    
    @staticmethod
    def get_by_student_id(db: Session, student_id: int) -> List[StudentDocument]:
        """Get all documents for a student"""
        try:
            return db.query(StudentDocument).filter(StudentDocument.student_id == student_id).all()
        except Exception as e:
            logger.error(f"Error getting documents by student_id {student_id}: {e}")
            raise
    
    @staticmethod
    def create_document(
        db: Session,
        document_data: StudentDocumentCreate,
        file_url: str,
        user_id: UUID,
        student_id: int,
        uploaded_by_user_id: UUID,
        file_type: Optional[str] = None,
        file_size: Optional[str] = None,
        cloudinary_public_id: Optional[str] = None
    ) -> StudentDocument:
        """Create a new document record"""
        try:
            db_document = StudentDocument(
                name=document_data.name,
                description=document_data.description,
                file_url=file_url,
                file_type=file_type,
                file_size=file_size,
                cloudinary_public_id=cloudinary_public_id,
                is_public=document_data.is_public,
                user_id=user_id,
                student_id=student_id,
                uploaded_by_user_id=uploaded_by_user_id
            )
            
            db.add(db_document)
            db.commit()
            db.refresh(db_document)
            logger.info(f"Created document with id {db_document.id} for user {user_id}")
            return db_document
        except Exception as e:
            db.rollback()
            logger.error(f"Error creating document: {e}")
            raise
    
    @staticmethod
    def delete_document(db: Session, document_id: int) -> bool:
        """Delete a document"""
        try:
            document = db.query(StudentDocument).filter(StudentDocument.id == document_id).first()
            if not document:
                return False
            
            # Delete from Cloudinary if public_id exists
            if document.cloudinary_public_id:
                from app.services.cloudinary_service import delete_file_from_cloudinary
                delete_file_from_cloudinary(document.cloudinary_public_id)
            
            db.delete(document)
            db.commit()
            logger.info(f"Deleted document with id {document_id}")
            return True
        except Exception as e:
            db.rollback()
            logger.error(f"Error deleting document {document_id}: {e}")
            raise
    
    @staticmethod
    def get_file_type(filename: str) -> str:
        """Determine file type from filename"""
        ext = os.path.splitext(filename)[1].lower()
        image_extensions = {'.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp', '.svg'}
        document_extensions = {'.pdf', '.doc', '.docx', '.txt', '.rtf'}
        
        if ext in image_extensions:
            return "image"
        elif ext in document_extensions:
            return "document"
        elif ext == '.pdf':
            return "pdf"
        else:
            return "other"
    
    @staticmethod
    def format_file_size(size_bytes: int) -> str:
        """Format file size in human-readable format"""
        for unit in ['B', 'KB', 'MB', 'GB']:
            if size_bytes < 1024.0:
                return f"{size_bytes:.2f} {unit}"
            size_bytes /= 1024.0
        return f"{size_bytes:.2f} TB"
    
    @staticmethod
    def get_documents_for_student(db: Session, student_user_id: UUID) -> List[StudentDocument]:
        """
        Get documents visible to a student:
        - All documents uploaded by the student (their own)
        - Public documents uploaded by teachers (is_public = true)
        """
        try:
            from app.models.user import UserRole
            return db.query(StudentDocument).filter(
                StudentDocument.user_id == student_user_id
            ).filter(
                # Student's own documents OR public teacher documents
                (
                    (StudentDocument.uploaded_by_user_id == student_user_id) |
                    (StudentDocument.is_public == True)
                )
            ).all()
        except Exception as e:
            logger.error(f"Error getting documents for student {student_user_id}: {e}")
            raise
    
    @staticmethod
    def get_documents_for_teacher(db: Session, teacher_user_id: UUID) -> List[StudentDocument]:
        """
        Get documents visible to a teacher:
        - Documents uploaded by teachers (is_public = true)
        - Documents uploaded by students (is_public = false)
        """
        try:
            from app.models.user import User, UserRole
            from sqlalchemy import or_, and_
            
            # Join with User table to check uploader's role
            return db.query(StudentDocument).join(
                User, StudentDocument.uploaded_by_user_id == User.id
            ).filter(
                # Teacher-uploaded docs (is_public = true) OR student-uploaded docs (is_public = false)
                or_(
                    and_(
                        User.role == UserRole.TEACHER,
                        StudentDocument.is_public == True
                    ),
                    and_(
                        User.role == UserRole.STUDENT,
                        StudentDocument.is_public == False
                    )
                )
            ).all()
        except Exception as e:
            logger.error(f"Error getting documents for teacher {teacher_user_id}: {e}")
            raise

