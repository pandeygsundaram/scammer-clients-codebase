"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import { useResolvedUser } from "@/hooks/useResolvedUser";
import { getNav, roleToCategory } from "./navRegistry";
import { SidebarShell } from "./SidebarShell";
import { useProjectCapabilities } from "@/features/collaboration/useProjectAccess";

/**
 * Capability-driven Sidebar. The capability set now comes from the
 * collaboration `my-access` endpoint (owner → everything; collaborator → base
 * chrome + granted module scopes; outside a project or while loading →
 * everything). The registry then filters the nav to those capabilities.
 *
 * IMPORTANT: hiding a nav item is UX only - real access is enforced server-side
 * (the collaboration permission layer on each module's data API).
 */
export function Sidebar() {
  const pathname = usePathname();
  const capabilities = useProjectCapabilities();
  // The MOVIE id comes from the store's selectedMovie.movie.id. The URL cannot
  // be used: /script/<id>/write carries the SCREENPLAY id, not the movie id, so
  // building project links (Breakdown, Censor) off it produced 404s.
  //
  // The store is client-only, so reading it during the server render would cause
  // a hydration mismatch. We gate it behind `mounted`: on the server and the
  // first client render movieId is "" (links fall back to /movies), then after
  // mount it resolves to the real id and the links update. Server and initial
  // client markup match, so there is no hydration warning.
  const storeMovieId = useSelectedMovieId();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const movieId = mounted ? storeMovieId : "";

  // The logged-in role decides which nav to show on shared/non-namespaced
  // routes (mainly "/"), so a rental / marketing / cast-crew user sees their
  // own sidebar there instead of the producer default. `stakeholder` (the
  // account-type code) is the stable classifier; the resolved role is a
  // fallback.
  const { data: session } = useSession();
  const stakeholder = (session?.user as { stakeholder?: string } | undefined)?.stakeholder;
  const { role } = useResolvedUser();
  const category = roleToCategory(stakeholder, role);

  const isCastCrew = category === "cast-crew";
  const homeHref = isCastCrew ? "/cast-crew" : "/";

  const { menu, pages } = getNav(capabilities, { pathname, movieId, homeHref, role: category });

  return <SidebarShell menu={menu} pages={pages} />;
}
