from pydantic_settings import BaseSettings
from typing import Optional, List
import json


class Settings(BaseSettings):
    # App settings
    APP_NAME: str = "FastAPI Backend"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = False
    
    # Database settings
    DATABASE_URL: str = "postgresql://user:password@localhost:5432/dbname"
    
    # API settings
    API_V1_PREFIX: str = "/api/v1"
    
    # CORS settings - stored as string, parsed to list
    CORS_ORIGINS: str = "*"
    
    # Logging settings
    LOG_LEVEL: str = "INFO"
    LOG_FILE: Optional[str] = "logs/app.log"
    
    # JWT settings
    JWT_SECRET_KEY: str = "your-secret-key-change-this-in-production"
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    
    # Secret endpoint key (for creating users without auth)
    SECRET_CREATE_KEY: str = "secret-create-key-change-this"
    
    # Cloudinary settings
    CLOUDINARY_CLOUD_NAME: str = ""
    CLOUDINARY_API_KEY: str = ""
    CLOUDINARY_API_SECRET: str = ""
    
    # Gemini API settings
    GEMINI_API_KEY: str = ""
    
    # Email settings (Gmail SMTP)
    SMTP_SERVER: str = "smtp.gmail.com"
    SMTP_PORT: int = 587
    SMTP_USERNAME: str = ""  # Gmail address
    SMTP_PASSWORD: str = ""  # Gmail app password
    EMAIL_FROM_NAME: str = "SIH-3 System"
    
    @property
    def cors_origins_list(self) -> List[str]:
        """Parse CORS_ORIGINS string to list"""
        if not self.CORS_ORIGINS:
            return ["*"]
        
        # Try to parse as JSON first (for ["*"] format)
        try:
            parsed = json.loads(self.CORS_ORIGINS)
            if isinstance(parsed, list):
                return parsed
        except (json.JSONDecodeError, TypeError):
            pass
        
        # If not JSON, check if it's "*"
        if self.CORS_ORIGINS.strip() == "*":
            return ["*"]
        
        # Otherwise, split by comma
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]
    
    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()

