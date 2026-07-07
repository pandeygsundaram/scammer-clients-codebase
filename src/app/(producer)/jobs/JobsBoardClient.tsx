"use client";

import { useEffect, useState } from "react";

import { AllBookingsBoard } from "@/features/booking/components/AllBookings/AllBookingsBoard";

/**
 * Client-only wrapper for the Jobs board. The board is fully client-data-driven
 * (React Query) and renders Radix Select/DropdownMenu (which use `useId`).
 * Rendering it during SSR produces `useId` values that don't match the client
 * tree once app chrome/stores hydrate, causing a hydration mismatch. Deferring
 * to after mount renders it purely on the client and sidesteps that.
 */
export function JobsBoardClient() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;
  return <AllBookingsBoard variant="jobs" />;
}
