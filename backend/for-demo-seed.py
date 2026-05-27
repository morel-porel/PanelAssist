"""
PanelAssist — Seed Script
==========================
Creates the minimum dataset required to run the demo locally.

Records inserted
----------------
  users             → 1 session_admin  +  2 panelists
  rubrics           → 1 rubric ("Standard Defense Rubric")
  sessions          → 1 active session  (code: DEF-TEST-01 / password: 1234)
  session_panelists → 2 rows linking both panelists to the session
  students          → 2 students ("Maria Santos" and "Jose Reyes")

NOTE: No document is seeded. Use the admin upload page at
      http://localhost:5173/admin/upload to upload the session document
      after running this script.

Re-running safety
-----------------
The script wipes ALL session-related data (scores, transcripts, documents,
chunks, FAISS indexes) for the seeded session before inserting fresh records,
so you can run it as many times as you like for a clean start.
"""

import os
import shutil
from pathlib import Path

from sqlalchemy import create_engine, text
from dotenv import load_dotenv

load_dotenv()

DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://postgres:postgres@localhost:5432/panelassist",
)

# bcrypt hash of "1234"  ($2b$12$ prefix — compatible with the app's bcrypt.checkpw)
PASSWORD_HASH = "$2b$12$UOE2ZIqiM7BCoTKXB/Xa1.gAq7jgZuobLZmIlcXZ/3C.z1nHnRBZO"

# Fixed IDs so the cleanup block can always find and remove them cleanly
ADMIN_ID      = "seed-admin-1"
PANELIST_1_ID = "seed-panelist-1"
PANELIST_2_ID = "seed-panelist-2"
RUBRIC_ID     = "seed-rubric-1"
SESSION_ID    = "seed-session-1"
SESSION_CODE  = "DEF-TEST-01"
STUDENT_1_ID  = "seed-student-1"
STUDENT_2_ID  = "seed-student-2"

# Paths to wipe on disk
FAISS_INDEX_DIR   = Path("faiss_indexes") / SESSION_ID
UPLOADED_DOCS_DIR = Path("uploaded_documents") / SESSION_ID

engine = create_engine(DATABASE_URL)

