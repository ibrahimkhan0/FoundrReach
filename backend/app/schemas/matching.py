
from pydantic import BaseModel, Field

from app.schemas.founder import FounderResponse


class FounderMatchResponse(FounderResponse):

    match_score: int = Field(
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

    score_breakdown: dict[str, int] = Field(
        default_factory=dict
    )


class MatchListResponse(BaseModel):

    total: int

    items: list[FounderMatchResponse]
