
from pydantic import BaseModel, Field

from app.schemas.founder import FounderResponse


class FounderMatchResponse(FounderResponse):

    match_score: int = Field(
        ge=0,
        le=100,
    )

    alignment_score: int | None = Field(
        default=None,
        ge=0,
        le=100,
    )

    data_coverage: int = Field(
        default=0,
        ge=0,
        le=100,
    )

    match_reasons: list[str] = Field(
        default_factory=list
    )

    matched_skills: list[str] = Field(
        default_factory=list
    )

    matched_industries: list[str] = Field(
        default_factory=list
    )

    matched_professional_domains: list[str] = Field(
        default_factory=list
    )

    score_breakdown: dict[str, int] = Field(
        default_factory=dict
    )

    missing_criteria: list[str] = Field(
        default_factory=list
    )


class MatchListResponse(BaseModel):

    total: int

    items: list[FounderMatchResponse]
