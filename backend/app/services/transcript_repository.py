# backend/app/services/transcript_repository.py
from sqlalchemy.orm import Session as DBSession
from app.models.transcript import TranscriptSegment


class TranscriptRepository:
    def __init__(self, db: DBSession):
        self.db = db

    def save_segment(
        self,
        session_id: str,
        student_id: str,
        text: str,
        sequence_number: int,
    ) -> TranscriptSegment:
        if not student_id:
            raise ValueError("student_id is required for transcript attribution")

        segment = TranscriptSegment(
            session_id=session_id,
            student_id=student_id,
            text=text,
            sequence_number=sequence_number,
        )
        self.db.add(segment)
        self.db.commit()
        self.db.refresh(segment)
        return segment
