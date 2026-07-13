"use client";

import { useTopbarSlot } from "@/hooks/useTopbarSlot";

/**
 * Opts the producer Billing page into the shared project Topbar so the
 * selected project's name/version render in the topnav (same pattern as
 * Booking/Budget). Billing has no sub-tabs, so no left slot is published;
 * this also clears any stale tabs left over from a previous route.
 */
export function BillingTopbarSlot() {
  useTopbarSlot({ left: null, right: null });
  return null;
}
