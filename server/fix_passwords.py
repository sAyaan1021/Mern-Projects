"""Script to update all admin user passwords to 'password123'"""
import sys
from pathlib import Path

# Add parent directory to path
sys.path.insert(0, str(Path(__file__).parent))

from app.core.database import SessionLocal
from app.models.user import User, UserRole
from app.core.security import get_password_hash
from loguru import logger

def fix_passwords():
    """Update all admin user passwords to 'password123'"""
    db = SessionLocal()
    try:
        # Get all admin users
        admin_users = db.query(User).filter(User.role == UserRole.ADMIN).all()
        
        logger.info(f"Found {len(admin_users)} admin users")
        
        new_password = "password123"
        new_hash = get_password_hash(new_password)
        logger.info(f"New password hash: {new_hash[:30]}...")
        
        updated_count = 0
        for user in admin_users:
            logger.info(f"Updating password for user: {user.username} (ID: {user.id})")
            user.hashed_password = new_hash
            updated_count += 1
        
        db.commit()
        logger.info(f"Successfully updated {updated_count} admin user passwords to 'password123'")
        
        # Verify the update
        for user in admin_users:
            from app.core.security import verify_password
            if verify_password(new_password, user.hashed_password):
                logger.info(f"✓ Verified: {user.username} password is correct")
            else:
                logger.error(f"✗ ERROR: {user.username} password verification failed!")
                
    except Exception as e:
        db.rollback()
        logger.error(f"Error updating passwords: {e}")
        raise
    finally:
        db.close()

if __name__ == "__main__":
    fix_passwords()


