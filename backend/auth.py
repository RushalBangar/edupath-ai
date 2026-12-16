"""
Authentication & Authorization utilities for EduPathAI.

Protects sensitive student PII endpoints (/api/students*) using HMAC-SHA256
signed bearer tokens. Credentials and signing secret are configurable via
environment variables: ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME, AUTH_SECRET.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import os
import secrets
import time
from typing import Any

from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

_RUNTIME_SECRET = secrets.token_hex(32)
_TOKEN_TTL_SECONDS = 60 * 60 * 12  # 12 hours
_security = HTTPBearer(auto_error=False)


def _get_secret() -> bytes:
    secret = os.getenv("AUTH_SECRET", "").strip() or _RUNTIME_SECRET
    return secret.encode("utf-8")


def _b64url_encode(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def _b64url_decode(data: str) -> bytes:
    padding = "=" * (-len(data) % 4)
    return base64.urlsafe_b64decode(data + padding)


def authenticate_user(email: str, password: str) -> dict[str, str] | None:
    """Validate credentials against configured admin environment variables."""
    expected_email = os.getenv("ADMIN_EMAIL", "admin@edupath.ai").strip().lower()
    expected_password = os.getenv("ADMIN_PASSWORD", "EduPathAdmin2026!")
    admin_name = os.getenv("ADMIN_NAME", "Academic Administrator")

    email_ok = hmac.compare_digest(email.strip().lower(), expected_email)
    password_ok = hmac.compare_digest(password, expected_password)
    if not (email_ok and password_ok):
        return None

    return {
        "email": expected_email,
        "name": admin_name,
        "role": "admin",
    }


def create_access_token(user: dict[str, str]) -> str:
    """Create an HMAC-SHA256 signed bearer token."""
    payload = {
        "sub": user["email"],
        "name": user["name"],
        "role": user["role"],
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
            detail="Authentication required to access student records.",
        )
    return verify_access_token(credentials.credentials)
