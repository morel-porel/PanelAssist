from fastapi import Depends, Form, HTTPException, Query, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jose import JWTError
from sqlalchemy.orm import Session as DBSession

from app.core.security import decode_session_jwt
from app.db.base import get_db
from app.models.session import Session, SessionPanelist

from app.services.panelist_credentials import require_current_panelist_token

bearer_scheme = HTTPBearer(auto_error=False)


def authorize_session_access(
    *,
    session_id: str,
    credentials: HTTPAuthorizationCredentials | None,
    db: DBSession,
) -> dict:
    """Authorize an admin owner or assigned panelist for one session."""
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Missing bearer token")

    try:
        payload = decode_session_jwt(credentials.credentials)
    except JWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid bearer token") from None

    session = db.query(Session).filter(Session.session_id == session_id).first()
    if not session:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Session not found")
    
    user_id = payload.get("user_id") or payload.get("panelist_id") or payload.get("sub")
    role = payload.get("role")
    token_session_id = payload.get("session_id")

    if session.status == "Closed" and role != "session_admin":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session is closed",
        )

    if role == "session_admin":
        authorized = bool(user_id and session.created_by == user_id)
    else:
        authorized = bool(
            user_id
            and token_session_id == session_id
            and db.query(SessionPanelist).filter(
                SessionPanelist.session_id == session_id,
                SessionPanelist.panelist_id == user_id,
            ).first()
        )

    if not authorized:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to access this session",
        )

    if role != "session_admin":
        require_current_panelist_token(db, payload, session_id, user_id)

    return {"session": session, "user_id": user_id, "role": role or "panelist", "payload": payload}


def _verify_document_access(
    *,
    session_id: str,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: DBSession = Depends(get_db),
) -> dict:
    access = authorize_session_access(session_id=session_id, credentials=credentials, db=db)
    return {"session_id": session_id, "panelist_id": access["user_id"]}



def document_access_gate(
    session_id: str = Form(...),
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: DBSession = Depends(get_db),
) -> dict:
    return _verify_document_access(
        session_id=session_id,
        credentials=credentials,
        db=db,
    )


def document_access_gate_query(
    session_id: str = Query(...),
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: DBSession = Depends(get_db),
) -> dict:
    return _verify_document_access(
        session_id=session_id,
        credentials=credentials,
        db=db,
    )

def require_admin(
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
) -> dict:
    if credentials is None or credentials.scheme.lower() != "bearer":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing bearer token",
        )

    try:
        payload = decode_session_jwt(credentials.credentials)
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid bearer token",
        ) from None

    if payload.get("role") != "session_admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator access required",
        )

    return {
        "user_id": payload.get("user_id") or payload.get("sub"),
        "name": payload.get("name"),
    }


def require_session_access(
    session_id: str,
    credentials: HTTPAuthorizationCredentials | None = Depends(bearer_scheme),
    db: DBSession = Depends(get_db),
) -> dict:
    return authorize_session_access(
        session_id=session_id,
        credentials=credentials,
        db=db,
    )
