from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class PersonaPayload(BaseModel):
    """Structured 14-section creator persona consumed by all downstream agents."""

    creator_identity: str = Field(min_length=2)
    primary_niche: str = Field(min_length=1)
    sub_niche: str = ""
    content_positioning: str = Field(min_length=2)
    target_audience: str = Field(min_length=2)
    language_and_communication_style: str = Field(min_length=2)
    content_pillars: list[str] = Field(default_factory=list)
    preferred_content_formats: list[str] = Field(default_factory=list)
    existing_strengths: list[str] = Field(default_factory=list)
    content_gaps: list[str] = Field(default_factory=list)
    growth_objectives: list[str] = Field(default_factory=list)
    recommended_research_categories: list[str] = Field(default_factory=list)
    topics_to_prioritize: list[str] = Field(default_factory=list)
    topics_to_avoid: list[str] = Field(default_factory=list)
    analytics_observations: list[str] = Field(default_factory=list)
    # Milestone 2 additions (optional defaults preserve backward compatibility)
    audience_pain_points: list[str] = Field(default_factory=list)
    production_preferences: str = ""
    field_sources: dict[str, str] = Field(default_factory=dict)
    needs_confirmation: list[str] = Field(default_factory=list)


class PersonaGenerateRequest(BaseModel):
    notes: str | None = Field(default=None, max_length=500)
    include_demo_analytics: bool = False


class PersonaUpdateRequest(BaseModel):
    persona_data: PersonaPayload
    notes: str | None = Field(default=None, max_length=500)


class PersonaVersionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    persona_id: UUID
    workspace_id: UUID
    version_number: int
    source: str
    model_name: str | None
    is_edited: bool
    persona_data: PersonaPayload
    analytics_context_used: dict[str, Any]
    notes: str | None
    created_at: datetime


class ActivePersonaResponse(BaseModel):
    persona_id: UUID
    active_version_id: UUID
    active_version: PersonaVersionOut
    total_versions: int
