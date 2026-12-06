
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
