import type { StampTone } from "@/components/afro/StampFrame";

export type CrewId = "snap" | "reel" | "quill" | "echo" | "pixel" | "tick";

export interface CrewMemberMeta {
  id: CrewId;
  name: string;
  role: string;
  tagline: string;
  tone: StampTone;
  bodyFill: string;
  accentFill: string;
  rotation: number;
}

export const CREW_MEMBERS: CrewMemberMeta[] = [
  {
    id: "snap",
    name: "Snap",
    role: "Photographer",
    tagline: "Frames high-save carousels & visual proof.",
    tone: "coral",
    bodyFill: "#262624",
    accentFill: "#EBC66A",
    rotation: -2.2,
  },
  {
    id: "reel",
    name: "Reel",
    role: "Video Creator",
    tagline: "Structures hooks & pacing for short-form video.",
    tone: "crimson",
    bodyFill: "#262624",
    accentFill: "#F1E8D8",
    rotation: 1.8,
  },
  {
    id: "quill",
    name: "Quill",
    role: "Writer & Captions",
    tagline: "Shapes scripts & captions in your exact voice.",
    tone: "mustard",
    bodyFill: "#1B1B1A",
    accentFill: "#2E7D4F",
    rotation: -1.4,
  },
  {
    id: "echo",
    name: "Echo",
    role: "Podcaster & Audio",
    tagline: "Turns commentary into spoken storytelling.",
    tone: "forest",
    bodyFill: "#1B1B1A",
    accentFill: "#B9D39B",
    rotation: 2.1,
  },
  {
    id: "pixel",
    name: "Pixel",
    role: "Designer",
    tagline: "Keeps your visual identity unmistakably yours.",
    tone: "pink",
    bodyFill: "#262624",
    accentFill: "#EBC66A",
    rotation: -1.8,
  },
  {
    id: "tick",
    name: "Tick",
    role: "Scheduler & Planner",
    tagline: "Tracks cadence, consistency & next posts.",
    tone: "sage",
    bodyFill: "#1B1B1A",
    accentFill: "#EC8A5E",
    rotation: 1.5,
  },
];
