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
  "/breakdown",
  "/budget",
  "/schedule",
  "/censor",
  "/cast-crew",
  "/marketing",
  "/rental",
  "/settings",
  "/subscription-success",
  "/order-summary",
  "/pricing",
  "/cart",
];

// Script sub-routes migrated to the shared chrome.
const MIGRATED_SCRIPT_SUBROUTES = [
  "write",
  "paid-ads",
  "social-media",
  "posters",
  "transit-media",
  "hoarding",
  "web-portals",
  "public-presence",
  "print-media/newspaper",
  "print-media/magazines",
  "broadcast-media/radio-ad",
  "broadcast-media/tv-ad",
];

function isMigratedPath(pathname: string): boolean {
  // Dashboard
  if (pathname === "/") return true;

  // /script is special: /script/[id] is migrated (Phase 3). Its media sub-routes
  // migrate one at a time (Phase 7); list the migrated ones here. Unmigrated
  // sub-routes still render their own inline TopBar.
  if (pathname.startsWith("/script")) {
    const segments = pathname.split("/").filter(Boolean); // ["script","<id>","<sub>",...]
    if (segments.length <= 2) return true; // /script/[id]
    const sub = segments.slice(2).join("/"); // e.g. "paid-ads" or "print-media/newspaper"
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
