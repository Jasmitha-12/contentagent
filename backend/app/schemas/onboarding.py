import re
from datetime import datetime
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, field_validator

_HANDLE_PATTERN = re.compile(r"^(?!\.)(?!.*\.\.)[A-Za-z0-9._]{1,30}(?<!\.)$")
_YOUTUBE_HANDLE_PATTERN = re.compile(r"^(?![.-])[A-Za-z0-9._-]{3,30}(?<![.-])$")


class OnboardingUpdateRequest(BaseModel):
    # Step 1
    creator_name: str | None = Field(default=None, max_length=200)
    instagram_handle: str | None = Field(default=None, max_length=64)
    youtube_handle: str | None = Field(default=None, max_length=64)
    creator_description: str | None = Field(default=None, max_length=1000)
    creator_type: str | None = Field(default=None, max_length=64)
    primary_platform: str | None = Field(default=None, max_length=64)
    country: str | None = Field(default=None, max_length=80)
    timezone: str | None = Field(default=None, max_length=64)
    preferred_language: str | None = Field(default=None, max_length=64)

    @field_validator("instagram_handle")
    @classmethod
    def validate_instagram_handle(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip().lstrip("@")
        if not cleaned:
            return ""
        if not _HANDLE_PATTERN.match(cleaned):
            raise ValueError(
                "Instagram handle may contain only letters, numbers, periods, and underscores (1–30 characters, no leading/trailing or consecutive periods)."
            )
        return cleaned

    @field_validator("youtube_handle")
    @classmethod
    def validate_youtube_handle(cls, value: str | None) -> str | None:
        if value is None:
            return None
        cleaned = value.strip().lstrip("@")
        if not cleaned:
            return ""
        if not _YOUTUBE_HANDLE_PATTERN.match(cleaned):
            raise ValueError(
                "YouTube handle must be 3–30 characters using letters, numbers, periods, hyphens, or underscores (no leading/trailing periods or hyphens)."
            )
        return cleaned

    # Step 3
    primary_niche: str | None = Field(default=None, max_length=160)
    sub_niche: str | None = Field(default=None, max_length=160)
    categories: list[str] | None = None
    topics_to_cover: list[str] | None = None
    topics_to_avoid: list[str] | None = None
    already_creating_in_niche: bool | None = None
    transitioning_niche: bool | None = None
    target_transition_niche: str | None = Field(default=None, max_length=160)

    # Step 4
    target_age_group: str | None = Field(default=None, max_length=80)
    target_geography: str | None = Field(default=None, max_length=160)
    audience_language: str | None = Field(default=None, max_length=80)
    audience_interests: list[str] | None = None
    audience_problems: list[str] | None = None
    audience_expectations: str | None = None
    audience_knowledge_level: str | None = Field(default=None, max_length=64)

    # Step 5
    objectives: list[str] | None = None

    # Step 6
    content_formats: list[str] | None = None
    content_pillars: list[str] | None = None
    tone: str | None = Field(default=None, max_length=120)
    storytelling_style: str | None = Field(default=None, max_length=160)
    posting_frequency: str | None = Field(default=None, max_length=80)
    content_inspirations: str | None = Field(default=None, max_length=1000)
    production_constraints: str | None = None

    # Progress
    current_step: int | None = Field(default=None, ge=1, le=7)
    completed_steps: list[int] | None = None
    onboarding_completed: bool | None = None
    questionnaire_answers: dict[str, Any] | None = None


class CreatorProfileOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    workspace_id: UUID
    creator_name: str
    instagram_handle: str
    youtube_handle: str = ""
    creator_description: str
    creator_type: str
    primary_platform: str
    country: str
    timezone: str
    preferred_language: str
    primary_niche: str
    sub_niche: str
    categories: list[str]
    topics_to_cover: list[str]
    topics_to_avoid: list[str]
    already_creating_in_niche: bool
    transitioning_niche: bool
    target_transition_niche: str | None
    target_age_group: str
    target_geography: str
    audience_language: str
    audience_interests: list[str]
    audience_problems: list[str]
    audience_expectations: str
    audience_knowledge_level: str
    objectives: list[str]
    content_formats: list[str]
    content_pillars: list[str]
    tone: str
    storytelling_style: str
    posting_frequency: str
    content_inspirations: str
    production_constraints: str
    current_step: int
    completed_steps: list[int]
    onboarding_completed: bool
    questionnaire_answers: dict[str, Any] = Field(default_factory=dict)
    created_at: datetime
    updated_at: datetime
