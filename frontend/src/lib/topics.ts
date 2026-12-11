import type {
  ActivePersonaResponse,
  AnalyticsOverview,
  CreatorProfile,
} from "@/types/api";

export interface TopicOpportunity {
  rank: 1 | 2 | 3;
  topic: string;
  relevance: string;
  evidenceSummary: string;
  audienceConnection: string;
  suggestedAngle: string;
  evidenceStatus:
    | "preliminary_onboarding"
    | "preliminary_with_analytics"
    | "synthetic_demo_context";
  evidenceLabel: string;
}

/**
 * Deterministically derives the Top 3 Content Topics from persisted Creator Persona,
 * Creator Profile, and measured Analytics Overview.
 *
 * Honesty rules:
 * - Never fabricates live trends, search volume, or viral percentages.
 * - Explicitly distinguishes onboarding-only suggestions from suggestions informed
 *   by measured CSV/manual analytics or synthetic Demo Mode.
 */
export function deriveTopThreeTopics(
  profile: CreatorProfile | null,
  persona: ActivePersonaResponse | null,
  analytics: AnalyticsOverview | null
): TopicOpportunity[] {
  const p = persona?.active_version.persona_data;
  if (!p && !profile) {
    return [];
  }

  const rawCandidates = [
    ...(p?.topics_to_prioritize ?? []),
    ...(p?.content_pillars ?? []),
    ...(p?.recommended_research_categories ?? []),
    ...(profile?.topics_to_cover ?? []),
    ...(profile?.categories ?? []),
    profile?.sub_niche ?? "",
    profile?.primary_niche ?? "",
  ]
    .map((item) => item.trim())
    .filter(Boolean);

  const uniqueTopics: string[] = [];
  const seen = new Set<string>();
  for (const item of rawCandidates) {
    const key = item.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      uniqueTopics.push(item);
    }
    if (uniqueTopics.length === 3) break;
  }

  if (uniqueTopics.length === 0) {
    return [];
  }

  const hasAnalytics = (analytics?.total_posts ?? 0) > 0;
  const isDemo = Boolean(analytics?.is_demo_mode);
  const topFormat =
    analytics?.format_breakdown && analytics.format_breakdown.length > 0
      ? [...analytics.format_breakdown].sort(
          (a, b) =>
            (b.avg_engagement_rate_by_reach ?? -1) -
            (a.avg_engagement_rate_by_reach ?? -1)
        )[0]
      : null;

  const preferredFormats = p?.preferred_content_formats?.length
    ? p.preferred_content_formats
    : profile?.content_formats ?? [];
  const primaryFormat = topFormat?.content_type
    ? topFormat.content_type
    : preferredFormats[0] || "Short-form video";

  const audienceText =
    p?.target_audience ||
    [profile?.target_age_group, profile?.target_geography]
      .filter(Boolean)
      .join(" · ") ||
    "Your defined target audience";

  const nicheText =
    [p?.primary_niche || profile?.primary_niche, p?.sub_niche || profile?.sub_niche]
      .filter(Boolean)
      .join(" / ") || "your core niche";

  const toneText = profile?.tone || "conversational";

  const evidenceStatus: TopicOpportunity["evidenceStatus"] = isDemo
    ? "synthetic_demo_context"
    : hasAnalytics
      ? "preliminary_with_analytics"
      : "preliminary_onboarding";

  const evidenceLabel = isDemo
    ? "Preliminary · Synthetic Demo Context"
    : hasAnalytics
      ? "Preliminary · Onboarding + Measured Analytics"
      : "Preliminary · Onboarding Context Only";

  const evidenceSummary = isDemo
    ? `Derived from Persona v${persona?.active_version.version_number ?? 1} and ${analytics?.total_posts ?? 0} synthetic demo posts (not live trend data). Import your real Instagram CSV to ground this in actual performance.`
    : hasAnalytics
      ? `Grounded in Persona v${persona?.active_version.version_number ?? 1} and ${analytics?.total_posts ?? 0} recorded posts (${analytics?.data_provenance.join(", ")}).${
          topFormat?.avg_engagement_rate_by_reach != null
            ? ` Your ${topFormat.content_type} posts currently average ${topFormat.avg_engagement_rate_by_reach}% engagement rate by reach.`
            : ""
        } Live cross-platform trend research arrives in Phase 2.`
      : `Derived strictly from your onboarding profile and Persona v${persona?.active_version.version_number ?? 1}. No Instagram analytics have been imported yet — add CSV or manual records to refine format and topic prioritization.`;

  const angleTemplates = [
    (topic: string) =>
      `Open with a concrete audience problem around ${topic}, walk through one clear real-world example in a ${toneText} ${primaryFormat}, and end with a single practical takeaway.`,
    (topic: string) =>
      `Create a myth-vs-reality breakdown on ${topic} tailored to ${nicheText}, contrasting common surface advice with what actually works in practice.`,
    (topic: string) =>
      `Build a repeatable step-by-step mini-series on ${topic} structured as a ${preferredFormats[1] || primaryFormat} that invites direct audience questions for follow-ups.`,
  ];

  return uniqueTopics.map((topic, index) => ({
    rank: (index + 1) as 1 | 2 | 3,
    topic,
    relevance: `Directly aligns with your ${nicheText} positioning and prioritized content pillars in Persona v${persona?.active_version.version_number ?? 1}.`,
    evidenceSummary,
    audienceConnection: audienceText,
    suggestedAngle: angleTemplates[index](topic),
    evidenceStatus,
    evidenceLabel,
  }));
}
