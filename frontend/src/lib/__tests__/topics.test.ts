import { describe, expect, it } from "vitest";
import { deriveTopThreeTopics } from "../topics";
import type { ActivePersonaResponse, AnalyticsOverview, CreatorProfile } from "@/types/api";

const baseProfile: CreatorProfile = {
  id: "p1",
  workspace_id: "w1",
  creator_name: "Meera",
  instagram_handle: "meerastudio",
  creator_description: "Editorial tech & design creator",
  creator_type: "solo_creator",
  primary_platform: "instagram",
  country: "India",
  timezone: "Asia/Kolkata",
  preferred_language: "English",
  primary_niche: "Technology",
  sub_niche: "Design & AI workflows",
  categories: ["Technology", "Education"],
  topics_to_cover: ["Minimalist AI setups", "Creative direction", "Desk ergonomics"],
  topics_to_avoid: ["Hype"],
  already_creating_in_niche: true,
  transitioning_niche: false,
  target_transition_niche: null,
  target_age_group: "25–34",
  target_geography: "India",
  audience_language: "English",
  audience_interests: ["Design"],
  audience_problems: [],
  audience_expectations: "Practical demos",
  audience_knowledge_level: "intermediate",
  objectives: ["Build a personal brand"],
  content_formats: ["Reels", "Carousels"],
  content_pillars: ["Workflows", "Gear"],
  tone: "Warm & editorial",
  storytelling_style: "Calm visual pacing",
  posting_frequency: "3_per_week",
  content_inspirations: "",
  production_constraints: "",
  current_step: 7,
  completed_steps: [1, 2, 3, 4, 5, 6, 7],
  onboarding_completed: true,
  created_at: "2026-12-11T00:00:00Z",
  updated_at: "2026-12-11T00:00:00Z",
};

const basePersona: ActivePersonaResponse = {
  persona_id: "per1",
  active_version_id: "v1",
  total_versions: 1,
  active_version: {
    id: "v1",
    persona_id: "per1",
    workspace_id: "w1",
    version_number: 1,
    source: "deterministic_fallback",
    model_name: "deterministic-rule-v1",
    is_edited: false,
    analytics_context_used: {},
    notes: null,
    created_at: "2026-12-11T00:00:00Z",
    persona_data: {
      creator_identity: "Meera — Technology creator",
      primary_niche: "Technology",
      sub_niche: "Design & AI workflows",
      content_positioning: "Calm, practical breakdowns.",
      target_audience: "25–34 creative professionals in India",
      language_and_communication_style: "Warm & editorial English",
      content_pillars: ["Workflows", "Gear"],
      preferred_content_formats: ["Reels", "Carousels"],
      existing_strengths: ["Clear demos"],
      content_gaps: [],
      growth_objectives: ["Build a personal brand"],
      recommended_research_categories: ["Technology"],
      topics_to_prioritize: ["Minimalist AI setups", "Creative direction", "Desk ergonomics"],
      topics_to_avoid: ["Hype"],
      analytics_observations: [],
    },
  },
};

describe("deriveTopThreeTopics", () => {
  it("labels onboarding-only results as preliminary without fabricating analytics", () => {
    const topics = deriveTopThreeTopics(baseProfile, basePersona, null);
    expect(topics).toHaveLength(3);
    expect(topics[0].topic).toBe("Minimalist AI setups");
    expect(topics[0].evidenceStatus).toBe("preliminary_onboarding");
    expect(topics[0].evidenceLabel).toContain("Onboarding Context Only");
  });

  it("incorporates measured analytics provenance when real posts exist", () => {
    const analytics: AnalyticsOverview = {
      is_demo_mode: false,
      data_provenance: ["csv_import"],
      total_posts: 8,
      latest_follower_count: 15000,
      total_views: 90000,
      total_reach: 70000,
      avg_engagement_rate_by_reach: 7.4,
      avg_engagement_rate_by_followers: 4.1,
      last_observed_at: "2026-12-11T00:00:00Z",
      formulas: { by_reach: "", by_followers: "", missing_data_policy: "" },
      format_breakdown: [
        {
          content_type: "reel",
          post_count: 8,
          avg_reach: 8750,
          avg_views: 11250,
          avg_engagement_rate_by_reach: 7.4,
        },
      ],
    };
    const topics = deriveTopThreeTopics(baseProfile, basePersona, analytics);
    expect(topics[0].evidenceStatus).toBe("preliminary_with_analytics");
    expect(topics[0].evidenceSummary).toContain("7.4%");
  });

  it("clearly badges synthetic demo mode", () => {
    const demoAnalytics: AnalyticsOverview = {
      is_demo_mode: true,
      data_provenance: ["demo"],
      total_posts: 5,
      latest_follower_count: 50000,
      total_views: 200000,
      total_reach: 150000,
      avg_engagement_rate_by_reach: 11.2,
      avg_engagement_rate_by_followers: 6.0,
      last_observed_at: "2026-12-11T00:00:00Z",
      formulas: { by_reach: "", by_followers: "", missing_data_policy: "" },
      format_breakdown: [],
    };
    const topics = deriveTopThreeTopics(baseProfile, basePersona, demoAnalytics);
    expect(topics[0].evidenceStatus).toBe("synthetic_demo_context");
    expect(topics[0].evidenceLabel).toContain("Synthetic Demo");
  });
});
