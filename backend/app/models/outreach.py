
from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    JSON,
    Boolean,
    DateTime,
    ForeignKey,
    CheckConstraint,
    func,
)

from sqlalchemy.orm import relationship

from app.core.database import Base


class Outreach(Base):
    __tablename__ = "outreach"

    __table_args__ = (
        CheckConstraint(
            "status IN ("
            "'saved', 'drafted', 'test_sent', "
            "'sent', 'replied', 'meeting', "
            "'failed', 'archived')",
            name="valid_outreach_status",
        ),
    )

    id = Column(
        Integer,
        primary_key=True,
        index=True,
    )

    user_id = Column(
        Integer,
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    founder_id = Column(
        Integer,
        ForeignKey("founders.id"),
        nullable=False,
        index=True,
    )

    subject = Column(String(500))

    body = Column(Text)

    status = Column(
        String(50),
        default="saved",
        nullable=False,
    )

    personalisation_context = Column(
        JSON,
        default=dict,
    )

    match_score = Column(Integer)

    is_test = Column(Boolean, default=True)

    recipient_email = Column(String(255))

    notes = Column(Text)

    follow_up_at = Column(DateTime)

    sent_at = Column(DateTime)

    replied_at = Column(DateTime)

    created_at = Column(
        DateTime,
        server_default=func.now(),
    )

    updated_at = Column(
        DateTime,
        server_default=func.now(),
        onupdate=func.now(),
    )

    user = relationship(
        "User",
        back_populates="outreach",
    )

    founder = relationship(
        "Founder",
        back_populates="outreach",
    )

    events = relationship(
        "OutreachEvent",
        back_populates="outreach",
        cascade="all, delete-orphan",
    )


class OutreachEvent(Base):
    __tablename__ = "outreach_events"

    id = Column(Integer, primary_key=True)

    outreach_id = Column(
        Integer,
        ForeignKey("outreach.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    event_type = Column(String(100), nullable=False)

    description = Column(Text)

    details = Column(JSON, default=dict)

    created_at = Column(
        DateTime,
        server_default=func.now(),
    )

    outreach = relationship(
        "Outreach",
        back_populates="events",
    )
