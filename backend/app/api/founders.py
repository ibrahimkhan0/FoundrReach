
from fastapi import APIRouter, Depends, HTTPException, Query

from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from app.core.database import get_db

from app.models.founder import Founder
from app.models.startup import Startup

from app.schemas.founder import (
    FounderResponse,
    FounderListResponse,
)


router = APIRouter(
    prefix="/founders",
    tags=["Founders"],
)


@router.get("", response_model=FounderListResponse)
def list_founders(
    q: str | None = None,
    industry: str | None = None,
    startup_id: int | None = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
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
            )
        )

    if industry:
        query = query.filter(
            Startup.industry.ilike(f"%{industry}%")
        )

    if startup_id is not None:
        query = query.filter(
            Founder.startup_id == startup_id
        )

    total = query.count()

    founders = (
        query
        .order_by(Founder.name.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "total": total,
        "items": founders,
    }


@router.get("/{founder_id}", response_model=FounderResponse)
def get_founder(
    founder_id: int,
    db: Session = Depends(get_db),
):
    founder = (
        db.query(Founder)
        .options(joinedload(Founder.startup))
        .filter(Founder.id == founder_id)
        .first()
    )

    if not founder:
        raise HTTPException(
            status_code=404,
            detail="Founder not found",
        )

    return founder
