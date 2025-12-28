import cloudinary
import cloudinary.uploader
from app.core.config import settings
from loguru import logger
from typing import Optional, Tuple


def configure_cloudinary():
    """Configure Cloudinary with credentials"""
    cloudinary.config(
        cloud_name=settings.CLOUDINARY_CLOUD_NAME,
        api_key=settings.CLOUDINARY_API_KEY,
        api_secret=settings.CLOUDINARY_API_SECRET
    )


def upload_file_to_cloudinary(
    file_content: bytes,
    folder: str = "student_documents",
    resource_type: str = "auto"
) -> Tuple[Optional[str], Optional[str]]:
    """
    Upload a file to Cloudinary
    
    Args:
        file_content: File content as bytes
        folder: Cloudinary folder path
        resource_type: Type of resource (auto, image, raw, video)
    
    Returns:
        Tuple of (file_url, public_id) or (None, None) if upload fails
    """
    try:
        configure_cloudinary()
        
        # Upload file to Cloudinary
        upload_result = cloudinary.uploader.upload(
            file_content,
            folder=folder,
            resource_type=resource_type
        )
        
        file_url = upload_result.get("secure_url") or upload_result.get("url")
        public_id = upload_result.get("public_id")
        
        logger.info(f"File uploaded to Cloudinary: {public_id}")
        return file_url, public_id
        
    except Exception as e:
        logger.error(f"Error uploading file to Cloudinary: {e}")
        return None, None


def delete_file_from_cloudinary(public_id: str) -> bool:
    """
    Delete a file from Cloudinary
    
    Args:
        public_id: Cloudinary public_id of the file
    
    Returns:
        True if deletion successful, False otherwise
    """
    try:
        configure_cloudinary()
        result = cloudinary.uploader.destroy(public_id)
        return result.get("result") == "ok"
    except Exception as e:
        logger.error(f"Error deleting file from Cloudinary: {e}")
        return False




