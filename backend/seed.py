"""
PanelAssist — Task 5.2 Seed Script
===================================
Creates the minimum dataset required to run the Module 1 happy-path demo locally.

Records inserted
----------------
  users           → 1 session_admin  +  2 panelists
  rubrics         → 1 rubric ("Standard Defense Rubric")
  sessions        → 1 active session  (code: DEF-TEST-01 / password: 1234)
  session_panelists → 2 rows linking both panelists to the session
  students        → 1 student  ("Cruz, Alexis", defense_order=1)

Credentials to use at http://localhost:5173
-------------------------------------------
  Session code : DEF-TEST-01
  Password     : 1234

Re-running safety
-----------------
The script deletes all previously seeded records by their fixed IDs before
inserting fresh ones, so you can run it as many times as you like without
hitting duplicate-key errors.
"""

import os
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
STUDENT_ID    = "seed-student-1"

engine = create_engine(DATABASE_URL)

with engine.connect() as conn:
    with conn.begin():

        # ── 1. Clean up any previous run ────────────────────────────────────
        print("🧹  Removing previous seed data (if any)…")

        conn.execute(text(
            "DELETE FROM students WHERE student_id = :sid"
        ), {"sid": STUDENT_ID})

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
        # NOTE: The Rubric model has no rubric_criteria child table — criteria
        # are stored as DEFAULT_SCORING_CRITERIA in stream.py and built into
        # the JWT's rubric_config by session_repository.get_rubric_config().
        # The four criteria (Clarity, Pacing, Technical Vocabulary Use,
        # Coherence) are therefore hardcoded in the application layer; the
        # rubric row here just provides the name + FK required by the session.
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

        # ── 6. Student ───────────────────────────────────────────────────────
        print("🎓  Adding student…")

        conn.execute(text("""
            INSERT INTO students (student_id, session_id, name, defense_order)
            VALUES (:stud, :sess, 'Cruz, Alexis', 1)
        """), {"stud": STUDENT_ID, "sess": SESSION_ID})

print()
print("✅  Seed complete!")
print()
print("┌─────────────────────────────────────────┐")
print("│  Login credentials                      │")
print("│  Session code : DEF-TEST-01             │")
print("│  Password     : 1234                    │")
print("│  URL          : http://localhost:5173    │")
print("└─────────────────────────────────────────┘")
print()
print("Records inserted:")
print(f"  users             → {ADMIN_ID}, {PANELIST_1_ID}, {PANELIST_2_ID}")
print(f"  rubrics           → {RUBRIC_ID}")
print(f"  sessions          → {SESSION_ID}  (code: {SESSION_CODE})")
print(f"  session_panelists → {PANELIST_1_ID}, {PANELIST_2_ID}")
print(f"  students          → {STUDENT_ID}  (Cruz, Alexis)")