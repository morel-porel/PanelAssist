from pydantic import BaseModel, Field


class RubricCriterion(BaseModel):
    criterion_id: str
    criterion_name: str
    description: str | None = None
    scale_min: float = 1
    scale_max: float = 5
    descriptors: dict[str, str] = Field(default_factory=dict)


class RubricConfig(BaseModel):
    rubric_id: str
    name: str
    is_template: bool = False
    criteria: list[RubricCriterion]


class RubricListResponse(BaseModel):
    rubrics: list[RubricConfig]
