from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User, UserRole
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.institute import Institute
from app.schemas.student_certification import StudentCertificationCreate, StudentCertificationUpdate, StudentCertificationResponse
from app.services.student_certification_service import StudentCertificationService
from loguru import logger

router = APIRouter(prefix="/student-certifications", tags=["student-certifications"])


def get_student_id_from_user(current_user: User, db: Session, student_id: int = None) -> int:
    """Helper function to get student_id based on user role and access control"""
    if current_user.role == UserRole.STUDENT:
        # Students can only access their own data
        student = db.query(Student).filter(Student.user_id == current_user.id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Student record not found"
            )
        return student.id
    elif current_user.role == UserRole.TEACHER:
        # Teachers can access students from their institute
        if student_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="student_id is required for teacher access"
            )
        teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
        if not teacher:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Teacher record not found"
            )
        student = db.query(Student).filter(Student.id == student_id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Student with id {student_id} not found"
            )
        if student.institute_id != teacher.institute_id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Student does not belong to your institute"
            )
        return student_id
    elif current_user.role == UserRole.INSTITUTE:
        # Institutes can access students from their institute
        if student_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="student_id is required for institute access"
            )
        institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
        if not institute:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Institute record not found"
            )
        student = db.query(Student).filter(Student.id == student_id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Student with id {student_id} not found"
            )
        if student.institute_id != institute.id:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Access denied. Student does not belong to your institute"
            )
        return student_id
    else:
        # Admin and Super Admin can access any student
        if student_id is None:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="student_id is required"
            )
        student = db.query(Student).filter(Student.id == student_id).first()
        if not student:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Student with id {student_id} not found"
            )
        return student_id


@router.get("/", response_model=List[StudentCertificationResponse])
def get_certifications(
    student_id: int = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all certifications for a student (Students can only see their own, others need student_id)"""
    try:
        target_student_id = get_student_id_from_user(current_user, db, student_id)
        certifications = StudentCertificationService.get_by_student_id(db, target_student_id)
        return certifications
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_certifications endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/{certification_id}", response_model=StudentCertificationResponse)
def get_certification(
    certification_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific certification by ID"""
    try:
        certification = StudentCertificationService.get_by_id(db, certification_id)
        if not certification:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Certification with id {certification_id} not found"
            )
        
        # Access control
        if current_user.role == UserRole.STUDENT:
            student = db.query(Student).filter(Student.user_id == current_user.id).first()
            if not student or certification.student_id != student.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. You can only view your own certifications"
                )
        elif current_user.role == UserRole.TEACHER:
            teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
            if not teacher:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Teacher record not found"
                )
            student = db.query(Student).filter(Student.id == certification.student_id).first()
            if not student or student.institute_id != teacher.institute_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. Student does not belong to your institute"
                )
        elif current_user.role == UserRole.INSTITUTE:
            institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
            if not institute:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Institute record not found"
                )
            student = db.query(Student).filter(Student.id == certification.student_id).first()
            if not student or student.institute_id != institute.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. Student does not belong to your institute"
                )
        # Admin and Super Admin can access any certification
        
        return certification
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_certification endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.post("/", response_model=StudentCertificationResponse, status_code=status.HTTP_201_CREATED)
def create_certification(
    certification_data: StudentCertificationCreate,
    student_id: int = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new certification for a student (Students can only create for themselves)"""
    try:
        target_student_id = get_student_id_from_user(current_user, db, student_id)
        certification = StudentCertificationService.create_certification(db, certification_data, target_student_id)
        return certification
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in create_certification endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.put("/{certification_id}", response_model=StudentCertificationResponse)
def update_certification(
    certification_id: int,
    certification_data: StudentCertificationUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a certification (Students can only update their own)"""
    try:
        certification = StudentCertificationService.get_by_id(db, certification_id)
        if not certification:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Certification with id {certification_id} not found"
            )
        
        # Access control
        if current_user.role == UserRole.STUDENT:
            student = db.query(Student).filter(Student.user_id == current_user.id).first()
            if not student or certification.student_id != student.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. You can only update your own certifications"
                )
        elif current_user.role == UserRole.TEACHER:
            teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
            if not teacher:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Teacher record not found"
                )
            student = db.query(Student).filter(Student.id == certification.student_id).first()
            if not student or student.institute_id != teacher.institute_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. Student does not belong to your institute"
                )
        elif current_user.role == UserRole.INSTITUTE:
            institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
            if not institute:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Institute record not found"
                )
            student = db.query(Student).filter(Student.id == certification.student_id).first()
            if not student or student.institute_id != institute.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. Student does not belong to your institute"
                )
        # Admin and Super Admin can update any certification
        
        updated_certification = StudentCertificationService.update_certification(db, certification_id, certification_data)
        if not updated_certification:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Certification with id {certification_id} not found"
            )
        return updated_certification
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in update_certification endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.delete("/{certification_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_certification(
    certification_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a certification (Students can only delete their own)"""
    try:
        certification = StudentCertificationService.get_by_id(db, certification_id)
        if not certification:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Certification with id {certification_id} not found"
            )
        
        # Access control
        if current_user.role == UserRole.STUDENT:
            student = db.query(Student).filter(Student.user_id == current_user.id).first()
            if not student or certification.student_id != student.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. You can only delete your own certifications"
                )
        elif current_user.role == UserRole.TEACHER:
            teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
            if not teacher:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Teacher record not found"
                )
            student = db.query(Student).filter(Student.id == certification.student_id).first()
            if not student or student.institute_id != teacher.institute_id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. Student does not belong to your institute"
                )
        elif current_user.role == UserRole.INSTITUTE:
            institute = db.query(Institute).filter(Institute.user_id == current_user.id).first()
            if not institute:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Institute record not found"
                )
            student = db.query(Student).filter(Student.id == certification.student_id).first()
            if not student or student.institute_id != institute.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. Student does not belong to your institute"
                )
        # Admin and Super Admin can delete any certification
        
        deleted = StudentCertificationService.delete_certification(db, certification_id)
        if not deleted:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Certification with id {certification_id} not found"
            )
        return None
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in delete_certification endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )



