import type { PhaseKey } from "./scheduleTypes";

export const PHASES: PhaseKey[] = [
  "Development",
  "Pre-Production",
  "Production",
  "Post-Production",
  "Censor & Upload",
  "Marketing",
  "Release",
];

export const PHASE_CATEGORIES: Record<PhaseKey, string[]> = {
  "Development": [
    "Story Development", "Research", "Script Writing", "Screenplay Drafts",
    "Dialogues", "Script Revisions", "Script Final Draft", "Rights & Legal",
    "Pitch Deck Creation", "Financing / Investors",
  ],
  "Pre-Production": [
    "Storyboard", "Shot Listing / Division", "Location Scout", "Casting",
    "Crew Hiring", "Art Direction", "Wardrobe & Props", "Equipment Rental",
    "Production Schedule", "Budget Finalization",
  ],
  "Production": [
    "Principal Photography", "Second Unit", "Stunt Coordination",
    "VFX Plates", "Sound Recording", "Daily Review",
  ],
  "Post-Production": [
    "Video Editing", "Color Grading", "Sound Mixing",
    "VFX / Animation", "Music Score", "Titles & Credits",
  ],
  "Censor & Upload": [
    "Censor Submission", "Review & Clearance", "DCP Creation", "Digital Upload",
  ],
  "Marketing": [
    "Trailer Cut", "Poster Design", "Social Media Campaign", "Press Kit",
  ],
  "Release": [
    "Theatrical Release", "OTT Release", "Physical Media",
  ],
};

export const PHASE_COLORS: Record<PhaseKey, string> = {
  "Development": "#4f46e5",
  "Pre-Production": "#3b82f6",
  "Production": "#10b981",
  "Post-Production": "#f59e0b",
  "Censor & Upload": "#8b5cf6",
  "Marketing": "#ef4444",
  "Release": "#ec4899",
};

export const PHASE_BG: Record<PhaseKey, string> = {
  "Development": "#eef2ff",
  "Pre-Production": "#eff6ff",
  "Production": "#f0fdf4",
  "Post-Production": "#fffbeb",
  "Censor & Upload": "#f5f3ff",
  "Marketing": "#fef2f2",
  "Release": "#fdf4ff",
};

export const STATUS_STYLES: Record<string, { bg: string; text: string; dot: string }> = {
  "In Progress": { bg: "#dbeafe", text: "#1d4ed8", dot: "#3b82f6" },
  "On Hold":     { bg: "#fef9c3", text: "#854d0e", dot: "#f59e0b" },
  "Needs Review":{ bg: "#ede9fe", text: "#6d28d9", dot: "#8b5cf6" },
  "Completed":   { bg: "#dcfce7", text: "#166534", dot: "#10b981" },
};

export const TIMELINE_COLORS = ["#4f46e5", "#8b5cf6", "#f97316", "#6b7280", "#10b981", "#3b82f6"];

export const VIEW_DAY_WIDTH: Record<string, number> = {
  Day: 56,
  Week: 28,
  Month: 20,
  Year: 8,
};

export const VIEW_TOTAL_DAYS: Record<string, number> = {
  Day: 30,
  Week: 90,
  Month: 180,
  Year: 365,
};

export const ROW_HEIGHT = 32;
export const HEADER_HEIGHT = 80;
