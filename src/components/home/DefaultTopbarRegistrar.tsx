"use client";

import { useTopbarSlot } from "@/hooks/useTopbarSlot";

/**
 * Opts the current page into the shared producer Topbar with no custom slot
 * content — i.e. only the standardized right-side controls (FAQ, Messages,
 * Notifications, Profile, Logout). Use this on pages like Dashboard or Movies
 * that don't need page-specific left/right content.
 */
export function DefaultTopbarRegistrar() {
  useTopbarSlot({});
  return null;
}
