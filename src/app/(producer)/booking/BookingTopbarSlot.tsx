"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";

import { useTopbarSlot } from "@/hooks/useTopbarSlot";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import { useBookingStore } from "@/store/useBookingStore";
import { BookingTopbarTabs } from "@/components/booking/BookingTopbarTabs";
import { useBookingsQuery } from "@/features/booking/lib/api/queries";
import { toCategory } from "@/features/booking/lib/roles";

/**
 * Publishes the booking category tabs into the shared Topbar - EXCEPT on the
 * first-time welcome screen, where only the project name should show. The
 * welcome appears on the "all" tab while there are zero bookings and the
 * producer hasn't entered the board yet; in that state we publish no tabs.
 */
export function BookingTopbarSlot() {
  const searchParams = useSearchParams();
  const category = toCategory(searchParams?.get("tab"));
  const movieId = useSelectedMovieId();
  const projectId = movieId || "demo-project";
  const { data: bookings = [] } = useBookingsQuery(projectId);
  const boardEntered = useBookingStore((s) => s.boardEntered);

  const showWelcome = category === "all" && bookings.length === 0 && !boardEntered;

  const left = useMemo(() => (showWelcome ? null : <BookingTopbarTabs />), [showWelcome]);
  useTopbarSlot({ left });
  return null;
}
