import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.routes import admin
from app.api.routes import auth  # ADD THIS
from app.api.routes import consolidation_ws
from app.api.routes import documents
from app.api.routes import reports
from app.api.routes import rubrics
from app.api.routes import scores  # ADD from Task 4.1
from app.api.routes import sessions
from app.api.routes import stream  # ADD from Task 2.1


def _allowed_origins() -> list[str]:
    raw = os.getenv("ALLOWED_ORIGINS", "")
    if raw:
        return [origin.strip() for origin in raw.split(",") if origin.strip()]
    return ["http://localhost:5173", "http://127.0.0.1:5173"]


app = FastAPI(title="PanelAssist API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins(),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)  # ADD THIS
app.include_router(stream.router) # ADD from Task 2.1
app.include_router(scores.router) # ADD from Task 4.1
app.include_router(documents.router)
app.include_router(consolidation_ws.router)
app.include_router(sessions.router)
app.include_router(rubrics.router)
app.include_router(reports.router)

@app.get("/")
def root():
    return {"message": "PanelAssist API is running"}

@app.get("/health")
def health():
    return {"status": "ok"}

app.include_router(admin.router)
