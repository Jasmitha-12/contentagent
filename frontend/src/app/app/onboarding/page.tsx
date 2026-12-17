"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Loader2,
  LogOut,
  Mic,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  AnimatedBeanbagCreator,
  AnimatedCamera,
  AnimatedClapperboard,
  AnimatedHeadphones,
  AnimatedMusicListener,
  AnimatedOnCallCreator,
  AnimatedPhotographer,
  AnimatedPodcaster,
  AnimatedReactionBadge,
  AnimatedStarburst,
  AnimatedVintageMic,
  AnimatedVlogger,
  AnimatedWriter,
} from "@/components/studio/LivingCreatorElements";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import type { CreatorProfile } from "@/types/api";

const STEP_META = [
  { num: 1, title: "Creator Identity", eyebrow: "Who you are" },
  { num: 2, title: "Niche & Category", eyebrow: "What you cover" },
  { num: 3, title: "Audience", eyebrow: "Who you serve" },
  { num: 4, title: "Content Style", eyebrow: "How you create" },
  { num: 5, title: "Objectives", eyebrow: "Where you are headed" },
  { num: 6, title: "Preferences", eyebrow: "Tone & boundaries" },
  { num: 7, title: "Review & Confirm", eyebrow: "Ready to synthesize" },
];

const NICHE_SUGGESTIONS = [
  "Fashion",
  "Beauty",
  "Lifestyle",
  "Fitness",
  "Technology",
  "Education",
  "Finance",
  "Travel",
  "Food",
  "Photography",
  "Entertainment",
  "Business",
];

const AGE_SUGGESTIONS = [
  "Not sure / Unknown",
  "18–24",
  "25–34",
  "18–34",
  "35–44",
  "45+",
  "Broad multi-age",
];

const STYLE_SUGGESTIONS = [
  "Reels",
  "Carousels",
  "Static posts",
  "Stories",
  "Educational content",
  "Personal storytelling",
  "Tutorials",
  "Reviews",
  "Other",
];

const OBJECTIVE_SUGGESTIONS = [
  "Grow audience",
  "Improve engagement",
  "Increase reach",
  "Build a personal brand",
  "Discover content opportunities",
  "Attract brand partnerships",
  "Improve content consistency",
  "Understand audience behavior",
];

const TONE_SUGGESTIONS = [
  "Warm & editorial",
  "Conversational & relatable",
  "Analytical & structured",
  "Playful & high-energy",
  "Calm & minimalist",
  "Direct & authoritative",
];

