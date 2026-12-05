
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    JSON,
    DateTime,
    func,
)

from sqlalchemy.orm import relationship

from app.core.database import Base


class Startup(Base):
    __tablename__ = "startups"

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    name = Column(
        String(255),
        nullable=False,
        index=True,
    )

    slug = Column(
        String(255),
        unique=True,
        nullable=False,
    )

    description = Column(Text)

    website = Column(String(500))

    domain = Column(
        String(255),
        unique=True,
        index=True,
    )

    logo_url = Column(String(500))

    industry = Column(
        String(150),
        index=True,
    )

    tags = Column(JSON, default=list)

    tech_stack = Column(JSON, default=list)

    location = Column(String(150))

    country = Column(String(100), default="India")

    founded_year = Column(Integer)

    employee_range = Column(String(100))

    funding_stage = Column(String(100))

    hiring_status = Column(
        String(50),
        default="unknown",
    )

    careers_url = Column(String(500))

    source_url = Column(String(500), nullable=False)

    source_name = Column(String(150))

    last_verified_at = Column(DateTime)

    created_at = Column(
        DateTime,
        server_default=func.now(),
    )

    founders = relationship(
        "Founder",
        back_populates="startup",
        cascade="all, delete-orphan",
    )
