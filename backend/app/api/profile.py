
import secrets

from fastapi import (
    APIRouter,
    Depends,
    File,
    HTTPException,
    UploadFile,
)

from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db

from app.models import User, Profile

from app.schemas.profile import (
    ProfileUpdate,
    ProfileResponse,
    ResumeParseResponse,
)

from app.services.resume_parser import parse_resume


router = APIRouter(
    prefix="/profile",
    tags=["Profile"],
)

DEMO_EMAIL = "demo@foundrreach.invalid"

MAX_FILE_SIZE = 5 * 1024 * 1024


def require_demo_mode():
    if not settings.DEMO_MODE:
        raise HTTPException(
            status_code=403,
            detail="Local demo mode is disabled.",
        )


def get_demo_user(db: Session):
    return (
        db.query(User)
        .filter(User.email == DEMO_EMAIL)
        .first()
    )


def serialize_profile(
    user: User,
    profile: Profile,
):
    fields = {}

    for key in ProfileUpdate.model_fields:
        if key == "name":
            fields[key] = user.name
        else:
            value = getattr(profile, key)

            default = ProfileUpdate.model_fields[key]

            fields[key] = (
                value
                if value is not None
                else default.get_default(
                    call_default_factory=True
                )
            )

    return ProfileResponse(
        **fields,
        id=profile.id,
        user_id=user.id,
        onboarding_completed=bool(
            profile.onboarding_completed
        ),
    )


@router.post(
    "/parse-resume",
    response_model=ResumeParseResponse,
)
def upload_resume(
    file: UploadFile = File(...),
):
    require_demo_mode()

    filename = file.filename or ""

    if not filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=400,
            detail="Only PDF resumes are supported.",
        )

    try:
        content = file.file.read(MAX_FILE_SIZE + 1)

        if len(content) > MAX_FILE_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Resume must be smaller than 5 MB.",
            )

        if not content.startswith(b"%PDF-"):
            raise HTTPException(
                status_code=400,
                detail="Invalid PDF file.",
            )

        return parse_resume(content)

    except HTTPException:
        raise

    except ValueError as error:
        raise HTTPException(
            status_code=422,
            detail=str(error),
        ) from error

    except Exception as error:
        raise HTTPException(
            status_code=422,
            detail="Could not read the uploaded PDF.",
        ) from error

    finally:
        file.file.close()


@router.get(
    "",
    response_model=ProfileResponse | None,
)
def get_profile(
    db: Session = Depends(get_db),
):
    require_demo_mode()

    user = get_demo_user(db)

    if not user or not user.profile:
        return None

    return serialize_profile(
        user,
        user.profile,
    )


@router.put(
    "",
    response_model=ProfileResponse,
)
def update_profile(
    data: ProfileUpdate,
    db: Session = Depends(get_db),
):
    require_demo_mode()

    if not data.name.strip():
        raise HTTPException(
            status_code=422,
            detail="Name cannot be empty.",
        )

    user = get_demo_user(db)

    if not user:
        user = User(
            name=data.name.strip(),
            email=DEMO_EMAIL,
            password_hash=(
                "disabled:"
                + secrets.token_hex(32)
            ),
            is_active=False,
        )

        db.add(user)
        db.flush()

    user.name = data.name.strip()

    profile = user.profile

    if not profile:
        profile = Profile(user_id=user.id)
        db.add(profile)

    values = data.model_dump(
        exclude={"name"}
    )

    for key, value in values.items():

        if isinstance(value, list):
            value = list(dict.fromkeys(
                item.strip()
                for item in value
                if item.strip()
            ))

        elif isinstance(value, str):
            value = value.strip()

        setattr(profile, key, value)

    profile.onboarding_completed = True

    db.commit()
    db.refresh(profile)

    return serialize_profile(
        user,
        profile,
    )
