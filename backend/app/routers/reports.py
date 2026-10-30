"""
Reports router - Phase 3: Citizen Reporting.

Endpoints:
    POST /api/reports   - Submit a new civic report (multipart form with optional photo).
    GET  /api/reports   - List submitted reports (most recent first).
"""

import json
import os
import uuid
from typing import List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, UploadFile, status
from sqlalchemy.orm import Session
from geoalchemy2.functions import ST_AsText
from geoalchemy2.shape import from_shape
from shapely.geometry import Point

from app.database import get_db
from app.models import ComplaintCategory, Report, User, UserRole
from app.schemas import ReportRead
from app.config import settings

router = APIRouter()


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _get_or_create_user(session_token: str, db: Session) -> User:
    """
    Find an existing user by session_token, or create a CITIZEN user.
    PROTOTYPE: not a secure authentication mechanism.
    """
    user = db.query(User).filter(User.session_token == session_token).first()
    if not user:
        user = User(
            session_token=session_token,
            display_name="Anonymous Citizen",
            role=UserRole.CITIZEN,
        )
        db.add(user)
        db.flush()  # assign id without committing
    return user


def _extract_coords(report: Report, db: Session):
    """
    Extract (latitude, longitude) floats from a PostGIS POINT geometry.
    Returns (None, None) if location is not set.
    """
    if report.location is None:
        return None, None
    wkt = db.scalar(ST_AsText(report.location))  # e.g. "POINT(77.5946 12.9716)"
    if wkt is None:
        return None, None
    # WKT format: POINT(lon lat)
    coords = wkt.replace("POINT(", "").replace(")", "").split()
    return float(coords[1]), float(coords[0])  # (lat, lon)


def _report_to_read(report: Report, db: Session) -> ReportRead:
    """Convert ORM Report to ReportRead schema."""
    lat, lon = _extract_coords(report, db)
    return ReportRead(
        id=report.id,
        user_id=report.user_id,
        incident_id=report.incident_id,
        category=report.category,
        title=report.title,
        description=report.description,
        latitude=lat,
        longitude=lon,
        address_text=report.address_text,
        photo_paths=report.photo_paths,
        upvote_count=len(report.upvotes) if report.upvotes else 0,
        created_at=report.created_at,
    )


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@router.post("", response_model=ReportRead, status_code=status.HTTP_201_CREATED)
async def submit_report(
    session_token: str = Form(..., min_length=10, max_length=64),
    category: ComplaintCategory = Form(...),
    title: str = Form(..., min_length=5, max_length=200),
    description: Optional[str] = Form(None),
    latitude: float = Form(..., ge=-90, le=90),
    longitude: float = Form(..., ge=-180, le=180),
    address_text: Optional[str] = Form(None),
    photo: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
):
    """
    Submit a civic report. Accepts multipart/form-data so a photo can be
    uploaded in the same request as the report data.
    """
    # Resolve user (create if first visit)
    try:
        user = _get_or_create_user(session_token, db)
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Failed to resolve user session.") from exc

    # Handle optional photo upload
    photo_paths_json: Optional[str] = None
    if photo and photo.filename:
        os.makedirs(settings.upload_dir, exist_ok=True)
        ext = os.path.splitext(photo.filename)[1].lower()
        if ext not in {".jpg", ".jpeg", ".png", ".webp", ".gif"}:
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail="Unsupported image format. Use JPEG, PNG, WebP or GIF.",
            )
        filename = f"{uuid.uuid4()}{ext}"
        dest = os.path.join(settings.upload_dir, filename)
        try:
            contents = await photo.read()
            with open(dest, "wb") as f:
                f.write(contents)
            photo_paths_json = json.dumps([f"/uploads/{filename}"])
        except Exception as exc:
            raise HTTPException(status_code=500, detail="Failed to save uploaded photo.") from exc

    # Build PostGIS POINT (lon, lat, SRID 4326)
    point = from_shape(Point(longitude, latitude), srid=4326)

    # Persist report
    report = Report(
        user_id=user.id,
        category=category,
        title=title,
        description=description,
        location=point,
        address_text=address_text,
        photo_paths=photo_paths_json,
    )
    try:
        db.add(report)
        db.commit()
        db.refresh(report)
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to save report to database.") from exc

    return _report_to_read(report, db)


@router.get("", response_model=List[ReportRead])
def list_reports(
    skip: int = 0,
    limit: int = 50,
    db: Session = Depends(get_db),
):
    """
    Return the most recent civic reports, newest first.
    """
    reports = (
        db.query(Report)
        .order_by(Report.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )
    return [_report_to_read(r, db) for r in reports]
