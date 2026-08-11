import type { RoomTag } from "../types/room";

/** The approved set of room tags — see PROJECT_CHECKPOINT.md §6. */
export const AVAILABLE_TAGS: readonly RoomTag[] = [
  { id: "study", label: "Study & Homework" },
  { id: "teaching", label: "Teaching & Tutoring" },
  { id: "math", label: "Mathematics" },
  { id: "science", label: "Science" },
  { id: "tech", label: "Technology & Coding" },
  { id: "design", label: "Design & Art" },
  { id: "writing", label: "Writing & Ideas" },
  { id: "music", label: "Music & Media" },
  { id: "games", label: "Games & Fun" },
  { id: "planning", label: "Planning & Productivity" },
  { id: "business", label: "Business & Work" },
  { id: "community", label: "Community & Social" },
  { id: "language", label: "Language Learning" },
  { id: "brainstorm", label: "Brainstorming" },
  { id: "questions", label: "Questions & Help" },
  { id: "other", label: "Other / Misc" },
] as const;

export const OTHER_TAG_ID = "other";
export const MAX_TAGS = 3;
export const MAX_CUSTOM_TAG_LENGTH = 30;
