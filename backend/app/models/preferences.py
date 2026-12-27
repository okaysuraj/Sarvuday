"""In-app preferences, reminder schedules, shared session notes and support requests."""

from sqlalchemy import (
    Boolean,
    CheckConstraint,
    Column,
    DateTime,
    ForeignKey,
    Index,
    String,
    Text,
    text,
)
from sqlalchemy.dialects.postgresql import JSONB

from app.database.postgres import Base
from app.models.records import RecordMixin


class UserPreference(Base):
    __tablename__ = "user_preferences"
    __table_args__ = (
        CheckConstraint(
            "ai_tone IN ('warm', 'practical', 'reflective', 'brief')",
            name="ck_pref_ai_tone",
        ),
        CheckConstraint(
            "ai_response_length IN ('concise', 'balanced', 'detailed')",
            name="ck_pref_ai_length",
        ),
    )

    user_id = Column(String(20), ForeignKey("accounts.user_id"), primary_key=True)
    language = Column(String(10), nullable=False, default="en", server_default="en")
    share_journal_with_counsellor = Column(
        Boolean, nullable=False, default=False, server_default=text("false")
    )
    show_in_community = Column(
        Boolean, nullable=False, default=True, server_default=text("true")
    )
    anonymous_posting = Column(
        Boolean, nullable=False, default=False, server_default=text("false")
    )
    ai_history_enabled = Column(
        Boolean, nullable=False, default=True, server_default=text("true")
    )
    ai_tone = Column(String(30), nullable=False, default="warm", server_default="warm")
    ai_response_length = Column(
        String(20), nullable=False, default="balanced", server_default="balanced"
    )
    ai_focus_area = Column(String(80), nullable=False, default="", server_default="")
    research_opt_in = Column(
        Boolean, nullable=False, default=False, server_default=text("false")
    )
    research_consented_at = Column(DateTime(timezone=True), nullable=True)
    updated_at = Column(DateTime(timezone=True), nullable=True)


class ReminderSchedule(RecordMixin, Base):
    __tablename__ = "reminder_schedules"
    __table_args__ = (
        Index("ix_reminders_user_created", "user_id", "created_at"),
        CheckConstraint(
            "category IN ('mood', 'journal', 'medication', 'appointment', 'breathing')",
            name="ck_reminder_category",
        ),
    )

    user_id = Column(String(20), ForeignKey("accounts.user_id"), nullable=False)
    category = Column(String(40), nullable=False, default="mood")
    label = Column(String(120), nullable=False)
    time_of_day = Column(String(5), nullable=False)
    days_of_week = Column(JSONB, nullable=False, default=list)
    enabled = Column(Boolean, nullable=False, default=True, server_default=text("true"))


class SharedSessionNote(RecordMixin, Base):
    __tablename__ = "shared_session_notes"
    __table_args__ = (
        Index("ix_shared_notes_user_created", "user_id", "created_at"),
        Index("ix_shared_notes_counsellor_created", "counsellor_id", "created_at"),
    )

    session_id = Column(
        String(20), ForeignKey("counselling_sessions.session_id"), nullable=True
    )
    appointment_id = Column(
        String(20), ForeignKey("appointments.appointment_id"), nullable=True
    )
    counsellor_id = Column(
        String(20), ForeignKey("counsellors.user_id"), nullable=False
    )
    user_id = Column(String(20), ForeignKey("normal_users.user_id"), nullable=False)
    title = Column(String(200), nullable=False)
    content = Column(Text, nullable=False)
    is_shared = Column(Boolean, nullable=False, default=True, server_default=text("true"))
    updated_at = Column(DateTime(timezone=True), nullable=True)


class SupportRequest(RecordMixin, Base):
    __tablename__ = "support_requests"
    __table_args__ = (
        Index("ix_support_requests_user_created", "user_id", "created_at"),
        Index("ix_support_requests_status_created", "status", "created_at"),
        CheckConstraint(
            "request_type IN ('refund', 'account_deletion')",
            name="ck_support_request_type",
        ),
        CheckConstraint(
            "status IN ('open', 'approved', 'rejected', 'resolved')",
            name="ck_support_request_status",
        ),
    )

    user_id = Column(String(20), ForeignKey("accounts.user_id"), nullable=False)
    request_type = Column(String(30), nullable=False)
    reference_id = Column(String(64), nullable=True)
    reason = Column(Text, nullable=False)
    status = Column(String(20), nullable=False, default="open", server_default="open")
    admin_note = Column(Text, nullable=False, default="", server_default="")
    resolved_by = Column(String(20), ForeignKey("admins.user_id"), nullable=True)
    resolved_at = Column(DateTime(timezone=True), nullable=True)
