"""Add user preferences, reminder schedules, shared session notes and support requests."""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import postgresql

revision = "20261227_0005"
down_revision = "20261018_0004"
branch_labels = None
depends_on = None


def upgrade():
    op.create_table(
        "user_preferences",
        sa.Column(
            "user_id",
            sa.String(length=20),
            sa.ForeignKey("accounts.user_id"),
            primary_key=True,
        ),
        sa.Column(
            "language", sa.String(length=10), nullable=False, server_default="en"
        ),
        sa.Column(
            "share_journal_with_counsellor",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("false"),
        ),
        sa.Column(
            "show_in_community",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("true"),
        ),
        sa.Column(
            "anonymous_posting",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("false"),
        ),
        sa.Column(
            "ai_history_enabled",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("true"),
        ),
        sa.Column(
            "ai_tone", sa.String(length=30), nullable=False, server_default="warm"
        ),
        sa.Column(
            "ai_response_length",
            sa.String(length=20),
            nullable=False,
            server_default="balanced",
        ),
        sa.Column(
            "ai_focus_area", sa.String(length=80), nullable=False, server_default=""
        ),
        sa.Column(
            "research_opt_in",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("false"),
        ),
        sa.Column("research_consented_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint(
            "ai_tone IN ('warm', 'practical', 'reflective', 'brief')",
            name="ck_pref_ai_tone",
        ),
        sa.CheckConstraint(
            "ai_response_length IN ('concise', 'balanced', 'detailed')",
            name="ck_pref_ai_length",
        ),
    )

    op.create_table(
        "reminder_schedules",
        sa.Column("id", sa.String(length=64), primary_key=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.Column(
            "imported_data",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=False,
            server_default=sa.text("'{}'::jsonb"),
        ),
        sa.Column(
            "user_id",
            sa.String(length=20),
            sa.ForeignKey("accounts.user_id"),
            nullable=False,
        ),
        sa.Column("category", sa.String(length=40), nullable=False),
        sa.Column("label", sa.String(length=120), nullable=False),
        sa.Column("time_of_day", sa.String(length=5), nullable=False),
        sa.Column(
            "days_of_week",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=False,
            server_default=sa.text("'[]'::jsonb"),
        ),
        sa.Column(
            "enabled",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("true"),
        ),
        sa.CheckConstraint(
            "category IN ('mood', 'journal', 'medication', 'appointment', 'breathing')",
            name="ck_reminder_category",
        ),
    )
    op.create_index(
        "ix_reminders_user_created", "reminder_schedules", ["user_id", "created_at"]
    )

    op.create_table(
        "shared_session_notes",
        sa.Column("id", sa.String(length=64), primary_key=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.Column(
            "imported_data",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=False,
            server_default=sa.text("'{}'::jsonb"),
        ),
        sa.Column(
            "session_id",
            sa.String(length=20),
            sa.ForeignKey("counselling_sessions.session_id"),
            nullable=True,
        ),
        sa.Column(
            "appointment_id",
            sa.String(length=20),
            sa.ForeignKey("appointments.appointment_id"),
            nullable=True,
        ),
        sa.Column(
            "counsellor_id",
            sa.String(length=20),
            sa.ForeignKey("counsellors.user_id"),
            nullable=False,
        ),
        sa.Column(
            "user_id",
            sa.String(length=20),
            sa.ForeignKey("normal_users.user_id"),
            nullable=False,
        ),
        sa.Column("title", sa.String(length=200), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column(
            "is_shared",
            sa.Boolean(),
            nullable=False,
            server_default=sa.text("true"),
        ),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index(
        "ix_shared_notes_user_created", "shared_session_notes", ["user_id", "created_at"]
    )
    op.create_index(
        "ix_shared_notes_counsellor_created",
        "shared_session_notes",
        ["counsellor_id", "created_at"],
    )

    op.create_table(
        "support_requests",
        sa.Column("id", sa.String(length=64), primary_key=True),
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            nullable=False,
            server_default=sa.func.now(),
        ),
        sa.Column(
            "imported_data",
            postgresql.JSONB(astext_type=sa.Text()),
            nullable=False,
            server_default=sa.text("'{}'::jsonb"),
        ),
        sa.Column(
            "user_id",
            sa.String(length=20),
            sa.ForeignKey("accounts.user_id"),
            nullable=False,
        ),
        sa.Column("request_type", sa.String(length=30), nullable=False),
        sa.Column("reference_id", sa.String(length=64), nullable=True),
        sa.Column("reason", sa.Text(), nullable=False),
        sa.Column(
            "status", sa.String(length=20), nullable=False, server_default="open"
        ),
        sa.Column(
            "admin_note", sa.Text(), nullable=False, server_default=""
        ),
        sa.Column(
            "resolved_by",
            sa.String(length=20),
            sa.ForeignKey("admins.user_id"),
            nullable=True,
        ),
        sa.Column("resolved_at", sa.DateTime(timezone=True), nullable=True),
        sa.CheckConstraint(
            "request_type IN ('refund', 'account_deletion')",
            name="ck_support_request_type",
        ),
        sa.CheckConstraint(
            "status IN ('open', 'approved', 'rejected', 'resolved')",
            name="ck_support_request_status",
        ),
    )
    op.create_index(
        "ix_support_requests_user_created",
        "support_requests",
        ["user_id", "created_at"],
    )
    op.create_index(
        "ix_support_requests_status_created",
        "support_requests",
        ["status", "created_at"],
    )


def downgrade():
    op.drop_index("ix_support_requests_status_created", table_name="support_requests")
    op.drop_index("ix_support_requests_user_created", table_name="support_requests")
    op.drop_table("support_requests")
    op.drop_index("ix_shared_notes_counsellor_created", table_name="shared_session_notes")
    op.drop_index("ix_shared_notes_user_created", table_name="shared_session_notes")
    op.drop_table("shared_session_notes")
    op.drop_index("ix_reminders_user_created", table_name="reminder_schedules")
    op.drop_table("reminder_schedules")
    op.drop_table("user_preferences")
