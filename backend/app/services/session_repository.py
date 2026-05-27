# backend/app/services/session_repository.py
from sqlalchemy.orm import Session as DBSession
from app.models.session import Session, SessionPanelist
from app.models.student import Student
from app.models.rubric import Rubric


class SessionRepository:

    def __init__(self, db: DBSession):
        self.db = db

    def find_by_code(self, session_code: str) -> Session | None:
        return (
            self.db.query(Session)
            .filter(Session.session_code == session_code)
            .first()
        )

    def find_by_id(self, session_id: str) -> Session | None:
        return (
            self.db.query(Session)
            .filter(Session.session_id == session_id)
            .first()
        )

    def get_students(self, session_id: str) -> list[Student]:
        return (
            self.db.query(Student)
            .filter(Student.session_id == session_id)
            .order_by(Student.defense_order)
            .all()
        )

    def get_rubric_config(self, rubric_id: str) -> dict | None:
        rubric = self.db.query(Rubric).filter(Rubric.rubric_id == rubric_id).first()
        if not rubric:
            return None
        return {"rubric_id": rubric.rubric_id, "name": rubric.name}

    def get_panelist_id_by_user(self, session_id: str, user_id: str) -> str | None:
        record = (
            self.db.query(SessionPanelist)
            .filter(
                SessionPanelist.session_id == session_id,
                SessionPanelist.panelist_id == user_id,
            )
            .first()
        )
        return record.panelist_id if record else None