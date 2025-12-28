from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User, UserRole
from app.models.student import Student
from app.models.teacher import Teacher
from app.models.institute import Institute
from app.schemas.student_skill import StudentSkillCreate, StudentSkillUpdate, StudentSkillResponse
from app.services.student_skill_service import StudentSkillService
from loguru import logger

router = APIRouter(prefix="/student-skills", tags=["student-skills"])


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


@router.get("/", response_model=List[StudentSkillResponse])
def get_skills(
    student_id: int = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get all skills for a student (Students can only see their own, others need student_id)"""
    try:
        target_student_id = get_student_id_from_user(current_user, db, student_id)
        skills = StudentSkillService.get_by_student_id(db, target_student_id)
        return skills
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_skills endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.get("/{skill_id}", response_model=StudentSkillResponse)
def get_skill(
    skill_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Get a specific skill by ID"""
    try:
        skill = StudentSkillService.get_by_id(db, skill_id)
        if not skill:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Skill with id {skill_id} not found"
            )
        
        # Access control
        if current_user.role == UserRole.STUDENT:
            student = db.query(Student).filter(Student.user_id == current_user.id).first()
            if not student or skill.student_id != student.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. You can only view your own skills"
                )
        elif current_user.role == UserRole.TEACHER:
            teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
            if not teacher:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Teacher record not found"
                )
            student = db.query(Student).filter(Student.id == skill.student_id).first()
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
            student = db.query(Student).filter(Student.id == skill.student_id).first()
            if not student or student.institute_id != institute.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. Student does not belong to your institute"
                )
        # Admin and Super Admin can access any skill
        
        return skill
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in get_skill endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.post("/", response_model=StudentSkillResponse, status_code=status.HTTP_201_CREATED)
def create_skill(
    skill_data: StudentSkillCreate,
    student_id: int = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Create a new skill for a student (Students can only create for themselves)"""
    try:
        target_student_id = get_student_id_from_user(current_user, db, student_id)
        skill = StudentSkillService.create_skill(db, skill_data, target_student_id)
        return skill
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in create_skill endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.put("/{skill_id}", response_model=StudentSkillResponse)
def update_skill(
    skill_id: int,
    skill_data: StudentSkillUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Update a skill (Students can only update their own)"""
    try:
        skill = StudentSkillService.get_by_id(db, skill_id)
        if not skill:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Skill with id {skill_id} not found"
            )
        
        # Access control
        if current_user.role == UserRole.STUDENT:
            student = db.query(Student).filter(Student.user_id == current_user.id).first()
            if not student or skill.student_id != student.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. You can only update your own skills"
                )
        elif current_user.role == UserRole.TEACHER:
            teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
            if not teacher:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Teacher record not found"
                )
            student = db.query(Student).filter(Student.id == skill.student_id).first()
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
            student = db.query(Student).filter(Student.id == skill.student_id).first()
            if not student or student.institute_id != institute.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. Student does not belong to your institute"
                )
        # Admin and Super Admin can update any skill
        
        updated_skill = StudentSkillService.update_skill(db, skill_id, skill_data)
        if not updated_skill:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Skill with id {skill_id} not found"
            )
        return updated_skill
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in update_skill endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )


@router.delete("/{skill_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_skill(
    skill_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Delete a skill (Students can only delete their own)"""
    try:
        skill = StudentSkillService.get_by_id(db, skill_id)
        if not skill:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Skill with id {skill_id} not found"
            )
        
        # Access control
        if current_user.role == UserRole.STUDENT:
            student = db.query(Student).filter(Student.user_id == current_user.id).first()
            if not student or skill.student_id != student.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. You can only delete your own skills"
                )
        elif current_user.role == UserRole.TEACHER:
            teacher = db.query(Teacher).filter(Teacher.user_id == current_user.id).first()
            if not teacher:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Teacher record not found"
                )
            student = db.query(Student).filter(Student.id == skill.student_id).first()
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
            student = db.query(Student).filter(Student.id == skill.student_id).first()
            if not student or student.institute_id != institute.id:
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="Access denied. Student does not belong to your institute"
                )
        # Admin and Super Admin can delete any skill
        
        deleted = StudentSkillService.delete_skill(db, skill_id)
        if not deleted:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Skill with id {skill_id} not found"
            )
        return None
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in delete_skill endpoint: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Internal server error"
        )



