from typing import Literal
from pydantic import BaseModel, Field, ConfigDict, field_validator

CriterionCategory = Literal['Presentation / Communication', 'Content / Defense Quality', 'Custom']
ScoringStrategy = Literal['manual_only', 'sentence_count', 'technical_terms', 'connective_phrases']


class RubricCriterion(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    criterion_id: str = Field(min_length=1, max_length=100)
    criterion_name: str = Field(min_length=1, max_length=100)
    description: str | None = None
    category: CriterionCategory = 'Custom'
    scoring_strategy: ScoringStrategy = 'manual_only'
    scale_min: float = Field(default=1, ge=1, le=1)
    scale_max: float = Field(default=5, ge=5, le=5)
    descriptors: dict[str, str] = Field(default_factory=dict)

    @field_validator('descriptors')
    @classmethod
    def valid_descriptors(cls, value):
        if any(key not in {'1', '2', '3', '4', '5'} or not text.strip() or len(text) > 1000 for key, text in value.items()):
            raise ValueError('Descriptors must contain non-empty text for scores 1 through 5')
        return value


class CriterionCreateRequest(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)
    criterion_name: str = Field(min_length=1, max_length=100)
    description: str = Field(default='', max_length=2000)
    category: CriterionCategory = 'Custom'


class CriterionSelection(BaseModel):
    model_config = ConfigDict(extra='forbid', str_strip_whitespace=True)
    criterion_id: str = Field(min_length=1, max_length=100)
    # Absent means the reusable library; present identifies an immutable preset.
    rubric_id: str | None = None


class RubricCreateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    name: str = Field(min_length=1, max_length=255)
    criteria: list[RubricCriterion] = Field(min_length=1)

    @field_validator("criteria")
    @classmethod
    def unique_criteria(cls, criteria):
        for field in ("criterion_id", "criterion_name"):
            values = [getattr(item, field).casefold() for item in criteria]
            if len(values) != len(set(values)):
                raise ValueError(f"Duplicate {field} within rubric")
        return criteria


class RubricConfig(BaseModel):
    rubric_id: str
    name: str
    is_template: bool = False
    criteria: list[RubricCriterion]


class RubricListResponse(BaseModel):
    rubrics: list[RubricConfig]
