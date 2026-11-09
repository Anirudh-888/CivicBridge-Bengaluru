"""
ORM models for CivicBridge Bengaluru.

Tables defined here:
    users           — all platform users with role-based access
    engineers       — extended profile for users with ENGINEER role
    departments     — civic authority departments (lookup)
    reports         — raw citizen-submitted civic complaints
    report_upvotes  — one row per (session_token, report_id) to deduplicate votes
    incidents       — clustered groups of related reports
    incident_upvotes— one row per (session_token, incident_id) to deduplicate votes
    status_history  — append-only audit log of every incident status change
    assignments     — inspection jobs linking an incident to an engineer
    inspection_evidence — before/after photos and checklist for an assignment

Geometry columns (PostGIS):
    reports.location    — POINT(longitude, latitude) SRID 4326
    incidents.location  — centroid of the cluster SRID 4326
"""

import enum
from datetime import datetime

from geoalchemy2 import Geometry
from sqlalchemy import (
    Boolean, Column, DateTime, Enum, Float, ForeignKey,
    Integer, String, Text, UniqueConstraint,
)
from sqlalchemy.orm import relationship

from app.database import Base


# ---------------------------------------------------------------------------
# Enumerations
# ---------------------------------------------------------------------------

class UserRole(str, enum.Enum):
    CITIZEN = "CITIZEN"
    AUTHORITY = "AUTHORITY"
    ENGINEER = "ENGINEER"


class ComplaintCategory(str, enum.Enum):
    POTHOLE = "POTHOLE"
    GARBAGE = "GARBAGE"
    WATER_LEAKAGE = "WATER_LEAKAGE"
    DRAINAGE = "DRAINAGE"
    FLOODING = "FLOODING"
    INFRASTRUCTURE = "INFRASTRUCTURE"
    STREETLIGHT = "STREETLIGHT"
    OTHER = "OTHER"


class IncidentStatus(str, enum.Enum):
    """
    Defined lifecycle for an incident.
    Transitions: REPORTED → VERIFIED → ASSIGNED → IN_PROGRESS → COMPLETED
    Any status may move to REJECTED or OVERDUE.
    """
    REPORTED = "REPORTED"        # Newly created or clustered
    VERIFIED = "VERIFIED"        # Confirmed by authority
    ASSIGNED = "ASSIGNED"        # Assigned to a department / engineer
    IN_PROGRESS = "IN_PROGRESS"  # Work has started
    COMPLETED = "COMPLETED"      # Resolved and independently verified
    REJECTED = "REJECTED"        # Deemed invalid
    OVERDUE = "OVERDUE"          # Passed expected resolution deadline


class VerificationStatus(str, enum.Enum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    REJECTED = "REJECTED"


class AssignmentStatus(str, enum.Enum):
    OPEN = "OPEN"           # Available for engineers to claim
    CLAIMED = "CLAIMED"     # An engineer has accepted it
    SUBMITTED = "SUBMITTED" # Engineer submitted evidence
    VERIFIED = "VERIFIED"   # Independently verified (NOT by the same engineer)
    CLOSED = "CLOSED"


# ---------------------------------------------------------------------------
# Tables
# ---------------------------------------------------------------------------

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    # session_token: a UUID stored in the browser's localStorage.
    # PROTOTYPE NOTE: This is NOT a secure authentication mechanism.
    # It is used solely to deduplicate upvotes and identify the current user
    # during the hackathon demonstration. Replace with proper auth in production.
    session_token = Column(String(64), unique=True, nullable=False, index=True)
    display_name = Column(String(100), nullable=False)
    role = Column(Enum(UserRole), nullable=False, default=UserRole.CITIZEN)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)

    # Relationships
    engineer_profile=relationship("Engineer",back_populates="user",foreign_keys="Engineer.user_id",uselist=False)
    reports = relationship("Report", back_populates="submitted_by")
    status_changes = relationship("StatusHistory", back_populates="changed_by_user")


