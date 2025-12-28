from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
import hashlib
import bcrypt
from app.core.config import settings
from loguru import logger

# Bcrypt has a hard 72 byte limit
BCRYPT_MAX_BYTES = 72


def _prepare_password_bytes(password: str) -> bytes:
    """
    Prepare password as bytes for bcrypt.
    Ensures password never exceeds 72 bytes by truncating or hashing.
    """
    password_bytes = password.encode('utf-8')
    
    if len(password_bytes) <= BCRYPT_MAX_BYTES:
        return password_bytes
    
    # For passwords > 72 bytes, hash with SHA256 first (produces 32 bytes)
    return hashlib.sha256(password_bytes).digest()


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """
    Verify a plain password against a hashed password.
    Uses bcrypt directly with proper byte handling.
    """
    try:
        # Prepare password bytes (ensures <= 72 bytes)
        password_bytes = _prepare_password_bytes(plain_password)
        
        # Verify using bcrypt directly
        result = bcrypt.checkpw(password_bytes, hashed_password.encode('utf-8'))
        if not result:
            logger.debug(f"Password verification failed - plain: '{plain_password}' (len={len(plain_password)}), hash: {hashed_password[:20]}...")
        return result
    except Exception as e:
        logger.error(f"Password verification error: {e}")
        logger.error(f"  Plain password: '{plain_password}' (len={len(plain_password)})")
        logger.error(f"  Hash: {hashed_password[:50]}...")
        # If verification fails, return False
        return False


def get_password_hash(password: str) -> str:
    """
    Hash a password using bcrypt.
    Uses bcrypt directly to ensure we never exceed 72 bytes.
    """
    # Prepare password bytes (ensures <= 72 bytes)
    password_bytes = _prepare_password_bytes(password)
    
    # Generate salt and hash using bcrypt directly
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(password_bytes, salt)
    
    # Return as string (bcrypt hash is already a string-like bytes object)
    return hashed.decode('utf-8')


def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    """Create a JWT access token"""
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=settings.JWT_ACCESS_TOKEN_EXPIRE_MINUTES)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET_KEY, algorithm=settings.JWT_ALGORITHM)
    return encoded_jwt


def decode_access_token(token: str) -> Optional[dict]:
    """Decode and verify a JWT access token"""
    try:
        payload = jwt.decode(token, settings.JWT_SECRET_KEY, algorithms=[settings.JWT_ALGORITHM])
        return payload
    except JWTError as e:
        logger.error(f"JWT decode error: {e}")
        return None

