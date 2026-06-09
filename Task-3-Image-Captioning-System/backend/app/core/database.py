import os
import logging
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from app.core.config import settings

# Setup simple logger
logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO)

# Define Base class for SQLAlchemy models
Base = declarative_base()

# Database engine initialization with SQLite fallback
DATABASE_URL = settings.DATABASE_URL
engine_args = {}

if DATABASE_URL.startswith("sqlite"):
    engine_args["connect_args"] = {"check_same_thread": False}
    
try:
    logger.info(f"Connecting to database: {DATABASE_URL}")
    engine = create_engine(DATABASE_URL, **engine_args)
    # Test connection
    with engine.connect() as conn:
        logger.info("Database connection verified successfully.")
except Exception as e:
    logger.warning(f"Failed to connect to primary database at {DATABASE_URL}: {e}")
    # Fallback to local SQLite database for development ease
    fallback_db = "sqlite:///./caption_generator.db"
    logger.info(f"Falling back to local SQLite database: {fallback_db}")
    engine_args = {"connect_args": {"check_same_thread": False}}
    engine = create_engine(fallback_db, **engine_args)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    """Dependency injection helper to yield database sessions and handle teardown."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
