"""
Authentication & Authorization utilities for EduPathAI.

Supports dual sign-in gateways (Staff / Faculty and Student) using
HMAC-SHA256 signed bearer tokens. Credentials and signing secret are
configurable via environment variables:
- AUTH_SECRET
- ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME (Staff gateway)
- STUDENT_EMAIL, STUDENT_PASSWORD, STUDENT_NAME, STUDENT_PROGRAM, STUDENT_REG_NO
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from typing import Any, Literal

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

_RUNTIME_SECRET = secrets.token_hex(32)
_TOKEN_TTL_SECONDS = 60 * 60 * 12  # 12 hours
_security = HTTPBearer(auto_error=False)

UserRole = Literal["staff", "student"]
StaffRole = Literal["hod", "faculty"]


def _get_secret() -> bytes:
    secret = os.getenv("AUTH_SECRET", "").strip() or _RUNTIME_SECRET
    return secret.encode("utf-8")


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def authenticate_user(
    email: str, password: str, portal: UserRole = "staff"
) -> dict[str, str] | None:
    """Validate credentials for the requested gateway (staff or student)."""
    normalized_email = email.strip().lower()

    if portal == "staff":
        expected_email = os.getenv("ADMIN_EMAIL", "admin@edupath.ai").strip().lower()
        expected_password = os.getenv("ADMIN_PASSWORD", "EduPathAdmin2026!")
        staff_name = os.getenv("ADMIN_NAME", "Dr. R. Sharma (HOD)")
        if hmac.compare_digest(normalized_email, expected_email) and hmac.compare_digest(
            password, expected_password
        ):
            return {
                "email": expected_email,
                "name": staff_name,
                "role": "staff",
                "staff_role": "hod",
                "assigned_subject": "All Department Subjects",
                "subtitle": "HOD · Whole Branch Access",
            }

        faculty_email = os.getenv("FACULTY_EMAIL", "faculty@edupath.ai").strip().lower()
        faculty_password = os.getenv("FACULTY_PASSWORD", "EduPathFaculty2026!")
        faculty_name = os.getenv("FACULTY_NAME", "Prof. S. Kulkarni")
        faculty_subject = os.getenv("FACULTY_SUBJECT", "Machine Learning")
        if hmac.compare_digest(normalized_email, faculty_email) and hmac.compare_digest(
            password, faculty_password
        ):
            return {
                "email": faculty_email,
                "name": faculty_name,
                "role": "staff",
                "staff_role": "faculty",
                "assigned_subject": faculty_subject,
                "subtitle": f"Subject Faculty · {faculty_subject}",
            }
        return None

    expected_email = os.getenv("STUDENT_EMAIL", "student@edupath.ai").strip().lower()
    expected_password = os.getenv("STUDENT_PASSWORD", "EduPathStudent2026!")
    student_name = os.getenv("STUDENT_NAME", "Student Scholar")
    student_program = os.getenv("STUDENT_PROGRAM", "B.Tech AI & Data Science")
    student_reg = os.getenv("STUDENT_REG_NO", "25EN02U009F")
    if hmac.compare_digest(normalized_email, expected_email) and hmac.compare_digest(
        password, expected_password
    ):
        return {
            "email": expected_email,
            "name": student_name,
            "role": "student",
            "subtitle": f"{student_reg} · {student_program}",
        }
    return None


def create_access_token(user: dict[str, str]) -> str:
    """Create an HMAC-SHA256 signed bearer token."""
    payload = {
        "sub": user["email"],
        "name": user["name"],
        "role": user["role"],
        "staff_role": user.get("staff_role", "hod" if user["role"] == "staff" else ""),
        "assigned_subject": user.get("assigned_subject", ""),
        "subtitle": user.get("subtitle", ""),
        "exp": int(time.time()) + _TOKEN_TTL_SECONDS,
    }
    payload_b64 = _b64url_encode(json.dumps(payload, separators=(",", ":")).encode("utf-8"))
    sig = hmac.new(_get_secret(), payload_b64.encode("ascii"), hashlib.sha256).digest()
    return f"{payload_b64}.{_b64url_encode(sig)}"


def verify_access_token(token: str) -> dict[str, Any]:
    """Verify token signature and expiration; raise 401 if invalid."""
    try:
        payload_b64, sig_b64 = token.split(".", 1)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication token.",
        ) from exc

    expected_sig = hmac.new(
        _get_secret(), payload_b64.encode("ascii"), hashlib.sha256
    ).digest()
    try:
        actual_sig = _b64url_decode(sig_b64)
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Malformed authentication token.",
        ) from exc

    if not hmac.compare_digest(expected_sig, actual_sig):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication signature.",
        )

    try:
        payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
    except Exception as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Corrupted authentication payload.",
        ) from exc

    if int(payload.get("exp", 0)) < int(time.time()):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session expired. Please sign in again.",
        )

    return payload


def require_auth(
    credentials: HTTPAuthorizationCredentials | None = Depends(_security),
) -> dict[str, Any]:
    """FastAPI dependency enforcing valid Bearer authentication."""
    if not credentials or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required.",
        )
    return verify_access_token(credentials.credentials)


def require_staff(user: dict[str, Any] = Depends(require_auth)) -> dict[str, Any]:
    """FastAPI dependency enforcing Staff/Faculty role for cohort PII endpoints."""
    if user.get("role") != "staff":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Staff authorization required to access student cohort records.",
        )
    return user
