"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import {
  AnimatedStarburst,
  AnimatedVintageMic,
  AnimatedWriter,
} from "@/components/studio/LivingCreatorElements";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";

type StageStatus = "pending" | "active" | "done" | "error";

interface ProcessingStage {
  id: string;
  label: string;
  detail: string;
  status: StageStatus;
}

const INITIAL_STAGES: ProcessingStage[] = [
  {
    id: "profile",
    label: "Organizing creator profile",
    detail: "Confirming onboarding answers and identity context",
    status: "pending",
  },
  {
    id: "analytics",
    label: "Reading available analytics",
    detail: "Checking recorded Instagram CSV, manual, or demo records",
    status: "pending",
  },
  {
    id: "persona",
    label: "Synthesizing Creator Persona",
    detail: "Generating a versioned 14-section intelligence persona",
    status: "pending",
  },
  {
    id: "topics",
    label: "Preparing Top Three Content Topics",
    detail: "Aligning initial topic directions with transparent evidence labels",
    status: "pending",
  },
];

export default function IntelligenceProcessingPage() {
  const router = useRouter();
  const { workspace } = useAuth();
  const [stages, setStages] = useState<ProcessingStage[]>(INITIAL_STAGES);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [resultNote, setResultNote] = useState<string | null>(null);
  const startedRef = useRef(false);

  const updateStage = (id: string, status: StageStatus, detail?: string) => {
    setStages((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, status, detail: detail ?? s.detail } : s
      )
    );
  };

  const runPipeline = useCallback(async () => {
    setError(null);
    setDone(false);
    setResultNote(null);
    setStages(INITIAL_STAGES);

    try {
      updateStage("profile", "active");
      const profile = await api.updateOnboarding({
        onboarding_completed: true,
        current_step: 7,
        completed_steps: [1, 2, 3, 4, 5, 6, 7],
      });
      updateStage(
        "profile",
        "done",
        `Confirmed profile for ${profile.creator_name || "Creator"} (${profile.primary_niche || "General"})`
      );

      updateStage("analytics", "active");
      const overview = await api.getAnalyticsOverview();
      updateStage(
        "analytics",
        "done",
        overview.total_posts > 0
          ? `Found ${overview.total_posts} ${overview.is_demo_mode ? "synthetic demo" : "recorded"} post(s).`
          : "No analytics imported yet — persona built strictly from onboarding."
      );

      updateStage("persona", "active");
      const persona = await api.generatePersona({
        include_demo_analytics: Boolean(workspace?.demo_mode_enabled),
        notes: "Generated after completing Creator Onboarding",
      });
      updateStage(
        "persona",
        "done",
        `Persona v${persona.active_version.version_number} saved (${persona.active_version.source}).`
      );

      updateStage("topics", "active");
      await new Promise((resolve) => setTimeout(resolve, 450));
      updateStage(
        "topics",
        "done",
        "Initial top three content directions ready for review."
      );

      setResultNote(
        `Persona v${persona.active_version.version_number} is active (${persona.active_version.source}).`
      );
      setDone(true);

      setTimeout(() => {
        router.replace("/app");
      }, 900);
    } catch (err) {
      const msg =
        err instanceof ApiError
          ? err.message
          : "Processing was interrupted. Your onboarding answers are safely saved.";
      setError(msg);
      setStages((prev) =>
        prev.map((s) => (s.status === "active" ? { ...s, status: "error" } : s))
      );
    }
  }, [router, workspace?.demo_mode_enabled]);

  useEffect(() => {
    if (startedRef.current) return;
    startedRef.current = true;
    void runPipeline();
  }, [runPipeline]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-6 py-12 text-ink">
      <div className="w-full max-w-2xl">
        <div className="mb-6 flex flex-col items-center">
          <div className="flex items-center gap-3">
            <AnimatedStarburst color="#A45931" className="h-8 w-8" />
            {done ? (
              <AnimatedVintageMic className="h-32 w-48" />
            ) : (
              <AnimatedWriter className="h-44 w-56" />
            )}
            <AnimatedStarburst color="#7AA392" className="h-7 w-7" />
          </div>
        </div>

        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-terracotta">
            {done
              ? "Ready for your posting era"
              : error
                ? "Processing paused"
                : "Our crew is cooking your content..."}
          </p>
          <h1 className="sticker-title mt-2 font-display text-3xl uppercase sm:text-4xl">
            {done
              ? "YOUR STUDIO IS READY"
              : error
                ? "HIT A SNAG"
                : "BUILDING YOUR PROFILE"}
          </h1>
          <p className="mx-auto mt-2 max-w-lg text-sm text-ink-soft">
            {done
              ? resultNote
              : "Connecting your saved onboarding context to real backend persona synthesis."}
          </p>
        </div>

        <div className="studio-card mt-8 space-y-3 p-6">
          {stages.map((stage, idx) => (
            <div
              key={stage.id}
              className={`flex items-start gap-3.5 rounded-xl border-2 px-4 py-3.5 ${
                stage.status === "active"
                  ? "border-terracotta bg-ochre/20"
                  : stage.status === "error"
                    ? "border-crimson bg-crimson/10"
                    : "border-ink/10 bg-paper-light"
              }`}
            >
              <div className="mt-0.5 shrink-0">
                {stage.status === "done" && (
                  <CheckCircle2 className="h-5 w-5 text-eucalyptus-dark" />
                )}
                {stage.status === "active" && (
                  <Loader2 className="h-5 w-5 animate-spin text-terracotta" />
                )}
                {stage.status === "error" && (
                  <AlertCircle className="h-5 w-5 text-crimson" />
                )}
                {stage.status === "pending" && (
                  <span className="flex h-5 w-5 items-center justify-center rounded-full border-2 border-ink/25 text-[10px] font-bold text-ink-muted">
                    {idx + 1}
                  </span>
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-heading text-sm font-bold text-ink">
                  {stage.label}
                </div>
                <div className="mt-0.5 text-xs text-ink-soft">{stage.detail}</div>
              </div>
            </div>
          ))}
        </div>

        {error && (
          <div className="mt-6 rounded-2xl border-2 border-crimson bg-crimson/10 p-4 text-sm text-crimson">
            <p>{error}</p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => void runPipeline()}
                className="pill-btn inline-flex items-center gap-1.5 bg-terracotta px-4 py-2 text-xs font-bold text-white"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Retry Synthesis
              </button>
              <Link
                href="/app/onboarding"
                className="pill-btn bg-paper-card px-4 py-2 text-xs font-bold text-ink"
              >
                Return to Onboarding
              </Link>
            </div>
          </div>
        )}

        {done && (
          <div className="mt-6 text-center">
            <Link
              href="/app"
              className="pill-btn inline-flex items-center gap-2 bg-terracotta px-6 py-3 text-sm font-bold text-white hover:bg-terracotta-dark"
            >
              Open Creatored Dashboard
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
