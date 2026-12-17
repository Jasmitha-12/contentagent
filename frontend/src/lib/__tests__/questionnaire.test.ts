import { describe, expect, it } from "vitest";
import {
  evaluateSwipeGesture,
  extractAnswersFromProfile,
  FLASHCARD_QUESTIONS,
  isQuestionAnswered,
  mapAnswersToOnboardingPayload,
  QUESTIONNAIRE_SECTIONS,
} from "../questionnaire";
import type { CreatorProfile } from "@/types/api";

describe("Milestone 2B — Flashcard Questionnaire & Swipe Logic", () => {
  it("defines all 23 questions across 6 sections with exact Q18 and Q20 options", () => {
    expect(QUESTIONNAIRE_SECTIONS).toHaveLength(6);
    expect(FLASHCARD_QUESTIONS).toHaveLength(23);
    expect(FLASHCARD_QUESTIONS.map((q) => q.number)).toEqual(
      Array.from({ length: 23 }, (_, i) => i + 1)
    );

    const q18 = FLASHCARD_QUESTIONS[17];
    expect(q18.id).toBe("production_style");
    expect(q18.options).toEqual([
      "Talking-head videos",
      "Voiceovers with B-roll",
      "Screen recordings or tutorials",
      "AI-generated videos",
      "Hybrid content",
      "Other",
    ]);

    const q20 = FLASHCARD_QUESTIONS[19];
    expect(q20.id).toBe("communication_style");
    expect(q20.options).toEqual([
      "Educational",
      "Conversational",
      "Entertaining",
      "Storytelling",
      "Professional",
      "A combination",
    ]);
  });

  it("evaluates horizontal swipe right/left while ignoring vertical scroll and short drags", () => {
    expect(evaluateSwipeGesture(85, 10)).toBe("next");
    expect(evaluateSwipeGesture(-85, -12)).toBe("prev");
    expect(evaluateSwipeGesture(30, 0)).toBeNull();
    expect(evaluateSwipeGesture(80, 90)).toBeNull(); // vertical scroll dominant
  });

  it("validates required and optional answers cleanly", () => {
    const q1 = FLASHCARD_QUESTIONS[0];
    const q8 = FLASHCARD_QUESTIONS[7];
    expect(isQuestionAnswered(q1, {})).toBe(false);
    expect(isQuestionAnswered(q1, { full_name: "Ananya Rao" })).toBe(true);
    expect(isQuestionAnswered(q8, { current_content_types: [] })).toBe(false);
    expect(isQuestionAnswered(q8, { current_content_types: ["Short-form Reels"] })).toBe(true);
  });

  it("maps and restores 23-question answers and resume index across refreshes", () => {
    const answers = {
      full_name: "Ananya Rao",
      instagram_handle: "@ananyarao",
      primary_niche: "Technology & AI",
      current_content_types: ["Short-form Reels", "Educational tutorials"],
      target_audience: "Early-career engineers",
      production_style: "Voiceovers with B-roll",
      communication_style: "Educational",
      main_goals: ["Grow reach and followers", "Land brand sponsorships"],
      six_month_goal: "Reach 50k engaged followers",
    };

    const payload = mapAnswersToOnboardingPayload(answers, 14, false);
    expect(payload.creator_name).toBe("Ananya Rao");
    expect(payload.instagram_handle).toBe("ananyarao");
    expect(payload.primary_niche).toBe("Technology & AI");
    expect(payload.tone).toBe("Educational");
    expect((payload.questionnaire_answers as Record<string, unknown>)._currentIndex).toBe(14);

    const mockProfile = {
      creator_name: "Ananya Rao",
      instagram_handle: "ananyarao",
      creator_description: "",
      primary_niche: "Technology & AI",
      sub_niche: "",
      content_formats: ["Short-form Reels", "Educational tutorials"],
      audience_expectations: "Early-career engineers",
      target_age_group: "",
      country: "India",
      preferred_language: "English",
      audience_problems: [],
      topics_to_cover: [],
      content_inspirations: "",
      production_constraints: "Voiceovers with B-roll",
      tone: "Educational",
      objectives: ["Grow reach and followers", "Land brand sponsorships"],
      topics_to_avoid: [],
      questionnaire_answers: payload.questionnaire_answers as Record<string, unknown>,
    } as unknown as CreatorProfile;

    const restored = extractAnswersFromProfile(mockProfile);
    expect(restored.currentIndex).toBe(14);
    expect(restored.answers.full_name).toBe("Ananya Rao");
    expect(restored.answers.six_month_goal).toBe("Reach 50k engaged followers");
    expect(restored.answers.main_goals).toEqual([
      "Grow reach and followers",
      "Land brand sponsorships",
    ]);
  });
});
