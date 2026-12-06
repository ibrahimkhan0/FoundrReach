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
    
class ContactDiscoveryRequest(BaseModel):

    source_url: HttpUrl

    text: str = Field(
        min_length=3,
        max_length=30000,
    )


class DiscoveredContact(BaseModel):

    email: str

    source_url: str

    contact_type: str

    company_domain_matches: bool

    email_status: str

    mailbox_verified: bool

    ownership_verified: bool

    message: str


class ContactDiscoveryResponse(BaseModel):

    founder_id: int

    total: int

    items: list[DiscoveredContact]


class SkippedPage(BaseModel):

    url: str

    reason: str


class WebsiteDiscoveryResponse(
    ContactDiscoveryResponse
):

    scanned_pages: list[str] = Field(
        default_factory=list
    )

    skipped_pages: list[SkippedPage] = Field(
        default_factory=list
    )