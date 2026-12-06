
from fastapi import (
    APIRouter,
    Depends,
    HTTPException,
    Query,
)

from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db

from app.models import Founder, Startup

from app.api.profile import (
    get_demo_user,
    require_demo_mode,
)

from app.schemas.founder import FounderResponse

from app.schemas.matching import (
    FounderMatchResponse,
    MatchListResponse,
)

from app.services.matching import calculate_match


router = APIRouter(
    prefix="/matches",
    tags=["Matching"],
)


def get_saved_profile(db: Session):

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

    return user.profile


def build_match(profile, founder):

    founder_data = FounderResponse.model_validate(
        founder
    ).model_dump()

    match_data = calculate_match(
        profile,
        founder,
    )

    return FounderMatchResponse(
        **founder_data,
        **match_data,
    )


@router.get(
    "",
    response_model=MatchListResponse,
)
def get_matches(
    q: str | None = None,
    industry: str | None = None,
    startup_id: int | None = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):

    profile = get_saved_profile(db)

    query = (
        db.query(Founder)
        .join(Founder.startup)
        .options(joinedload(Founder.startup))
    )

    if q:

        search = f"%{q.strip()}%"

        query = query.filter(
            or_(
                Founder.name.ilike(search),
                Founder.role.ilike(search),
                Founder.bio.ilike(search),
                Startup.name.ilike(search),
                Startup.industry.ilike(search),
            )
        )

    if industry:

        query = query.filter(
            Startup.industry.ilike(
                f"%{industry}%"
            )
        )

    if startup_id is not None:

        query = query.filter(
            Founder.startup_id == startup_id
        )

    founders = query.all()

    matches = [
        build_match(profile, founder)
        for founder in founders
    ]

    # Rank all candidates before pagination.
    matches.sort(
        key=lambda item: (
            -item.match_score,
            -item.data_coverage,
            item.name.lower(),
            item.id,
        )
    )

    return {
        "total": len(matches),
        "items": matches[skip:skip + limit],
    }


@router.get(
    "/{founder_id}",
    response_model=FounderMatchResponse,
)
def get_founder_match(
    founder_id: int,
    db: Session = Depends(get_db),
):

    profile = get_saved_profile(db)

    founder = (
        db.query(Founder)
        .options(joinedload(Founder.startup))
        .filter(Founder.id == founder_id)
        .first()
    )

    if not founder:
        raise HTTPException(
            status_code=404,
            detail="Founder not found.",
        )

    return build_match(profile, founder)
