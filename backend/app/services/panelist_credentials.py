"""Individually issued, session-scoped panelist credentials."""
import hashlib
import hmac
import secrets

from fastapi import HTTPException

from app.models.session import SessionPanelist
from app.models.session import Session


def issue_credential(assignment):
    secret = secrets.token_urlsafe(24)
    assignment.credential_hash = hashlib.sha256(secret.encode()).hexdigest()
    assignment.credential_version = (assignment.credential_version or 0) + 1
    return secret


def credential_matches(assignment, secret):
    return bool(assignment and assignment.credential_hash and secret and hmac.compare_digest(
        assignment.credential_hash, hashlib.sha256(secret.strip().encode()).hexdigest()
    ))


def require_current_panelist_token(db, payload, session_id, panelist_id):
    session = db.query(Session).filter(
        Session.session_id == session_id,
    ).first()
    if session is None or getattr(session, "status", None) == "Closed":
        raise HTTPException(401, "Session is closed")

    assignment = db.query(SessionPanelist).filter(
        SessionPanelist.session_id == session_id,
        SessionPanelist.panelist_id == panelist_id,
    ).first()
    version = payload.get("credential_version")
    if (not assignment or not assignment.credential_hash or not isinstance(version, int)
            or version < 1 or version != assignment.credential_version):
        raise HTTPException(401, "Sign in with your individual panelist access code")
    return assignment
