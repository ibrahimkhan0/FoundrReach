
from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


EmailPurpose = Literal[
    "internship",
    "full_time",
    "networking",
]

EmailTone = Literal[
    "professional",
    "friendly",
    "concise",
]


class GenerateEmailRequest(BaseModel):

    founder_id: int = Field(gt=0)

    purpose: EmailPurpose = "internship"

    tone: EmailTone = "professional"

    additional_context: str = Field(
        default="",
        max_length=1500,
    )

    variant: int = Field(
        default=0,
        ge=0,
    )


class GeneratedEmailResponse(BaseModel):

    founder_id: int

    subject: str

    body: str

    personalisation_context: dict

    match_score: int


class SaveDraftRequest(BaseModel):

    founder_id: int = Field(gt=0)

    subject: str = Field(
        min_length=1,
        max_length=250,
    )

    body: str = Field(
        min_length=1,
        max_length=10000,
    )

    purpose: EmailPurpose = "internship"

    tone: EmailTone = "professional"


class DraftResponse(BaseModel):

    id: int

    founder_id: int

    subject: str

    body: str

    status: str

    created_at: datetime

    updated_at: datetime

    model_config = {
        "from_attributes": True
    }

class TestEmailConfigResponse(BaseModel):

    enabled: bool

    recipient: str | None = None

    message: str


class TestEmailResponse(BaseModel):

    outreach_id: int

    recipient: str

    status: str

    message_id: str

    sent_at: datetime

    message: str
