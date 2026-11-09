"""
Reports router  --  Phase 3+ (full MVP integration).

Endpoints:
    POST   /api/reports               Submit a civic report (multipart form + optional photo).
    GET    /api/reports               List reports, filterable by ward and category.
    GET    /api/reports/{ref_id}      Retrieve full status detail for a tracking reference.
    POST   /api/reports/{id}/upvote   Community upvote for a report.
"""

import json
import os
import random
import string
import uuid
from datetime import datetime, timedelta
from typing import List, Optional

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy.orm import Session
from geoalchemy2.functions import ST_AsText
from geoalchemy2.shape import from_shape
from shapely.geometry import Point

from app.database import get_db
from app.models import ComplaintCategory, MaterialRequest, Report, ReportUpvote, User, UserRole
from app.schemas import ReportRead, ReportStatusRead
from app.config import settings

router = APIRouter()

# ---------------------------------------------------------------------------
# Progress-status lifecycle definition
# ---------------------------------------------------------------------------
# Maps progress_status -> label, step index (0-based), typical department
_STATUS_META = {
    "SUBMITTED":    {"label": "Submitted",           "step": 0},
    "VERIFIED":     {"label": "Verified",            "step": 1},
    "ASSIGNED":     {"label": "Assigned to Engineer","step": 2},
    "IN_PROGRESS":  {"label": "Work In Progress",    "step": 3},
    "RESOLVED":     {"label": "Resolved",            "step": 4},
}

_DEPT_MAP = {
    ComplaintCategory.POTHOLE:       "BBMP Roads Division",
    ComplaintCategory.GARBAGE:       "BBMP Solid Waste Management",
    ComplaintCategory.WATER_LEAKAGE: "BWSSB (Water Supply & Sewerage)",
    ComplaintCategory.DRAINAGE:      "BBMP Storm Water Drains",
    ComplaintCategory.FLOODING:      "BBMP Storm Water Drains",
    ComplaintCategory.INFRASTRUCTURE:"BBMP Infrastructure & Engineering",
    ComplaintCategory.STREETLIGHT:   "BESCOM (Electricity Supply)",
    ComplaintCategory.OTHER:         "BBMP General Administration",
}

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _generate_tracking_ref() -> str:
    """
    Generate a unique human-readable tracking reference: HB-YYYY-NNNNN
    The caller is responsible for checking uniqueness before persisting.
    """
    year = datetime.utcnow().year
    digits = ''.join(random.choices(string.digits, k=5))
    return f"HB-{year}-{digits}"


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
        db.flush()
    return user


def _extract_coords(report: Report, db: Session):
    """Extract (latitude, longitude) from a PostGIS POINT geometry."""
    if report.location is None:
        return None, None
    wkt = db.scalar(ST_AsText(report.location))
    if wkt is None:
        return None, None
    coords = wkt.replace("POINT(", "").replace(")", "").split()
    return float(coords[1]), float(coords[0])  # (lat, lon)


def _report_to_read(report: Report, db: Session) -> ReportRead:
    lat, lon = _extract_coords(report, db)
    return ReportRead(
        id=report.id,
        tracking_ref=report.tracking_ref,
        user_id=report.user_id,
        incident_id=report.incident_id,
        category=report.category,
        title=report.title,
        description=report.description,
        latitude=lat,
        longitude=lon,
        address_text=report.address_text,
        ward=report.ward,
        reporter_name=report.reporter_name,
        photo_paths=report.photo_paths,
        upvote_count=len(report.upvotes) if report.upvotes else 0,
        progress_status=report.progress_status,
        created_at=report.created_at,
    )


def _build_activity_log(report: Report) -> list:
    """
    Build a deterministic activity log from the report's current state.
    In production this would come from a status_history table; for the MVP
    prototype we derive it from progress_status and created_at.
    """
    log = []
    base = report.created_at
    status = report.progress_status

    steps = ["SUBMITTED", "VERIFIED", "ASSIGNED", "IN_PROGRESS", "RESOLVED"]
    idx = steps.index(status) if status in steps else 0

    messages = [
        "Grievance registered and tracking reference assigned.",
        "Issue verified by BBMP supervisor and forwarded to department.",
        "Assigned to field engineer for inspection.",
        "Engineer on-site. Repair work in progress.",
        "Issue resolved. Site inspection completed and closed.",
    ]
    offsets_hours = [0, 4, 28, 52, 76]

    for i in range(idx + 1):
        ts = base + timedelta(hours=offsets_hours[i])
        log.append({
            "timestamp": ts.strftime("%d %b %Y • %I:%M %p"),
            "message": messages[i],
        })
    return log


