"use client";

import { useAuditionStore } from "@/store/useAuditionStore";

/**
 * Pure resolver: extract the MOVIE id from any selectedMovie-shaped value.
 *
 * Use this helper directly when you can't call the hook (e.g. inside a non-
 * component function or when the value comes from a prop instead of the store).
 * Otherwise prefer the `useSelectedMovieId` hook below, which calls this with
 * the current store value.
 */
export function resolveMovieId(selectedMovie: unknown): string {
  const sm = selectedMovie as any;
  return sm?.movie?.id ?? sm?.id ?? sm?.movie_id ?? "";
}

/**
 * Resolve the currently-selected MOVIE id from the audition store.
 *
 * `selectedMovie` lives in two shapes depending on the entry point:
 *
 *   • FLAT    — picked from the Movies list (project setup not yet complete):
 *                  `{ id, title, ... }`           ← `.id` is the movie id
 *
 *   • NESTED  — opened a completed project (set from project-setup-details):
 *                  `{ id, movie: { id, title, ... }, is_completed, ... }`
 *                                                  ← `.id` is the SETUP id,
 *                                                    `.movie.id` is the movie id
 *
 * Reading `selectedMovie?.id` directly is therefore wrong for any caller that
 * actually needs the *movie* id — it silently returns the setup id when the
 * payload is nested. This hook handles both shapes (plus a legacy `movie_id`
 * field that some older payloads carry).
 *
 * IMPORTANT — when NOT to use this:
 *   The audition surface has its own concept of a "project id" which is the
 *   project-setup record id (used by `/audition-projects/?project=` and
 *   friends). Those call sites must keep reading `selectedMovie?.id` —
 *   *that's* the project id, by design. Do not replace those with this hook.
 */
export function useSelectedMovieId(): string {
  const { selectedMovie } = useAuditionStore();
  return resolveMovieId(selectedMovie);
}
