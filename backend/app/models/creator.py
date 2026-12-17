import uuid
from datetime import UTC, datetime
from typing import Any

from sqlalchemy import (
    JSON,
    Boolean,
    DateTime,
    ForeignKey,
    Index,
    Integer,
    String,
    Text,
    UniqueConstraint,
    Uuid,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


def utcnow() -> datetime:
    return datetime.now(UTC)


class CreatorProfile(Base):
    __tablename__ = "creator_profiles"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    workspace_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("workspaces.id", ondelete="CASCADE"), unique=True, nullable=False
    )

    # Step 1: Basics & Identity
    creator_name: Mapped[str] = mapped_column(String(200), default="", nullable=False)
    instagram_handle: Mapped[str] = mapped_column(String(64), default="", nullable=False)
    youtube_handle: Mapped[str] = mapped_column(String(64), default="", nullable=False)
    creator_description: Mapped[str] = mapped_column(Text, default="", nullable=False)
    creator_type: Mapped[str] = mapped_column(String(64), default="solo_creator", nullable=False)
    primary_platform: Mapped[str] = mapped_column(String(64), default="instagram", nullable=False)
    country: Mapped[str] = mapped_column(String(80), default="India", nullable=False)
    timezone: Mapped[str] = mapped_column(String(64), default="Asia/Kolkata", nullable=False)
    preferred_language: Mapped[str] = mapped_column(String(64), default="English", nullable=False)

    # Step 3: Niche
    primary_niche: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    sub_niche: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    categories: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    topics_to_cover: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    topics_to_avoid: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    already_creating_in_niche: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    transitioning_niche: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    target_transition_niche: Mapped[str | None] = mapped_column(String(160), nullable=True)

    # Step 4: Target audience
    target_age_group: Mapped[str] = mapped_column(String(80), default="", nullable=False)
    target_geography: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    audience_language: Mapped[str] = mapped_column(String(80), default="", nullable=False)
    audience_interests: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    audience_problems: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    audience_expectations: Mapped[str] = mapped_column(Text, default="", nullable=False)
    audience_knowledge_level: Mapped[str] = mapped_column(
        String(64), default="beginner_to_intermediate", nullable=False
    )

    # Step 5: Objectives
    objectives: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)

    # Step 6: Content preferences
    content_formats: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    content_pillars: Mapped[list[str]] = mapped_column(JSON, default=list, nullable=False)
    tone: Mapped[str] = mapped_column(String(120), default="conversational", nullable=False)
    storytelling_style: Mapped[str] = mapped_column(String(160), default="", nullable=False)
    posting_frequency: Mapped[str] = mapped_column(String(80), default="3_per_week", nullable=False)
    content_inspirations: Mapped[str] = mapped_column(Text, default="", nullable=False)
    production_constraints: Mapped[str] = mapped_column(Text, default="", nullable=False)

    # Onboarding state
    current_step: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    completed_steps: Mapped[list[int]] = mapped_column(JSON, default=list, nullable=False)
    onboarding_completed: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    questionnaire_answers: Mapped[dict[str, Any]] = mapped_column(JSON, default=dict, nullable=False)

    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False
    )


class CreatorPersona(Base):
    __tablename__ = "creator_personas"

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    workspace_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("workspaces.id", ondelete="CASCADE"), unique=True, nullable=False
    )
    active_version_id: Mapped[uuid.UUID | None] = mapped_column(Uuid, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, nullable=False
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False
    )


class PersonaVersion(Base):
    __tablename__ = "persona_versions"
    __table_args__ = (
        UniqueConstraint("persona_id", "version_number", name="uq_persona_version_number"),
        Index("ix_persona_versions_workspace", "workspace_id", "version_number"),
    )

    id: Mapped[uuid.UUID] = mapped_column(Uuid, primary_key=True, default=uuid.uuid4)
    persona_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("creator_personas.id", ondelete="CASCADE"), nullable=False, index=True
    )
    workspace_id: Mapped[uuid.UUID] = mapped_column(
        Uuid, ForeignKey("workspaces.id", ondelete="CASCADE"), nullable=False, index=True
    )
    version_number: Mapped[int] = mapped_column(Integer, nullable=False)
    source: Mapped[str] = mapped_column(
        String(64), default="gemini", nullable=False
    )  # gemini | deterministic_fallback | manual_edit
    model_name: Mapped[str | None] = mapped_column(String(120), nullable=True)
    is_edited: Mapped[bool] = mapped_column(Boolean, default=False, nullable=False)
    persona_data: Mapped[dict[str, Any]] = mapped_column(JSON, nullable=False)
    analytics_context_used: Mapped[dict[str, Any]] = mapped_column(
        JSON, default=dict, nullable=False
    )
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), default=utcnow, nullable=False
    )
