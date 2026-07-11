"use client";

import { usePathname } from "next/navigation";

/**
 * True when the current route is a producer project (movie) surface.
 *
 * The "inside a project" surfaces are: /script/<id>/..., /breakdown/...,
 * /audition*, /budget*, /schedule*, /booking*, /cart*, /censor/<id>/...,
 * /messages/<id>. Bare /messages (no movie id) is intentionally excluded -
 * that's the cross-project messages surface, not a project surface.
 *
 * Used by the shared Topbar to decide whether to render project-only chrome
 * (the V2 + movie name header, plus the Cart/Comment/Share controls).
 */
export function useIsInProject(): boolean {
  const pathname = usePathname();
  return (
    pathname.startsWith("/script/") ||
    pathname.startsWith("/breakdown/") ||
    pathname.startsWith("/audition") ||
    pathname.startsWith("/budget") ||
    pathname.startsWith("/schedule") ||
    pathname.startsWith("/booking") ||
    pathname.startsWith("/billing") ||
    pathname.startsWith("/cart") ||
    pathname.startsWith("/censor/") ||
    pathname.startsWith("/messages/")
  );
}