def _build_status_read(report: Report, db: Session) -> ReportStatusRead:
    dept = _DEPT_MAP.get(report.category, "BBMP General Administration")
    # Deterministic mock engineer name from report id
    engineers = [
        "Suresh Kumar B.", "Priya Sharma", "Mohammed Rashid",
        "Kavitha Reddy", "Arjun Nair S.",
    ]
    status = report.progress_status
    steps  = ["SUBMITTED", "VERIFIED", "ASSIGNED", "IN_PROGRESS", "RESOLVED"]
    idx    = steps.index(status) if status in steps else 0
    engineer = engineers[report.id % len(engineers)] if idx >= 2 else None
    expected = (report.created_at + timedelta(days=7)).strftime("%d %b %Y")

    return ReportStatusRead(
        id=report.id,
        tracking_ref=report.tracking_ref,
        category=report.category,
        title=report.title,
        description=report.description,
        ward=report.ward,
        address_text=report.address_text,
        progress_status=status,
        upvote_count=len(report.upvotes) if report.upvotes else 0,
        created_at=report.created_at,
        department=dept,
        engineer_name=engineer,
        expected_resolution=expected,
        activity_log=_build_activity_log(report),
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
    latitude: Optional[float] = Form(None, ge=-90, le=90),
    longitude: Optional[float] = Form(None, ge=-180, le=180),
    address_text: Optional[str] = Form(None),
    ward: Optional[str] = Form(None),
    reporter_name: Optional[str] = Form(None),
    reporter_phone: Optional[str] = Form(None),
    photo: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
):
    """Submit a civic report. Accepts multipart/form-data."""
    try:
        user = _get_or_create_user(session_token, db)
    except Exception as exc:
        raise HTTPException(status_code=500, detail="Failed to resolve user session.") from exc

    # Photo upload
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
            with open(dest, "wb") as fh:
                fh.write(contents)
            photo_paths_json = json.dumps([f"/uploads/{filename}"])
        except Exception as exc:
            raise HTTPException(status_code=500, detail="Failed to save uploaded photo.") from exc

    # Build geometry (optional)
    point = None
    if latitude is not None and longitude is not None:
        point = from_shape(Point(longitude, latitude), srid=4326)

    # Generate unique tracking ref
    for _ in range(10):
        ref = _generate_tracking_ref()
        if not db.query(Report).filter(Report.tracking_ref == ref).first():
            break
    else:
        raise HTTPException(status_code=500, detail="Could not generate unique tracking reference.")

    report = Report(
        user_id=user.id,
        tracking_ref=ref,
        category=category,
        title=title,
        description=description,
        location=point,
        address_text=address_text,
        ward=ward,
        reporter_name=reporter_name,
        reporter_phone=reporter_phone,
        photo_paths=photo_paths_json,
        progress_status="SUBMITTED",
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
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    ward: Optional[str] = Query(None, description="Filter by BBMP ward name"),
    category: Optional[ComplaintCategory] = Query(None, description="Filter by complaint category"),
    db: Session = Depends(get_db),
):
    """Return submitted civic reports, newest first. Supports ward and category filters."""
    q = db.query(Report)
    if ward:
        q = q.filter(Report.ward.ilike(f"%{ward}%"))
    if category:
        q = q.filter(Report.category == category)
    reports = q.order_by(Report.created_at.desc()).offset(skip).limit(limit).all()
    return [_report_to_read(r, db) for r in reports]


@router.get("/{ref_id}", response_model=ReportStatusRead)
def get_report_status(
    ref_id: str,
    db: Session = Depends(get_db),
):
    """
    Retrieve full status detail for a tracking reference (e.g. HB-2026-84920).
    Also accepts a plain integer report ID as a fallback.
    """
    # Try tracking_ref first (strip leading # if present)
    clean = ref_id.lstrip("#")
    report = db.query(Report).filter(Report.tracking_ref == clean).first()
    if not report:
        # Fallback: try numeric ID
        if clean.isdigit():
            report = db.get(Report, int(clean))
    if not report:
        raise HTTPException(status_code=404, detail=f"No report found for reference '{ref_id}'.")
    return _build_status_read(report, db)


@router.post("/{report_id}/upvote", status_code=status.HTTP_200_OK)
def upvote_report(
    report_id: int,
    session_token: str = Form(..., min_length=10, max_length=64),
    db: Session = Depends(get_db),
):
    """
    Community upvote for a reported civic issue.
    One upvote per session token per report. Returns the new total.
    """
    report = db.get(Report, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")

    existing = db.query(ReportUpvote).filter(
        ReportUpvote.report_id == report_id,
        ReportUpvote.session_token == session_token,
    ).first()
    if existing:
        raise HTTPException(status_code=409, detail="You have already upvoted this report.")

    upvote = ReportUpvote(report_id=report_id, session_token=session_token)
    try:
        db.add(upvote)
        db.commit()
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to record upvote.") from exc

    total = db.query(ReportUpvote).filter(ReportUpvote.report_id == report_id).count()
    return {"report_id": report_id, "upvote_count": total}
