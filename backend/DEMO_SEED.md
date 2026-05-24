# PanelAssist — Demo Seed Credentials

> Share this file with all team members so everyone can spin up the local demo from a clean state.

## How to seed

```bash
# From the repo root
cd backend
python seed.py
```

The script is **idempotent** — it deletes the old seed records first, then inserts fresh ones.  
You can run it multiple times without errors.

## Login credentials

| Field        | Value         |
|--------------|---------------|
| Session code | `DEF-TEST-01` |
| Password     | `1234`        |
| URL          | <http://localhost:5173> |

## What gets created

| Table              | ID                  | Details                                      |
|--------------------|---------------------|----------------------------------------------|
| `users`            | `seed-admin-1`      | System Admin (`session_admin`)               |
| `users`            | `seed-panelist-1`   | Demo Panelist 1 (`panelist`)                 |
| `users`            | `seed-panelist-2`   | Demo Panelist 2 (`panelist`)                 |
| `rubrics`          | `seed-rubric-1`     | Standard Defense Rubric                      |
| `sessions`         | `seed-session-1`    | IT332 Capstone Defense · status = `Active`   |
| `session_panelists`| (join rows)         | Both panelists linked to the session         |
| `students`         | `seed-student-1`    | Cruz, Alexis · defense_order = 1             |

## Rubric criteria

The four scoring criteria live in the application layer (`stream.py → DEFAULT_SCORING_CRITERIA`) and are embedded in the JWT on login. No separate DB table is needed for them in the current schema.

| Criterion              | Scale |
|------------------------|-------|
| Clarity                | 1 – 5 |
| Pacing                 | 1 – 5 |
| Technical Vocabulary Use | 1 – 5 |
| Coherence              | 1 – 5 |

## Prerequisites before seeding

1. PostgreSQL running locally with a `panelassist` database.
2. All Alembic migrations applied: `alembic upgrade head`
3. `.env` present in `backend/` with at minimum:

```env
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/panelassist
SECRET_KEY=<your-secret>
```
