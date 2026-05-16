import os
from sqlalchemy import create_engine, text
from dotenv import load_dotenv

# Load your .env file so it connects to your local Postgres
load_dotenv()
DATABASE_URL = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/panelassist")

# This is the exact bcrypt hash for the password "1234"
PASSWORD_HASH = "$2b$12$UOE2ZIqiM7BCoTKXB/Xa1.gAq7jgZuobLZmIlcXZ/3C.z1nHnRBZO"

engine = create_engine(DATABASE_URL)

with engine.connect() as conn:
    with conn.begin():
        print("Cleaning up old test data...")
        # Clear out any broken pgAdmin attempts so we don't get duplicate errors
        conn.execute(text("DELETE FROM students WHERE session_id = 'test-session-1';"))
        conn.execute(text("DELETE FROM session_panelists WHERE session_id = 'test-session-1';"))
        conn.execute(text("DELETE FROM sessions WHERE session_id = 'test-session-1' OR session_code = 'DEF-2526-01';"))
        conn.execute(text("DELETE FROM rubrics WHERE rubric_id = 'test-rubric-1';"))
        conn.execute(text("DELETE FROM users WHERE user_id IN ('test-admin-1', 'test-panelist-1');"))

        print("Injecting new, clean test data...")

        # 1. Create Users (an admin who "created" the session, and a panelist for you to log into)
        conn.execute(text("""
            INSERT INTO users (user_id, name, role) 
            VALUES ('test-admin-1', 'System Admin', 'session_admin'),
                   ('test-panelist-1', 'Muriel (Panelist)', 'panelist');
        """))

        # 2. Create a Rubric
        conn.execute(text("""
            INSERT INTO rubrics (rubric_id, name, is_template, created_by)
            VALUES ('test-rubric-1', 'Standard Defense Rubric', true, 'test-admin-1');
        """))

        # 3. Create the Session (Status MUST be 'Active' based on your team's enum)
        conn.execute(text("""
            INSERT INTO sessions (session_id, title, session_code, password_hash, defense_date, defense_time, status, rubric_id, created_by)
            VALUES ('test-session-1', 'IT332 Capstone Defense', 'DEF-2526-01', :hash, CURRENT_DATE, '10:00:00', 'Active', 'test-rubric-1', 'test-admin-1');
        """), {"hash": PASSWORD_HASH})

        # 4. Link YOU (the panelist) to the Session
        conn.execute(text("""
            INSERT INTO session_panelists (session_id, panelist_id)
            VALUES ('test-session-1', 'test-panelist-1');
        """))

        # 5. Add Students to grade
        conn.execute(text("""
            INSERT INTO students (student_id, session_id, name, defense_order)
            VALUES ('test-student-1', 'test-session-1', 'Alice Johnson', 1),
                   ('test-student-2', 'test-session-1', 'Bob Smith', 2);
        """))

print("✅ Success! Database is fully seeded.")
print("👉 Go to http://localhost:5173 and log in with DEF-2526-01 and 1234")