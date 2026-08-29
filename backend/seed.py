"""
PanelAssist — Task 5.2 Seed Script
===================================
Creates the minimum dataset required to run the Module 1 happy-path demo locally.

Records inserted
----------------
  users             → 1 session_admin  +  2 panelists
  rubrics           → 1 rubric ("Standard Defense Rubric")
  sessions          → 1 active session  (code: DEF-TEST-01 / password: 1234)
  session_panelists → 2 rows linking both panelists to the session
  students          → 2 students ("Maria Santos" and "Jose Reyes")
  student_documents → 1 group document linked to the session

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
STUDENT_1_ID  = "seed-student-1"
STUDENT_2_ID  = "seed-student-2"
DOC_ID        = "seed-doc-1"

engine = create_engine(DATABASE_URL)

with engine.connect() as conn:
    with conn.begin():

        # ── 1. Clean up any previous run ────────────────────────────────────
        print("🧹  Removing previous seed data (if any)…")

        conn.execute(text(
            "DELETE FROM student_documents WHERE doc_id = :did"
        ), {"did": DOC_ID})

        conn.execute(text(
            "DELETE FROM students WHERE student_id IN (:s1, :s2)"
        ), {"s1": STUDENT_1_ID, "s2": STUDENT_2_ID})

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
            INSERT INTO users (user_id, name, role, password_hash)
            VALUES
              (:admin_id,     'System Admin',    'session_admin', :admin_pw),
              (:panelist1_id, 'Demo Panelist 1', 'panelist', 'NULL'),
              (:panelist2_id, 'Demo Panelist 2', 'panelist', 'NULL')
        """), {
            "admin_id":     ADMIN_ID,
            "panelist1_id": PANELIST_1_ID,
            "panelist2_id": PANELIST_2_ID,
            "admin_pw": PASSWORD_HASH, # added for admin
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

        # ── 7. Group Document ────────────────────────────────────────────────
        print("📄  Adding group document…")

        # Dynamically inspect the database schema to prevent UndefinedColumn errors
        cols_info = conn.execute(text("""
            SELECT column_name, is_nullable, data_type, column_default 
            FROM information_schema.columns 
            WHERE table_name = 'student_documents'
        """)).fetchall()

        insert_cols = ['doc_id', 'session_id', 'indexing_status']
        insert_vals = {
            'doc_id': DOC_ID,
            'session_id': SESSION_ID,
            'indexing_status': 'ready'
        }

        for row in cols_info:
            col_name, is_nullable, data_type, column_default = row[0], row[1], row[2], row[3]
            
            if col_name in insert_cols:
                continue

            # Assign logical mock values to expected columns if they exist
            if col_name == 'original_filename':
                insert_cols.append(col_name)
                insert_vals[col_name] = 'Capstone_Group1_Final.pdf'
            elif col_name in ['file_path', 'filepath', 'url', 'storage_path', 'stored_filepath']:
                insert_cols.append(col_name)
                insert_vals[col_name] = '/mock/storage/path.enc'
            elif col_name == 'encryption_iv':
                insert_cols.append(col_name)
                insert_vals[col_name] = 'mock-iv-12345678'
            elif col_name in ['file_size', 'filesize', 'size']:
                insert_cols.append(col_name)
                insert_vals[col_name] = 1024
            # Handle any other strictly required fields to avoid NotNullViolation
            elif is_nullable == 'NO' and column_default is None:
                insert_cols.append(col_name)
                if 'char' in data_type or 'text' in data_type:
                    insert_vals[col_name] = 'mock_data'
                elif 'int' in data_type or 'numeric' in data_type:
                    insert_vals[col_name] = 1
                elif 'bool' in data_type:
                    insert_vals[col_name] = False
                elif 'time' in data_type or 'date' in data_type:
                    insert_vals[col_name] = '2026-05-26 10:00:00'
                else:
                    insert_vals[col_name] = 'mock'

        col_str = ", ".join(insert_cols)
        val_str = ", ".join([f":{c}" for c in insert_cols])
        
        # Execute the dynamically constructed query
        conn.execute(
            text(f"INSERT INTO student_documents ({col_str}) VALUES ({val_str})"), 
            insert_vals
        )

print()
print("✅  Seed complete!")
print()
print("┌─────────────────────────────────────────┐")
print("│  Login credentials                      │")
print("│  Session code : DEF-TEST-01             │")
print("│  Password     : 1234                    │")
print("│  URL          : http://localhost:5173   │")
print("└─────────────────────────────────────────┘")
print()
print("Records inserted:")
print(f"  users             → {ADMIN_ID}, {PANELIST_1_ID}, {PANELIST_2_ID}")
print(f"  rubrics           → {RUBRIC_ID}")
print(f"  sessions          → {SESSION_ID}  (code: {SESSION_CODE})")
print(f"  session_panelists → {PANELIST_1_ID}, {PANELIST_2_ID}")
print(f"  students          → {STUDENT_1_ID} (Maria Santos), {STUDENT_2_ID} (Jose Reyes)")
print(f"  student_documents → {DOC_ID} (Linked to session)")