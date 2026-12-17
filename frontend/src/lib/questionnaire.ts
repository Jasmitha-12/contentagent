import type { CreatorProfile } from "@/types/api";

export type QuestionInputType = "text" | "textarea" | "single" | "multi";

export interface FlashcardQuestion {
  id: string;
  number: number;
  sectionIndex: number;
  sectionName: string;
  question: string;
  helper?: string;
  type: QuestionInputType;
  required?: boolean;
  placeholder?: string;
  options?: string[];
  allowCustomOption?: boolean;
}

export type QuestionnaireAnswerValue = string | string[];
export type QuestionnaireAnswers = Record<string, QuestionnaireAnswerValue>;

export const QUESTIONNAIRE_SECTIONS = [
  "Creator Identity",
  "Niche and Expertise",
  "Target Audience",
  "Content Strategy",
  "Production Style",
  "Goals",
] as const;

export const FLASHCARD_QUESTIONS: FlashcardQuestion[] = [
  // Section 1 — Creator Identity
  {
    id: "full_name",
    number: 1,
    sectionIndex: 0,
    sectionName: "Creator Identity",
    question: "What is your full name?",
    helper: "Used to personalize your Creator Persona and studio workspace.",
    type: "text",
    required: true,
    placeholder: "e.g. Ananya Rao",
  },
  {
    id: "instagram_handle",
    number: 2,
    sectionIndex: 0,
    sectionName: "Creator Identity",
    question: "What is your Instagram handle?",
    helper: "Optional — enter with or without @.",
    type: "text",
    placeholder: "@yourhandle",
  },
  {
    id: "creator_description",
    number: 3,
    sectionIndex: 0,
    sectionName: "Creator Identity",
    question: "How would you describe yourself as a creator?",
    helper: "A sentence or two about your background, identity, or perspective.",
    type: "textarea",
    placeholder: "e.g. Software engineer turned educator breaking down AI tools for everyday builders...",
  },
  {
    id: "motivation",
    number: 4,
    sectionIndex: 0,
    sectionName: "Creator Identity",
    question: "What originally motivated you to start creating content?",
    helper: "Helps capture your authentic voice and story.",
    type: "textarea",
    placeholder: "e.g. I wanted to share practical advice I wished I had when starting my career...",
  },

  // Section 2 — Niche and Expertise
  {
    id: "primary_niche",
    number: 5,
    sectionIndex: 1,
    sectionName: "Niche and Expertise",
    question: "What is your primary content niche?",
    helper: "Select the closest fit or enter your own.",
    type: "single",
    required: true,
    allowCustomOption: true,
    options: [
      "Technology & AI",
      "Personal Finance",
      "Business & Entrepreneurship",
      "Fitness & Wellness",
      "Education & Career",
      "Fashion & Beauty",
      "Lifestyle & Travel",
      "Food & Cooking",
      "Entertainment & Comedy",
    ],
    placeholder: "Or type your own primary niche...",
  },
  {
    id: "sub_niche",
    number: 6,
    sectionIndex: 1,
    sectionName: "Niche and Expertise",
    question: "What specific sub-niches or topics do you cover?",
    helper: "Narrowing your sub-niche improves positioning and topic relevance.",
    type: "text",
    placeholder: "e.g. First-job investing, solo dev AI workflows, strength training for beginners",
  },
  {
    id: "expertise_subjects",
    number: 7,
    sectionIndex: 1,
    sectionName: "Niche and Expertise",
    question: "What subjects are you knowledgeable or passionate about?",
    helper: "List skills, lived experiences, or domains you speak on confidently.",
    type: "textarea",
    placeholder: "e.g. Product design, budgeting, productivity systems, storytelling...",
  },
  {
    id: "current_content_types",
    number: 8,
    sectionIndex: 1,
    sectionName: "Niche and Expertise",
    question: "What type of content do you currently create?",
    helper: "Select all formats you already publish or plan to publish.",
    type: "multi",
    options: [
      "Short-form Reels",
      "Educational tutorials",
      "Carousels & guides",
      "Storytelling vlogs",
      "Product reviews & breakdowns",
      "Interviews & podcasts",
      "Opinion & commentary",
    ],
  },

  // Section 3 — Target Audience
  {
    id: "target_audience",
    number: 9,
    sectionIndex: 2,
    sectionName: "Target Audience",
    question: "Who is your ideal target audience?",
    helper: "Describe the people you most want watching and engaging with your content.",
    type: "textarea",
    required: true,
    placeholder: "e.g. Early-career professionals and college students looking to grow their skills...",
  },
  {
    id: "target_age_group",
    number: 10,
    sectionIndex: 2,
    sectionName: "Target Audience",
    question: "What age group are you primarily targeting?",
    type: "single",
    options: ["13–17", "18–24", "25–34", "35–44", "45+", "All ages"],
  },
  {
    id: "country",
    number: 11,
    sectionIndex: 2,
    sectionName: "Target Audience",
    question: "Which country or geographical audience are you targeting?",
    helper: "e.g. India, United States, Global English-speaking audience.",
    type: "text",
    placeholder: "e.g. India (Tier 1 & Tier 2 cities)",
  },
  {
    id: "primary_language",
    number: 12,
    sectionIndex: 2,
    sectionName: "Target Audience",
    question: "What language do you primarily create content in?",
    type: "single",
    allowCustomOption: true,
    options: ["English", "Hindi", "Hinglish", "Telugu", "Tamil", "Spanish", "Other"],
    placeholder: "Or specify another language...",
  },
  {
    id: "audience_problems",
    number: 13,
    sectionIndex: 2,
    sectionName: "Target Audience",
    question: "What problems, interests or needs does your audience have?",
    helper: "Separate multiple pain points or interests with commas or new lines.",
    type: "textarea",
    placeholder: "e.g. Overwhelmed by jargon, short on time, unsure which tools are worth learning...",
  },

  // Section 4 — Content Strategy
  {
    id: "topics_to_cover",
    number: 14,
    sectionIndex: 3,
    sectionName: "Content Strategy",
    question: "What content topics would you like to cover regularly?",
    helper: "Your recurring themes or future content pillars.",
    type: "textarea",
    placeholder: "e.g. Weekly tool breakdowns, career mistakes to avoid, behind-the-scenes builds...",
  },
  {
    id: "performing_content",
    number: 15,
    sectionIndex: 3,
    sectionName: "Content Strategy",
    question: "What type of content performs well or interests your audience?",
    helper: "Optional — share any patterns you've noticed in saves, shares, or comments.",
    type: "textarea",
    placeholder: "e.g. Step-by-step comparisons and relatable mistakes get the most saves...",
  },
  {
    id: "content_inspirations",
    number: 16,
    sectionIndex: 3,
    sectionName: "Content Strategy",
    question: "Which creators inspire your content style?",
    helper: "Optional — mention handles or names and what you admire about them.",
    type: "textarea",
    placeholder: "e.g. Ali Abdaal for clarity, Johnny Harris for visual storytelling...",
  },
  {
    id: "differentiator",
    number: 17,
    sectionIndex: 3,
    sectionName: "Content Strategy",
    question: "What makes your content different from other creators?",
    helper: "Your unique angle, lived experience, or delivery style.",
    type: "textarea",
    placeholder: "e.g. Real numbers, zero fluff, tested directly on live projects...",
  },

  // Section 5 — Production Style
  {
    id: "production_style",
    number: 18,
    sectionIndex: 4,
    sectionName: "Production Style",
    question: "How do you usually produce content?",
    type: "single",
    options: [
      "Talking-head videos",
      "Voiceovers with B-roll",
      "Screen recordings or tutorials",
      "AI-generated videos",
      "Hybrid content",
      "Other",
    ],
  },
  {
    id: "video_duration",
    number: 19,
    sectionIndex: 4,
    sectionName: "Production Style",
    question: "What is your preferred video duration?",
    type: "single",
    options: [
      "Under 30 seconds",
      "30–60 seconds",
      "60–90 seconds",
      "2–5 minutes",
      "Long-form (5+ minutes)",
      "Mix of short and long",
    ],
  },
  {
    id: "communication_style",
    number: 20,
    sectionIndex: 4,
    sectionName: "Production Style",
    question: "What is your preferred communication style?",
    type: "single",
    options: [
      "Educational",
      "Conversational",
      "Entertaining",
      "Storytelling",
      "Professional",
      "A combination",
    ],
  },

  // Section 6 — Goals
  {
    id: "main_goals",
    number: 21,
    sectionIndex: 5,
    sectionName: "Goals",
    question: "What are your main goals as a creator?",
    helper: "Select all that apply.",
    type: "multi",
    options: [
      "Grow reach and followers",
      "Build authority and trust",
      "Land brand sponsorships",
      "Sell digital products or courses",
      "Drive leads or clients",
      "Build a loyal community",
    ],
  },
  {
    id: "six_month_goal",
    number: 22,
    sectionIndex: 5,
    sectionName: "Goals",
    question: "What do you want to achieve over the next six months?",
    helper: "A concrete milestone you are working toward.",
    type: "textarea",
    placeholder: "e.g. Publish 3 Reels per week consistently and land my first 5 brand deals...",
  },
  {
    id: "topics_to_avoid",
    number: 23,
    sectionIndex: 5,
    sectionName: "Goals",
    question: "What topics or content styles would you prefer to avoid?",
    helper: "Optional — boundaries, off-limit topics, or styles that do not fit your brand.",
    type: "textarea",
    placeholder: "e.g. Clickbait drama, crypto hype, dance trends...",
  },
];

