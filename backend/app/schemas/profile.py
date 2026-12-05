
from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
)


class ResumeParseResponse(BaseModel):
    skills: list[str] = Field(default_factory=list)

    education: list[str] = Field(default_factory=list)

    experience: list[str] = Field(default_factory=list)

    projects: list[str] = Field(default_factory=list)


class ProfileUpdate(BaseModel):
    name: str = Field(
        min_length=1,
        max_length=150,
    )

    headline: str = Field(default="", max_length=255)
    bio: str = Field(default="", max_length=5000)
    location: str = Field(default="", max_length=150)

    university: str = Field(default="", max_length=255)
    degree: str = Field(default="", max_length=255)

    skills: list[str] = Field(default_factory=list)
    education: list[str] = Field(default_factory=list)
    experience: list[str] = Field(default_factory=list)
    projects: list[str] = Field(default_factory=list)

    interests: list[str] = Field(default_factory=list)

    preferred_roles: list[str] = Field(
        default_factory=list
    )

    preferred_industries: list[str] = Field(
        default_factory=list
    )

    preferred_locations: list[str] = Field(
        default_factory=list
    )

    preferred_work_modes: list[str] = Field(
        default_factory=list
    )

    github_url: str = Field(default="", max_length=500)
    linkedin_url: str = Field(default="", max_length=500)
    portfolio_url: str = Field(default="", max_length=500)


class ProfileResponse(ProfileUpdate):
    id: int
    user_id: int

    onboarding_completed: bool = False

    model_config = ConfigDict(
        from_attributes=True
    )
