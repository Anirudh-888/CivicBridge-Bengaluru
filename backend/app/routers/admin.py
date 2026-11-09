"""
Admin router  --  government administrator / fund allocation endpoints.

Endpoints:
    GET  /api/admin/reports          All reports (authority view, newest first).
    PATCH /api/admin/reports/{id}/status   Update a report's progress_status.
    GET  /api/admin/material-requests      All material requests (pending first).
    PATCH /api/admin/material-requests/{id}/status  Approve / reject a request.
    GET  /api/admin/fund-allocations       List fund allocations.
    POST /api/admin/fund-allocations       Create a fund allocation for a ward/category.
"""

from datetime import datetime
from typing import Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import ComplaintCategory, MaterialRequest, Report

router = APIRouter()

# ---------------------------------------------------------------------------
# In-memory fund allocation store (prototype; persists until server restart)
# ---------------------------------------------------------------------------
_FUND_ALLOCATIONS: List[dict] = []
_ALLOC_COUNTER = 0

VALID_STATUSES = {"SUBMITTED", "VERIFIED", "ASSIGNED", "IN_PROGRESS", "RESOLVED"}

# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class StatusUpdateBody(BaseModel):
    new_status: str = Field(..., description="One of: SUBMITTED VERIFIED ASSIGNED IN_PROGRESS RESOLVED")
    note: Optional[str] = None


class MatReqStatusBody(BaseModel):
    new_status: str = Field(..., description="PENDING | APPROVED | REJECTED")


class FundAllocationCreate(BaseModel):
    ward: str = Field(..., min_length=2, max_length=150)
    category: Optional[str] = None
    amount_inr: float = Field(..., gt=0, description="Allocated amount in Indian Rupees")
    description: Optional[str] = None
    allocated_by: str = Field(..., min_length=2, max_length=100)


# ---------------------------------------------------------------------------
# Reports (admin view)
# ---------------------------------------------------------------------------

@router.get("/reports")
def admin_list_reports(
    ward: Optional[str] = None,
    progress_status: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    """Return all reports visible to admin. Supports ward and status filters."""
    q = db.query(Report)
    if ward:
        q = q.filter(Report.ward.ilike(f"%{ward}%"))
    if progress_status:
        q = q.filter(Report.progress_status == progress_status.upper())
    reports = q.order_by(Report.created_at.desc()).offset(skip).limit(limit).all()
    return [
        {
            "id": r.id,
            "tracking_ref": r.tracking_ref,
            "category": r.category.value if r.category else None,
            "title": r.title,
            "ward": r.ward,
            "address_text": r.address_text,
            "progress_status": r.progress_status,
            "upvote_count": len(r.upvotes) if r.upvotes else 0,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in reports
    ]


@router.patch("/reports/{report_id}/status")
def admin_update_report_status(
    report_id: int,
    body: StatusUpdateBody,
    db: Session = Depends(get_db),
):
    """Update a report's progress_status (authority workflow action)."""
    new_s = body.new_status.upper()
    if new_s not in VALID_STATUSES:
        raise HTTPException(
            status_code=422,
            detail=f"status must be one of: {', '.join(sorted(VALID_STATUSES))}",
        )
    report = db.get(Report, report_id)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found.")
    report.progress_status = new_s
    try:
        db.commit()
        db.refresh(report)
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail="DB error updating status.") from exc
    return {"id": report.id, "tracking_ref": report.tracking_ref, "progress_status": report.progress_status}


# ---------------------------------------------------------------------------
# Material requests (admin review)
# ---------------------------------------------------------------------------

@router.get("/material-requests")
def admin_list_mat_requests(
    req_status: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db),
):
    q = db.query(MaterialRequest)
    if req_status:
        q = q.filter(MaterialRequest.status == req_status.upper())
    reqs = q.order_by(MaterialRequest.created_at.desc()).offset(skip).limit(limit).all()
    return [
        {
            "id": r.id,
            "item_name": r.item_name,
            "quantity": r.quantity,
            "unit": r.unit,
            "estimated_cost": r.estimated_cost,
            "vendor_name": r.vendor_name,
            "notes": r.notes,
            "status": r.status,
            "created_at": r.created_at.isoformat() if r.created_at else None,
        }
        for r in reqs
    ]


@router.patch("/material-requests/{req_id}/status")
def admin_update_mat_req(
    req_id: int,
    body: MatReqStatusBody,
    db: Session = Depends(get_db),
):
    allowed = {"PENDING", "APPROVED", "REJECTED"}
    new_s = body.new_status.upper()
    if new_s not in allowed:
        raise HTTPException(status_code=422, detail=f"status must be one of: {', '.join(sorted(allowed))}")
    req = db.get(MaterialRequest, req_id)
    if not req:
        raise HTTPException(status_code=404, detail="Material request not found.")
    req.status = new_s
    try:
        db.commit(); db.refresh(req)
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail="DB error.") from exc
    return {"id": req.id, "status": req.status}


# ---------------------------------------------------------------------------
# Fund allocations
# ---------------------------------------------------------------------------

@router.get("/fund-allocations")
def list_fund_allocations(ward: Optional[str] = None):
    allocs = _FUND_ALLOCATIONS
    if ward:
        allocs = [a for a in allocs if ward.lower() in a["ward"].lower()]
    return sorted(allocs, key=lambda a: a["created_at"], reverse=True)


@router.post("/fund-allocations", status_code=status.HTTP_201_CREATED)
def create_fund_allocation(body: FundAllocationCreate):
    global _ALLOC_COUNTER
    _ALLOC_COUNTER += 1
    alloc = {
        "id": _ALLOC_COUNTER,
        "ward": body.ward,
        "category": body.category,
        "amount_inr": body.amount_inr,
        "description": body.description,
        "allocated_by": body.allocated_by,
        "status": "ACTIVE",
        "created_at": datetime.utcnow().isoformat(),
    }
    _FUND_ALLOCATIONS.append(alloc)
    return alloc
