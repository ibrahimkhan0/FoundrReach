
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    ForeignKey,
    JSON,
    Boolean,
    DateTime,
    func,
)

from sqlalchemy.orm import relationship

from app.core.database import Base


class Profile(Base):
    __tablename__ = "profiles"

    id = Column(Integer, primary_key=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )

    headline = Column(String(255))

    bio = Column(Text)

    location = Column(String(150))

    university = Column(String(255))

    degree = Column(String(255))

    graduation_year = Column(Integer)

    skills = Column(JSON, default=list)

    education = Column(JSON, default=list)

    experience = Column(JSON, default=list)

    projects = Column(JSON, default=list)

    interests = Column(JSON, default=list)

    preferred_roles = Column(JSON, default=list)

    preferred_industries = Column(JSON, default=list)

    preferred_locations = Column(JSON, default=list)

    preferred_work_modes = Column(JSON, default=list)

    github_url = Column(String(500))

    linkedin_url = Column(String(500))

    portfolio_url = Column(String(500))

    resume_text = Column(Text)

    onboarding_completed = Column(
        Boolean,
        default=False,
    )

    updated_at = Column(
        DateTime,
        server_default=func.now(),
        onupdate=func.now(),
    )

    user = relationship(
        "User",
        back_populates="profile",
    )
