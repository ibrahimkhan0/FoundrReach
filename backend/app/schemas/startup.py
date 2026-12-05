
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field


class StartupResponse(BaseModel):
    id: int
    name: str
    slug: str

    description: str | None = None
    website: str | None = None
    domain: str | None = None
    logo_url: str | None = None

    industry: str | None = None

    tags: list[str] = Field(default_factory=list)
    tech_stack: list[str] = Field(default_factory=list)

    location: str | None = None
    country: str | None = None

    founded_year: int | None = None
    employee_range: str | None = None
    funding_stage: str | None = None

    hiring_status: str | None = None
    careers_url: str | None = None

    source_url: str
    source_name: str | None = None

    last_verified_at: datetime | None = None

    model_config = ConfigDict(from_attributes=True)


class StartupListResponse(BaseModel):
    total: int
    items: list[StartupResponse]
