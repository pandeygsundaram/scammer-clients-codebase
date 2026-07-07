"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";

import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import { adOrderAPI } from "@/lib/api/ad-order";
import { useBookingStore } from "@/store/useBookingStore";
import BookingOverview from "./components/Overview/BookingOverview";
import { AllBookingsBoard } from "./components/AllBookings/AllBookingsBoard";
import { useBookingsQuery } from "./lib/api/queries";
import { toCategory } from "./lib/roles";

export interface BookingUser {
  id: string;
  role: string;
}

/**
 * Entry point for the producer Booking & Call Sheets feature. Tab-driven via
 * the `?tab=` search param (All Booking / Cast & Crew / Rental / Market). The
 * viewer here is always the Producer; the same panels serve reviewing roles
 * later with a different `viewerRole` (see lib/config/bookingViewConfig.ts).
 */
export default function BookingPage({ user: _user }: { user: BookingUser }) {
  const searchParams = useSearchParams();
  const category = toCategory(searchParams?.get("tab"));
  const movieId = useSelectedMovieId();

  // On landing on /booking, hit the real ad-order list scoped to this project
  // so we can validate the `?movie=` filter against the network logs.
  useEffect(() => {
    if (!movieId) return;
    adOrderAPI
      .getOrders(movieId)
      .then((res) => console.log("[ad-order] orders for movie", movieId, res))
      .catch((err) => console.error("[ad-order] fetch failed", err));
  }, [movieId]);

  return (
    <div className="min-h-screen bg-indigo-50/10">
      {category === "all" ? (
        <AllBookingView />
      ) : (
        <AllBookingsBoard key={category} category={category} />
      )}
    </div>
  );
}

/**
 * The landing tab. A first-time producer (no bookings yet) sees the welcome
 * screen; clicking "Book now" opens the Orders & Bookings board. Once a booking
 * exists, the welcome is skipped and the board shows directly.
 */
function AllBookingView() {
  const movieId = useSelectedMovieId();
  const projectId = movieId || "demo-project";
  const { data: bookings = [], isLoading } = useBookingsQuery(projectId);
  const boardEntered = useBookingStore((s) => s.boardEntered);
  const setBoardEntered = useBookingStore((s) => s.setBoardEntered);

  if (isLoading) return null;
  if (bookings.length === 0 && !boardEntered) {
    return <BookingOverview onStart={() => setBoardEntered(true)} />;
  }

  return <AllBookingsBoard />;
}
