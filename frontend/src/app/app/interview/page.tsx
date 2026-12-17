"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Edit3,
  Loader2,
  Sparkles,
} from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import {
  evaluateSwipeGesture,
  extractAnswersFromProfile,
  FLASHCARD_QUESTIONS,
  isInteractiveTarget,
  isQuestionAnswered,
  mapAnswersToOnboardingPayload,
  QUESTIONNAIRE_SECTIONS,
  type QuestionnaireAnswers,
} from "@/lib/questionnaire";

const TOTAL_QUESTIONS = FLASHCARD_QUESTIONS.length;

export default function FlashcardOnboardingPage() {
  const router = useRouter();
  const { workspace } = useAuth();

  const [answers, setAnswers] = useState<QuestionnaireAnswers>({});
  const [currentIndex, setCurrentIndex] = useState<number>(0); // 0..22 = questions, 23 = review screen
  const [editingFromReview, setEditingFromReview] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  // Lightweight pointer/touch swipe state
  const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia) {
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
  }, []);

  // Load saved onboarding progress on mount
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const profile = await api.getOnboarding();
        if (!active) return;
        const restored = extractAnswersFromProfile(profile);
        setAnswers(restored.answers);
        setCurrentIndex(restored.currentIndex);
      } catch (err) {
        if (active) {
          setApiError(
            err instanceof ApiError ? err.message : "Unable to load saved onboarding progress."
          );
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

  const persistProgress = useCallback(
    async (nextAnswers: QuestionnaireAnswers, nextIndex: number, completed = false) => {
      setSaving(true);
      setApiError(null);
      try {
        const payload = mapAnswersToOnboardingPayload(nextAnswers, nextIndex, completed);
        await api.updateOnboarding(payload);
      } catch (err) {
        setApiError(err instanceof ApiError ? err.message : "Could not save progress.");
      } finally {
        setSaving(false);
      }
    },
    []
  );

  const isReviewScreen = currentIndex >= TOTAL_QUESTIONS;
  const activeQuestion = !isReviewScreen ? FLASHCARD_QUESTIONS[currentIndex] : null;

  const setTextAnswer = (id: string, value: string) => {
    setValidationError(null);
    setAnswers((prev) => ({ ...prev, [id]: value }));
  };

  const toggleMultiOption = (id: string, option: string) => {
    setValidationError(null);
    setAnswers((prev) => {
      const current = Array.isArray(prev[id]) ? (prev[id] as string[]) : [];
      const exists = current.includes(option);
      return {
        ...prev,
        [id]: exists ? current.filter((x) => x !== option) : [...current, option],
      };
    });
  };

  const goNext = useCallback(async () => {
    if (!activeQuestion) return;
    if (activeQuestion.required && !isQuestionAnswered(activeQuestion, answers)) {
      setValidationError("Please answer this required question before continuing.");
      return;
    }
    setValidationError(null);
    const nextIdx = editingFromReview ? TOTAL_QUESTIONS : Math.min(TOTAL_QUESTIONS, currentIndex + 1);
    setEditingFromReview(false);
    setCurrentIndex(nextIdx);
    await persistProgress(answers, nextIdx, false);
  }, [activeQuestion, answers, currentIndex, editingFromReview, persistProgress]);

  const goPrev = useCallback(async () => {
    setValidationError(null);
    const prevIdx = Math.max(0, currentIndex - 1);
    setCurrentIndex(prevIdx);
    await persistProgress(answers, prevIdx, false);
  }, [answers, currentIndex, persistProgress]);

  const handleSkip = async () => {
    if (!activeQuestion || activeQuestion.required) return;
    setValidationError(null);
    const nextIdx = editingFromReview ? TOTAL_QUESTIONS : Math.min(TOTAL_QUESTIONS, currentIndex + 1);
    setEditingFromReview(false);
    setCurrentIndex(nextIdx);
    await persistProgress(answers, nextIdx, false);
  };

  // Keyboard navigation (ArrowRight / ArrowLeft when not typing inside an input/textarea)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isReviewScreen || generating) return;
      if (isInteractiveTarget(e.target)) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        void goNext();
      } else if (e.key === "ArrowLeft" && currentIndex > 0) {
        e.preventDefault();
        void goPrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [currentIndex, generating, goNext, goPrev, isReviewScreen]);

  // Pointer / touch swipe handlers
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isInteractiveTarget(e.target)) {
      pointerStartRef.current = null;
      return;
    }
    pointerStartRef.current = { x: e.clientX, y: e.clientY };
    setDragOffsetX(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current || reducedMotion) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    if (Math.abs(dx) > Math.abs(dy) * 1.2) {
      setDragOffsetX(Math.max(-85, Math.min(85, dx * 0.45)));
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!pointerStartRef.current) return;
    const dx = e.clientX - pointerStartRef.current.x;
    const dy = e.clientY - pointerStartRef.current.y;
    pointerStartRef.current = null;
    setDragOffsetX(0);

    const gesture = evaluateSwipeGesture(dx, dy);
    if (gesture === "next") {
      void goNext();
    } else if (gesture === "prev" && currentIndex > 0) {
      void goPrev();
    }
  };

  const handleGeneratePersona = async () => {
    setApiError(null);
    // Confirm all required questions are answered before generating
    const missingReq = FLASHCARD_QUESTIONS.find(
      (q) => q.required && !isQuestionAnswered(q, answers)
    );
    if (missingReq) {
      setEditingFromReview(true);
      setCurrentIndex(missingReq.number - 1);
      setValidationError(`Please complete Q${missingReq.number} before generating your persona.`);
      return;
    }

    setGenerating(true);
    try {
      const payload = mapAnswersToOnboardingPayload(answers, TOTAL_QUESTIONS, true);
      await api.updateOnboarding(payload);
      await api.generatePersona({
        include_demo_analytics: Boolean(workspace?.demo_mode_enabled),
        notes: "Generated from 23-question flashcard creator onboarding",
      });
      router.push("/app/persona");
    } catch (err) {
      setApiError(
        err instanceof ApiError
          ? err.message
          : "Failed to generate your Creator Persona. Please try again."
      );
      setGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto flex max-w-3xl items-center justify-center py-20 text-sm text-ink-muted">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-terracotta" />
        Loading your onboarding cards...
      </div>
    );
  }

  const progressPct = isReviewScreen
    ? 100
    : Math.round(((currentIndex + 1) / TOTAL_QUESTIONS) * 100);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-terracotta">
            Creator Onboarding
          </p>
          <h1 className="font-display text-2xl sm:text-3xl uppercase text-ink">
            {isReviewScreen ? "Review Your Answers" : "Build Your Creator Persona"}
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-ink-muted">
          {saving ? (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper-card px-3 py-1">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-terracotta" />
              Saving...
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-paper-card px-3 py-1 text-ink">
              <CheckCircle2 className="h-3.5 w-3.5 text-eucalyptus-dark" />
              Progress saved
            </span>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
          <span>
            {isReviewScreen
              ? "All 6 sections ready for review"
              : `Section ${activeQuestion!.sectionIndex + 1} of 6 · ${activeQuestion!.sectionName}`}
          </span>
          <span className="text-ink">
            {isReviewScreen
              ? `${TOTAL_QUESTIONS} / ${TOTAL_QUESTIONS}`
              : `Question ${activeQuestion!.number} of ${TOTAL_QUESTIONS}`}
          </span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full border border-ink/20 bg-paper-light">
          <div
            className="h-full rounded-full bg-terracotta transition-all duration-200"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {apiError && (
        <div className="flex items-start gap-2.5 rounded-2xl border-2 border-crimson bg-blush/30 p-4 text-sm text-ink">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-crimson" />
          <span>{apiError}</span>
        </div>
      )}

      {/* FLASHCARD VIEW (Q1–Q23) */}
      {!isReviewScreen && activeQuestion && (
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => {
            pointerStartRef.current = null;
            setDragOffsetX(0);
          }}
          style={
            reducedMotion
              ? undefined
              : {
                  transform: `translateX(${dragOffsetX}px)`,
                  transition: dragOffsetX === 0 ? "transform 180ms ease-out" : "none",
                }
          }
          className="select-none rounded-3xl border-2 border-ink bg-paper-card p-6 sm:p-8 shadow-card touch-pan-y"
        >
          {/* Card top meta */}
          <div className="flex items-center justify-between gap-2">
            <span className="rounded-full border border-ink/20 bg-ochre/50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-ink">
              {activeQuestion.sectionName}
            </span>
            <span className="text-xs font-semibold text-ink-muted">
              {activeQuestion.required ? "Required" : "Optional"}
            </span>
          </div>

          {/* Question heading */}
          <h2 className="mt-4 text-xl sm:text-2xl font-bold leading-snug text-ink">
            <span className="text-terracotta mr-2">Q{activeQuestion.number}.</span>
            {activeQuestion.question}
          </h2>
          {activeQuestion.helper && (
            <p className="mt-1.5 text-sm text-ink-muted">{activeQuestion.helper}</p>
          )}

          {/* Answer Input Area */}
          <div className="mt-6 space-y-3 select-text">
            {activeQuestion.type === "text" && (
              <input
                type="text"
                value={typeof answers[activeQuestion.id] === "string" ? (answers[activeQuestion.id] as string) : ""}
                onChange={(e) => setTextAnswer(activeQuestion.id, e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void goNext();
                  }
                }}
                placeholder={activeQuestion.placeholder}
                className="w-full rounded-2xl border-2 border-ink/20 bg-paper-light px-4 py-3 text-base text-ink placeholder:text-ink-muted focus:border-terracotta focus:outline-none"
              />
            )}

            {activeQuestion.type === "textarea" && (
              <textarea
                rows={4}
                value={typeof answers[activeQuestion.id] === "string" ? (answers[activeQuestion.id] as string) : ""}
                onChange={(e) => setTextAnswer(activeQuestion.id, e.target.value)}
                placeholder={activeQuestion.placeholder}
                className="w-full rounded-2xl border-2 border-ink/20 bg-paper-light px-4 py-3 text-base text-ink placeholder:text-ink-muted focus:border-terracotta focus:outline-none"
              />
            )}

            {activeQuestion.type === "single" && activeQuestion.options && (
              <div className="space-y-3">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {activeQuestion.options.map((opt) => {
                    const selected = answers[activeQuestion.id] === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setTextAnswer(activeQuestion.id, opt)}
                        className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left text-sm font-semibold transition-colors ${
                          selected
                            ? "border-ink bg-terracotta/20 text-ink shadow-ink"
                            : "border-line bg-paper-light text-ink-soft hover:border-ink/40"
                        }`}
                      >
                        <span>{opt}</span>
                        {selected && <Check className="h-4 w-4 shrink-0 text-terracotta-dark" />}
                      </button>
                    );
                  })}
                </div>
                {activeQuestion.allowCustomOption && (
                  <input
                    type="text"
                    value={
                      typeof answers[activeQuestion.id] === "string" &&
                      !activeQuestion.options.includes(answers[activeQuestion.id] as string)
                        ? (answers[activeQuestion.id] as string)
                        : ""
                    }
                    onChange={(e) => setTextAnswer(activeQuestion.id, e.target.value)}
                    placeholder={activeQuestion.placeholder}
                    className="w-full rounded-2xl border border-line bg-paper-light px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted focus:border-terracotta focus:outline-none"
                  />
                )}
              </div>
            )}

            {activeQuestion.type === "multi" && activeQuestion.options && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {activeQuestion.options.map((opt) => {
                  const arr = Array.isArray(answers[activeQuestion.id])
                    ? (answers[activeQuestion.id] as string[])
                    : [];
                  const selected = arr.includes(opt);
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => toggleMultiOption(activeQuestion.id, opt)}
                      className={`flex items-center justify-between gap-2 rounded-2xl border-2 px-4 py-3 text-left text-sm font-semibold transition-colors ${
                        selected
                          ? "border-ink bg-eucalyptus/30 text-ink shadow-ink"
                          : "border-line bg-paper-light text-ink-soft hover:border-ink/40"
                      }`}
                    >
                      <span>{opt}</span>
                      {selected && <Check className="h-4 w-4 shrink-0 text-ink" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {validationError && (
            <p className="mt-3 text-xs font-semibold text-crimson">{validationError}</p>
          )}

          {/* Card Navigation Controls */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => void goPrev()}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-ink/25 bg-paper-light px-4 py-2.5 text-sm font-bold text-ink hover:border-ink disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>

            <span className="hidden text-[11px] font-medium text-ink-muted sm:inline">
              Swipe right to continue · Swipe left to go back
            </span>

            <div className="flex items-center gap-2">
              {!activeQuestion.required && (
                <button
                  type="button"
                  onClick={() => void handleSkip()}
                  className="rounded-xl px-3 py-2.5 text-xs font-semibold text-ink-muted hover:text-ink"
                >
                  Skip
                </button>
              )}
              <button
                type="button"
                onClick={() => void goNext()}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-ink bg-terracotta px-5 py-2.5 text-sm font-bold text-white shadow-ink hover:bg-terracotta-dark"
              >
                {editingFromReview
                  ? "Save & Return to Review"
                  : currentIndex === TOTAL_QUESTIONS - 1
                    ? "Review Answers"
                    : "Continue"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FINAL REVIEW SCREEN */}
      {isReviewScreen && (
        <div className="space-y-5">
          {QUESTIONNAIRE_SECTIONS.map((sectionName, sIdx) => {
            const sectionQuestions = FLASHCARD_QUESTIONS.filter((q) => q.sectionIndex === sIdx);
            return (
              <section
                key={sectionName}
                className="rounded-3xl border-2 border-ink bg-paper-card p-5 shadow-card space-y-3"
              >
                <h2 className="text-sm font-bold uppercase tracking-wider text-terracotta">
                  {sectionName}
                </h2>
                <div className="divide-y divide-line">
                  {sectionQuestions.map((q) => {
                    const val = answers[q.id];
                    const display = Array.isArray(val)
                      ? val.join(", ")
                      : typeof val === "string"
                        ? val.trim()
                        : "";
                    return (
                      <div
                        key={q.id}
                        className="flex items-start justify-between gap-4 py-3 first:pt-1 last:pb-1"
                      >
                        <div className="min-w-0 space-y-0.5">
                          <div className="text-xs font-semibold text-ink-muted">
                            Q{q.number}. {q.question}
                          </div>
                          <div className="text-sm text-ink break-words">
                            {display || <span className="italic text-ink-muted">Skipped</span>}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingFromReview(true);
                            setCurrentIndex(q.number - 1);
                          }}
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line bg-paper-light px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-ink"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </button>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border-2 border-ink bg-ochre/35 p-5">
            <button
              type="button"
              disabled={generating}
              onClick={() => {
                setEditingFromReview(false);
                setCurrentIndex(TOTAL_QUESTIONS - 1);
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-ink bg-paper-card px-4 py-2.5 text-sm font-bold text-ink"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Q23
            </button>

            <button
              type="button"
              disabled={generating}
              onClick={() => void handleGeneratePersona()}
              className="inline-flex items-center gap-2 rounded-xl border-2 border-ink bg-terracotta px-6 py-3 text-sm font-bold text-white shadow-ink hover:bg-terracotta-dark disabled:opacity-60"
            >
              {generating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {generating ? "Generating Your Creator Persona..." : "Generate My Creator Persona"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
