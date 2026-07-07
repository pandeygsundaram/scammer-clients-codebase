import { create } from "zustand";

/** A talent/vendor the producer wants to chat with from a booking row. */
export interface BookingChatTarget {
  userId: string;
  name: string;
  image?: string;
  userType?: string;
  /** True when `userId` is already the auth User id (e.g. the producer/client
   *  on a non-producer job), so the chat panel skips the talent-database lookup. */
  preResolved?: boolean;
}

export interface BookingChatPanelState {
  target: BookingChatTarget;
  minimized: boolean;
  /** Bumped each time the chat is (re)opened - drives a brief highlight pulse
   *  so re-selecting an already-open chat draws attention instead of duplicating. */
  focusNonce: number;
}

interface BookingChatStore {
  panels: BookingChatPanelState[];
  /** Open a chat. Re-opening an existing target un-minimizes + brings it to the
   *  front. New distinct targets append; beyond MAX_PANELS the oldest is flushed. */
  open: (target: BookingChatTarget) => void;
  close: (userId: string) => void;
  setMinimized: (userId: string, minimized: boolean) => void;
}

export const MAX_BOOKING_CHAT_PANELS = 3;

export const useBookingChatStore = create<BookingChatStore>((set) => ({
  panels: [],
  open: (target) =>
    set((state) => {
      const existing = state.panels.find((p) => p.target.userId === target.userId);
      if (existing) {
        // Already open: bring to front, un-minimize, and pulse (no duplicate).
        return {
          panels: [
            ...state.panels.filter((p) => p.target.userId !== target.userId),
            { ...existing, target, minimized: false, focusNonce: existing.focusNonce + 1 },
          ],
        };
      }
      const next = [...state.panels, { target, minimized: false, focusNonce: 1 }];
      // FIFO flush: keep only the most recent MAX_BOOKING_CHAT_PANELS.
      return { panels: next.slice(-MAX_BOOKING_CHAT_PANELS) };
    }),
  close: (userId) =>
    set((state) => ({ panels: state.panels.filter((p) => p.target.userId !== userId) })),
  setMinimized: (userId, minimized) =>
    set((state) => ({
      panels: state.panels.map((p) =>
        p.target.userId === userId ? { ...p, minimized } : p
      ),
    })),
}));
