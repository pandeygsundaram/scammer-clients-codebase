"use client";

import { cn } from "@/lib/utils";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import { useBookingChatStore } from "@/store/useBookingChatStore";
import { BookingChatPanel, MinimizedChatBar } from "./BookingChatPanel";

/**
 * Bottom-right dock of open booking chat windows (LinkedIn/FB style), max 3.
 * On desktop they sit side-by-side; on mobile only the front (most recent)
 * window is shown full-screen, the rest are hidden until brought forward.
 */
export function BookingChatDock() {
  const panels = useBookingChatStore((s) => s.panels);
  const movieId = useSelectedMovieId();

  if (panels.length === 0) return null;

  return (
    <div className="pointer-events-none fixed bottom-0 right-0 z-[80] flex items-end justify-end gap-3 p-0 md:p-4">
      {panels.map((panel, i) => {
        const isFront = i === panels.length - 1;
        return (
          <div
            key={panel.target.userId}
            className={cn(
              "pointer-events-auto",
              // Mobile shows only the front window (full-screen via the panel).
              !isFront && !panel.minimized && "max-md:hidden"
            )}
          >
            {panel.minimized ? (
              <MinimizedChatBar target={panel.target} focusNonce={panel.focusNonce} />
            ) : (
              <BookingChatPanel
                target={panel.target}
                focusNonce={panel.focusNonce}
                movieId={movieId || null}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
