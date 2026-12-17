"""Add youtube_handle column to creator_profiles.

Revision ID: 0006_youtube_handle
Revises: 0005_questionnaire_answers
Create Date: 2026-12-17 21:10:00.000000
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0006_youtube_handle"
down_revision: str | None = "0005_questionnaire_answers"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "creator_profiles",
        sa.Column(
            "youtube_handle",
            sa.String(length=64),
            nullable=False,
            server_default="",
        ),
    )


def downgrade() -> None:
    op.drop_column("creator_profiles", "youtube_handle")
