from pydantic import BaseModel
from typing import List, Optional, Union


# ==================== STUDENT OPPORTUNITIES SCHEMAS ====================

class CollegeResponse(BaseModel):
    """Schema for college opportunity"""
    id: int
    name: str
    location: Optional[str] = None
    ranking: Optional[int] = None
    courses: Optional[List[str]] = None
    website: Optional[str] = None
    description: Optional[str] = None
    admission_process: Optional[str] = None
    eligibility: Optional[str] = None
    fees: Optional[str] = None
    established_year: Optional[int] = None


class CertificationResponse(BaseModel):
    """Schema for certification opportunity"""
    id: int
    name: str
    provider: Optional[str] = None
    duration: Optional[str] = None
    level: Optional[str] = None
    cost: Optional[str] = None
    description: Optional[str] = None
    website: Optional[str] = None
    skills_covered: Optional[List[str]] = None
    exam_format: Optional[str] = None
    validity: Optional[str] = None


class ChallengeResponse(BaseModel):
    """Schema for challenge/hackathon opportunity"""
    id: int
    name: str
    organizer: Optional[str] = None
    type: Optional[str] = None  # hackathon, ICPC, etc.
    start_date: Optional[str] = None
    end_date: Optional[str] = None
    location: Optional[str] = None
    prize: Optional[str] = None
    description: Optional[str] = None
    website: Optional[str] = None
    registration_deadline: Optional[str] = None
    eligibility: Optional[str] = None
    team_size: Optional[str] = None


# ==================== COLLEGE OPPORTUNITIES SCHEMAS ====================

class JobResponse(BaseModel):
    """Schema for job opportunity"""
    id: int
    title: str
    company: Optional[str] = None
    location: Optional[str] = None
    salary: Optional[str] = None
    type: Optional[str] = None  # full-time, part-time, contract
    description: Optional[str] = None
    requirements: Optional[List[str]] = None
    skills_required: Optional[List[str]] = None
    experience_required: Optional[str] = None
    application_deadline: Optional[str] = None
    apply_link: Optional[str] = None


class InternshipResponse(BaseModel):
    """Schema for internship opportunity"""
    id: int
    title: str
    company: Optional[str] = None
    location: Optional[str] = None
    duration: Optional[str] = None
    stipend: Optional[str] = None
    type: Optional[str] = None  # remote, on-site, hybrid
    description: Optional[str] = None
    requirements: Optional[List[str]] = None
    skills_required: Optional[List[str]] = None
    application_deadline: Optional[str] = None
    apply_link: Optional[str] = None


class CourseResponse(BaseModel):
    """Schema for course opportunity"""
    id: int
    name: str
    provider: Optional[str] = None
    duration: Optional[str] = None
    level: Optional[str] = None
    cost: Optional[str] = None
    description: Optional[str] = None
    website: Optional[str] = None
    skills_covered: Optional[List[str]] = None
    format: Optional[str] = None  # online, offline, hybrid
    certificate: Optional[bool] = None


# ==================== MAIN RESPONSE SCHEMAS ====================

class StudentOpportunitiesResponse(BaseModel):
    """Response schema for student opportunities (school)"""
    top_colleges: List[CollegeResponse]
    certificates: List[CertificationResponse]
    challenges: List[ChallengeResponse]


class CollegeOpportunitiesResponse(BaseModel):
    """Response schema for college opportunities"""
    jobs: List[JobResponse]
    internships: List[InternshipResponse]
    challenges: List[ChallengeResponse]
    certificates: List[CertificationResponse]
    courses: List[CourseResponse]



