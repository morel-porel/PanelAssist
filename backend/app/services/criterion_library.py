"""Project-supplied criteria, not an institutional rubric. Snapshot on selection."""
from copy import deepcopy
from fastapi import HTTPException
from pydantic import ValidationError
from app.models.criterion import Criterion
from app.schemas.rubrics import RubricCriterion, RubricCreateRequest

PRESENTATION = 'Presentation / Communication'
CONTENT = 'Content / Defense Quality'


def standard(key, name, description, category, strategy='manual_only'):
    return RubricCriterion(criterion_id='standard-' + key, criterion_name=name,
                          description=description, category=category, scoring_strategy=strategy).model_dump()


STANDARD_CRITERIA = [
    standard('clarity', 'Clarity', 'Assesses how understandable, direct and clear the explanation is.', PRESENTATION, 'sentence_count'),
    standard('organization', 'Organization / Coherence', 'Assesses logical organization and connections between ideas.', PRESENTATION, 'connective_phrases'),
    standard('delivery', 'Delivery', 'Assesses audible, steady and understandable oral delivery.', PRESENTATION),
    standard('responsiveness', 'Responsiveness to Questions', 'Assesses how directly and completely the student addresses panel questions.', PRESENTATION),
    standard('communication', 'Appropriate Technical Communication', 'Assesses whether technical concepts are explained accurately and appropriately for the audience.', PRESENTATION),
    standard('understanding', 'Technical Understanding', 'Assesses demonstrated understanding of project concepts, architecture, implementation and design decisions.', CONTENT),
    standard('accuracy', 'Accuracy', 'Assesses the correctness of claims and explanations, using panelist judgment and available evidence.', CONTENT),
    standard('depth', 'Depth of Explanation', 'Assesses how thoroughly the student explains mechanisms, assumptions and limitations.', CONTENT),
    standard('evidence', 'Evidence / Justification', 'Assesses the relevance and sufficiency of evidence supporting the explanation.', CONTENT),
    standard('decisions', 'Ability to Defend Decisions', 'Assesses how well the student justifies choices and explains alternatives and trade-offs.', CONTENT),
]


def custom_config(row):
    return RubricCriterion(criterion_id=row.criterion_id, criterion_name=row.criterion_name,
                          description=row.description, category=row.category,
                          scoring_strategy=row.scoring_strategy).model_dump()


def list_criteria(db, owner):
    rows = db.query(Criterion).filter(Criterion.created_by == owner).order_by(
        Criterion.normalized_name, Criterion.criterion_id).all()
    return deepcopy(STANDARD_CRITERIA) + [custom_config(row) for row in rows]


def resolve_selection(db, owner, selections):
    from app.services.session_repository import SessionRepository
    library = {item['criterion_id']: item for item in list_criteria(db, owner)}
    criteria = []
    for selection in selections:
        if selection.rubric_id is None:
            criterion = library.get(selection.criterion_id)
        else:
            config = SessionRepository(db).get_rubric_config(selection.rubric_id)
            criterion = next((c for c in (config or {}).get('criteria', [])
                              if c['criterion_id'] == selection.criterion_id), None)
        if criterion is None:
            raise HTTPException(422, 'Selected criterion is unavailable')
        criteria.append(deepcopy(criterion))
    try:
        return [c.model_dump() for c in RubricCreateRequest(name='Session assessment', criteria=criteria).criteria]
    except ValidationError as exc:
        raise HTTPException(422, 'Select at least one criterion with unique IDs and names') from exc
