
from contextlib import asynccontextmanager

from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy import text
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import init_db, get_db

from app.api import startups, founders, profile, matching

from app.api import (
    startups,
    founders,
    profile,
    matching,
    outreach,
    contact,
)
@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    print("FoundrReach database initialized.")
    yield


app = FastAPI(
    title=f"{settings.APP_NAME} API",
    description=(
        "Intelligent startup discovery "
        "and personalised founder outreach."
    ),
    version="0.1.0",
    lifespan=lifespan,
)


app.add_middleware(
    CORSMiddleware,
    allow_origins=list({
        settings.FRONTEND_URL,
        "http://127.0.0.1:5173",
    }),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


app.include_router(
    startups.router,
    prefix="/api",
)

app.include_router(
    founders.router,
    prefix="/api",
)

app.include_router(
    profile.router,
    prefix="/api",
)

app.include_router(
    matching.router,
    prefix="/api",
)

app.include_router(
    outreach.router,
    prefix="/api",
)

app.include_router(
    contact.router,
    prefix="/api",
)

@app.get("/")
def root():
    return {
        "message": f"Welcome to {settings.APP_NAME}",
        "version": "0.1.0",
        "demo_mode": settings.DEMO_MODE,
    }


@app.get("/api/health")
def health_check(db: Session = Depends(get_db)):
    db.execute(text("SELECT 1"))

    return {
        "status": "healthy",
        "service": settings.APP_NAME,
        "database": "connected",
        "demo_mode": settings.DEMO_MODE,
    }
