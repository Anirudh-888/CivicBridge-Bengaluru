"""
Auth router  --  prototype role-based session handling.

This is a PROTOTYPE / hackathon implementation.
It uses a simple shared-secret PIN approach (no JWT, no OAuth) purely for
demonstration purposes.  In production, replace with proper OAuth 2.0 / OIDC.

Endpoints:
    POST /api/auth/engineer-login   Validate engineer PIN, return session token.
    POST /api/auth/admin-login      Validate admin PIN, return session token.
    GET  /api/auth/me               Return role info for a session token.
    POST /api/auth/logout           Clear server-side session record.
"""

import secrets
import string
from datetime import datetime, timedelta
from typing import Dict, Optional

from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, Field

router = APIRouter()

# ---------------------------------------------------------------------------
# In-memory session store (resets on server restart — prototype only)
# ---------------------------------------------------------------------------
# { token: { role, display_name, ward, created_at } }
_SESSIONS: Dict[str, dict] = {}

# Prototype credentials — in production use a hashed secrets store / IdP
_ENGINEER_CREDENTIALS = {
    "eng001": {"pin": "1234", "name": "Suresh Kumar B.",    "ward": "Indiranagar"},
    "eng002": {"pin": "2345", "name": "Priya Sharma",       "ward": "Koramangala"},
    "eng003": {"pin": "3456", "name": "Mohammed Rashid",    "ward": "Jayanagar"},
    "eng004": {"pin": "4567", "name": "Kavitha Reddy",      "ward": "Whitefield"},
    "eng005": {"pin": "5678", "name": "Arjun Nair S.",      "ward": "HSR Layout"},
}

_ADMIN_CREDENTIALS = {
    "admin001": {"pin": "9999", "name": "Commissioner BBMP",      "dept": "BBMP HQ"},
    "admin002": {"pin": "8888", "name": "Dy. Commissioner Roads", "dept": "Roads & Infra"},
    "admin003": {"pin": "7777", "name": "Finance Officer",        "dept": "Finance & Budget"},
}

SESSION_TTL_HOURS = 8


def _make_token() -> str:
    alphabet = string.ascii_letters + string.digits
    return "hb_" + "".join(secrets.choice(alphabet) for _ in range(40))


def _clean_expired():
    now = datetime.utcnow()
    expired = [k for k, v in _SESSIONS.items()
               if now - v["created_at"] > timedelta(hours=SESSION_TTL_HOURS)]
    for k in expired:
        del _SESSIONS[k]


# ---------------------------------------------------------------------------
# Schemas
# ---------------------------------------------------------------------------

class EngineerLoginRequest(BaseModel):
    employee_id: str = Field(..., min_length=3, max_length=20)
    pin: str = Field(..., min_length=4, max_length=8)


class AdminLoginRequest(BaseModel):
    employee_id: str = Field(..., min_length=3, max_length=20)
    pin: str = Field(..., min_length=4, max_length=8)


class SessionResponse(BaseModel):
    session_token: str
    role: str
    display_name: str
    extra: dict = {}


# ---------------------------------------------------------------------------
# Endpoints
# ---------------------------------------------------------------------------

@router.post("/engineer-login", response_model=SessionResponse)
def engineer_login(body: EngineerLoginRequest):
    """Authenticate a field engineer. Returns a short-lived session token."""
    cred = _ENGINEER_CREDENTIALS.get(body.employee_id.lower())
    if not cred or cred["pin"] != body.pin:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid employee ID or PIN.",
        )
    _clean_expired()
    token = _make_token()
    _SESSIONS[token] = {
        "role": "ENGINEER",
        "display_name": cred["name"],
        "ward": cred["ward"],
        "employee_id": body.employee_id,
        "created_at": datetime.utcnow(),
    }
    return SessionResponse(
        session_token=token,
        role="ENGINEER",
        display_name=cred["name"],
        extra={"ward": cred["ward"], "employee_id": body.employee_id},
    )


@router.post("/admin-login", response_model=SessionResponse)
def admin_login(body: AdminLoginRequest):
    """Authenticate a government administrator."""
    cred = _ADMIN_CREDENTIALS.get(body.employee_id.lower())
    if not cred or cred["pin"] != body.pin:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid employee ID or PIN.",
        )
    _clean_expired()
    token = _make_token()
    _SESSIONS[token] = {
        "role": "ADMIN",
        "display_name": cred["name"],
        "dept": cred["dept"],
        "employee_id": body.employee_id,
        "created_at": datetime.utcnow(),
    }
    return SessionResponse(
        session_token=token,
        role="ADMIN",
        display_name=cred["name"],
        extra={"dept": cred["dept"], "employee_id": body.employee_id},
    )


@router.get("/me")
def get_me(session_token: str):
    """Return role/profile for a session token. 401 if expired or invalid."""
    _clean_expired()
    sess = _SESSIONS.get(session_token)
    if not sess:
        raise HTTPException(status_code=401, detail="Session expired or invalid.")
    return {
        "role": sess["role"],
        "display_name": sess["display_name"],
        **{k: v for k, v in sess.items() if k not in ("role", "display_name", "created_at")},
    }


@router.post("/logout")
def logout(session_token: str):
    """Invalidate a session token."""
    _SESSIONS.pop(session_token, None)
    return {"message": "Logged out."}
