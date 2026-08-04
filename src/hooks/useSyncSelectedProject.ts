"use client";

import { useEffect, useRef } from "react";
import { useAuditionStore } from "@/store/useAuditionStore";
import { resolveMovieId } from "@/hooks/useSelectedMovieId";
import apiClient from "@/lib/api-client";

/**
 * Reconcile the globally-selected project (`selectedMovie` in the audition
 * store) with the project route the user is actually viewing.
 *
 * Script / breakdown / budget pages are driven by the `[id]` in their URL, but
 * the audition surface scopes its data off the persisted `selectedMovie`. That
 * value is only ever updated when a project is picked from the Movies list or
 * Recent Projects, so reaching a project any other way (direct URL, deep link,
 * page refresh, browser back/forward) left `selectedMovie` on the PREVIOUS
 * project - and the audition list then scoped to that stale movie and showed
 * the wrong project's auditions.
 *
 * Passing the current route's movie id here keeps them in sync: when it differs
 * from the stored selection we pull the full project-setup-details payload and
 * store it. The audition surface reads its unlock state and movie scope off
 * that payload, so it is stored whole (never trimmed) regardless of setup
 * progress.
 */
export function useSyncSelectedProject(movieId?: string) {
  const { selectedMovie, selectMovie } = useAuditionStore();
  const syncingFor = useRef<string | null>(null);

  useEffect(() => {
    if (!movieId) return;
    // Already pointing at this project - nothing to do (e.g. arrived via the
    // Movies list, which already called selectMovie).
    if (resolveMovieId(selectedMovie) === movieId) return;
    // A fetch for this same target is already in flight.
    if (syncingFor.current === movieId) return;
    syncingFor.current = movieId;

    let cancelled = false;
    (async () => {
      try {
        const { data }: any = await apiClient.get(
          `/audition-projects/project-setup-details/${movieId}/`,
        );
        if (cancelled || !data) return;
        // Always store the full project-setup payload. Setup-completeness is
        // derived from its fields (see isProjectSetupComplete), NOT from the
        // hardcoded `is_completed` flag, so a partial payload must never be
        // trimmed to a minimal shape here - that would drop the setup fields
        // and wrongly re-lock the audition surface.
        selectMovie(data);
      } catch (err) {
        console.error("Failed to sync selected project from route", err);
      } finally {
        if (syncingFor.current === movieId) syncingFor.current = null;
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [movieId, selectedMovie, selectMovie]);
}
