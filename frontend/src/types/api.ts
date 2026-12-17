export interface User {
  id: string;
  email: string;
  full_name: string;
  is_active: boolean;
  created_at: string;
}

export interface Workspace {
  id: string;
  name: string;
  slug: string;
  default_currency: string;
  timezone: string;
  demo_mode_enabled: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
  workspace: Workspace;
}

export interface MeResponse {
  user: User;
  workspace: Workspace;
  role: string;
}

export interface CreatorProfile {
  id: string;
  workspace_id: string;
  creator_name: string;
  instagram_handle: string;
  youtube_handle?: string;
  creator_description: string;
  creator_type: string;
  primary_platform: string;
  country: string;
  timezone: string;
  preferred_language: string;
  primary_niche: string;
  sub_niche: string;
  categories: string[];
  topics_to_cover: string[];
  topics_to_avoid: string[];
  already_creating_in_niche: boolean;
  transitioning_niche: boolean;
  target_transition_niche: string | null;
  target_age_group: string;
  target_geography: string;
  audience_language: string;
  audience_interests: string[];
  audience_problems: string[];
  audience_expectations: string;
  audience_knowledge_level: string;
  objectives: string[];
  content_formats: string[];
  content_pillars: string[];
  tone: string;
  storytelling_style: string;
  posting_frequency: string;
  content_inspirations: string;
  production_constraints: string;
  current_step: number;
  completed_steps: number[];
  onboarding_completed: boolean;
  questionnaire_answers?: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export interface AnalyticsEntry {
  id: string;
  workspace_id: string;
  platform: string;
  source_type: string;
  is_demo: boolean;
  external_post_id: string | null;
  post_title: string;
  content_type: "reel" | "carousel" | "post" | "story" | "video";
  post_url: string | null;
  published_at: string | null;
  observed_at: string;
  follower_count_at_observation: number | null;
  views: number | null;
  reach: number | null;
  impressions: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saves: number | null;
  engagement_rate_by_reach: number | null;
  engagement_rate_by_followers: number | null;
  created_at: string;
}

export interface CSVRowError {
  row_number: number;
  field: string;
  message: string;
}

export interface CSVPreviewRow {
  row_number: number;
  post_title: string;
  content_type: string;
  published_at: string | null;
  follower_count_at_observation: number | null;
  views: number | null;
  reach: number | null;
  impressions: number | null;
  likes: number | null;
  comments: number | null;
  shares: number | null;
  saves: number | null;
  engagement_rate_by_reach: number | null;
  engagement_rate_by_followers: number | null;
}

export interface CSVPreviewResponse {
  detected_columns: string[];
  total_rows: number;
  valid_rows_count: number;
  invalid_rows_count: number;
  errors: CSVRowError[];
  preview_rows: CSVPreviewRow[];
}

export interface CSVCommitResponse {
  imported_count: number;
  skipped_count: number;
  errors: CSVRowError[];
}

export interface FormatBreakdownItem {
  content_type: string;
  post_count: number;
  avg_reach: number | null;
  avg_views: number | null;
  avg_engagement_rate_by_reach: number | null;
}

export interface AnalyticsOverview {
  is_demo_mode: boolean;
  data_provenance: string[];
  total_posts: number;
  latest_follower_count: number | null;
  total_views: number | null;
  total_reach: number | null;
  avg_engagement_rate_by_reach: number | null;
  avg_engagement_rate_by_followers: number | null;
  last_observed_at: string | null;
  formulas: {
    by_reach: string;
    by_followers: string;
    missing_data_policy: string;
  };
  format_breakdown: FormatBreakdownItem[];
}

export interface IntegrationStatus {
  provider: string;
  display_name: string;
  status: string;
  enabled: boolean;
  supports_csv_import: boolean;
  supports_manual_entry: boolean;
  description: string;
  required_permissions: string[];
  last_synced_at: string | null;
}

export interface PersonaPayload {
  creator_identity: string;
  primary_niche: string;
  sub_niche: string;
  content_positioning: string;
  target_audience: string;
  language_and_communication_style: string;
  content_pillars: string[];
  preferred_content_formats: string[];
  existing_strengths: string[];
  content_gaps: string[];
  growth_objectives: string[];
  recommended_research_categories: string[];
  topics_to_prioritize: string[];
  topics_to_avoid: string[];
  analytics_observations: string[];
  audience_pain_points?: string[];
  production_preferences?: string;
  field_sources?: Record<string, string>;
  needs_confirmation?: string[];
}

export interface TypedCreatorDetails {
  full_name: string;
  instagram_handle: string;
  primary_niche: string;
  sub_niche: string;
  target_audience: string;
  country: string;
  primary_language: string;
  production_style: string;
}

export interface InterviewConfigResponse {
  gemini_live_configured: boolean;
  model_name: string | null;
  message: string;
}

export interface InterviewTurn {
  id: string;
  session_id: string;
  sequence_number: number;
  role: "user" | "assistant" | "system";
  content: string;
  modality: "audio" | "text";
  created_at: string;
}

export interface InterviewSessionDetail {
  id: string;
  workspace_id: string;
  user_id: string;
  status: string;
  model_name: string | null;
  typed_details: TypedCreatorDetails;
  structured_summary: Record<string, unknown>;
  persona_version_id: string | null;
  started_at: string;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
  turns: InterviewTurn[];
  gemini_live_configured: boolean;
  gemini_live_model: string | null;
}

export interface InterviewCompleteResponse {
  session: InterviewSessionDetail;
  persona: ActivePersonaResponse | null;
}

export interface PersonaVersion {
  id: string;
  persona_id: string;
  workspace_id: string;
  version_number: number;
  source: string;
  model_name: string | null;
  is_edited: boolean;
  persona_data: PersonaPayload;
  analytics_context_used: Record<string, unknown>;
  notes: string | null;
  created_at: string;
}

export interface ActivePersonaResponse {
  persona_id: string;
  active_version_id: string;
  active_version: PersonaVersion;
  total_versions: number;
}
