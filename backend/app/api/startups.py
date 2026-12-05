
from fastapi import APIRouter, Depends, HTTPException, Query

from sqlalchemy import or_
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.startup import Startup

from app.schemas.startup import (
    StartupResponse,
    StartupListResponse,
)


router = APIRouter(
    prefix="/startups",
    tags=["Startups"],
)


@router.get("", response_model=StartupListResponse)
def list_startups(
    q: str | None = None,
    industry: str | None = None,
    location: str | None = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    query = db.query(Startup)

    if q:
        search = f"%{q.strip()}%"

        query = query.filter(
            or_(
                Startup.name.ilike(search),
                Startup.description.ilike(search),
                Startup.industry.ilike(search),
            )
        )

    if industry:
        query = query.filter(
            Startup.industry.ilike(f"%{industry}%")
        )

    if location:
        query = query.filter(
            Startup.location.ilike(f"%{location}%")
        )

    total = query.count()

    startups = (
        query
        .order_by(Startup.name.asc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return {
        "total": total,
        "items": startups,
    }


@router.get("/{startup_id}", response_model=StartupResponse)
def get_startup(
    startup_id: int,
    db: Session = Depends(get_db),
):
    startup = db.query(Startup).filter(
        Startup.id == startup_id
    ).first()

    if not startup:
        raise HTTPException(
            status_code=404,
            detail="Startup not found",
        )

    return startup
