from sqlalchemy import create_engine, event, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.core.config import settings
from loguru import logger

# Create database engine
engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,
    pool_size=10,
    max_overflow=20,
    echo=settings.DEBUG,
    connect_args={"options": "-csearch_path=public"}
)

# Ensure public schema is used
@event.listens_for(engine, "connect")
def set_search_path(dbapi_conn, connection_record):
    """Set the search_path to 'public' on each connection"""
    cursor = dbapi_conn.cursor()
    cursor.execute("SET search_path TO public")
    cursor.close()

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()


def get_db():
    """
    Dependency function to get database session.
    Use this in FastAPI route dependencies.
    """
    db = SessionLocal()
    try:
        yield db
    except Exception as e:
        logger.error(f"Database session error: {e}")
        db.rollback()
        raise
    finally:
        db.close()


def ensure_schema():
    """Ensure the public schema exists"""
    try:
        with engine.connect() as conn:
            # Check if public schema exists, if not create it
            result = conn.execute(
                text("SELECT schema_name FROM information_schema.schemata WHERE schema_name = 'public'")
            )
            if not result.fetchone():
                with conn.begin():
                    conn.execute(text("CREATE SCHEMA IF NOT EXISTS public"))
                logger.info("Ensured public schema exists")
    except Exception as e:
        logger.warning(f"Could not ensure public schema exists: {e}")


def init_db():
    """Initialize database tables"""
    try:
        # Ensure public schema exists
        ensure_schema()
        
        # Create all tables
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables created successfully")
    except Exception as e:
        logger.error(f"Error creating database tables: {e}")
        raise