class Engineer(Base):
    """
    Extended profile for users with the ENGINEER role.
    An engineer account must be verified before they can claim assignments.
    """
    __tablename__ = "engineers"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)

    # Professional details
    license_number = Column(String(50), nullable=False)
    qualification = Column(String(200), nullable=False)   # e.g. "B.E. Civil Engineering"
    specialisation = Column(String(200), nullable=False)  # e.g. "Roads and Drainage"
    years_experience = Column(Integer, nullable=False, default=0)
    bio = Column(Text, nullable=True)

    # Verification
    verification_status = Column(
        Enum(VerificationStatus),
        nullable=False,
        default=VerificationStatus.PENDING,
    )
    verified_at = Column(DateTime, nullable=True)
    verified_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    user = relationship("User", foreign_keys=[user_id], back_populates="engineer_profile")
    assignments = relationship("Assignment", back_populates="engineer")


class Department(Base):
    """Civic authority departments used when assigning incidents."""
    __tablename__ = "departments"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), unique=True, nullable=False)       # e.g. "BBMP Roads"
    contact_email = Column(String(200), nullable=True)
    contact_phone = Column(String(20), nullable=True)

    incidents = relationship("Incident", back_populates="department")


class MaterialRequest(Base):
    """
    Engineer material/quote request for an assignment.
    Tracks materials needed and quotes submitted for civic repair work.
    """
    __tablename__ = "material_requests"

    id = Column(Integer, primary_key=True, index=True)
    assignment_id = Column(Integer, ForeignKey("assignments.id"), nullable=True)
    # engineer session token (prototype auth)
    session_token = Column(String(64), nullable=False, index=True)

    item_name = Column(String(200), nullable=False)
    quantity = Column(Float, nullable=False, default=1.0)
    unit = Column(String(50), nullable=True)          # e.g. "bags", "meters", "units"
    estimated_cost = Column(Float, nullable=True)     # INR
    vendor_name = Column(String(200), nullable=True)
    notes = Column(Text, nullable=True)

    status = Column(String(50), nullable=False, default="PENDING")  # PENDING / APPROVED / REJECTED
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class Report(Base):
    """
    A single citizen-submitted civic complaint.
    Multiple reports in the same area may be grouped into one Incident.
    """
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    incident_id = Column(Integer, ForeignKey("incidents.id"), nullable=True)

    # Human-readable tracking reference, e.g. HB-2026-84920
    tracking_ref = Column(String(30), unique=True, nullable=True, index=True)

    # BBMP ward name (free text for prototype)
    ward = Column(String(150), nullable=True, index=True)

    # Reporter contact info (optional, prototype only)
    reporter_name = Column(String(100), nullable=True)
    reporter_phone = Column(String(20), nullable=True)

    category = Column(Enum(ComplaintCategory), nullable=False)
    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)

    # PostGIS geometry: stores longitude, latitude as a geographic point
    location = Column(Geometry(geometry_type="POINT", srid=4326), nullable=True)
    address_text = Column(String(500), nullable=True)  # Human-readable address

    photo_paths = Column(Text, nullable=True)  # JSON array of file paths (stored as text)

    # Simple progress status stored directly on report (for MVP status tracking)
    progress_status = Column(String(50), nullable=False, default="SUBMITTED")

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    submitted_by = relationship("User", back_populates="reports")
    incident = relationship("Incident", back_populates="reports")
    upvotes = relationship("ReportUpvote", back_populates="report")


