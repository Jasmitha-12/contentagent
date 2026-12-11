from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class ManualAnalyticsCreate(BaseModel):
    post_title: str = Field(min_length=1, max_length=300)
    content_type: Literal["reel", "carousel", "post", "story", "video"] = "reel"
    post_url: str | None = Field(default=None, max_length=500)
    published_at: datetime | None = None
    observed_at: datetime | None = None
    follower_count_at_observation: int | None = Field(default=None, ge=0)
    views: int | None = Field(default=None, ge=0)
    reach: int | None = Field(default=None, ge=0)
    impressions: int | None = Field(default=None, ge=0)
    likes: int | None = Field(default=None, ge=0)
    comments: int | None = Field(default=None, ge=0)
    shares: int | None = Field(default=None, ge=0)
    saves: int | None = Field(default=None, ge=0)


class AnalyticsEntryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    workspace_id: UUID
    platform: str
    source_type: str
    is_demo: bool
    external_post_id: str | None
    post_title: str
    content_type: str
    post_url: str | None
    published_at: datetime | None
    observed_at: datetime
    follower_count_at_observation: int | None
    views: int | None
    reach: int | None
    impressions: int | None
    likes: int | None
    comments: int | None
    shares: int | None
    saves: int | None
    engagement_rate_by_reach: float | None
    engagement_rate_by_followers: float | None
    created_at: datetime


class CSVRowError(BaseModel):
    row_number: int
    field: str
    message: str


class CSVPreviewRow(BaseModel):
    row_number: int
    post_title: str
    content_type: str
    published_at: datetime | None
    follower_count_at_observation: int | None
    views: int | None
    reach: int | None
    impressions: int | None
    likes: int | None
    comments: int | None
    shares: int | None
    saves: int | None
    engagement_rate_by_reach: float | None
    engagement_rate_by_followers: float | None


class CSVPreviewResponse(BaseModel):
    detected_columns: list[str]
    total_rows: int
    valid_rows_count: int
    invalid_rows_count: int
    errors: list[CSVRowError]
    preview_rows: list[CSVPreviewRow]


class CSVCommitResponse(BaseModel):
    imported_count: int
    skipped_count: int
    errors: list[CSVRowError]


class EngagementFormulaDoc(BaseModel):
    by_reach: str
    by_followers: str
    missing_data_policy: str


class FormatBreakdownItem(BaseModel):
    content_type: str
    post_count: int
    avg_reach: float | None
    avg_views: float | None
    avg_engagement_rate_by_reach: float | None


class AnalyticsOverviewResponse(BaseModel):
    is_demo_mode: bool
    data_provenance: list[str]
    total_posts: int
    latest_follower_count: int | None
    total_views: int | None
    total_reach: int | None
    avg_engagement_rate_by_reach: float | None
    avg_engagement_rate_by_followers: float | None
    last_observed_at: datetime | None
    formulas: EngagementFormulaDoc
    format_breakdown: list[FormatBreakdownItem]


class IntegrationStatusOut(BaseModel):
    provider: str
    display_name: str
    status: str  # disabled | not_configured | connected | disconnected | coming_in_phase_2
    enabled: bool
    supports_csv_import: bool
    supports_manual_entry: bool
    description: str
    required_permissions: list[str]
    last_synced_at: datetime | None = None


class DemoModeToggleRequest(BaseModel):
    enabled: bool
