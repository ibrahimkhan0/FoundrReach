
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    JSON,
    ForeignKey,
    DateTime,
    UniqueConstraint,
    func,
)

from sqlalchemy.orm import relationship

from app.core.database import Base


class Founder(Base):
    __tablename__ = "founders"

    __table_args__ = (
        UniqueConstraint(
            "startup_id",
            "name",
            name="uq_founder_startup_name",
        ),
    )

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    startup_id = Column(
        Integer,
        ForeignKey("startups.id"),
        nullable=False,
        index=True,
    )

    name = Column(String(255), nullable=False)

    role = Column(String(150))

    bio = Column(Text)

    location = Column(String(150))

    photo_url = Column(String(500))

    linkedin_url = Column(String(500))

    personal_website = Column(String(500))

    education = Column(JSON, default=list)

    experience = Column(JSON, default=list)

    skills = Column(JSON, default=list)

    interests = Column(JSON, default=list)

    email = Column(String(255))

    email_status = Column(
        String(50),
        default="unknown",
    )

    email_source = Column(String(500))

    email_verified_at = Column(DateTime)

    source_url = Column(String(500), nullable=False)

    additional_sources = Column(JSON, default=list)

    last_verified_at = Column(DateTime)

    created_at = Column(
        DateTime,
        server_default=func.now(),
    )

    startup = relationship(
        "Startup",
        back_populates="founders",
    )

    outreach = relationship(
        "Outreach",
        back_populates="founder",
    )
