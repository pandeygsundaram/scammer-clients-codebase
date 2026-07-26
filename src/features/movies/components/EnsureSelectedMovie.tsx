"use client";

import { useEffect } from "react";
import apiClient from "@/lib/api-client";
import { useAuditionStore } from "@/store/useAuditionStore";
import { resolveMovieId } from "@/hooks/useSelectedMovieId";
import type { Project } from "@/features/audition/lib/utils/types";

/**
 * Populates the audition store's `selectedMovie` when a producer project surface
 * loads. Render this on any project landing page (script, breakdown, censor)
 * with the server-resolved MOVIE id.
 *
 * WHY: opening a project from the Movies list goes through
 * `ViewMovies.enterProject`, which calls `selectMovie(...)` and fills the store.
 * But other entry points - the dashboard's Recent Projects link, a deep link, a
 * hard refresh - navigate straight to `/script/<id>` without ever selecting the
 * movie, so the store stays empty. On `/script/<screenplayId>/write` the URL id
 * is the SCREENPLAY id (not the movie id), so with an empty store the sidebar's
 * project links (Breakdown, Budget, ...) have no movie id to build on and fall
 * back to `/movies`. This component closes that gap centrally.
 *
 * It mirrors `enterProject`: fetch project-setup-details, then store the nested
 * completed-project payload (so the audition surface still gets its setup id) or
 * a flat `{ id }` for an incomplete project. It only writes when the store does
 * not already resolve to this movie, so it never clobbers a richer value.
 */
export function EnsureSelectedMovie({ movieId }: { movieId: string }) {
  const { selectedMovie, selectMovie } = useAuditionStore();

  useEffect(() => {
    if (!movieId) return;
    // Already pointing at this movie - leave the (possibly richer) value alone.
    if (resolveMovieId(selectedMovie) === movieId) return;

    // A flat id is enough for the sidebar (resolveMovieId reads `.id`). The full
    // Project shape is only satisfied loosely at runtime everywhere, so cast.
    const flatSeed = { id: movieId } as unknown as Project;

    let cancelled = false;
    (async () => {
      try {
        const { data }: any = await apiClient.get(
          `/audition-projects/project-setup-details/${movieId}/`,
        );
        if (cancelled) return;
        if (data && typeof data.is_completed === "boolean") {
          selectMovie(data.is_completed === false ? flatSeed : data);
        } else {
          selectMovie(flatSeed);
        }
      } catch {
        // Even on failure, seed a flat id so the sidebar can build valid links.
        if (!cancelled) selectMovie(flatSeed);
      }
    })();

    return () => {
      cancelled = true;
    };
    // Re-run only when the target movie changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [movieId]);

  return null;
}
