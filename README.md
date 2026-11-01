# PanelAssist

PanelAssist is a web application that supports academic defense sessions through session administration, panelist scoring, live transcription, document evidence retrieval, and consolidated score reporting. AI-generated scoring and evidence are advisory; panelists retain responsibility for their assessments.

## Project structure

- `backend/` — FastAPI API, database models and migrations, document processing, and tests.
- `frontend/` — React and Vite web application.
- `docs/` — project documentation, demo access notes, and the feature completion matrix.

## Requirements

- Python version compatible with the pinned packages in `backend/requirements.txt` (the current project environment uses Python 3.13).
- Node.js compatible with Vite 8 (Node.js 20.19+ or 22.12+).
- PostgreSQL.
- Git.

Live transcription requires a valid AssemblyAI API key.

## Development setup

### Backend

From the project root, create a virtual environment and install the backend dependencies:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
```

Configure `backend/.env` for the PostgreSQL database and optional transcription service:

```dotenv
DATABASE_URL=postgresql+psycopg2://<username>:<password>@localhost:5432/panelassist
SECRET_KEY=<a-long-random-secret>
ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
ASSEMBLYAI_API_KEY=<your-assemblyai-api-key>
```

`ASSEMBLYAI_API_KEY` is required for live transcription. `SECRET_KEY` must be a unique, non-placeholder value. Environment files and secrets are excluded from source control.

Create the `panelassist` database, then apply migrations. The optional seed command loads local demo data:

```powershell
python -m alembic upgrade head
python seed.py
```

`seed.py` deletes and recreates records with fixed demo IDs; it is intended only for a disposable local/demo database.

Start the API from the `backend` directory:

```powershell
python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

The API health check is at `http://127.0.0.1:8000/health`; interactive API documentation is at `http://127.0.0.1:8000/docs`.

### Frontend

In a separate terminal:

```powershell
cd frontend
npm ci
```

Create `frontend/.env.local`:

```dotenv
VITE_API_URL=http://127.0.0.1:8000
```

Start the development server:

```powershell
npm run dev
```

The local application is available at `http://localhost:5173`. Local demo access is described in [Demo Access](docs/DEMO_ACCESS_INSTRUCTIONS.md).

## Deployment

PanelAssist is deployed at [panelassistdev.murielpacio.com](https://panelassistdev.murielpacio.com/), with administrator sign-in at [panelassistdev.murielpacio.com/admin](https://panelassistdev.murielpacio.com/admin). The application and sign-in pages load; this does not establish that every feature or integration has passed deployed end-to-end testing.

The deployment requires backend configuration for `DATABASE_URL`, a unique `SECRET_KEY`, and `ALLOWED_ORIGINS` set to the frontend origin. The frontend build uses `VITE_API_URL` for the backend base URL. Persistent storage is required for uploaded documents and generated search indexes. Live transcription requires `ASSEMBLYAI_API_KEY`; the hosting or reverse-proxy configuration must support WebSocket connections as well as HTTP requests. Deployment credentials and API keys are managed outside the application source. Administrator access details are in [Demo Access](docs/DEMO_ACCESS_INSTRUCTIONS.md).

## Verification

Backend tests are located in `backend/tests/`; frontend tests are located in `frontend/src/`. The project test commands are:

```powershell
# Backend
python -m unittest discover -s tests

# Frontend
npm test
npm run test:e2e
```

Test availability and outcomes depend on the configured environment and services. The historical manual smoke-test record in `docs/SMOKE_TEST_REPORT.md` documents results from May 27, 2026; it is not a current regression report.

Feature implementation evidence and known limitations are summarized in the [Feature Completion Matrix](docs/FEATURE_COMPLETION_MATRIX.md).
