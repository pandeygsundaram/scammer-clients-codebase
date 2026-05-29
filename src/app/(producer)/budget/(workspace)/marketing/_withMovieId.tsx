"use client";

import type { ComponentType } from "react";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";

/**
 * Generic client wrapper for the Budget → Marketing media pages.
 *
 * These pages re-use the existing per-category page clients
 * (NewspaperPageClient, PaidAdsClient, …) which accept movieId as a prop.
 * In the /script/[id]/... routes that movieId came from the URL param;
 * here it comes from the audition store via `useSelectedMovieId()`.
 *
 * Renders a small "select a project" placeholder when no movie is
 * selected so the page doesn't crash on a cold deep-link.
 */
export function WithMovieId({
  Component,
  movieName = "Project",
  userName,
  userEmail,
}: {
  Component: ComponentType<any>;
  movieName?: string;
  userName?: string;
  userEmail?: string;
}) {
  const movieId = useSelectedMovieId();
  if (!movieId) {
    return (
      <div className="flex-1 flex items-center justify-center text-sm text-gray-400">
        Select a project from Movies to view this page.
      </div>
    );
  }
  return (
    <Component
      movieId={movieId}
      movieName={movieName}
      userName={userName}
      userEmail={userEmail}
    />
  );
}
