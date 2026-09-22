"""Disposable local server for the browser reasoning tests. Never use for deployment.

Run from backend with the normal backend interpreter. Only synthetic data is used.
Document indexing is fixture-controlled; ASR/retrieval are not exercised here.
"""
import os
import sys
import tempfile
from pathlib import Path


def main():
    sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
    with tempfile.TemporaryDirectory(prefix="panelassist-reasoning-e2e-") as directory:
        os.environ["DATABASE_URL"] = "sqlite:///" + str(Path(directory) / "test.db")
        os.environ["SECRET_KEY"] = "isolated-local-browser-fixture-not-production"
        os.environ["ALLOWED_ORIGINS"] = os.getenv("E2E_FRONTEND_ORIGIN", "http://127.0.0.1:4179")
        import uvicorn
        from fastapi import Depends
        from app.main import app
        from app.db.base import Base, engine, SessionLocal, get_db
        from app.core.security import hash_password
        from app.models.user import User
        from app.models.document import StudentDocument
        from app.api.deps import require_session_access

        Base.metadata.create_all(engine)
        with SessionLocal() as db:
            db.add(User(user_id="e2e-admin", name="E2E Owner", role="session_admin",
                        password_hash=hash_password("e2e-admin-only")))
            db.commit()

        @app.post("/__fixtures__/sessions/{session_id}/indexed-document")
        def ready(session_id: str, access=Depends(require_session_access), db=Depends(get_db)):
            from fastapi import HTTPException
            if access["role"] != "session_admin":
                raise HTTPException(403)
            db.add(StudentDocument(session_id=session_id, original_filename="synthetic-defense.pdf",
                                   file_path="fixture-not-an-upload", indexing_status="ready"))
            db.commit()
            return {"ready": True}

        uvicorn.run(app, host="127.0.0.1", port=int(os.getenv("E2E_BACKEND_PORT", "8769")))


if __name__ == "__main__":
    main()
