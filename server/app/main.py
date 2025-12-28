from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.logging import setup_logging
from app.core.database import init_db
from app.controllers import (
    auth_controller, rbac_controller, document_controller,
    marks_controller, attendance_controller, subject_controller, academic_year_controller,
    exam_type_controller, students_controller, teachers_controller,
    student_skill_controller, student_certification_controller,
    scheme_controller, opportunities_controller, chat_controller, admin_controller,
    notification_controller
)
# Import models to ensure they're registered with SQLAlchemy
from app.models import (
    User, Student, Teacher, Institute, Admin, StudentDocument,
    Subject, AcademicYear, ExamType, StudentMarks, StudentAttendance, StudentSkill,
    StudentCertification, BeneficiaryScheme, AdminChatMessage, Notification
)  # noqa: F401

# Setup logging
logger = setup_logging()

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    debug=settings.DEBUG
)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(
    auth_controller.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(
    rbac_controller.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(
    document_controller.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(
    marks_controller.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(
    attendance_controller.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(
    subject_controller.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(
    academic_year_controller.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(
    exam_type_controller.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(
    students_controller.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(
    teachers_controller.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(
    student_skill_controller.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(
    student_certification_controller.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(
    scheme_controller.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(
    opportunities_controller.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(
    chat_controller.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(
    admin_controller.router,
    prefix=settings.API_V1_PREFIX
)
app.include_router(
    notification_controller.router,
    prefix=settings.API_V1_PREFIX
)


@app.on_event("startup")
async def startup_event():
    """Initialize on startup"""
    logger.info("Starting up FastAPI application...")
    try:
        init_db()
        logger.info("Application started successfully")
    except Exception as e:
        logger.error(f"Error during startup: {e}")
        raise


@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown"""
    logger.info("Shutting down FastAPI application...")


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": f"Welcome to {settings.APP_NAME}",
        "version": settings.APP_VERSION,
        "docs": "/docs"
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {"status": "healthy"}

