import os
import bcrypt
from datetime import datetime, timedelta, timezone
from jose import jwt
from dotenv import load_dotenv

load_dotenv()

def _load_secret_key() -> str:
    secret_key = os.getenv("SECRET_KEY")
    if not secret_key or secret_key.strip().lower() in {"changeme", "change-me"}:
        raise RuntimeError("SECRET_KEY must be set to a non-placeholder value")
    return secret_key


SECRET_KEY = _load_secret_key()
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 480))

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        # Direct bcrypt call bypasses all passlib version/72-byte errors
        return bcrypt.checkpw(
            plain_password.encode('utf-8'), 
            hashed_password.encode('utf-8')
        )
    except Exception:
        return False

def hash_password(plain_password: str) -> str:
    # Generates a modern $2b$ hash
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(plain_password.encode('utf-8'), salt).decode('utf-8')

def create_session_jwt(session_id: str, panelist_id: str, rubric_config: dict | None, student_list: list[dict], *, credential_version: int | None = None) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {
        "sub": panelist_id,
        "session_id": session_id,
        "panelist_id": panelist_id,
        "credential_version": credential_version,
        "rubric_config": rubric_config,
        "student_list": student_list,
        "exp": expire,
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)


def decode_session_jwt(token: str) -> dict:
    return jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])

    
def create_admin_jwt(user_id: str, name: str) -> str:
    expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    payload = {
        "sub": user_id,
        "user_id": user_id,
        "name": name,
        "role": "session_admin",
        "exp": expire,
    }
    return jwt.encode(payload, SECRET_KEY, algorithm=ALGORITHM)