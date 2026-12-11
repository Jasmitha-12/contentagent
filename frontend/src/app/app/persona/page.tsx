"use client";

import React, { useCallback, useEffect, useState } from "react";
import { History, RotateCcw, Save, Sparkles } from "lucide-react";
import { AnimatedOnCallCreator, AnimatedWriter } from "@/components/studio/LivingCreatorElements";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { ActivePersonaResponse, PersonaPayload, PersonaVersion } from "@/types/api";

function linesToList(text: string): string[] {
  return text
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function PersonaPage() {
  const { workspace } = useAuth();
  const [active, setActive] = useState<ActivePersonaResponse | null>(null);
  const [versions, setVersions] = useState<PersonaVersion[]>([]);
  const [draft, setDraft] = useState<PersonaPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [p, vers] = await Promise.all([api.getPersona(), api.listPersonaVersions()]);
      setActive(p);
      setDraft(p.active_version.persona_data);
      setVersions(vers);
    } catch {
      setActive(null);
      setDraft(null);
      setVersions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleGenerate = async () => {
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await api.generatePersona({
        include_demo_analytics: Boolean(workspace?.demo_mode_enabled),
        notes: "Regenerated from Creator Persona studio",
      });
      setActive(res);
      setDraft(res.active_version.persona_data);
      const vers = await api.listPersonaVersions();
      setVersions(vers);
      setNotice(
        `Generated Persona v${res.active_version.version_number} (${res.active_version.source}).`
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to generate persona.");
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!draft) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await api.updatePersona({
        persona_data: draft,
        notes: "Creator manual edit",
      });
      setActive(res);
      setDraft(res.active_version.persona_data);
      const vers = await api.listPersonaVersions();
      setVersions(vers);
      setNotice(`Saved new Persona v${res.active_version.version_number}.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to save edits.");
    } finally {
      setBusy(false);
    }
  };

  const handleActivate = async (versionId: string) => {
    setBusy(true);
    setError(null);
    try {
      const res = await api.activatePersonaVersion(versionId);
      setActive(res);
      setDraft(res.active_version.persona_data);
      setNotice(`Activated Persona v${res.active_version.version_number}.`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Failed to switch version.");
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-sm text-ink-muted">Loading creator persona...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <AnimatedOnCallCreator className="hidden h-20 w-20 sm:block" />
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-eucalyptus-dark">
              Living Identity Model
            </p>
            <h1 className="sticker-title mt-0.5 font-display text-2xl uppercase sm:text-3xl">
              CREATOR PERSONA
            </h1>
            <p className="mt-1 text-sm text-ink-soft">
              Versioned 14-section creator context shared across your dashboard and
              future agents.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            disabled={busy}
            onClick={() => void handleGenerate()}
            className="pill-btn inline-flex items-center gap-1.5 bg-paper-card px-4 py-2 text-xs font-bold text-ink hover:bg-ochre/40 disabled:opacity-60"
          >
            <Sparkles className="h-4 w-4 text-terracotta" />
            {active ? "Regenerate New Version" : "Generate Persona"}
          </button>
          {draft && (
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleSaveEdit()}
              className="pill-btn inline-flex items-center gap-1.5 bg-terracotta px-4 py-2 text-xs font-bold text-white hover:bg-terracotta-dark disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              Save as New Version
            </button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border-2 border-crimson bg-crimson/10 px-4 py-3 text-sm font-medium text-crimson"
        >
          {error}
        </div>
      )}
      {notice && (
        <div className="rounded-xl border-2 border-eucalyptus-dark bg-eucalyptus/15 px-4 py-3 text-sm font-medium text-eucalyptus-dark">
          {notice}
        </div>
      )}

      {!active || !draft ? (
        <div className="studio-card flex flex-col items-center gap-3 p-10 text-center">
          <AnimatedWriter className="h-40 w-52" />
          <h2 className="font-heading text-base font-extrabold text-ink">
            No Creator Persona Yet
          </h2>
          <p className="text-sm text-ink-soft">
            Click &ldquo;Generate Persona&rdquo; to synthesize your onboarding profile
            and available Instagram analytics.
          </p>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="studio-card space-y-4 p-6 lg:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b-2 border-ink/10 pb-3">
              <div className="font-heading text-sm font-extrabold text-ink">
                Active Version: v{active.active_version.version_number}
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="rounded-full border border-ink bg-eucalyptus px-2.5 py-0.5 font-bold text-white">
                  {active.active_version.source}
                </span>
                {active.active_version.model_name && (
                  <span className="rounded-full border border-line bg-paper-light px-2.5 py-0.5 font-medium text-ink-muted">
                    {active.active_version.model_name}
                  </span>
                )}
              </div>
            </div>

            {active.active_version.notes && (
              <div className="rounded-xl bg-paper-light px-3.5 py-2.5 text-xs text-ink-soft">
                {active.active_version.notes}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-ink">Creator Identity</label>
                <input
                  value={draft.creator_identity}
                  onChange={(e) => setDraft({ ...draft, creator_identity: e.target.value })}
                  className="studio-input mt-1 w-full px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink">Primary Niche</label>
                <input
                  value={draft.primary_niche}
                  onChange={(e) => setDraft({ ...draft, primary_niche: e.target.value })}
                  className="studio-input mt-1 w-full px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-ink">Sub-Niche</label>
                <input
                  value={draft.sub_niche}
                  onChange={(e) => setDraft({ ...draft, sub_niche: e.target.value })}
                  className="studio-input mt-1 w-full px-3.5 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-ink">Content Positioning</label>
                <textarea
                  rows={2}
                  value={draft.content_positioning}
                  onChange={(e) => setDraft({ ...draft, content_positioning: e.target.value })}
                  className="studio-input mt-1 w-full px-3.5 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-ink">Target Audience</label>
                <textarea
                  rows={2}
                  value={draft.target_audience}
                  onChange={(e) => setDraft({ ...draft, target_audience: e.target.value })}
                  className="studio-input mt-1 w-full px-3.5 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-ink">
                  Language &amp; Communication Style
                </label>
                <textarea
                  rows={2}
                  value={draft.language_and_communication_style}
                  onChange={(e) =>
                    setDraft({ ...draft, language_and_communication_style: e.target.value })
                  }
                  className="studio-input mt-1 w-full px-3.5 py-2 text-sm"
                />
              </div>

              {(
                [
                  ["content_pillars", "Content Pillars (one per line)"],
                  ["preferred_content_formats", "Preferred Formats (one per line)"],
                  ["existing_strengths", "Existing Strengths (one per line)"],
                  ["content_gaps", "Content Gaps (one per line)"],
                  ["growth_objectives", "Growth Objectives (one per line)"],
                  ["recommended_research_categories", "Research Categories (one per line)"],
                  ["topics_to_prioritize", "Topics to Prioritize (one per line)"],
                  ["topics_to_avoid", "Topics to Avoid (one per line)"],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <label className="block text-xs font-bold text-ink">{label}</label>
                  <textarea
                    rows={3}
                    value={draft[field].join("\n")}
                    onChange={(e) => setDraft({ ...draft, [field]: linesToList(e.target.value) })}
                    className="studio-input mt-1 w-full px-3 py-2 text-xs"
                  />
                </div>
              ))}

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-ink">
                  Analytics Observations (Measured Only)
                </label>
                <textarea
                  rows={3}
                  value={draft.analytics_observations.join("\n")}
                  onChange={(e) =>
                    setDraft({ ...draft, analytics_observations: linesToList(e.target.value) })
                  }
                  className="studio-input mt-1 w-full bg-paper-light px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>

          <div className="studio-card p-6">
            <h2 className="flex items-center gap-2 font-heading text-sm font-extrabold text-ink">
              <History className="h-4 w-4 text-terracotta" />
              Version History ({versions.length})
            </h2>
            <div className="mt-4 space-y-3">
              {versions.map((v) => {
                const isCurrent = v.id === active.active_version_id;
                return (
                  <div
                    key={v.id}
                    className={`rounded-2xl border-2 p-3.5 text-xs ${
                      isCurrent
                        ? "border-ink bg-ochre/30 shadow-ink"
                        : "border-ink/15 bg-paper-light"
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold text-ink">
                      <span>Version {v.version_number}</span>
                      <span className="text-[10px] uppercase text-denim">{v.source}</span>
                    </div>
                    {v.notes && <p className="mt-1 text-ink-soft">{v.notes}</p>}
                    <div className="mt-2.5 flex items-center justify-between">
                      <span className="text-[10px] text-ink-muted">
                        {new Date(v.created_at).toLocaleString()}
                      </span>
                      {isCurrent ? (
                        <span className="rounded-full border border-ink bg-terracotta px-2.5 py-0.5 text-[10px] font-bold text-white">
                          Active
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => void handleActivate(v.id)}
                          className="pill-btn inline-flex items-center gap-1 bg-paper-card px-2.5 py-1 text-[10px] font-bold text-ink"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Activate
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
