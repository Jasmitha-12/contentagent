from datetime import datetime
from typing import Any, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.schemas.persona import ActivePersonaResponse


class TypedCreatorDetails(BaseModel):
    full_name: str = Field(default="", max_length=200)
    instagram_handle: str = Field(default="", max_length=64)
    primary_niche: str = Field(default="", max_length=160)
    sub_niche: str = Field(default="", max_length=160)
    target_audience: str = Field(default="", max_length=300)
    country: str = Field(default="India", max_length=80)
    primary_language: str = Field(default="English", max_length=64)
    production_style: str = Field(default="", max_length=200)


class InterviewConfigResponse(BaseModel):
    gemini_live_configured: bool
    model_name: str | None = None
    message: str


class InterviewCreateRequest(BaseModel):
    typed_details: TypedCreatorDetails | None = None


class InterviewDetailsUpdateRequest(BaseModel):
    typed_details: TypedCreatorDetails


class InterviewTurnCreateRequest(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=8000)
    modality: Literal["audio", "text"] = "text"


class InterviewCompleteRequest(BaseModel):
    typed_details: TypedCreatorDetails | None = None
    generate_persona: bool = True
    notes: str | None = Field(default=None, max_length=500)


class InterviewTurnOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    session_id: UUID
    sequence_number: int
    role: str
    content: str
    modality: str
    created_at: datetime


class InterviewSessionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    workspace_id: UUID
    user_id: UUID
    status: str
    model_name: str | None
    typed_details: dict[str, Any]
    structured_summary: dict[str, Any]
    persona_version_id: UUID | None
    started_at: datetime
    completed_at: datetime | None
    created_at: datetime
    updated_at: datetime


class InterviewSessionDetailOut(InterviewSessionOut):
    turns: list[InterviewTurnOut] = Field(default_factory=list)
    gemini_live_configured: bool = False
    gemini_live_model: str | None = None


class InterviewCompleteResponse(BaseModel):
    session: InterviewSessionDetailOut
    persona: ActivePersonaResponse | None = None
