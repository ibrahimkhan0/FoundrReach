
from datetime import datetime
from typing import Any

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.startup import StartupResponse


class FounderResponse(BaseModel):
    id: int
    startup_id: int

    name: str
    role: str | None = None
    bio: str | None = None
    location: str | None = None

    photo_url: str | None = None
    linkedin_url: str | None = None
    personal_website: str | None = None

    education: list[Any] = Field(default_factory=list)
    experience: list[Any] = Field(default_factory=list)

    skills: list[str] = Field(default_factory=list)
    interests: list[str] = Field(default_factory=list)

    email_status: str | None = None

    source_url: str

    additional_sources: list[str] = Field(
        default_factory=list
    )

    last_verified_at: datetime | None = None

    startup: StartupResponse

    model_config = ConfigDict(from_attributes=True)


class FounderListResponse(BaseModel):
    total: int
    items: list[FounderResponse]
