"use client";

import { usePathname } from "next/navigation";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import { useResolvedUser } from "@/hooks/useResolvedUser";
import { getNav } from "./navRegistry";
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
  const movieId = useSelectedMovieId();

  // Cast & crew accounts viewing a shared producer project get "Overview" sent
  // back to their own home instead of the producer dashboard.
  const { role } = useResolvedUser();
  const isCastCrew = ["cast", "crew"].includes((role ?? "").toLowerCase());
  const homeHref = isCastCrew ? "/cast-crew" : "/";

  const { menu, pages } = getNav(capabilities, { pathname, movieId, homeHref });

  return <SidebarShell menu={menu} pages={pages} />;
}
