"""
CivicBridge Bengaluru â€” FastAPI application entry point.

This module:
  - Creates the FastAPI app instance
  - Configures CORS
  - Creates database tables on startup (prototype convenience â€” use Alembic migrations in production)
  - Registers all routers
  - Exposes a health-check endpoint
"""

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import settings
from app.database import Base, engine


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Runs once at startup.
    Creates all database tables if they do not exist.
    In production, replace this with Alembic migrations.
    """
    # Ensure the uploads directory exists
    os.makedirs(settings.upload_dir, exist_ok=True)

    # Import models so SQLAlchemy registers them before create_all
    import app.models  # noqa: F401

    Base.metadata.create_all(bind=engine)
    yield
    # (shutdown logic would go here if needed)


app = FastAPI(
    title=settings.app_name,
    description="Civic accountability platform for Bengaluru â€” IBM Bobathon prototype",
    version="0.1.0",
    lifespan=lifespan,
)

# ---------------------------------------------------------------------------
# CORS â€” allow the Vite dev server to call this API
# ---------------------------------------------------------------------------
allowed_origins = [o.strip() for o in settings.allowed_origins.split(",")]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Serve uploaded files as static assets
# ---------------------------------------------------------------------------
os.makedirs(settings.upload_dir, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=settings.upload_dir), name="uploads")

# ---------------------------------------------------------------------------
# Routers â€” registered here as each phase is implemented
# ---------------------------------------------------------------------------
from app.routers import reports           # Phase 3: Citizen Reporting
from app.routers import material_requests # Phase 3+: Engineer material workflow
from app.routers import auth              # Role-based auth (prototype)
from app.routers import admin             # Admin / fund allocation portal

app.include_router(reports.router,           prefix="/api/reports",           tags=["Reports"])
app.include_router(material_requests.router, prefix="/api/material-requests", tags=["Material Requests"])
app.include_router(auth.router,              prefix="/api/auth",              tags=["Auth"])
app.include_router(admin.router,             prefix="/api/admin",             tags=["Admin"])
# from app.routers import incidents, verification, analytics


# ---------------------------------------------------------------------------
# Health check
# ---------------------------------------------------------------------------

@app.get("/health", tags=["Health"])
def health_check():
    """
    Returns 200 OK if the server is running.
    Does NOT verify database connectivity â€” that requires a DB to be running.
    """
    return {"status": "ok", "app": settings.app_name}


@app.get("/", tags=["Health"])
def root():
    return {"message": f"Welcome to {settings.app_name} API. Visit /docs for the API explorer."}


