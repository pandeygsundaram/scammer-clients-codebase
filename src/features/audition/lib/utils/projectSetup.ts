/**
 * Single source of truth for reading an audition Project Setup payload.
 *
 * The same ten fields decide two things that MUST agree:
 *   1. the "N / 10 fields completed" header on the Project Setup screen, and
 *   2. whether the audition surface is unlocked (see useProjectSetupComplete /
 *      Auditions.tsx / ScriptTopbarTabs).
 *
 * They used to be computed separately and drifted apart: the screen resolves
 * the poster with fallbacks (`image` -> `movie.image` -> ...), the title from
 * several key variants, and the status only when it is a string - while the
 * gate checked the raw flat keys. A completed project whose poster lived on
 * `movie.image` therefore read as "incomplete" to the gate and kept asking the
 * user to set the project up again. Both now go through `normalizeProjectSetup`
 * so they can never disagree.
 *
 * The input can be any project-setup-shaped value: the project-setup-details
 * GET payload, a save response, or the persisted `selectedMovie`.
 */
export interface NormalizedProjectSetup {
  filmTitle: string;
  posterImage: string | File | null;
  projectType: unknown;
  genre: unknown[];
  projectDescription: string;
  industry: unknown[];
  language: unknown[];
  filmStatus: string;
  producerName: string;
  directorName: string;
}

export function normalizeProjectSetup(data: any): NormalizedProjectSetup {
  return {
    filmTitle: data?.projectName ?? data?.project_name ?? data?.title ?? "",
    projectType: data?.project_type ?? null,
    genre: data?.category ?? [],
    projectDescription: data?.description ?? "",
    industry: data?.film_industry ?? [],
    language: data?.language ?? [],
    filmStatus: typeof data?.status === "string" ? data.status : "",
    producerName: data?.producer_name ?? "",
    directorName: data?.director_name ?? "",
    posterImage:
      data?.image ??
      data?.display_picture ??
      data?.posterUrl ??
      data?.display_image ??
      data?.movie?.image ??
      data?.movie?.display_picture ??
      data?.movie?.posterUrl ??
      data?.movie?.display_image ??
      null,
  };
}

// The ten fields the Project Setup screen counts towards "N / 10 completed".
export const PROJECT_SETUP_FIELD_KEYS: (keyof NormalizedProjectSetup)[] = [
  "filmTitle",
  "posterImage",
  "projectType",
  "genre",
  "projectDescription",
  "industry",
  "language",
  "filmStatus",
  "producerName",
  "directorName",
];

export const hasSetupValue = (value: unknown): boolean => {
  if (Array.isArray(value)) return value.length > 0;
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim() !== "";
  return !!value;
};

/**
 * Pure resolver - has the Project Setup actually been completed?
 *
 * IMPORTANT - do NOT use `selectedMovie.is_completed`: the backend hardcodes
 * that flag to `true` (it only means "a setup record exists"), so gating on it
 * reports every project as fully set up.
 */
export function isProjectSetupComplete(selectedMovie: unknown): boolean {
  if (!selectedMovie) return false;
  const normalized = normalizeProjectSetup(selectedMovie);
  return PROJECT_SETUP_FIELD_KEYS.every((key) =>
    hasSetupValue(normalized[key]),
  );
}
