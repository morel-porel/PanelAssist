from pydantic import BaseModel, Field, ConfigDict, field_validator


class RubricCriterion(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)
    criterion_id: str = Field(min_length=1, max_length=100)
    criterion_name: str = Field(min_length=1, max_length=100)
    description: str | None = None
    scale_min: float = Field(default=1, ge=1, le=1)
    scale_max: float = Field(default=5, ge=5, le=5)
    descriptors: dict[str, str] = Field(default_factory=dict)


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
