"""
Pydantic schemas for request validation and response serialisation.
These are separate from ORM models — they define the API contract.
"""

from datetime import datetime
from typing import Optional, List

from pydantic import BaseModel, Field

from app.models import (
    AssignmentStatus, ComplaintCategory, IncidentStatus,
    UserRole, VerificationStatus,
)


# ---------------------------------------------------------------------------
# User schemas
# ---------------------------------------------------------------------------

class UserCreate(BaseModel):
    """Used when a browser session registers itself for the first time."""
    # PROTOTYPE: session_token is generated client-side (UUID in localStorage).
    # This is not secure authentication — it is only used for demo deduplication.
    session_token: str = Field(..., min_length=10, max_length=64)
    display_name: str = Field(..., min_length=1, max_length=100)
    role: UserRole = UserRole.CITIZEN


class UserRead(BaseModel):
    id: int
    session_token: str
    display_name: str
    role: UserRole
    created_at: datetime
    is_active: bool

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Engineer schemas
# ---------------------------------------------------------------------------

class EngineerCreate(BaseModel):
    """Submitted when a user with ENGINEER role creates their professional profile."""
    license_number: str = Field(..., min_length=3, max_length=50)
    qualification: str = Field(..., min_length=5, max_length=200)
    specialisation: str = Field(..., min_length=3, max_length=200)
    years_experience: int = Field(..., ge=0, le=60)
    bio: Optional[str] = None


class EngineerRead(BaseModel):
    id: int
    user_id: int
    license_number: str
    qualification: str
    specialisation: str
    years_experience: int
    bio: Optional[str]
    verification_status: VerificationStatus
    verified_at: Optional[datetime]
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Department schemas
# ---------------------------------------------------------------------------

class DepartmentCreate(BaseModel):
    name: str = Field(..., min_length=2, max_length=150)
    contact_email: Optional[str] = None
    contact_phone: Optional[str] = None


class DepartmentRead(BaseModel):
    id: int
    name: str
    contact_email: Optional[str]
    contact_phone: Optional[str]

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Report schemas
# ---------------------------------------------------------------------------

class ReportCreate(BaseModel):
    """Submitted by a citizen when reporting a new civic problem."""
    category: ComplaintCategory
    title: str = Field(..., min_length=5, max_length=200)
    description: Optional[str] = None
    # Location is optional — citizens may not have GPS access
    latitude: Optional[float] = Field(None, ge=-90, le=90)
    longitude: Optional[float] = Field(None, ge=-180, le=180)
    address_text: Optional[str] = None
    ward: Optional[str] = Field(None, max_length=150)
    reporter_name: Optional[str] = Field(None, max_length=100)
    reporter_phone: Optional[str] = Field(None, max_length=20)
    # session_token is sent in the request body so the backend can identify the user
    # PROTOTYPE: not a substitute for proper authentication
    session_token: str = Field(..., min_length=10, max_length=64)


class ReportRead(BaseModel):
    id: int
    tracking_ref: Optional[str]
    user_id: int
    incident_id: Optional[int]
    category: ComplaintCategory
    title: str
    description: Optional[str]
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    address_text: Optional[str]
    ward: Optional[str]
    reporter_name: Optional[str]
    photo_paths: Optional[str]
    upvote_count: int = 0
    progress_status: str = "SUBMITTED"
    created_at: datetime

    model_config = {"from_attributes": True}


class ReportStatusRead(BaseModel):
    """Full status detail returned by GET /api/reports/{ref_id}."""
    id: int
    tracking_ref: Optional[str]
    category: ComplaintCategory
    title: str
    description: Optional[str]
    ward: Optional[str]
    address_text: Optional[str]
    progress_status: str
    upvote_count: int = 0
    created_at: datetime
    # Derived display fields
    department: Optional[str] = None
    engineer_name: Optional[str] = None
    expected_resolution: Optional[str] = None
    activity_log: List[dict] = Field(default_factory=list)

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Material request schemas
# ---------------------------------------------------------------------------

class MaterialRequestCreate(BaseModel):
    """Submitted by an engineer to request materials for a repair job."""
    session_token: str = Field(..., min_length=10, max_length=64)
    assignment_id: Optional[int] = None
    item_name: str = Field(..., min_length=2, max_length=200)
    quantity: float = Field(..., gt=0)
    unit: Optional[str] = Field(None, max_length=50)
    estimated_cost: Optional[float] = Field(None, ge=0)
    vendor_name: Optional[str] = Field(None, max_length=200)
    notes: Optional[str] = None


class MaterialRequestRead(BaseModel):
    id: int
    assignment_id: Optional[int]
    session_token: str
    item_name: str
    quantity: float
    unit: Optional[str]
    estimated_cost: Optional[float]
    vendor_name: Optional[str]
    notes: Optional[str]
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Incident schemas
# ---------------------------------------------------------------------------

class IncidentRead(BaseModel):
    id: int
    category: ComplaintCategory
    title: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    address_text: Optional[str]
    hazard_severity: float
    community_support: float
    road_density_factor: float
    priority_score: float
    status: IncidentStatus
    department_id: Optional[int]
    report_count: int
    created_at: datetime
    updated_at: Optional[datetime]
    expected_resolution_date: Optional[datetime]

    model_config = {"from_attributes": True}


class IncidentStatusUpdate(BaseModel):
    """Used by authority users to change an incident's status."""
    new_status: IncidentStatus
    reason: Optional[str] = None


class IncidentAssign(BaseModel):
    """Used by authority users to assign an incident to a department."""
    department_id: int


# ---------------------------------------------------------------------------
# Status history schemas
# ---------------------------------------------------------------------------

class StatusHistoryRead(BaseModel):
    id: int
    incident_id: int
    changed_by_user_id: Optional[int]
    previous_status: Optional[IncidentStatus]
    new_status: IncidentStatus
    reason: Optional[str]
    changed_at: datetime

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Assignment schemas
# ---------------------------------------------------------------------------

class AssignmentCreate(BaseModel):
    incident_id: int
    title: str = Field(..., min_length=5, max_length=200)
    description: Optional[str] = None
    bounty_points: int = Field(default=0, ge=0)


class AssignmentRead(BaseModel):
    id: int
    incident_id: int
    engineer_id: Optional[int]
    title: str
    description: Optional[str]
    bounty_points: int
    status: AssignmentStatus
    created_at: datetime
    claimed_at: Optional[datetime]
    submitted_at: Optional[datetime]
    verified_at: Optional[datetime]

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Inspection evidence schemas
# ---------------------------------------------------------------------------

class EvidenceSubmit(BaseModel):
    notes: Optional[str] = None
    checklist: Optional[str] = None  # JSON string of checklist items


class EvidenceRead(BaseModel):
    id: int
    assignment_id: int
    before_photo_paths: Optional[str]
    after_photo_paths: Optional[str]
    checklist: Optional[str]
    notes: Optional[str]
    submitted_at: datetime

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# Generic response wrapper
# ---------------------------------------------------------------------------

class MessageResponse(BaseModel):
    message: str
