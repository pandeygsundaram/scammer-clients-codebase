"use client";

import { usePathname } from "next/navigation";
import Topbar from "./topbar";
import { useTopbarSlots } from "@/store/useTopbarSlots";

interface Props {
  name?: string | null;
}

/**
 * List of producer route prefixes that have been migrated to the shared
 * Topbar (no inline page-level Topbar). On these routes, the layout renders
 * `<Topbar />` with slot content published via `useTopbarSlot`.
 *
 * Unmigrated routes (e.g. /breakdown, /budget, /schedule) still render their
 * own inline Topbar; the shared Topbar is hidden so there's no double-stack.
 *
 * As new pages migrate, add their prefix here.
 */
const MIGRATED_PREFIXES = [
  "/movies",
  "/audition",
  "/booking",
  "/billing",
  "/breakdown",
  "/budget",
  "/schedule",
  "/censor",
  // Producer Calendar & Schedule. The rental / marketing / cast-crew calendars
  // are already covered by their own role prefixes below.
  "/calendar",
  "/cast-crew",
  "/marketing",
  "/rental",
  "/settings",
  "/subscription-success",
  "/order-summary",
  "/pricing",
  "/cart",
  "/messages",
  "/jobs",
];

// Script sub-routes migrated to the shared chrome. The media sub-routes
// (paid-ads, social-media, print-media/*, broadcast-media/*, etc.) used
// to live here too — they've since moved under /budget/marketing/* (see
// MIGRATED_PREFIXES) so only the script editor remains.
const MIGRATED_SCRIPT_SUBROUTES = ["write", "docs"];

function isMigratedPath(pathname: string): boolean {
  // Dashboard
  if (pathname === "/") return true;

  // /script is special: /script/[id] is migrated (the project root) and
  // /script/[id]/write is migrated (the editor). Other sub-routes either
  // don't exist anymore or render their own inline TopBar.
  if (pathname.startsWith("/script")) {
    const segments = pathname.split("/").filter(Boolean); // ["script","<id>","<sub>",...]
    if (segments.length <= 2) return true; // /script/[id]
    const sub = segments.slice(2).join("/");
    return MIGRATED_SCRIPT_SUBROUTES.includes(sub);
  }

  return MIGRATED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );
}

/**
 * Renders the shared producer Topbar for migrated routes only. Stays mounted
 * across SPA navigations between migrated routes — only slot content swaps.
 */
export function TopbarWithSlots({ name }: Props) {
  const pathname = usePathname();
  const leftSlot = useTopbarSlots((s) => s.leftSlot);
  const rightSlot = useTopbarSlots((s) => s.rightSlot);

  if (!isMigratedPath(pathname)) return null;
  return <Topbar name={name} leftSlot={leftSlot} rightSlot={rightSlot} />;
}
