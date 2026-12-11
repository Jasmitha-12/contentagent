"""Phase 1 initial schema with multi-tenancy, onboarding, analytics, and persona versioning.

Revision ID: 0001_phase1_initial_schema
Revises:
Create Date: 2026-12-11 00:00:00.000000
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "0001_phase1_initial_schema"
down_revision: str | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def upgrade() -> None:
    bind = op.get_bind()
    if bind.dialect.name == "postgresql":
        op.execute("CREATE EXTENSION IF NOT EXISTS vector;")

    op.create_table(
        "users",
        sa.Column("id", sa.Uuid(), primary_key=True, nullable=False),
        sa.Column("email", sa.String(255), nullable=False, unique=True),
        sa.Column("full_name", sa.String(200), nullable=False),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("is_active", sa.Boolean(), nullable=False, server_default=sa.true()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_users_email", "users", ["email"], unique=True)

    op.create_table(
        "workspaces",
        sa.Column("id", sa.Uuid(), primary_key=True, nullable=False),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("slug", sa.String(120), nullable=False, unique=True),
        sa.Column("default_currency", sa.String(3), nullable=False, server_default="INR"),
        sa.Column("timezone", sa.String(64), nullable=False, server_default="Asia/Kolkata"),
        sa.Column("demo_mode_enabled", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_workspaces_slug", "workspaces", ["slug"], unique=True)

    op.create_table(
        "workspace_members",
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
        sa.Column("role", sa.String(32), nullable=False, server_default="owner"),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("workspace_id", "user_id", name="uq_workspace_member"),
    )
    op.create_index(
        "ix_workspace_members_workspace_user",
        "workspace_members",
        ["workspace_id", "user_id"],
    )

    op.create_table(
        "audit_logs",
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
            sa.ForeignKey("users.id", ondelete="SET NULL"),
            nullable=True,
        ),
        sa.Column("action", sa.String(100), nullable=False),
        sa.Column("resource_type", sa.String(100), nullable=False),
        sa.Column("resource_id", sa.String(100), nullable=True),
        sa.Column("details", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index("ix_audit_logs_workspace_created", "audit_logs", ["workspace_id", "created_at"])

    op.create_table(
        "creator_profiles",
        sa.Column("id", sa.Uuid(), primary_key=True, nullable=False),
        sa.Column(
            "workspace_id",
            sa.Uuid(),
            sa.ForeignKey("workspaces.id", ondelete="CASCADE"),
            nullable=False,
            unique=True,
        ),
        sa.Column("creator_name", sa.String(200), nullable=False, server_default=""),
        sa.Column("creator_type", sa.String(64), nullable=False, server_default="solo_creator"),
        sa.Column("primary_platform", sa.String(64), nullable=False, server_default="instagram"),
        sa.Column("country", sa.String(80), nullable=False, server_default="India"),
        sa.Column("timezone", sa.String(64), nullable=False, server_default="Asia/Kolkata"),
        sa.Column("preferred_language", sa.String(64), nullable=False, server_default="English"),
        sa.Column("primary_niche", sa.String(160), nullable=False, server_default=""),
        sa.Column("sub_niche", sa.String(160), nullable=False, server_default=""),
        sa.Column("categories", sa.JSON(), nullable=False),
        sa.Column("topics_to_cover", sa.JSON(), nullable=False),
        sa.Column("topics_to_avoid", sa.JSON(), nullable=False),
        sa.Column(
            "already_creating_in_niche",
            sa.Boolean(),
            nullable=False,
            server_default=sa.true(),
        ),
        sa.Column("transitioning_niche", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("target_transition_niche", sa.String(160), nullable=True),
        sa.Column("target_age_group", sa.String(80), nullable=False, server_default=""),
        sa.Column("target_geography", sa.String(160), nullable=False, server_default=""),
        sa.Column("audience_language", sa.String(80), nullable=False, server_default=""),
        sa.Column("audience_interests", sa.JSON(), nullable=False),
        sa.Column("audience_problems", sa.JSON(), nullable=False),
        sa.Column("audience_expectations", sa.Text(), nullable=False, server_default=""),
        sa.Column(
            "audience_knowledge_level",
            sa.String(64),
            nullable=False,
            server_default="beginner_to_intermediate",
        ),
        sa.Column("objectives", sa.JSON(), nullable=False),
        sa.Column("content_formats", sa.JSON(), nullable=False),
        sa.Column("content_pillars", sa.JSON(), nullable=False),
        sa.Column("tone", sa.String(120), nullable=False, server_default="conversational"),
        sa.Column("storytelling_style", sa.String(160), nullable=False, server_default=""),
        sa.Column("posting_frequency", sa.String(80), nullable=False, server_default="3_per_week"),
        sa.Column("production_constraints", sa.Text(), nullable=False, server_default=""),
        sa.Column("current_step", sa.Integer(), nullable=False, server_default="1"),
        sa.Column("completed_steps", sa.JSON(), nullable=False),
        sa.Column("onboarding_completed", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "creator_personas",
        sa.Column("id", sa.Uuid(), primary_key=True, nullable=False),
        sa.Column(
            "workspace_id",
            sa.Uuid(),
            sa.ForeignKey("workspaces.id", ondelete="CASCADE"),
            nullable=False,
            unique=True,
        ),
        sa.Column("active_version_id", sa.Uuid(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "persona_versions",
        sa.Column("id", sa.Uuid(), primary_key=True, nullable=False),
        sa.Column(
            "persona_id",
            sa.Uuid(),
            sa.ForeignKey("creator_personas.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column(
            "workspace_id",
            sa.Uuid(),
            sa.ForeignKey("workspaces.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("version_number", sa.Integer(), nullable=False),
        sa.Column("source", sa.String(64), nullable=False, server_default="gemini"),
        sa.Column("model_name", sa.String(120), nullable=True),
        sa.Column("is_edited", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("persona_data", sa.JSON(), nullable=False),
        sa.Column("analytics_context_used", sa.JSON(), nullable=False),
        sa.Column("notes", sa.Text(), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint("persona_id", "version_number", name="uq_persona_version_number"),
    )
    op.create_index(
        "ix_persona_versions_workspace",
        "persona_versions",
        ["workspace_id", "version_number"],
    )

    op.create_table(
        "social_accounts",
        sa.Column("id", sa.Uuid(), primary_key=True, nullable=False),
        sa.Column(
            "workspace_id",
            sa.Uuid(),
            sa.ForeignKey("workspaces.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("provider", sa.String(40), nullable=False),
        sa.Column("external_account_id", sa.String(128), nullable=True),
        sa.Column("username", sa.String(128), nullable=True),
        sa.Column("connection_status", sa.String(40), nullable=False, server_default="disabled"),
        sa.Column("scopes", sa.JSON(), nullable=False),
        sa.Column("profile_metadata", sa.JSON(), nullable=False),
        sa.Column("last_synced_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.UniqueConstraint(
            "workspace_id", "provider", name="uq_social_account_workspace_provider"
        ),
    )

    op.create_table(
        "social_account_tokens",
        sa.Column("id", sa.Uuid(), primary_key=True, nullable=False),
        sa.Column(
            "social_account_id",
            sa.Uuid(),
            sa.ForeignKey("social_accounts.id", ondelete="CASCADE"),
            nullable=False,
            unique=True,
        ),
        sa.Column(
            "workspace_id",
            sa.Uuid(),
            sa.ForeignKey("workspaces.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("encrypted_access_token", sa.Text(), nullable=False),
        sa.Column("encrypted_refresh_token", sa.Text(), nullable=True),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
    )

    op.create_table(
        "social_analytics_entries",
        sa.Column("id", sa.Uuid(), primary_key=True, nullable=False),
        sa.Column(
            "workspace_id",
            sa.Uuid(),
            sa.ForeignKey("workspaces.id", ondelete="CASCADE"),
            nullable=False,
        ),
        sa.Column("platform", sa.String(40), nullable=False, server_default="instagram"),
        sa.Column("source_type", sa.String(32), nullable=False),
        sa.Column("is_demo", sa.Boolean(), nullable=False, server_default=sa.false()),
        sa.Column("external_post_id", sa.String(128), nullable=True),
        sa.Column("post_title", sa.String(300), nullable=False),
        sa.Column("content_type", sa.String(40), nullable=False, server_default="reel"),
        sa.Column("post_url", sa.String(500), nullable=True),
        sa.Column("published_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("observed_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("follower_count_at_observation", sa.Integer(), nullable=True),
        sa.Column("views", sa.Integer(), nullable=True),
        sa.Column("reach", sa.Integer(), nullable=True),
        sa.Column("impressions", sa.Integer(), nullable=True),
        sa.Column("likes", sa.Integer(), nullable=True),
        sa.Column("comments", sa.Integer(), nullable=True),
        sa.Column("shares", sa.Integer(), nullable=True),
        sa.Column("saves", sa.Integer(), nullable=True),
        sa.Column("engagement_rate_by_reach", sa.Float(), nullable=True),
        sa.Column("engagement_rate_by_followers", sa.Float(), nullable=True),
        sa.Column("raw_metadata", sa.JSON(), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
    )
    op.create_index(
        "ix_social_analytics_workspace_demo",
        "social_analytics_entries",
        ["workspace_id", "is_demo"],
    )
    op.create_index(
        "ix_social_analytics_workspace_published",
        "social_analytics_entries",
        ["workspace_id", "published_at"],
    )


def downgrade() -> None:
    op.drop_index("ix_social_analytics_workspace_published", table_name="social_analytics_entries")
    op.drop_index("ix_social_analytics_workspace_demo", table_name="social_analytics_entries")
    op.drop_table("social_analytics_entries")
    op.drop_table("social_account_tokens")
    op.drop_table("social_accounts")
    op.drop_index("ix_persona_versions_workspace", table_name="persona_versions")
    op.drop_table("persona_versions")
    op.drop_table("creator_personas")
    op.drop_table("creator_profiles")
    op.drop_index("ix_audit_logs_workspace_created", table_name="audit_logs")
    op.drop_table("audit_logs")
    op.drop_index("ix_workspace_members_workspace_user", table_name="workspace_members")
    op.drop_table("workspace_members")
    op.drop_index("ix_workspaces_slug", table_name="workspaces")
    op.drop_table("workspaces")
    op.drop_index("ix_users_email", table_name="users")
    op.drop_table("users")