with engine.connect() as conn:
    with conn.begin():

        # ── 1. Wipe all session-related data ────────────────────────────────
        print("🧹  Removing all previous session data…")

        # Scores and audit trails
        conn.execute(text(
            "DELETE FROM consolidated_scores WHERE session_id = :sess"
        ), {"sess": SESSION_ID})

        conn.execute(text(
            "DELETE FROM panelist_scores WHERE session_id = :sess"
        ), {"sess": SESSION_ID})

        conn.execute(text(
            "DELETE FROM score_audit_log WHERE session_id = :sess"
        ), {"sess": SESSION_ID})

        conn.execute(text("""
            DO $$ BEGIN
                IF EXISTS (
                    SELECT 1 FROM information_schema.tables
                    WHERE table_name = 'score_suggestions'
                ) THEN
                    DELETE FROM score_suggestions WHERE session_id::text = :sess;
                END IF;
            END $$;
        """), {"sess": SESSION_ID})

        # Transcripts and retrieval logs
        conn.execute(text(
            "DELETE FROM transcript_segments WHERE session_id = :sess"
        ), {"sess": SESSION_ID})

        conn.execute(text(
            "DELETE FROM retrieval_log WHERE session_id = :sess"
        ), {"sess": SESSION_ID})

        # Documents — must delete chunks first (raw SQL doesn't trigger ORM cascade)
        conn.execute(text("""
            DELETE FROM document_chunks
            WHERE doc_id IN (
                SELECT doc_id FROM student_documents WHERE session_id = :sess
            )
        """), {"sess": SESSION_ID})

        conn.execute(text(
            "DELETE FROM student_documents WHERE session_id = :sess"
        ), {"sess": SESSION_ID})

        # Session structure
        conn.execute(text(
            "DELETE FROM students WHERE session_id = :sess"
        ), {"sess": SESSION_ID})

        conn.execute(text(
            "DELETE FROM session_panelists WHERE session_id = :sess"
        ), {"sess": SESSION_ID})

        conn.execute(text(
            "DELETE FROM sessions WHERE session_id = :sess OR session_code = :code"
        ), {"sess": SESSION_ID, "code": SESSION_CODE})

        conn.execute(text(
            "DELETE FROM rubrics WHERE rubric_id = :rid"
        ), {"rid": RUBRIC_ID})

        conn.execute(text(
            "DELETE FROM users WHERE user_id IN (:a, :p1, :p2)"
        ), {"a": ADMIN_ID, "p1": PANELIST_1_ID, "p2": PANELIST_2_ID})

        # ── 2. Users ─────────────────────────────────────────────────────────
        print("👤  Creating users…")

        conn.execute(text("""
            INSERT INTO users (user_id, name, role)
            VALUES
              (:admin_id,     'System Admin',    'session_admin'),
              (:panelist1_id, 'Demo Panelist 1', 'panelist'),
              (:panelist2_id, 'Demo Panelist 2', 'panelist')
        """), {
            "admin_id":     ADMIN_ID,
            "panelist1_id": PANELIST_1_ID,
            "panelist2_id": PANELIST_2_ID,
        })

        # ── 3. Rubric ────────────────────────────────────────────────────────
        print("📋  Creating rubric…")

        conn.execute(text("""
            INSERT INTO rubrics (rubric_id, name, is_template, created_by)
            VALUES (:rid, 'Standard Defense Rubric', true, :admin_id)
        """), {"rid": RUBRIC_ID, "admin_id": ADMIN_ID})

        # ── 4. Session ───────────────────────────────────────────────────────
        print("🗓️   Creating session…")

        conn.execute(text("""
            INSERT INTO sessions
              (session_id, title, session_code, password_hash,
               defense_date, defense_time, status, rubric_id, created_by)
            VALUES
              (:sid, 'IT332 Capstone Defense', :code, :hash,
               CURRENT_DATE, '10:00:00', 'Active', :rid, :admin_id)
        """), {
            "sid":      SESSION_ID,
            "code":     SESSION_CODE,
            "hash":     PASSWORD_HASH,
            "rid":      RUBRIC_ID,
            "admin_id": ADMIN_ID,
        })

        # ── 5. Session panelists ─────────────────────────────────────────────
        print("🔗  Linking panelists to session…")

        conn.execute(text("""
            INSERT INTO session_panelists (session_id, panelist_id)
            VALUES
              (:sess, :p1),
              (:sess, :p2)
        """), {"sess": SESSION_ID, "p1": PANELIST_1_ID, "p2": PANELIST_2_ID})

        # ── 6. Students ──────────────────────────────────────────────────────
        print("🎓  Adding students…")

        conn.execute(text("""
            INSERT INTO students (student_id, session_id, name, defense_order)
            VALUES
              (:stud1, :sess, 'Maria Santos', 1),
              (:stud2, :sess, 'Jose Reyes', 2)
        """), {"stud1": STUDENT_1_ID, "stud2": STUDENT_2_ID, "sess": SESSION_ID})

# ── 7. Wipe FAISS indexes and uploaded files from disk ──────────────────
print("🗂️   Clearing FAISS indexes and uploaded documents from disk…")

if FAISS_INDEX_DIR.exists():
    shutil.rmtree(FAISS_INDEX_DIR)
    print(f"    Deleted {FAISS_INDEX_DIR}")
else:
    print(f"    {FAISS_INDEX_DIR} not found, skipping")

if UPLOADED_DOCS_DIR.exists():
    shutil.rmtree(UPLOADED_DOCS_DIR)
    print(f"    Deleted {UPLOADED_DOCS_DIR}")
else:
    print(f"    {UPLOADED_DOCS_DIR} not found, skipping")

print()
print("✅  Seed complete!")
print()
print("┌─────────────────────────────────────────────────────────────┐")
print("│  Next step: upload the session document                     │")
print("│  Go to http://localhost:5173/admin/upload                   │")
print("│  Session ID : seed-session-1                                │")
print("│                                                             │")
print("│  Login credentials (panelist / admin)                       │")
print("│  Session code : DEF-TEST-01                                 │")
print("│  Password     : 1234                                        │")
print("└─────────────────────────────────────────────────────────────┘")
print()
print("Records inserted:")
print(f"  users             → {ADMIN_ID}, {PANELIST_1_ID}, {PANELIST_2_ID}")
print(f"  rubrics           → {RUBRIC_ID}")
print(f"  sessions          → {SESSION_ID}  (code: {SESSION_CODE})")
print(f"  session_panelists → {PANELIST_1_ID}, {PANELIST_2_ID}")
print(f"  students          → {STUDENT_1_ID} (Maria Santos), {STUDENT_2_ID} (Jose Reyes)")
print(f"  student_documents → (none — upload via /admin/upload)")