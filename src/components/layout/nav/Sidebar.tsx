"use client";

import { usePathname } from "next/navigation";
import { useAuditionStore } from "@/store/useAuditionStore";
import {
  getNav,
  ALL_CAPABILITIES,
  type Capability,
} from "./navRegistry";
import { SidebarShell } from "./SidebarShell";

/**
 * Resolve the current user's capabilities (what modules they may access).
 *
 * TODAY: coarse — derived from the account role. Producer gets all producer
 * modules. This is the seam where, once the backend exposes per-project /
 * per-module grants (team shares), we merge the user's real grant set instead.
 *
 * IMPORTANT: capabilities here drive only what the SIDEBAR shows. Actual access
 * must be enforced server-side (middleware + each module's data API). Hiding a
 * nav item is not a security boundary.
 */
function useCapabilities(): Capability[] {
  // TODO: replace with real per-user grant resolution once the backend returns
  // grants. For now everything is granted; the route-driven category selection
  // in the registry already scopes which items are relevant.
  return ALL_CAPABILITIES;
}

/**
 * Capability-driven Sidebar. Resolves the user's capabilities, asks the
 * registry which nav items they may see, and renders the single reusable
 * SidebarShell. The shell stays mounted across navigations — only items change.
 */
export function Sidebar() {
  const pathname = usePathname();
  const capabilities = useCapabilities();
  const { selectedMovie } = useAuditionStore();
  const movieId = selectedMovie?.movie?.id ?? (selectedMovie as any)?.id;

  const { menu, pages } = getNav(capabilities, { pathname, movieId });

  return <SidebarShell menu={menu} pages={pages} />;
}
