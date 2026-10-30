"""
Database engine and session configuration.
Import `get_db` as a FastAPI dependency to obtain a database session.
Import `Base` in models.py to register ORM models.
"""

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from app.config import settings

engine = create_engine(
    settings.database_url,
    # Keep a small pool — this is a prototype, not a high-traffic service
    pool_pre_ping=True,  # Detect stale connections automatically
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


class Base(DeclarativeBase):
    """All ORM models inherit from this base class."""
    pass


def get_db():
    """
    FastAPI dependency that yields a database session and
    ensures it is closed after each request, even on errors.
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