function splitComma(text: string): string[] {
  return text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

const HANDLE_REGEX = /^[A-Za-z0-9._]{1,30}$/;
const YOUTUBE_HANDLE_REGEX = /^(?![.-])[A-Za-z0-9._-]{3,30}(?<![.-])$/;
const PRESET_PROFILE_CATEGORIES = [
  { value: "solo_creator", label: "Independent Creator" },
  { value: "educator", label: "Educator / Specialist" },
  { value: "founder", label: "Founder / Personal Brand" },
  { value: "visual_artist", label: "Photographer / Filmmaker" },
  { value: "agency_managed", label: "Agency-Represented Creator" },
] as const;
const PRESET_CATEGORY_VALUES = new Set<string>(PRESET_PROFILE_CATEGORIES.map((c) => c.value));

interface HandleCheckState {
  handle: string;
  verified: boolean;
  status: string;
  profile_url: string | null;
  display_name?: string | null;
  message: string;
}

export default function EditorialOnboardingPage() {
  const router = useRouter();
  const { workspace, logout } = useAuth();
  const [profile, setProfile] = useState<CreatorProfile | null>(null);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState(false);

  // Instagram handle verification state (compulsory in Step 1)
  const [verifyingHandle, setVerifyingHandle] = useState(false);
  const [handleCheck, setHandleCheck] = useState<HandleCheckState | null>(null);

  // YouTube handle verification state (optional in Step 1)
  const [verifyingYouTube, setVerifyingYouTube] = useState(false);
  const [youtubeCheck, setYoutubeCheck] = useState<HandleCheckState | null>(null);

  // Custom Profile Category ("Other")
  const [isCustomCategory, setIsCustomCategory] = useState(false);
  const [customCategoryText, setCustomCategoryText] = useState("");

  const [customNicheOpen, setCustomNicheOpen] = useState(false);
  const [customNicheText, setCustomNicheText] = useState("");
  const [customObjective, setCustomObjective] = useState("");
  const [customStyleNote, setCustomStyleNote] = useState("");
  const [interestsStr, setInterestsStr] = useState("");
  const [characteristicsStr, setCharacteristicsStr] = useState("");
  const [exploreStr, setExploreStr] = useState("");
  const [avoidStr, setAvoidStr] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const data = await api.getOnboarding();
        if (!active) return;
        setProfile(data);
        setStep(data.current_step >= 1 && data.current_step <= 7 ? data.current_step : 1);
        setInterestsStr(data.audience_interests.join(", "));
        setCharacteristicsStr(data.audience_expectations || "");
        setExploreStr(data.topics_to_cover.join(", "));
        setAvoidStr(data.topics_to_avoid.join(", "));
        setCustomStyleNote(data.storytelling_style || "");
        if (data.creator_type && !PRESET_CATEGORY_VALUES.has(data.creator_type)) {
          setIsCustomCategory(true);
          setCustomCategoryText(data.creator_type);
        }
        if (data.sub_niche) {
          setCustomNicheText(data.sub_niche);
          if (!NICHE_SUGGESTIONS.includes(data.primary_niche) && data.primary_niche) {
            setCustomNicheOpen(true);
          }
        }
      } catch (err) {
        if (active) {
          setError(err instanceof ApiError ? err.message : "Unable to load onboarding profile.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  const toggleMulti = (
    field: "categories" | "content_formats" | "objectives",
    value: string
  ) => {
    if (!profile) return;
    const current = profile[field] || [];
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    setProfile({
      ...profile,
      [field]: next,
      ...(field === "categories" && !profile.primary_niche && next.length > 0
        ? { primary_niche: next[0] }
        : {}),
    });
  };

  const addCustomObjective = () => {
    if (!profile || !customObjective.trim()) return;
    const trimmed = customObjective.trim();
    if (!profile.objectives.includes(trimmed)) {
      setProfile({ ...profile, objectives: [...profile.objectives, trimmed] });
    }
    setCustomObjective("");
  };

  const handleVerifyInstagram = async () => {
    if (!profile) return;
    const cleaned = profile.instagram_handle.trim().replace(/^@/, "");
    if (!cleaned) {
      setError("Please enter your Instagram handle before verifying.");
      return;
    }
    setVerifyingHandle(true);
    setError(null);
    try {
      const res = await api.verifyInstagramHandle(cleaned);
      setHandleCheck(res);
      if (res.status === "not_found" || res.status === "invalid_format") {
        setError(res.message);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to verify Instagram handle.");
    } finally {
      setVerifyingHandle(false);
    }
  };

  const handleVerifyYouTube = async () => {
    if (!profile) return;
    const cleaned = (profile.youtube_handle || "").trim().replace(/^@/, "");
    if (!cleaned) {
      setError("Please enter your YouTube handle before verifying.");
      return;
    }
    setVerifyingYouTube(true);
    setError(null);
    try {
      const res = await api.verifyYouTubeHandle(cleaned);
      setYoutubeCheck(res);
      if (res.status === "not_found" || res.status === "invalid_format") {
        setError(res.message);
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Unable to verify YouTube handle.");
    } finally {
      setVerifyingYouTube(false);
    }
  };

  const validateCurrentStep = (): string | null => {
    if (!profile) return "Profile not loaded.";
    if (step === 1) {
      if (!profile.creator_name.trim()) {
        return "Please enter your creator name so we can personalize your profile.";
      }
      const handle = profile.instagram_handle.trim().replace(/^@/, "");
      if (!handle) {
        return "Instagram handle is required. Please enter and verify your handle.";
      }
      if (!HANDLE_REGEX.test(handle) || handle.startsWith(".") || handle.endsWith(".") || handle.includes("..")) {
        return "Instagram handle can only contain letters, numbers, periods, and underscores (max 30 characters).";
      }
      const checkedForCurrent = handleCheck && handleCheck.handle.toLowerCase() === handle.toLowerCase();
      if (!checkedForCurrent) {
        return "Please click 'Verify Handle' to verify your Instagram handle before continuing.";
      }
      if (handleCheck.status === "not_found" || handleCheck.status === "invalid_format") {
        return handleCheck.message;
      }
      const ytHandle = (profile.youtube_handle || "").trim().replace(/^@/, "");
      if (ytHandle) {
        if (!YOUTUBE_HANDLE_REGEX.test(ytHandle)) {
          return "YouTube handle must be 3–30 characters using letters, numbers, periods, hyphens, or underscores.";
        }
        const ytCheckedForCurrent =
          youtubeCheck && youtubeCheck.handle.toLowerCase() === ytHandle.toLowerCase();
        if (!ytCheckedForCurrent) {
          return "Please click 'Verify Handle' to verify your YouTube handle, or leave it blank.";
        }
        if (youtubeCheck.status === "not_found" || youtubeCheck.status === "invalid_format") {
          return youtubeCheck.message;
        }
      }
      if (isCustomCategory && !customCategoryText.trim()) {
        return "Please type your custom profile category or select one from the list.";
      }
    }
    if (step === 2) {
      const hasAnyNiche =
        profile.categories.length > 0 ||
        Boolean(profile.primary_niche.trim()) ||
        Boolean(customNicheText.trim());
      if (!hasAnyNiche) {
        return "Select at least one category or describe your niche in your own words.";
      }
    }
    if (step === 5 && profile.objectives.length === 0) {
      return "Choose at least one objective or add a custom goal.";
    }
    return null;
  };

  const persistProgress = async (nextStep: number): Promise<boolean> => {
    if (!profile) return false;
    const validationErr = validateCurrentStep();
    if (validationErr && nextStep > step) {
      setError(validationErr);
      return false;
    }

    setSaving(true);
    setError(null);
    try {
      const cleanedHandle = profile.instagram_handle.trim().replace(/^@/, "");
      const cleanedYouTubeHandle = (profile.youtube_handle || "").trim().replace(/^@/, "");
      const resolvedCreatorType = isCustomCategory
        ? customCategoryText.trim() || "other"
        : profile.creator_type;
      const resolvedPrimaryNiche =
        profile.primary_niche.trim() ||
        profile.categories[0] ||
        customNicheText.trim() ||
        "";
      const completed = Array.from(
        new Set([...(profile.completed_steps || []), step])
      );

      const updated = await api.updateOnboarding({
        creator_name: profile.creator_name.trim(),
        instagram_handle: cleanedHandle,
        youtube_handle: cleanedYouTubeHandle,
        creator_description: profile.creator_description.trim(),
        creator_type: resolvedCreatorType,
        preferred_language: profile.preferred_language.trim(),
        primary_niche: resolvedPrimaryNiche,
        sub_niche: customNicheText.trim(),
        categories: profile.categories,
        target_age_group: profile.target_age_group,
        target_geography: profile.target_geography,
        audience_language: profile.audience_language || profile.preferred_language,
        audience_interests: splitComma(interestsStr),
        audience_expectations: characteristicsStr.trim(),
        content_formats: profile.content_formats,
        storytelling_style: customStyleNote.trim(),
        objectives: profile.objectives,
        tone: profile.tone,
        posting_frequency: profile.posting_frequency,
        content_inspirations: profile.content_inspirations,
        topics_to_cover: splitComma(exploreStr),
        topics_to_avoid: splitComma(avoidStr),
        production_constraints: profile.production_constraints,
        current_step: nextStep,
        completed_steps: completed,
      });
      setProfile(updated);
      setStep(nextStep);
      return true;
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save your answers.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmAndProcess = async () => {
    if (!confirmed) {
      setError("Please confirm that you are ready to build your Creator Intelligence Profile.");
      return;
    }
    const ok = await persistProgress(7);
    if (ok) {
      router.push("/app/processing");
    }
  };

  if (loading || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center text-sm text-ink-muted">
        Loading your onboarding conversation...
      </div>
    );
  }

  const currentMeta = STEP_META[step - 1] ?? STEP_META[0];
  const progressPct = Math.round((step / 7) * 100);

  return (
    <div className="min-h-screen text-ink">
      {!profile.onboarding_completed && (
        <header className="border-b-2 border-ink/15 bg-paper/95 backdrop-blur-sm">
          <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-3.5">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-ink bg-ochre text-ink shadow-ink">
                <Mic className="h-4 w-4" />
              </span>
              <div>
                <div className="font-display text-base uppercase leading-none text-ink">
                  CREATORED
                </div>
                <div className="text-[11px] font-medium text-ink-muted">
                  {workspace?.name || "Your Workspace"} · Progress saved automatically
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                logout();
                router.push("/login");
              }}
              className="pill-btn inline-flex items-center gap-1.5 bg-paper-card px-3.5 py-1.5 text-xs font-bold text-ink"
            >
              <LogOut className="h-3.5 w-3.5" />
              Save &amp; Sign out
            </button>
          </div>
        </header>
      )}

      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Rich Living Illustrated Left Studio Rail */}
          <aside
            aria-label="Creator studio illustration"
            className="hidden space-y-4 lg:sticky lg:top-24 lg:col-span-4 lg:block"
          >
            <div className="studio-card overflow-hidden bg-paper-light p-5">
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-ink bg-ochre px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-ink">
                  Step {step} · Live Studio
                </span>
                <div className="flex items-center gap-1">
                  <AnimatedStarburst color="#A45931" className="h-6 w-6" />
                  <AnimatedStarburst color="#7AA392" className="h-5 w-5" />
                </div>
              </div>

              {/* Dynamic spotlight character per step */}
              <div className="mt-3 flex justify-center">
                {step === 1 && <AnimatedPodcaster className="h-40 w-48" />}
                {step === 2 && <AnimatedPhotographer className="h-40 w-40" />}
                {step === 3 && <AnimatedBeanbagCreator className="h-40 w-44" />}
                {step === 4 && <AnimatedVlogger className="h-40 w-44" />}
                {step === 5 && <AnimatedOnCallCreator className="h-40 w-40" />}
                {step === 6 && <AnimatedMusicListener className="h-40 w-44" />}
                {step === 7 && <AnimatedWriter className="h-40 w-48" />}
              </div>

              {/* Always-alive studio props collage: camera, music headphones, mic, clapperboard */}
              <div className="mt-3 grid grid-cols-2 items-center justify-items-center gap-2 border-t-2 border-ink/10 pt-3">
                <AnimatedCamera className="h-20 w-24" />
                <AnimatedHeadphones className="h-20 w-24" />
                <AnimatedVintageMic className="col-span-2 h-24 w-40" />
                <AnimatedClapperboard className="h-16 w-20" />
                <div className="flex items-center gap-1.5">
                  <AnimatedReactionBadge kind="heart" className="h-9 w-9" />
                  <AnimatedReactionBadge kind="play" className="h-9 w-9" />
                  <AnimatedReactionBadge kind="like" className="h-9 w-9" />
                </div>
              </div>

              <p className="mt-3 text-center text-xs font-medium text-ink-soft">
                Your crew is listening — every answer shapes your versioned Creator Persona.
              </p>
            </div>
          </aside>

          {/* Right Onboarding Form Column */}
          <div className="lg:col-span-8">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-terracotta">
                  Step {step} of 7 · {currentMeta.eyebrow}
                </p>
                <h1 className="sticker-title mt-1 font-display text-3xl uppercase sm:text-4xl">
                  {currentMeta.title}
                </h1>
              </div>
              <span className="rounded-full border-2 border-ink bg-ochre px-3 py-1 font-display text-sm text-ink shadow-ink">
                {progressPct}%
              </span>
            </div>

        <div className="mb-4 h-2.5 w-full overflow-hidden rounded-full border-2 border-ink bg-paper-card">
          <div
            className="h-full bg-eucalyptus transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="mb-7 hidden grid-cols-7 gap-2 sm:grid">
          {STEP_META.map((item) => {
            const isCurrent = item.num === step;
            const isDone = profile.completed_steps.includes(item.num);
            return (
              <button
                key={item.num}
                type="button"
                onClick={() => setStep(item.num)}
                className={`flex items-center justify-center gap-1 rounded-full border-2 px-2 py-1.5 text-[11px] font-bold transition-colors ${
                  isCurrent
                    ? "border-ink bg-terracotta text-white shadow-ink"
                    : isDone
                      ? "border-ink/30 bg-eucalyptus/25 text-ink"
                      : "border-ink/15 bg-paper-card text-ink-muted hover:border-ink"
                }`}
              >
                {isDone && !isCurrent && <Check className="h-3 w-3 text-eucalyptus-dark" />}
                <span className="truncate">{item.title.split(" ")[0]}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 rounded-xl border-2 border-crimson bg-crimson/10 px-4 py-3 text-sm font-medium text-crimson"
          >
            {error}
          </div>
        )}

        <div className="studio-card p-6 sm:p-8">
          {step === 1 && (
            <div className="space-y-6">
              <p className="text-sm leading-relaxed text-ink-soft">
                Tell us how you introduce yourself as a creator. Your Instagram handle
                is recorded for workspace reference only — we never request your
                password or claim an unverified OAuth connection.
              </p>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="ob-name" className="block text-xs font-bold text-ink">
                    Creator Name <span className="text-crimson">*</span>
                  </label>
                  <input
                    id="ob-name"
                    value={profile.creator_name}
                    onChange={(e) => setProfile({ ...profile, creator_name: e.target.value })}
                    placeholder="e.g., Ananya Rao"
                    className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="ob-handle" className="block text-xs font-bold text-ink">
                    Instagram Handle <span className="text-crimson">*</span>
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <div className="relative flex-1">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-muted">
                        @
                      </span>
                      <input
                        id="ob-handle"
                        required
                        value={profile.instagram_handle}
                        onChange={(e) => {
                          setProfile({
                            ...profile,
                            instagram_handle: e.target.value.replace(/^@/, ""),
                          });
                          setHandleCheck(null);
                        }}
                        placeholder="yourhandle"
                        className="studio-input w-full py-2.5 pl-8 pr-3.5 text-sm"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={verifyingHandle || !profile.instagram_handle.trim()}
                      onClick={() => void handleVerifyInstagram()}
                      className="pill-btn shrink-0 bg-denim px-3.5 py-2 text-xs font-bold text-white hover:bg-denim-dark disabled:opacity-50"
                    >
                      {verifyingHandle ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Verify Handle"
                      )}
                    </button>
                  </div>

                  {handleCheck ? (
                    <div
                      className={`mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold ${
                        handleCheck.verified
                          ? "text-eucalyptus-dark"
                          : handleCheck.status === "not_found" || handleCheck.status === "invalid_format"
                            ? "text-crimson"
                            : "text-terracotta"
                      }`}
                    >
                      {handleCheck.verified ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span>{handleCheck.message}</span>
                      {handleCheck.verified && handleCheck.profile_url && (
                        <a
                          href={handleCheck.profile_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 underline"
                        >
                          Open profile
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  ) : (
                    <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-ink-muted">
                      <ShieldCheck className="h-3 w-3 text-denim" />
                      Required — click &ldquo;Verify Handle&rdquo; to check your Instagram profile.
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="ob-youtube" className="block text-xs font-bold text-ink">
                    YouTube Handle <span className="font-normal text-ink-muted">(Optional)</span>
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <div className="relative flex-1">
                      <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-muted">
                        @
                      </span>
                      <input
                        id="ob-youtube"
                        value={profile.youtube_handle || ""}
                        onChange={(e) => {
                          setProfile({
                            ...profile,
                            youtube_handle: e.target.value.replace(/^@/, ""),
                          });
                          setYoutubeCheck(null);
                        }}
                        placeholder="yourchannel"
                        className="studio-input w-full py-2.5 pl-8 pr-3.5 text-sm"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={verifyingYouTube || !(profile.youtube_handle || "").trim()}
                      onClick={() => void handleVerifyYouTube()}
                      className="pill-btn shrink-0 bg-denim px-3.5 py-2 text-xs font-bold text-white hover:bg-denim-dark disabled:opacity-50"
                    >
                      {verifyingYouTube ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Verify Handle"
                      )}
                    </button>
                  </div>

                  {youtubeCheck ? (
                    <div
                      className={`mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px] font-semibold ${
                        youtubeCheck.verified
                          ? "text-eucalyptus-dark"
                          : youtubeCheck.status === "not_found" || youtubeCheck.status === "invalid_format"
                            ? "text-crimson"
                            : "text-terracotta"
                      }`}
                    >
                      {youtubeCheck.verified ? (
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span>{youtubeCheck.message}</span>
                      {youtubeCheck.verified && youtubeCheck.profile_url && (
                        <a
                          href={youtubeCheck.profile_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-0.5 underline"
                        >
                          Open channel
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  ) : (
                    <p className="mt-1 flex items-center gap-1 text-[11px] font-medium text-ink-muted">
                      <ShieldCheck className="h-3 w-3 text-denim" />
                      Optional — enter your YouTube handle and click &ldquo;Verify Handle&rdquo; to confirm your channel.
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="ob-desc" className="block text-xs font-bold text-ink">
                    Creator Description
                  </label>
                  <textarea
                    id="ob-desc"
                    rows={3}
                    value={profile.creator_description}
                    onChange={(e) =>
                      setProfile({ ...profile, creator_description: e.target.value })
                    }
                    placeholder="Describe what you create and the perspective you bring..."
                    className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="ob-type" className="block text-xs font-bold text-ink">
                    Profile Category
                  </label>
                  <select
                    id="ob-type"
                    value={isCustomCategory ? "other" : profile.creator_type}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "other") {
                        setIsCustomCategory(true);
                        setProfile({ ...profile, creator_type: customCategoryText.trim() || "other" });
                      } else {
                        setIsCustomCategory(false);
                        setProfile({ ...profile, creator_type: val });
                      }
                    }}
                    className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  >
                    {PRESET_PROFILE_CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                    <option value="other">Other (Type your own)</option>
                  </select>
                  {isCustomCategory && (
                    <input
                      id="ob-type-custom"
                      value={customCategoryText}
                      maxLength={64}
                      onChange={(e) => {
                        setCustomCategoryText(e.target.value);
                        setProfile({ ...profile, creator_type: e.target.value });
                      }}
                      placeholder="Type your profile category (e.g., Tech Reviewer, Fitness Coach)"
                      className="studio-input mt-2 w-full px-3.5 py-2 text-sm"
                    />
                  )}
                </div>

                <div>
                  <label htmlFor="ob-lang" className="block text-xs font-bold text-ink">
                    Primary Language
                  </label>
                  <input
                    id="ob-lang"
                    value={profile.preferred_language}
                    onChange={(e) =>
                      setProfile({ ...profile, preferred_language: e.target.value })
                    }
                    placeholder="e.g., English, Telugu, Hindi"
                    className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <p className="text-sm leading-relaxed text-ink-soft">
                Select one or more categories that fit your work, or describe your
                exact niche in your own words.
              </p>

              <div className="flex flex-wrap gap-2.5">
                {NICHE_SUGGESTIONS.map((niche) => {
                  const selected = profile.categories.includes(niche);
                  return (
                    <button
                      key={niche}
                      type="button"
                      onClick={() => toggleMulti("categories", niche)}
                      className={`pill-btn px-4 py-2 text-xs font-bold ${
                        selected
                          ? "bg-terracotta text-white"
                          : "bg-paper-light text-ink hover:bg-ochre/40"
                      }`}
                    >
                      {niche}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setCustomNicheOpen(true)}
                  className={`pill-btn px-4 py-2 text-xs font-bold ${
                    customNicheOpen
                      ? "bg-denim text-white"
                      : "bg-ochre/60 text-ink"
                  }`}
                >
                  Something else — let me describe it
                </button>
              </div>

              <div className="grid gap-4 pt-2 sm:grid-cols-2">
                <div>
                  <label htmlFor="ob-primary-niche" className="block text-xs font-bold text-ink">
                    Primary Niche Focus
                  </label>
                  <input
                    id="ob-primary-niche"
                    value={profile.primary_niche}
                    onChange={(e) => setProfile({ ...profile, primary_niche: e.target.value })}
                    placeholder="e.g., Consumer Technology & AI"
                    className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="ob-custom-niche" className="block text-xs font-bold text-ink">
                    Sub-Niche / Describe in Your Own Words
                  </label>
                  <input
                    id="ob-custom-niche"
                    value={customNicheText}
                    onChange={(e) => setCustomNicheText(e.target.value)}
                    placeholder="e.g., Explaining practical AI tools through Telugu storytelling"
                    className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <p className="text-sm leading-relaxed text-ink-soft">
                Share what you know about your audience. If you are not sure about
                demographics yet, select &ldquo;Not sure / Unknown&rdquo; — never
                invent statistics.
              </p>

              <div>
                <div className="text-xs font-bold text-ink">Target Age Range (if known)</div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {AGE_SUGGESTIONS.map((age) => {
                    const selected = profile.target_age_group === age;
                    return (
                      <button
                        key={age}
                        type="button"
                        onClick={() => setProfile({ ...profile, target_age_group: age })}
                        className={`pill-btn px-3.5 py-1.5 text-xs font-bold ${
                          selected
                            ? "bg-eucalyptus text-white"
                            : "bg-paper-light text-ink hover:bg-ochre/40"
                        }`}
                      >
                        {age}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ob-geo" className="block text-xs font-bold text-ink">
                    Geographic Audience
                  </label>
                  <input
                    id="ob-geo"
                    value={profile.target_geography}
                    onChange={(e) => setProfile({ ...profile, target_geography: e.target.value })}
                    placeholder="e.g., India, Tier-1 cities, or Not sure yet"
                    className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="ob-aud-lang" className="block text-xs font-bold text-ink">
                    Audience Language
                  </label>
                  <input
                    id="ob-aud-lang"
                    value={profile.audience_language}
                    onChange={(e) => setProfile({ ...profile, audience_language: e.target.value })}
                    placeholder="e.g., English, Telugu + English"
                    className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ob-interests" className="block text-xs font-bold text-ink">
                    Audience Interests (comma-separated)
                  </label>
                  <input
                    id="ob-interests"
                    value={interestsStr}
                    onChange={(e) => setInterestsStr(e.target.value)}
                    placeholder="e.g., Design tools, Career growth, Minimalist living"
                    className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="ob-char" className="block text-xs font-bold text-ink">
                    Audience Characteristics &amp; Needs
                  </label>
                  <textarea
                    id="ob-char"
                    rows={3}
                    value={characteristicsStr}
                    onChange={(e) => setCharacteristicsStr(e.target.value)}
                    placeholder="What questions do they repeatedly ask you?"
                    className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6">
              <p className="text-sm leading-relaxed text-ink-soft">
                Choose the formats and storytelling approaches you enjoy making, and
                describe your signature style in your own words.
              </p>

              <div className="flex flex-wrap gap-2.5">
                {STYLE_SUGGESTIONS.map((style) => {
                  const selected = profile.content_formats.includes(style);
                  return (
                    <button
                      key={style}
                      type="button"
                      onClick={() => toggleMulti("content_formats", style)}
                      className={`pill-btn px-4 py-2 text-xs font-bold ${
                        selected
                          ? "bg-denim text-white"
                          : "bg-paper-light text-ink hover:bg-ochre/40"
                      }`}
                    >
                      {style}
                    </button>
                  );
                })}
              </div>

              <div>
                <label htmlFor="ob-style-note" className="block text-xs font-bold text-ink">
                  Describe Your Content Style (optional custom description)
                </label>
                <textarea
                  id="ob-style-note"
                  rows={3}
                  value={customStyleNote}
                  onChange={(e) => setCustomStyleNote(e.target.value)}
                  placeholder="e.g., Calm pacing, desk-view visual demonstrations..."
                  className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6">
              <p className="text-sm leading-relaxed text-ink-soft">
                Select every objective that matters right now, or add your own custom
                goal.
              </p>

              <div className="flex flex-wrap gap-2.5">
                {OBJECTIVE_SUGGESTIONS.map((obj) => {
                  const selected = profile.objectives.includes(obj);
                  return (
                    <button
                      key={obj}
                      type="button"
                      onClick={() => toggleMulti("objectives", obj)}
                      className={`pill-btn px-4 py-2 text-xs font-bold ${
                        selected
                          ? "bg-terracotta text-white"
                          : "bg-paper-light text-ink hover:bg-ochre/40"
                      }`}
                    >
                      {obj}
                    </button>
                  );
                })}
                {profile.objectives
                  .filter((o) => !OBJECTIVE_SUGGESTIONS.includes(o))
                  .map((custom) => (
                    <button
                      key={custom}
                      type="button"
                      onClick={() => toggleMulti("objectives", custom)}
                      className="pill-btn bg-blush px-4 py-2 text-xs font-bold text-ink"
                    >
                      {custom} ×
                    </button>
                  ))}
              </div>

              <div className="flex gap-2">
                <input
                  value={customObjective}
                  onChange={(e) => setCustomObjective(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCustomObjective();
                    }
                  }}
                  placeholder="Add a custom goal (e.g., Launch a cohort course)"
                  className="studio-input flex-1 px-3.5 py-2.5 text-sm"
                />
                <button
                  type="button"
                  onClick={addCustomObjective}
                  className="pill-btn inline-flex items-center gap-1 bg-ochre px-4 py-2.5 text-xs font-bold text-ink"
                >
                  <Plus className="h-4 w-4" />
                  Add goal
                </button>
              </div>
            </div>
          )}

          {step === 6 && (
            <div className="space-y-6">
              <div>
                <div className="text-xs font-bold text-ink">Preferred Content Tone</div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {TONE_SUGGESTIONS.map((t) => {
                    const selected = profile.tone === t;
                    return (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setProfile({ ...profile, tone: t })}
                        className={`pill-btn px-3.5 py-1.5 text-xs font-bold ${
                          selected
                            ? "bg-eucalyptus text-white"
                            : "bg-paper-light text-ink hover:bg-ochre/40"
                        }`}
                      >
                        {t}
                      </button>
                    );
                  })}
                </div>
                <input
                  value={profile.tone}
                  onChange={(e) => setProfile({ ...profile, tone: e.target.value })}
                  placeholder="Or write your own preferred tone..."
                  className="studio-input mt-3 w-full px-3.5 py-2 text-sm"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ob-freq" className="block text-xs font-bold text-ink">
                    Preferred Posting Frequency
                  </label>
                  <select
                    id="ob-freq"
                    value={profile.posting_frequency}
                    onChange={(e) => setProfile({ ...profile, posting_frequency: e.target.value })}
                    className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  >
                    <option value="daily">Daily</option>
                    <option value="5_per_week">5 times per week</option>
                    <option value="3_per_week">3 times per week</option>
                    <option value="2_per_week">2 times per week</option>
                    <option value="weekly">Weekly</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="ob-insp" className="block text-xs font-bold text-ink">
                    Content Inspirations
                  </label>
                  <input
                    id="ob-insp"
                    value={profile.content_inspirations}
                    onChange={(e) =>
                      setProfile({ ...profile, content_inspirations: e.target.value })
                    }
                    placeholder="Creators, publications, or channels you admire"
                    className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="ob-explore" className="block text-xs font-bold text-ink">
                    Topics to Explore (comma-separated)
                  </label>
                  <input
                    id="ob-explore"
                    value={exploreStr}
                    onChange={(e) => setExploreStr(e.target.value)}
                    placeholder="e.g., Creative workflows, Honest gear breakdowns"
                    className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="ob-avoid" className="block text-xs font-bold text-ink">
                    Topics to Avoid (comma-separated)
                  </label>
                  <input
                    id="ob-avoid"
                    value={avoidStr}
                    onChange={(e) => setAvoidStr(e.target.value)}
                    placeholder="e.g., Clickbait drama, Unverified hype"
                    className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="ob-extra" className="block text-xs font-bold text-ink">
                    Additional Instructions or Production Constraints
                  </label>
                  <textarea
                    id="ob-extra"
                    rows={2}
                    value={profile.production_constraints}
                    onChange={(e) =>
                      setProfile({ ...profile, production_constraints: e.target.value })
                    }
                    placeholder="e.g., Solo filming on weekends, prefer 45–60 second scripts..."
                    className="studio-input mt-1.5 w-full px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 7 && (
            <div className="space-y-6">
              <p className="text-sm leading-relaxed text-ink-soft">
                Review your answers below. When you confirm, Creatored will save your
                completed profile and synthesize your versioned Creator Persona using
                these inputs plus any analytics already recorded in your workspace.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  {
                    stepNum: 1,
                    title: "Creator Identity",
                    lines: [
                      profile.creator_name || "Not provided",
                      profile.instagram_handle ? `Instagram: @${profile.instagram_handle}` : "No Instagram handle provided",
                      profile.youtube_handle ? `YouTube: @${profile.youtube_handle}` : "",
                      `Category: ${
                        PRESET_PROFILE_CATEGORIES.find((c) => c.value === profile.creator_type)?.label ||
                        profile.creator_type ||
                        "Not specified"
                      }`,
                      profile.creator_description || "No description",
                    ].filter(Boolean),
                  },
                  {
                    stepNum: 2,
                    title: "Niche & Category",
                    lines: [
                      profile.primary_niche || profile.categories[0] || "Not specified",
                      customNicheText || "No custom sub-niche",
                      profile.categories.length ? `Categories: ${profile.categories.join(", ")}` : "",
                    ].filter(Boolean),
                  },
                  {
                    stepNum: 3,
                    title: "Audience",
                    lines: [
                      `Age: ${profile.target_age_group || "Not sure / Unknown"}`,
                      `Geography: ${profile.target_geography || "Not specified"}`,
                      interestsStr ? `Interests: ${interestsStr}` : "",
                    ].filter(Boolean),
                  },
                  {
                    stepNum: 4,
                    title: "Content Style",
                    lines: [
                      profile.content_formats.length
                        ? profile.content_formats.join(", ")
                        : "Not specified",
                      customStyleNote || "",
                    ].filter(Boolean),
                  },
                  {
                    stepNum: 5,
                    title: "Objectives",
                    lines: [
                      profile.objectives.length
                        ? profile.objectives.join(", ")
                        : "Not specified",
                    ],
                  },
                  {
                    stepNum: 6,
                    title: "Preferences",
                    lines: [
                      `Tone: ${profile.tone || "Conversational"}`,
                      `Cadence: ${profile.posting_frequency.replace(/_/g, " ")}`,
                      exploreStr ? `Explore: ${exploreStr}` : "",
                      avoidStr ? `Avoid: ${avoidStr}` : "",
                    ].filter(Boolean),
                  },
                ].map((sec) => (
                  <div
                    key={sec.stepNum}
                    className="rounded-2xl border-2 border-ink/15 bg-paper-light p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-heading text-xs font-extrabold uppercase tracking-wider text-terracotta">
                        {sec.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => setStep(sec.stepNum)}
                        className="inline-flex items-center gap-1 text-xs font-bold text-denim hover:underline"
                      >
                        <Edit3 className="h-3 w-3" />
                        Edit
                      </button>
                    </div>
                    <ul className="mt-2 space-y-1 text-xs text-ink-soft">
                      {sec.lines.map((line, i) => (
                        <li key={i}>{line}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl border-2 border-terracotta bg-ochre/25 p-4 text-sm font-medium text-ink">
                <input
                  type="checkbox"
                  checked={confirmed}
                  onChange={(e) => setConfirmed(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-terracotta"
                />
                <span>
                  I confirm these details accurately reflect my creator profile and
                  authorize Creatored to generate my versioned Creator Intelligence
                  Persona.
                </span>
              </label>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t-2 border-ink/10 pt-6">
            <button
              type="button"
              disabled={step === 1 || saving}
              onClick={() => void persistProgress(Math.max(1, step - 1))}
              className="pill-btn inline-flex items-center gap-1.5 bg-paper-card px-4 py-2.5 text-sm font-bold text-ink disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>

            {step < 7 ? (
              <button
                type="button"
                disabled={saving}
                onClick={() => void persistProgress(Math.min(7, step + 1))}
                className="pill-btn inline-flex items-center gap-2 bg-terracotta px-6 py-2.5 text-sm font-bold text-white hover:bg-terracotta-dark disabled:opacity-60"
              >
                {saving ? "Saving..." : "Continue"}
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleConfirmAndProcess()}
                className="pill-btn inline-flex items-center gap-2 bg-terracotta px-6 py-3 text-sm font-bold text-white hover:bg-terracotta-dark disabled:opacity-60"
              >
                <Sparkles className="h-4 w-4" />
                {saving ? "Confirming..." : "Confirm & Build Intelligence Profile"}
              </button>
            )}
          </div>
        </div>
          </div>
        </div>
      </div>
    </div>
  );
}
