"""
Material requests router.

Endpoints:
    POST  /api/material-requests          Submit a material/quote request (engineer workflow).
    GET   /api/material-requests          List requests for a session token.
    PATCH /api/material-requests/{id}     Update status (authority approval/rejection).
"""

from typing import List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import MaterialRequest
from app.schemas import MaterialRequestCreate, MaterialRequestRead

router = APIRouter()


@router.post("", response_model=MaterialRequestRead, status_code=status.HTTP_201_CREATED)
def create_material_request(
    payload: MaterialRequestCreate,
    db: Session = Depends(get_db),
):
    """
    Submit a new material request.
    Engineers call this to log materials needed for a civic repair job.
    """
    req = MaterialRequest(
        assignment_id=payload.assignment_id,
        session_token=payload.session_token,
        item_name=payload.item_name,
        quantity=payload.quantity,
        unit=payload.unit,
        estimated_cost=payload.estimated_cost,
        vendor_name=payload.vendor_name,
        notes=payload.notes,
        status="PENDING",
    )
    try:
        db.add(req)
        db.commit()
        db.refresh(req)
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to save material request.") from exc
    return req


@router.get("", response_model=List[MaterialRequestRead])
def list_material_requests(
    session_token: Optional[str] = Query(None, description="Filter by engineer session token"),
    assignment_id: Optional[int] = Query(None, description="Filter by assignment"),
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db),
):
    """List material requests, optionally filtered by session token or assignment."""
    q = db.query(MaterialRequest)
    if session_token:
        q = q.filter(MaterialRequest.session_token == session_token)
    if assignment_id is not None:
        q = q.filter(MaterialRequest.assignment_id == assignment_id)
    return q.order_by(MaterialRequest.created_at.desc()).offset(skip).limit(limit).all()


@router.patch("/{request_id}", response_model=MaterialRequestRead)
def update_material_request_status(
    request_id: int,
    new_status: str,
    db: Session = Depends(get_db),
):
    """
    Update the status of a material request (PENDING -> APPROVED | REJECTED).
    In production this would require authority-level authentication.
    """
    allowed = {"PENDING", "APPROVED", "REJECTED"}
    if new_status not in allowed:
        raise HTTPException(
            status_code=422,
            detail=f"status must be one of: {', '.join(sorted(allowed))}",
        )
    req = db.get(MaterialRequest, request_id)
    if not req:
        raise HTTPException(status_code=404, detail="Material request not found.")
    req.status = new_status
    try:
        db.commit()
        db.refresh(req)
    except Exception as exc:
        db.rollback()
        raise HTTPException(status_code=500, detail="Failed to update status.") from exc
    return req
