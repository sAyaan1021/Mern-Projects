from fastapi import APIRouter, Depends, HTTPException, status, UploadFile, File, Form
from sqlalchemy.orm import Session
from typing import List, Optional
from uuid import UUID
from app.core.database import get_db
from app.core.dependencies import get_current_user, require_admin
from app.models.user import User, UserRole
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.student_document import StudentDocument
from app.schemas.student_document import StudentDocumentResponse, StudentDocumentSummary, StudentDocumentCreate
from app.services.document_service import DocumentService
from app.services.cloudinary_service import upload_file_to_cloudinary
from loguru import logger

router = APIRouter(prefix="/documents", tags=["documents"])


@router.post("/upload", response_model=StudentDocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    name: str = Form(...),
    description: str = Form(None),
    is_public: bool = Form(False),
    file: UploadFile = File(...),
    student_user_id: Optional[str] = Form(None),  # For teachers to upload for a student
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Upload a document/file.
    - Students: Upload for themselves (is_public defaults to False)
    - Teachers: Can upload for a student by providing student_user_id (is_public defaults to True)
    Requires authentication via JWT token.
    """
    try:
        student_user_uuid = None
        student_id = None
        
        # Handle teacher uploading for a student
        if current_user.role == UserRole.TEACHER:
            if not student_user_id:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="student_user_id is required when uploading as a teacher"
                )
            
            try:
                student_user_uuid = UUID(student_user_id)
            except ValueError:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Invalid student_user_id format"
                )
            
            # Get student record
            student = db.query(Student).filter(Student.user_id == student_user_uuid).first()
            if not student:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Student not found with the provided user_id"
                )
            
            student_id = student.id
            # Teachers upload public documents by default
            is_public = True if is_public is None else is_public
            
        # Handle student uploading for themselves
        elif current_user.role == UserRole.STUDENT:
            student_user_uuid = current_user.id
            student = db.query(Student).filter(Student.user_id == current_user.id).first()
            if not student:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Student record not found for this user"
                )
            student_id = student.id
            # Students upload private documents by default
            is_public = False if is_public is None else is_public
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only students and teachers can upload documents"
            )
        
        # Read file content
        file_content = await file.read()
        if not file_content:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="File is empty"
            )
        
        # Upload to Cloudinary
        file_url, public_id = upload_file_to_cloudinary(
            file_content=file_content,
            folder=f"student_documents/{student_user_uuid}"
        )
        
        if not file_url:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to upload file to Cloudinary"
            )
        
        # Determine file type and size
        file_type = DocumentService.get_file_type(file.filename or "")
        file_size = DocumentService.format_file_size(len(file_content))
        
        # Create document record
        document_data = StudentDocumentCreate(name=name, description=description, is_public=is_public)
        document = DocumentService.create_document(
            db=db,
            document_data=document_data,
            file_url=file_url,
            user_id=student_user_uuid,
            student_id=student_id,
            uploaded_by_user_id=current_user.id,
            file_type=file_type,
            file_size=file_size,
            cloudinary_public_id=public_id
        )
        
        logger.info(f"Document uploaded successfully: {document.id} by user {current_user.id} for student {student_user_uuid}")
        return document
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in upload_document endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )


@router.get("/", response_model=List[StudentDocumentSummary])
def get_user_documents(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get all documents visible to the current authenticated user.
    - Students: See their own documents + public teacher documents
    - Teachers: See public teacher documents + all student documents
    User ID is extracted from the JWT access token.
    """
    try:
        if current_user.role == UserRole.STUDENT:
            # Students see: their own docs + public teacher docs
            documents = DocumentService.get_documents_for_student(db, current_user.id)
        elif current_user.role == UserRole.TEACHER:
            # Teachers see: public teacher docs + all student docs
            documents = DocumentService.get_documents_for_teacher(db, current_user.id)
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only students and teachers can view documents"
            )
        
        logger.info(f"Retrieved {len(documents)} documents for user {current_user.id} (role: {current_user.role.value})")
        return documents
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_user_documents endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/{document_id}", response_model=StudentDocumentResponse)
def get_document(
    document_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get a specific document by ID.
    Access control:
    - Students: Can access their own documents or public teacher documents
    - Teachers: Can access public teacher documents or any student document
    """
    try:
        document = DocumentService.get_by_id(db, document_id)
        
        if not document:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Document with id {document_id} not found"
            )
        
        # Access control based on role
        if current_user.role == UserRole.STUDENT:
            # Students can see: their own docs OR public teacher docs
            if document.user_id != current_user.id:
                # Not their own document - must be public teacher document
                if not document.is_public:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="Access denied. You can only view your own documents or public teacher documents."
                    )
                # Check if uploaded by a teacher (public teacher docs are visible)
                uploaded_by_user = db.query(User).filter(User.id == document.uploaded_by_user_id).first()
                if uploaded_by_user and uploaded_by_user.role != UserRole.TEACHER:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="Access denied. You can only view your own documents or public teacher documents."
                    )
        elif current_user.role == UserRole.TEACHER:
            # Teachers can see: teacher-uploaded docs (is_public = true) OR student-uploaded docs (is_public = false)
            uploaded_by_user = db.query(User).filter(User.id == document.uploaded_by_user_id).first()
            if not uploaded_by_user:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Uploader user not found"
                )
            
            # Check access rules
            if uploaded_by_user.role == UserRole.TEACHER:
                # Teacher-uploaded doc - must be public
                if not document.is_public:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="Access denied. Teachers can only view public teacher documents."
                    )
            elif uploaded_by_user.role == UserRole.STUDENT:
                # Student-uploaded doc - must be private (is_public = false)
                if document.is_public:
                    raise HTTPException(
                        status_code=status.HTTP_403_FORBIDDEN,
                        detail="Access denied. Teachers can only view private student documents."
                    )
        else:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only students and teachers can view documents"
            )
        
        return document
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_document endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/student/{student_user_id}", response_model=List[StudentDocumentSummary])
def get_student_documents_by_user_id(
    student_user_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get all public documents for a specific student by their user_id.
    Only accessible by users with higher authority than students (teachers, institutes, admins).
    Students cannot access other students' documents through this endpoint.
    
    Returns only documents with is_public = true.
    Private documents (is_public = false) are not accessible even by higher authority users.
    """
    try:
        # Verify user is not a student
        if current_user.role == UserRole.STUDENT:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Students cannot access other students' documents."
            )
        
        # Validate and convert student_user_id to UUID
        try:
            student_uuid = UUID(student_user_id)
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Invalid student_user_id format. Must be a valid UUID."
            )
        
        # Verify student exists
        student = db.query(Student).filter(Student.user_id == student_uuid).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Student not found with user_id: {student_user_id}"
            )
        
        # Get only public documents for the student (higher authority users can only see is_public = true)
        documents = db.query(StudentDocument).filter(
            StudentDocument.student_id == student.id,
            StudentDocument.is_public == True
        ).all()
        
        logger.info(f"Retrieved {len(documents)} documents for student {student_user_id} by user {current_user.id} (role: {current_user.role.value})")
        return documents
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_student_documents_by_user_id endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )

