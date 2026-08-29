# backend/app/services/session_repository.py
from sqlalchemy.orm import Session as DBSession
from app.models.session import Session, SessionPanelist
from app.models.student import Student
from app.models.rubric import (
    DEFAULT_RUBRIC_CRITERIA,
    DEFAULT_RUBRIC_TEMPLATE,
    MIN_RUBRIC_CRITERIA,
    Rubric,
)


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
        return self._rubric_to_config(rubric)

    def resolve_rubric_config(self, rubric_id: str | None) -> dict | None:
        if rubric_id is None:
            return DEFAULT_RUBRIC_TEMPLATE
        return self.get_rubric_config(rubric_id)

    def get_attached_rubric_config(self, session_id: str) -> dict | None:
        session = self.find_by_id(session_id)
        if not session or not session.rubric_id:
            return None

        return self.get_rubric_config(session.rubric_id)

    def get_template_rubrics(self) -> list[dict]:
        rubrics = (
            self.db.query(Rubric)
            .filter(Rubric.is_template.is_(True))
            .order_by(Rubric.name.asc())
            .all()
        )
        return [self._rubric_to_config(rubric) for rubric in rubrics]

    def is_rubric_usable(self, rubric_config: dict | None) -> bool:
        criteria = self.criteria_from_rubric_config(rubric_config)
        return len(criteria) >= MIN_RUBRIC_CRITERIA

    @staticmethod
    def criteria_from_rubric_config(rubric_config: dict | list | None) -> list[dict]:
        if isinstance(rubric_config, list):
            criteria = rubric_config
        elif isinstance(rubric_config, dict):
            criteria = rubric_config.get("criteria") or rubric_config.get("rubric_config")
        else:
            criteria = None

        if not isinstance(criteria, list):
            return []

        usable_criteria = []
        for criterion in criteria:
            if not isinstance(criterion, dict):
                continue

            criterion_id = (
                criterion.get("criterion_id")
                or criterion.get("criterionId")
                or criterion.get("id")
            )
            criterion_name = (
                criterion.get("criterion_name")
                or criterion.get("criterionName")
                or criterion.get("name")
            )
            scale_min = criterion.get("scale_min", 1)
            scale_max = criterion.get("scale_max", 5)

            if criterion_id is None or criterion_name is None:
                continue

            usable_criteria.append(
                {
                    **criterion,
                    "criterion_id": str(criterion_id),
                    "criterion_name": str(criterion_name),
                    "scale_min": scale_min,
                    "scale_max": scale_max,
                }
            )

        return usable_criteria

    @staticmethod
    def _rubric_to_config(rubric: Rubric) -> dict:
        return {
            "rubric_id": rubric.rubric_id,
            "name": rubric.name,
            "is_template": bool(rubric.is_template),
            # Rubric model has no persisted criteria yet; all rubrics use the fixed default set.
            "criteria": [dict(criterion) for criterion in DEFAULT_RUBRIC_CRITERIA],
        }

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
