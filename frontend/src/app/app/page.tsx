"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, BarChart3, FileSpreadsheet, Info, UserCheck } from "lucide-react";
import { TopicOpportunityCard } from "@/components/dashboard/TopicOpportunityCard";
import {
  AnimatedPodcaster,
  AnimatedStarburst,
  AnimatedWriter,
} from "@/components/studio/LivingCreatorElements";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { deriveTopThreeTopics } from "@/lib/topics";
import type {
  ActivePersonaResponse,
  AnalyticsOverview,
  CreatorProfile,
} from "@/types/api";

export default function CreatorIntelligenceDashboardPage() {
  const { user, workspace } = useAuth();
  const [profile, setProfile] = useState<CreatorProfile | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [persona, setPersona] = useState<ActivePersonaResponse | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [prof, ov] = await Promise.all([
          api.getOnboarding(),
          api.getAnalyticsOverview(),
        ]);
        if (!active) return;
        setProfile(prof);
        setAnalytics(ov);
        try {
          const p = await api.getPersona();
          if (active) setPersona(p);
        } catch {
          if (active) setPersona(null);
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, [workspace?.demo_mode_enabled]);

  const topTopics = useMemo(
    () => deriveTopThreeTopics(profile, persona, analytics),
    [profile, persona, analytics]
  );

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-32 animate-pulse rounded-2xl bg-paper-card" />
        <div className="grid gap-6 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div key={n} className="h-72 animate-pulse rounded-2xl bg-paper-card" />
          ))}
        </div>
      </div>
    );
  }

  const creatorDisplayName = profile?.creator_name || user?.full_name || "Creator";

  return (
    <div className="space-y-8">
      {/* Greeting Banner with Blabbering Podcaster */}
      <section className="studio-card flex flex-col justify-between gap-6 p-6 md:flex-row md:items-center sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <AnimatedPodcaster className="h-28 w-36 shrink-0" />
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-terracotta">
              <span>We plan. You post.</span>
              {profile?.instagram_handle && (
                <>
                  <span>·</span>
                  <span className="text-denim">@{profile.instagram_handle}</span>
                </>
              )}
            </div>
            <h1 className="mt-1 font-heading text-2xl font-extrabold text-ink sm:text-3xl">
              Ready for your posting era, {creatorDisplayName}?
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-ink-soft">
              {profile?.creator_description ||
                (profile?.primary_niche
                  ? `${profile.primary_niche}${profile.sub_niche ? ` — ${profile.sub_niche}` : ""}`
                  : "Your active creator intelligence profile is ready.")}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/app/analytics"
            className="pill-btn inline-flex items-center gap-1.5 bg-paper-card px-4 py-2 text-xs font-bold text-ink hover:bg-ochre/40"
          >
            <FileSpreadsheet className="h-4 w-4 text-denim" />
            Import Analytics
          </Link>
          <Link
            href="/app/persona"
            className="pill-btn inline-flex items-center gap-1.5 bg-terracotta px-4 py-2 text-xs font-bold text-white hover:bg-terracotta-dark"
          >
            <UserCheck className="h-4 w-4" />
            {persona ? `Persona v${persona.active_version.version_number}` : "Open Persona"}
          </Link>
        </div>
      </section>

      {/* FOCAL POINT: TOP THREE CONTENT TOPICS */}
      <section aria-labelledby="top-topics-heading" className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div className="flex items-center gap-2.5">
            <AnimatedStarburst color="#A45931" className="h-7 w-7" />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-terracotta">
                Prioritized Focus
              </p>
              <h2
                id="top-topics-heading"
                className="font-display text-2xl uppercase text-ink"
              >
                TOP THREE CONTENT TOPICS
              </h2>
            </div>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <Info className="h-3.5 w-3.5 text-denim" />
            <span>
              {analytics?.total_posts
                ? analytics.is_demo_mode
                  ? "Informed by onboarding + synthetic Demo Mode"
                  : `Informed by onboarding + ${analytics.total_posts} recorded posts`
                : "Preliminary suggestions from onboarding profile"}
            </span>
          </div>
        </div>

        {topTopics.length > 0 ? (
          <div className="grid gap-6 lg:grid-cols-3">
            {topTopics.map((opp) => (
              <TopicOpportunityCard key={opp.rank} opportunity={opp} />
            ))}
          </div>
        ) : (
          <div className="studio-card flex flex-col items-center p-8 text-center">
            <AnimatedWriter className="h-40 w-52" />
            <h3 className="mt-2 font-heading text-lg font-extrabold text-ink">
              No posts yet. Your posting era starts here.
            </h3>
            <p className="mt-1.5 max-w-md text-sm text-ink-soft">
              Add topics you want to explore in your Creator Profile or generate
              your Creator Persona to surface your top three content directions.
            </p>
            <Link
              href="/app/onboarding"
              className="pill-btn mt-4 bg-terracotta px-5 py-2.5 text-xs font-bold text-white"
            >
              Update Creator Profile
            </Link>
          </div>
        )}
      </section>

      {/* Supporting Row: Analytics Snapshot + Active Persona */}
      <section className="grid gap-6 lg:grid-cols-12">
        <div className="studio-card p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-denim" />
              <h2 className="font-heading text-base font-extrabold text-ink">
                Instagram Analytics Snapshot
              </h2>
            </div>
            <Link
              href="/app/analytics"
              className="inline-flex items-center gap-1 text-xs font-bold text-terracotta hover:underline"
            >
              Open Analytics
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-4">
            <div className="rounded-2xl border-2 border-ink/15 bg-paper-light p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                Followers
              </div>
              <div className="mt-1.5 font-display text-3xl text-ink">
                {analytics?.latest_follower_count != null
                  ? analytics.latest_follower_count.toLocaleString()
                  : "—"}
              </div>
              {analytics?.latest_follower_count == null && (
                <div className="text-[11px] text-ink-muted">Unavailable</div>
              )}
            </div>
            <div className="rounded-2xl border-2 border-ink/15 bg-paper-light p-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                Avg ER (Reach)
              </div>
              <div className="mt-1.5 font-display text-3xl text-denim">
                {analytics?.avg_engagement_rate_by_reach != null
                  ? `${analytics.avg_engagement_rate_by_reach}%`
                  : "—"}
              </div>
              {analytics?.avg_engagement_rate_by_reach == null && (
                <div className="text-[11px] text-ink-muted">Unavailable</div>
              )}
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between rounded-xl border border-line bg-paper-light px-4 py-3 text-xs text-ink-soft">
            <span>
              {analytics?.total_posts
                ? `${analytics.total_posts} post(s) · ${analytics.data_provenance.join(", ")}`
                : "No Instagram posts imported yet."}
            </span>
            <Link
              href="/app/analytics"
              className="font-bold text-terracotta hover:underline"
            >
              {analytics?.total_posts ? "Manage" : "Upload CSV"}
            </Link>
          </div>
        </div>

        <div className="studio-card p-6 lg:col-span-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserCheck className="h-4 w-4 text-eucalyptus-dark" />
              <h2 className="font-heading text-base font-extrabold text-ink">
                Active Creator Persona
              </h2>
            </div>
            <Link
              href="/app/persona"
              className="inline-flex items-center gap-1 text-xs font-bold text-terracotta hover:underline"
            >
              Edit &amp; Versions
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {persona ? (
            <div className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full border border-ink bg-eucalyptus px-2.5 py-0.5 text-[11px] font-bold text-white">
                  v{persona.active_version.version_number}
                </span>
                <span className="rounded-full border border-line bg-paper-light px-2.5 py-0.5 text-[11px] font-semibold text-ink-muted">
                  {persona.active_version.source}
                </span>
              </div>
              <p className="font-heading text-sm font-bold text-ink">
                {persona.active_version.persona_data.creator_identity}
              </p>
              <p className="text-xs leading-relaxed text-ink-soft">
                {persona.active_version.persona_data.content_positioning}
              </p>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {persona.active_version.persona_data.content_pillars
                  .slice(0, 4)
                  .map((pillar) => (
                    <span
                      key={pillar}
                      className="rounded-full bg-ochre/60 px-3 py-1 text-[11px] font-bold text-ink"
                    >
                      {pillar}
                    </span>
                  ))}
              </div>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border-2 border-dashed border-line bg-paper-light p-5 text-sm text-ink-soft">
              No persona generated yet.{" "}
              <Link
                href="/app/processing"
                className="font-bold text-terracotta hover:underline"
              >
                Run intelligence synthesis
              </Link>
              .
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