class ReportUpvote(Base):
    """
    Prevents a single browser session from upvoting the same report more than once.
    PROTOTYPE: session_token comes from localStorage — not cryptographically secure.
    """
    __tablename__ = "report_upvotes"
    __table_args__ = (
        UniqueConstraint("session_token", "report_id", name="uq_report_upvote"),
    )

    id = Column(Integer, primary_key=True, index=True)
    session_token = Column(String(64), nullable=False, index=True)
    report_id = Column(Integer, ForeignKey("reports.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    report = relationship("Report", back_populates="upvotes")


class Incident(Base):
    """
    A cluster of one or more related reports in the same location.
    This is the primary entity tracked by authorities and engineers.
    """
    __tablename__ = "incidents"

    id = Column(Integer, primary_key=True, index=True)
    category = Column(Enum(ComplaintCategory), nullable=False)
    title = Column(String(200), nullable=False)

    # PostGIS centroid of the cluster
    location = Column(Geometry(geometry_type="POINT", srid=4326), nullable=False)
    address_text = Column(String(500), nullable=True)

    # Priority score components (all 0–100, calculated by priority service)
    hazard_severity = Column(Float, nullable=False, default=50.0)
    community_support = Column(Float, nullable=False, default=0.0)
    road_density_factor = Column(Float, nullable=False, default=50.0)
    priority_score = Column(Float, nullable=False, default=0.0)

    status = Column(Enum(IncidentStatus), nullable=False, default=IncidentStatus.REPORTED)
    department_id = Column(Integer, ForeignKey("departments.id"), nullable=True)

    report_count = Column(Integer, nullable=False, default=1)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    expected_resolution_date = Column(DateTime, nullable=True)

    # Relationships
    reports = relationship("Report", back_populates="incident")
    department = relationship("Department", back_populates="incidents")
    upvotes = relationship("IncidentUpvote", back_populates="incident")
    status_history = relationship("StatusHistory", back_populates="incident", order_by="StatusHistory.changed_at")
    assignments = relationship("Assignment", back_populates="incident")


class IncidentUpvote(Base):
    """
    Prevents a single browser session from upvoting the same incident more than once.
    """
    __tablename__ = "incident_upvotes"
    __table_args__ = (
        UniqueConstraint("session_token", "incident_id", name="uq_incident_upvote"),
    )

    id = Column(Integer, primary_key=True, index=True)
    session_token = Column(String(64), nullable=False, index=True)
    incident_id = Column(Integer, ForeignKey("incidents.id"), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    incident = relationship("Incident", back_populates="upvotes")


class StatusHistory(Base):
    """
    Append-only audit log of every status change on an incident.
    Rows are never updated or deleted — only inserted.
    """
    __tablename__ = "status_history"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("incidents.id"), nullable=False)
    changed_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    previous_status = Column(Enum(IncidentStatus), nullable=True)  # NULL for the initial entry
    new_status = Column(Enum(IncidentStatus), nullable=False)
    reason = Column(Text, nullable=True)  # Required when recording a delay or rejection

    changed_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    incident = relationship("Incident", back_populates="status_history")
    changed_by_user = relationship("User", back_populates="status_changes")


class Assignment(Base):
    """
    An inspection assignment linking an incident to an engineer.
    An engineer cannot verify their own inspection (enforced at API level).
    """
    __tablename__ = "assignments"

    id = Column(Integer, primary_key=True, index=True)
    incident_id = Column(Integer, ForeignKey("incidents.id"), nullable=False)
    engineer_id = Column(Integer, ForeignKey("engineers.id"), nullable=True)

    title = Column(String(200), nullable=False)
    description = Column(Text, nullable=True)
    bounty_points = Column(Integer, nullable=False, default=0)  # Simulated reward for prototype

    status = Column(Enum(AssignmentStatus), nullable=False, default=AssignmentStatus.OPEN)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    claimed_at = Column(DateTime, nullable=True)
    submitted_at = Column(DateTime, nullable=True)
    verified_at = Column(DateTime, nullable=True)
    # Who performed the independent verification (must differ from engineer_id)
    verified_by_user_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    # Relationships
    incident = relationship("Incident", back_populates="assignments")
    engineer = relationship("Engineer", back_populates="assignments")
    evidence = relationship("InspectionEvidence", back_populates="assignment")


class InspectionEvidence(Base):
    """
    Evidence submitted by an engineer for a claimed assignment.
    Stores before/after photos, a structured checklist (JSON text), and notes.
    Independent verification is recorded separately in Assignment.verified_by_user_id.
    """
    __tablename__ = "inspection_evidence"

    id = Column(Integer, primary_key=True, index=True)
    assignment_id = Column(Integer, ForeignKey("assignments.id"), nullable=False)

    before_photo_paths = Column(Text, nullable=True)  # JSON array of file paths
    after_photo_paths = Column(Text, nullable=True)   # JSON array of file paths
    checklist = Column(Text, nullable=True)            # JSON object of checklist items
    notes = Column(Text, nullable=True)

    submitted_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    assignment = relationship("Assignment", back_populates="evidence")
