
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
)

from sqlalchemy.orm import (
    Session,
    joinedload,
)

from app.core.database import get_db

from app.models import (
    Founder,
    Outreach,
    OutreachEvent,
)

from app.api.profile import (
    get_demo_user,
    require_demo_mode,
)

from app.schemas.outreach import (
    GenerateEmailRequest,
    GeneratedEmailResponse,
    SaveDraftRequest,
    DraftResponse,
)

from app.services.email_generator import (
    generate_email,
)

from app.services.matching import (
    calculate_match,
)

from sqlalchemy import update

from app.schemas.outreach import (
    TestEmailConfigResponse,
    TestEmailResponse,
)

from app.services.email_sender import (
    send_test_email,
    get_test_recipient,
    EmailConfigurationError,
    EmailSendingError,
)


router = APIRouter(
    prefix="/outreach",
    tags=["Outreach"],
)


def get_current_demo_user(db: Session):

    require_demo_mode()

    user = get_demo_user(db)

    if (
        not user
        or not user.profile
        or not user.profile.onboarding_completed
    ):
        raise HTTPException(
            status_code=400,
            detail="Complete your profile first.",
        )

    return user


def get_target_founder(
    db: Session,
    founder_id: int,
):

    founder = (
        db.query(Founder)
        .options(
            joinedload(Founder.startup)
        )
        .filter(
            Founder.id == founder_id
        )
        .first()
    )

    if not founder:

        raise HTTPException(
            status_code=404,
            detail="Founder not found.",
        )

    return founder


@router.post(
    "/generate",
    response_model=GeneratedEmailResponse,
)
def generate_outreach_email(
    request: GenerateEmailRequest,
    db: Session = Depends(get_db),
):

    user = get_current_demo_user(db)

    founder = get_target_founder(
        db,
        request.founder_id,
    )

    return generate_email(
        profile=user.profile,
        founder=founder,
        user_name=user.name,
        purpose=request.purpose,
        tone=request.tone,
        additional_context=(
            request.additional_context
        ),
        variant=request.variant,
    )


@router.post(
    "/drafts",
    response_model=DraftResponse,
    status_code=201,
)
def save_draft(
    request: SaveDraftRequest,
    db: Session = Depends(get_db),
):

    user = get_current_demo_user(db)

    founder = get_target_founder(
        db,
        request.founder_id,
    )

    subject = request.subject.strip()

    body = request.body.strip()

    if not subject or not body:

        raise HTTPException(
            status_code=422,
            detail="Subject and body are required.",
        )

    if "\r" in subject or "\n" in subject:

        raise HTTPException(
            status_code=422,
            detail="Subject must be a single line.",
        )

    match = calculate_match(
        user.profile,
        founder,
    )

    draft = Outreach(
        user_id=user.id,
        founder_id=founder.id,
        subject=subject,
        body=body,
        status="drafted",
        match_score=match["match_score"],
        is_test=True,
        personalisation_context={
            "purpose": request.purpose,
            "tone": request.tone,
            "match_reasons": match["match_reasons"],
            "founder_source": founder.source_url,
            "company_source": founder.startup.source_url,
        },
    )

    db.add(draft)

    db.flush()

    event = OutreachEvent(
        outreach_id=draft.id,
        event_type="draft_created",
        description="Personalised email draft created.",
        details={
            "founder_id": founder.id,
            "purpose": request.purpose,
            "tone": request.tone,
        },
    )

    db.add(event)

    db.commit()

    db.refresh(draft)

    return draft


@router.get(
    "/drafts",
    response_model=list[DraftResponse],
)
def get_drafts(
    db: Session = Depends(get_db),
):

    user = get_current_demo_user(db)

    return (
        db.query(Outreach)
        .filter(
            Outreach.user_id == user.id,
            Outreach.status == "drafted",
        )
        .order_by(
            Outreach.updated_at.desc()
        )
        .all()
    )


