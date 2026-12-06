from datetime import datetime, timezone

from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from app.schemas.contact import (
    WebsiteDiscoveryResponse,
)

from app.services.website_discovery import (
    discover_from_website,
    WebsiteDiscoveryError,
)
from sqlalchemy.orm import Session

from app.core.database import get_db

from app.models import Founder

from app.api.profile import require_demo_mode

from app.schemas.contact import (
    ContactUpdateRequest,
    ContactResponse,
    ContactVerificationResponse,
)

from app.services.email_verification import (
    verify_email,
)

from app.schemas.contact import (
    ContactDiscoveryRequest,
    ContactDiscoveryResponse,
)

from app.services.email_discovery import (
    discover_contacts,
)

router = APIRouter(
    prefix="/contacts",
    tags=["Contacts"],
)


def get_founder_or_404(
    db: Session,
    founder_id: int,
):

    require_demo_mode()

    founder = db.get(
        Founder,
        founder_id,
    )

    if not founder:

        raise HTTPException(
            status_code=404,
            detail="Founder not found.",
        )

    return founder


def serialize_contact(founder):

    return {
        "founder_id": founder.id,
        "email": founder.email,
        "email_status": (
            founder.email_status or "unknown"
        ),
        "email_source": founder.email_source,
        "email_verified_at": (
            founder.email_verified_at
        ),
        "mailbox_verified": False,
    }


@router.get(
    "/{founder_id}",
    response_model=ContactResponse,
)
def get_contact(
    founder_id: int,
    db: Session = Depends(get_db),
):

    founder = get_founder_or_404(
        db,
        founder_id,
    )

    return serialize_contact(founder)


@router.put(
    "/{founder_id}",
    response_model=ContactVerificationResponse,
)
def update_contact(
    founder_id: int,
    request: ContactUpdateRequest,
    db: Session = Depends(get_db),
):

    founder = get_founder_or_404(
        db,
        founder_id,
    )

    result = verify_email(
        request.email
    )

    if not result["syntax_valid"]:

        raise HTTPException(
            status_code=422,
            detail="Invalid email format.",
        )

    founder.email = result["email"]

    founder.email_source = str(
        request.source_url
    )

    founder.email_status = result["status"]

    founder.email_verified_at = datetime.now(
        timezone.utc
    )

    db.commit()

    db.refresh(founder)

    return {
        **serialize_contact(founder),
        "syntax_valid": result["syntax_valid"],
        "domain": result["domain"],
        "mx_records": result["mx_records"],
        "message": result["message"],
    }


@router.post(
    "/{founder_id}/verify",
    response_model=ContactVerificationResponse,
)
def reverify_contact(
    founder_id: int,
    db: Session = Depends(get_db),
):

    founder = get_founder_or_404(
        db,
        founder_id,
    )

    if not founder.email:

        raise HTTPException(
            status_code=400,
            detail="No contact address available.",
        )

    result = verify_email(
        founder.email
    )

    founder.email_status = result["status"]

    founder.email_verified_at = datetime.now(
        timezone.utc
    )

    db.commit()

    db.refresh(founder)

    return {
        **serialize_contact(founder),
        "syntax_valid": result["syntax_valid"],
        "domain": result["domain"],
        "mx_records": result["mx_records"],
        "message": result["message"],
    }


@router.delete(
    "/{founder_id}",
    response_model=ContactResponse,
)
def remove_contact(
    founder_id: int,
    db: Session = Depends(get_db),
):

    founder = get_founder_or_404(
        db,
        founder_id,
    )

    founder.email = None

    founder.email_status = "unknown"

    founder.email_source = None

    founder.email_verified_at = None

    db.commit()

    db.refresh(founder)

    return serialize_contact(founder)

@router.post(
    "/{founder_id}/discover",
    response_model=ContactDiscoveryResponse,
)
def discover_founder_contacts(
    founder_id: int,
    request: ContactDiscoveryRequest,
    db: Session = Depends(get_db),
):

    founder = get_founder_or_404(
        db,
        founder_id,
    )

    contacts = discover_contacts(
        text=request.text,
        source_url=str(request.source_url),
        company_domain=founder.startup.domain,
    )

    return {
        "founder_id": founder.id,
        "total": len(contacts),
        "items": contacts,
    }


@router.post(
    "/{founder_id}/discover-website",
    response_model=WebsiteDiscoveryResponse,
)
def discover_website_contacts(
    founder_id: int,
    db: Session = Depends(get_db),
):

    founder = get_founder_or_404(
        db,
        founder_id,
    )

    startup = founder.startup

    if not startup.website:

        raise HTTPException(
            status_code=400,
            detail="Company website is unavailable.",
        )

    try:

        result = discover_from_website(
            website=startup.website,
            company_domain=startup.domain,
        )

    except WebsiteDiscoveryError as error:

        raise HTTPException(
            status_code=400,
            detail=str(error),
        ) from error

    return {
        "founder_id": founder.id,

        "total": len(result["items"]),

        **result,
    }