# backend/app/api/routes/admin.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session as DBSession

from app.db.base import get_db
from app.models.user import User
from app.schemas.admin import AdminLoginRequest, AdminLoginResponse
from app.core.security import verify_password, create_admin_jwt

router = APIRouter(prefix="/api/auth", tags=["admin"])


@router.post("/admin-login", response_model=AdminLoginResponse)
def admin_login(payload: AdminLoginRequest, db: DBSession = Depends(get_db)):
    user = db.query(User).filter(User.user_id == payload.user_id).first()

    if not user or user.role != "session_admin" or not user.password_hash:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )

    if not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )

    token = create_admin_jwt(user_id=user.user_id, name=user.name)

    return AdminLoginResponse(
        jwt_token=token,
        user_id=user.user_id,
        name=user.name,
        role=user.role,
    )