@router.put(
    "/drafts/{draft_id}",
    response_model=DraftResponse,
)
def update_draft(
    draft_id: int,
    request: SaveDraftRequest,
    db: Session = Depends(get_db),
):

    user = get_current_demo_user(db)

    draft = (
        db.query(Outreach)
        .filter(
            Outreach.id == draft_id,
            Outreach.user_id == user.id,
            Outreach.status == "drafted",
        )
        .first()
    )

    if not draft:

        raise HTTPException(
            status_code=404,
            detail="Draft not found.",
        )

    if draft.founder_id != request.founder_id:

        raise HTTPException(
            status_code=400,
            detail="Cannot change the draft recipient.",
        )

    subject = request.subject.strip()

    body = request.body.strip()

    if not subject or not body:

        raise HTTPException(
            status_code=422,
            detail="Subject and body are required.",
        )

    if "\r" in subject or "\n" in subject:

        raise HTTPException(
            status_code=422,
            detail="Subject must be a single line.",
        )

    draft.subject = subject

    draft.body = body

    draft.personalisation_context = {
        **(draft.personalisation_context or {}),
        "purpose": request.purpose,
        "tone": request.tone,
    }

    event = OutreachEvent(
        outreach_id=draft.id,
        event_type="draft_updated",
        description="Email draft updated.",
        details={},
    )

    db.add(event)

    db.commit()

    db.refresh(draft)

    return draft


@router.get(
    "/test-email/config",
    response_model=TestEmailConfigResponse,
)
def get_test_email_config(
    db: Session = Depends(get_db),
):

    get_current_demo_user(db)

    try:

        recipient = get_test_recipient()

    except EmailConfigurationError as error:

        return {
            "enabled": False,
            "recipient": None,
            "message": str(error),
        }

    return {
        "enabled": True,
        "recipient": recipient,
        "message": (
            "Test emails can only be sent "
            "to the configured sender address."
        ),
    }


@router.post(
    "/drafts/{draft_id}/send-test",
    response_model=TestEmailResponse,
)
def send_draft_test_email(
    draft_id: int,
    db: Session = Depends(get_db),
):

    user = get_current_demo_user(db)

    draft = (
        db.query(Outreach)
        .filter(
            Outreach.id == draft_id,
            Outreach.user_id == user.id,
        )
        .first()
    )

    if not draft:

        raise HTTPException(
            status_code=404,
            detail="Draft not found.",
        )

    if draft.status != "drafted":

        raise HTTPException(
            status_code=409,
            detail=(
                "Only unsent drafts can be "
                "submitted as test emails."
            ),
        )

    if not draft.is_test:

        raise HTTPException(
            status_code=403,
            detail="Only test outreach is permitted.",
        )

    try:

        recipient = get_test_recipient()

    except EmailConfigurationError as error:

        raise HTTPException(
            status_code=503,
            detail=str(error),
        ) from error

    subject = draft.subject

    body = draft.body

    # Claim the draft before making an external
    # SMTP request. Concurrent requests cannot
    # claim the same drafted record twice.
    #
    # "failed" is used as a conservative interim
    # state because our existing model does not
    # have a "sending" status.

    claimed = db.execute(
        update(Outreach)
        .where(
            Outreach.id == draft_id,
            Outreach.user_id == user.id,
            Outreach.status == "drafted",
            Outreach.is_test.is_(True),
        )
        .values(
            status="failed",
            recipient_email=recipient,
        )
    )

    if claimed.rowcount != 1:

        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Draft has already been processed.",
        )

    db.add(
        OutreachEvent(
            outreach_id=draft_id,
            event_type="test_send_started",
            description="Test email submission started.",
            details={
                "recipient": recipient,
            },
        )
    )

    db.commit()

    try:

        result = send_test_email(
            subject=subject,
            body=body,
        )

    except (
        EmailSendingError,
        EmailConfigurationError,
    ) as error:

        db.add(
            OutreachEvent(
                outreach_id=draft_id,
                event_type="test_send_failed",
                description=str(error),
                details={
                    "recipient": recipient,
                },
            )
        )

        db.commit()

        raise HTTPException(
            status_code=502,
            detail=str(error),
        ) from error

    draft = db.get(
        Outreach,
        draft_id,
    )

    draft.status = "test_sent"

    draft.is_test = True

    draft.recipient_email = (
        result["recipient"]
    )

    draft.sent_at = result["sent_at"]

    db.add(
        OutreachEvent(
            outreach_id=draft_id,
            event_type="test_sent",
            description=(
                "Test email accepted by SMTP server."
            ),
            details={
                "recipient": result["recipient"],
                "message_id": result["message_id"],
            },
        )
    )

    db.commit()

    return {
        "outreach_id": draft_id,

        "recipient": result["recipient"],

        "status": "test_sent",

        "message_id": result["message_id"],

        "sent_at": result["sent_at"],

        "message": (
            "Test email accepted by the SMTP server. "
            "Please check your inbox."
        ),
    }