export function evaluateSwipeGesture(
  dx: number,
  dy: number,
  thresholdPx = 65
): "next" | "prev" | null {
  if (Math.abs(dx) < thresholdPx) return null;
  // Require horizontal dominance so vertical scrolling does not trigger card navigation
  if (Math.abs(dx) <= Math.abs(dy) * 1.4) return null;
  return dx > 0 ? "next" : "prev";
}

export function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;
  const tag = target.tagName.toUpperCase();
  if (["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A", "OPTION", "LABEL"].includes(tag)) {
    return true;
  }
  return Boolean(
    target.isContentEditable ||
      target.closest("input, textarea, select, button, a, [contenteditable='true']")
  );
}

export function splitListText(raw: QuestionnaireAnswerValue | undefined): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((s) => s.trim()).filter(Boolean);
  }
  return raw
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function isQuestionAnswered(
  q: FlashcardQuestion,
  answers: QuestionnaireAnswers
): boolean {
  const val = answers[q.id];
  if (Array.isArray(val)) return val.length > 0;
  return typeof val === "string" && val.trim().length > 0;
}

export function extractAnswersFromProfile(
  profile: CreatorProfile
): { answers: QuestionnaireAnswers; currentIndex: number } {
  const saved = (profile.questionnaire_answers || {}) as Record<string, unknown>;
  const answers: QuestionnaireAnswers = {};

  for (const q of FLASHCARD_QUESTIONS) {
    const raw = saved[q.id];
    if (Array.isArray(raw)) {
      answers[q.id] = raw.map((x) => String(x));
    } else if (typeof raw === "string") {
      answers[q.id] = raw;
    }
  }

  // Backfill from existing CreatorProfile columns if not yet in questionnaire_answers
  if (!answers.full_name && profile.creator_name) answers.full_name = profile.creator_name;
  if (!answers.instagram_handle && profile.instagram_handle) {
    answers.instagram_handle = profile.instagram_handle;
  }
  if (!answers.creator_description && profile.creator_description) {
    answers.creator_description = profile.creator_description;
  }
  if (!answers.primary_niche && profile.primary_niche) answers.primary_niche = profile.primary_niche;
  if (!answers.sub_niche && profile.sub_niche) answers.sub_niche = profile.sub_niche;
  if (!answers.current_content_types && profile.content_formats?.length) {
    answers.current_content_types = profile.content_formats;
  }
  if (!answers.target_audience && profile.audience_expectations) {
    answers.target_audience = profile.audience_expectations;
  }
  if (!answers.target_age_group && profile.target_age_group) {
    answers.target_age_group = profile.target_age_group;
  }
  if (!answers.country && profile.country) answers.country = profile.country;
  if (!answers.primary_language && profile.preferred_language) {
    answers.primary_language = profile.preferred_language;
  }
  if (!answers.audience_problems && profile.audience_problems?.length) {
    answers.audience_problems = profile.audience_problems.join(", ");
  }
  if (!answers.topics_to_cover && profile.topics_to_cover?.length) {
    answers.topics_to_cover = profile.topics_to_cover.join(", ");
  }
  if (!answers.content_inspirations && profile.content_inspirations) {
    answers.content_inspirations = profile.content_inspirations;
  }
  if (!answers.production_style && profile.production_constraints) {
    answers.production_style = profile.production_constraints;
  }
  if (!answers.communication_style && profile.tone) {
    answers.communication_style = profile.tone;
  }
  if (!answers.main_goals && profile.objectives?.length) {
    answers.main_goals = profile.objectives;
  }
  if (!answers.topics_to_avoid && profile.topics_to_avoid?.length) {
    answers.topics_to_avoid = profile.topics_to_avoid.join(", ");
  }

  const rawIdx = typeof saved._currentIndex === "number" ? saved._currentIndex : 0;
  const currentIndex = Math.max(0, Math.min(FLASHCARD_QUESTIONS.length, rawIdx));
  return { answers, currentIndex };
}

