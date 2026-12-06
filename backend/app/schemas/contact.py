from datetime import datetime

from pydantic import BaseModel, Field, HttpUrl


class ContactUpdateRequest(BaseModel):

    email: str = Field(
        min_length=3,
        max_length=254,
    )

    source_url: HttpUrl


class MXRecord(BaseModel):

    priority: int

    host: str


class ContactResponse(BaseModel):

    founder_id: int

    email: str | None = None

    email_status: str

    email_source: str | None = None

    email_verified_at: datetime | None = None

    mailbox_verified: bool = False


class ContactVerificationResponse(
    ContactResponse
):

    syntax_valid: bool

    domain: str | None = None

    mx_records: list[MXRecord] = Field(
        default_factory=list
    )

    message: str