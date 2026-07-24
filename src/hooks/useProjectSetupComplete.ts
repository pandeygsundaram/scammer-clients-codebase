"use client";

import { useAuditionStore } from "@/store/useAuditionStore";

/**
 * Has the audition Project Setup actually been completed?
 *
 * IMPORTANT - do NOT use `selectedMovie.is_completed` for this. The backend
 * hardcodes that flag (`ProjectSetupSchema.get_is_completed` returns `True`
 * unconditionally), so it only really means "a setup record exists" - which is
 * also how the save flow reads it when choosing update-vs-create. Because it is
 * always true, gating on it reported every project as fully set up.
 *
 * Completion is therefore derived here from the same ten fields the Project
 * Setup screen counts in its "N / 10 fields completed" header. The
 * project-setup-details payload already returns all of them, so this needs no
 * extra request and no backend change.
 */
const FIELD_KEYS = [
  "project_name", // Film / Project name
  "image", // Poster image
  "project_type", // Project type
  "category", // Genres / Categories
  "description", // Project description
  "film_industry", // Film industry
  "language", // Languages
  "status", // Project status
  "producer_name", // Production & contact details
  "director_name",
] as const;

const hasValue = (value: unknown): boolean => {
  if (Array.isArray(value)) return value.length > 0;
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim() !== "";
  return !!value;
};

/**
 * Pure resolver - use when the value comes from a prop rather than the store.
 */
export function isProjectSetupComplete(selectedMovie: unknown): boolean {
  const setup = selectedMovie as Record<string, unknown> | null | undefined;
  if (!setup) return false;
  return FIELD_KEYS.every((key) => hasValue(setup[key]));
}

/**
 * Resolve setup-completeness for the currently-selected project.
 */
export function useProjectSetupComplete(): boolean {
  const { selectedMovie } = useAuditionStore();
  return isProjectSetupComplete(selectedMovie);
}
