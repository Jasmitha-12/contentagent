"""Add interview_sessions and interview_turns tables for Gemini Live voice interviews.

Revision ID: 0004_voice_interviews
Revises: 0003_refresh_tokens
Create Date: 2026-12-16 19:00:00.000000
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0004_voice_interviews"
down_revision: str | None = "0003_refresh_tokens"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.create_table(
        "interview_sessions",
        sa.Column("id", sa.Uuid(), primary_key=True, nullable=False),
        sa.Column(
            "workspace_id",
            sa.Uuid(),
            sa.ForeignKey("workspaces.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "user_id",
            sa.Uuid(),
            sa.ForeignKey("users.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("status", sa.String(32), nullable=False, server_default="active"),
        sa.Column("model_name", sa.String(160), nullable=True),
        sa.Column("typed_details", sa.JSON(), nullable=False),
        sa.Column("structured_summary", sa.JSON(), nullable=False),
        sa.Column(
            "persona_version_id",
            sa.Uuid(),
            sa.ForeignKey("persona_versions.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("completed_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_interview_sessions_workspace_id", "interview_sessions", ["workspace_id"])
    op.create_index("ix_interview_sessions_user_id", "interview_sessions", ["user_id"])
    op.create_index(
        "ix_interview_sessions_workspace_created",
        "interview_sessions",
        ["workspace_id", "created_at"],
    )

    op.create_table(
        "interview_turns",
        sa.Column("id", sa.Uuid(), primary_key=True, nullable=False),
        sa.Column(
            "session_id",
            sa.Uuid(),
            sa.ForeignKey("interview_sessions.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "workspace_id",
            sa.Uuid(),
            sa.ForeignKey("workspaces.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("sequence_number", sa.Integer(), nullable=False),
        sa.Column("role", sa.String(24), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("modality", sa.String(16), nullable=False, server_default="audio"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_interview_turns_session_id", "interview_turns", ["session_id"])
    op.create_index("ix_interview_turns_workspace_id", "interview_turns", ["workspace_id"])
    op.create_index(
        "ix_interview_turns_session_seq",
        "interview_turns",
        ["session_id", "sequence_number"],
    )


def downgrade() -> None:
    op.drop_index("ix_interview_turns_session_seq", table_name="interview_turns")
    op.drop_index("ix_interview_turns_workspace_id", table_name="interview_turns")
    op.drop_index("ix_interview_turns_session_id", table_name="interview_turns")
    op.drop_table("interview_turns")

    op.drop_index("ix_interview_sessions_workspace_created", table_name="interview_sessions")
    op.drop_index("ix_interview_sessions_user_id", table_name="interview_sessions")
    op.drop_index("ix_interview_sessions_workspace_id", table_name="interview_sessions")
    op.drop_table("interview_sessions")
