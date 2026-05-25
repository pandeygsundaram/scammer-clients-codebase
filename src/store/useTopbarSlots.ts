import { create } from "zustand";
import type { ReactNode } from "react";

/**
 * Slot store for the shared producer Topbar.
 *
 * The Topbar shell is mounted at the layout level (gated by pathname in
 * `TopbarWithSlots`). Pages publish per-page content via `useTopbarSlot`,
 * which writes into this store. The Topbar reads `leftSlot` / `rightSlot`
 * and renders them inline.
 *
 * Because the Topbar shell is mounted by the layout (not the page), it does
 * NOT re-mount when navigating between migrated routes — only the slot
 * content swaps.
 */
type TopbarSlotsState = {
  leftSlot: ReactNode | null;
  rightSlot: ReactNode | null;
  setLeftSlot: (slot: ReactNode | null) => void;
  setRightSlot: (slot: ReactNode | null) => void;
};

export const useTopbarSlots = create<TopbarSlotsState>((set) => ({
  leftSlot: null,
  rightSlot: null,
  setLeftSlot: (slot) => set({ leftSlot: slot }),
  setRightSlot: (slot) => set({ rightSlot: slot }),
}));
