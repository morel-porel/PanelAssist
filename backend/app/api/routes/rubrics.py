from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session as DBSession

from app.db.base import get_db
from app.api.deps import require_admin
from app.models.rubric import DEFAULT_RUBRIC_TEMPLATE, MIN_RUBRIC_CRITERIA, Rubric
from app.schemas.rubrics import RubricConfig, RubricListResponse, RubricCreateRequest
from app.services.session_repository import SessionRepository
from app.models.criterion import Criterion
from app.schemas.rubrics import CriterionCreateRequest, RubricCriterion
from app.services.criterion_library import list_criteria, custom_config
from sqlalchemy.exc import IntegrityError

router = APIRouter(prefix="/api/rubrics", tags=["rubrics"])


@router.get('/criteria/library', response_model=list[RubricCriterion])
def criterion_library(admin: dict = Depends(require_admin), db: DBSession = Depends(get_db)):
    return list_criteria(db, admin['user_id'])


@router.post('/criteria/library', response_model=RubricCriterion, status_code=201)
def create_criterion(payload: CriterionCreateRequest, admin: dict = Depends(require_admin),
                     db: DBSession = Depends(get_db)):
    row = Criterion(**payload.model_dump(), normalized_name=payload.criterion_name.casefold(),
                    created_by=admin['user_id'])
    db.add(row)
    try:
        db.commit()
    except IntegrityError as exc:
        db.rollback()
        raise HTTPException(409, 'You already have a criterion with this name') from exc
    db.refresh(row)
    return custom_config(row)


@router.post("", response_model=RubricConfig, status_code=status.HTTP_201_CREATED)
def create_rubric(
    payload: RubricCreateRequest,
    admin: dict = Depends(require_admin),
    db: DBSession = Depends(get_db),
):
    # Saved definitions are immutable: create another rubric to revise criteria.
    if any(c.scoring_strategy != 'manual_only' for c in payload.criteria):
        raise HTTPException(422, 'Custom rubric criteria are manual-only; select registered criteria from the library')
    rubric = Rubric(
        name=payload.name,
        criteria=[criterion.model_dump() for criterion in payload.criteria],
        is_template=False,
        created_by=admin["user_id"],
    )
    db.add(rubric)
    db.commit()
    db.refresh(rubric)
    return RubricConfig.model_validate(SessionRepository._rubric_to_config(rubric))


@router.get("", response_model=RubricListResponse)
def list_rubrics(db: DBSession = Depends(get_db)):
    repo = SessionRepository(db)
    rubrics = repo.get_rubrics()

    if not any(rubric["is_template"] for rubric in rubrics):
        rubrics = [DEFAULT_RUBRIC_TEMPLATE, *rubrics]

    return RubricListResponse(rubrics=rubrics)


@router.get("/{rubric_id}", response_model=RubricConfig)
def get_rubric(rubric_id: str, db: DBSession = Depends(get_db)):
    repo = SessionRepository(db)
    rubric_config = repo.get_rubric_config(rubric_id)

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