export function mapAnswersToOnboardingPayload(
  answers: QuestionnaireAnswers,
  currentIndex: number,
  onboardingCompleted = false
): Record<string, unknown> {
  const str = (k: string) => (typeof answers[k] === "string" ? (answers[k] as string).trim() : "");
  const arr = (k: string) => (Array.isArray(answers[k]) ? (answers[k] as string[]) : splitListText(answers[k]));

  const prodParts = [str("production_style"), str("video_duration")].filter(Boolean);
  const handle = str("instagram_handle").replace(/^@+/, "");

  return {
    creator_name: str("full_name") || undefined,
    instagram_handle: handle,
    creator_description: str("creator_description"),
    primary_niche: str("primary_niche"),
    sub_niche: str("sub_niche"),
    categories: splitListText(answers.expertise_subjects),
    content_formats: arr("current_content_types"),
    audience_expectations: str("target_audience"),
    target_age_group: str("target_age_group"),
    country: str("country") || "India",
    target_geography: str("country") || "India",
    preferred_language: str("primary_language") || "English",
    audience_language: str("primary_language") || "English",
    audience_problems: splitListText(answers.audience_problems),
    topics_to_cover: splitListText(answers.topics_to_cover),
    content_pillars: splitListText(answers.topics_to_cover),
    content_inspirations: str("content_inspirations"),
    production_constraints: prodParts.join(" · "),
    tone: str("communication_style") || "conversational",
    storytelling_style: str("differentiator") || str("communication_style"),
    objectives: arr("main_goals"),
    topics_to_avoid: splitListText(answers.topics_to_avoid),
    onboarding_completed: onboardingCompleted,
    questionnaire_answers: {
      ...answers,
      _currentIndex: currentIndex,
    },
  };
}
