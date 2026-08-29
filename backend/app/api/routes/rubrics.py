from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session as DBSession

from app.db.base import get_db
from app.models.rubric import DEFAULT_RUBRIC_TEMPLATE, MIN_RUBRIC_CRITERIA
from app.schemas.rubrics import RubricConfig, RubricListResponse
from app.services.session_repository import SessionRepository

router = APIRouter(prefix="/api/rubrics", tags=["rubrics"])


@router.get("", response_model=RubricListResponse)
def list_rubric_templates(db: DBSession = Depends(get_db)):
    repo = SessionRepository(db)
    rubrics = repo.get_template_rubrics()

    if not rubrics:
        rubrics = [DEFAULT_RUBRIC_TEMPLATE]

    return RubricListResponse(rubrics=rubrics)


@router.get("/{rubric_id}", response_model=RubricConfig)
def get_rubric(rubric_id: str, db: DBSession = Depends(get_db)):
    repo = SessionRepository(db)
    rubric_config = repo.get_rubric_config(rubric_id)

    if rubric_config is None and rubric_id == DEFAULT_RUBRIC_TEMPLATE["rubric_id"]:
        rubric_config = DEFAULT_RUBRIC_TEMPLATE

    if rubric_config is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Rubric not found",
        )

    if not repo.is_rubric_usable(rubric_config):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Rubric must include at least {MIN_RUBRIC_CRITERIA} usable criteria",
        )

    return RubricConfig.model_validate(rubric_config)
