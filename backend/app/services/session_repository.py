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

    def create_session(
        self,
        title: str,
        session_code: str,
        password_hash: str,
        defense_date,
        defense_time,
        rubric_id: str | None,
        created_by: str,
        panelist_ids: list[str],
        student_names: list[str],
    ) -> Session:
        new_session = Session(
            title=title,
            session_code=session_code,
            password_hash=password_hash,
            defense_date=defense_date,
            defense_time=defense_time,
            rubric_id=rubric_id,
            created_by=created_by,
            status="Pending",
        )
        self.db.add(new_session)
        self.db.flush()  # get session_id before committing

        for panelist_id in panelist_ids:
            self.db.add(
                SessionPanelist(
                    session_id=new_session.session_id,
                    panelist_id=panelist_id,
                )
            )

        for index, name in enumerate(student_names, start=1):
            self.db.add(
                Student(
                    session_id=new_session.session_id,
                    name=name,
                    defense_order=index,
                )
            )

        self.db.commit()
        self.db.refresh(new_session)
        return new_session