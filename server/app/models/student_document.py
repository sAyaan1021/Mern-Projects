from sqlalchemy import Column, String, Text, Integer, ForeignKey, Boolean
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship
from app.models.base import BaseModel


class StudentDocument(BaseModel):
    """Student document model for storing uploaded files"""
    __tablename__ = "student_documents"
    
    # Document Information
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    file_url = Column(String(500), nullable=False)  # Cloudinary URL
    file_type = Column(String(50), nullable=True)  # e.g., "image", "document", "pdf"
    file_size = Column(String(20), nullable=True)  # File size in bytes or formatted string
    cloudinary_public_id = Column(String(255), nullable=True, index=True)  # For deletion/updates
    is_public = Column(Boolean, default=False, nullable=False, index=True)  # Public visibility flag
    
    # Relationships
    student_id = Column(Integer, ForeignKey("students.id"), nullable=False, index=True)
    user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)  # Student's user_id
    uploaded_by_user_id = Column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=False, index=True)  # Who uploaded it
    
    # Relationships
    student = relationship("Student", backref="documents")
    user = relationship("User", foreign_keys=[user_id], backref="student_documents")
    uploaded_by = relationship("User", foreign_keys=[uploaded_by_user_id], backref="uploaded_documents")
    
    def __repr__(self):
        return f"<StudentDocument(id={self.id}, name='{self.name}', student_id={self.student_id})>"

