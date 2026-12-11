"""Add instagram_handle, creator_description, and content_inspirations to creator_profiles.

Revision ID: 0002_creator_identity_fields
Revises: 0001_phase1_initial_schema
Create Date: 2026-12-11 00:30:00.000000
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0002_creator_identity_fields"
down_revision: str | None = "0001_phase1_initial_schema"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    op.add_column(
        "creator_profiles",
        sa.Column("instagram_handle", sa.String(64), nullable=False, server_default=""),
    )
    op.add_column(
        "creator_profiles",
        sa.Column("creator_description", sa.Text(), nullable=False, server_default=""),
    )
    op.add_column(
        "creator_profiles",
        sa.Column("content_inspirations", sa.Text(), nullable=False, server_default=""),
    )


def downgrade() -> None:
    op.drop_column("creator_profiles", "content_inspirations")
    op.drop_column("creator_profiles", "creator_description")
    op.drop_column("creator_profiles", "instagram_handle")
