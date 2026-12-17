"""Add questionnaire_answers JSON column to creator_profiles for flashcard onboarding persistence.

Revision ID: 0005_questionnaire_answers
Revises: 0004_voice_interviews
Create Date: 2026-12-16 20:30:00.000000
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0005_questionnaire_answers"
down_revision: str | None = "0004_voice_interviews"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "creator_profiles",
        sa.Column(
            "questionnaire_answers",
            sa.JSON(),
            nullable=False,
            server_default="{}",
        ),
    )


def downgrade() -> None:
    op.drop_column("creator_profiles", "questionnaire_answers")
