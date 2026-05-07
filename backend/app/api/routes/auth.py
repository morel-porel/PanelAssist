# backend/app/api/routes/auth.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session as DBSession

from app.db.base import get_db
from app.schemas.auth import SessionLoginRequest, SessionLoginResponse, StudentInfo
from app.services.session_repository import SessionRepository
from app.core.security import verify_password, create_session_jwt

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/session-login", response_model=SessionLoginResponse)
def session_login(payload: SessionLoginRequest, db: DBSession = Depends(get_db)):
    repo = SessionRepository(db)

    # 1. Find session by code
    session = repo.find_by_code(payload.session_code)
    if not session:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid code — try again",
        )

    # 2. Verify password
    if not verify_password(payload.password, session.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid code — try again",
        )

    # 3. Build student list
    students = repo.get_students(session.session_id)
    student_list = [
        StudentInfo(
            student_id=s.student_id,
            name=s.name,
            defense_order=s.defense_order,
        )
        for s in students
    ]

    # 4. Get rubric config (may be None before Module 4 sets it)
    rubric_config = None
    if session.rubric_id:
        rubric_config = repo.get_rubric_config(session.rubric_id)

    # 5. For MVP: panelist_id = first assigned panelist found for this session.
    #    In production this would come from the panelist identifying themselves.
    #    Using session creator as fallback during early dev.
    panelist_id = session.created_by or "unknown"

    # 6. Issue JWT
    token = create_session_jwt(
        session_id=session.session_id,
        panelist_id=panelist_id,
        rubric_config=rubric_config,
        student_list=[s.model_dump() for s in student_list],
    )

    return SessionLoginResponse(
        jwt_token=token,
        session_id=session.session_id,
        panelist_id=panelist_id,
        rubric_config=rubric_config,
        student_list=student_list,
    )