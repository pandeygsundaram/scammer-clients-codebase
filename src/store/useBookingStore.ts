/**
 * UI state for the producer Booking & Call Sheets feature.
 *
 * Server data (call sheets, bookings) lives in React Query - this store only
 * holds view/selection state, mirroring `useAuditionStore`. The selected movie
 * is read from `useSelectedMovieId()` at call sites, so it is NOT duplicated
 * here.
 */

import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { BookingFilters, CallSheetFilters } from "@/features/booking/lib/utils/types";

export type BookingTab = "all" | "cast-crew" | "rental" | "market";

interface BookingState {
  activeTab: BookingTab;
  /**
   * True once the producer has entered the Orders & Bookings board from the
   * first-time welcome screen. Drives whether the welcome (and thus the hidden
   * topnav categories) is shown while there are still zero bookings. Transient
   * - not persisted, so a fresh load with no bookings shows the welcome again.
   */
  boardEntered: boolean;
  selectedCallSheetId: string | null;
  callSheetFilters: CallSheetFilters;
  bookingFilters: BookingFilters;

  setActiveTab: (tab: BookingTab) => void;
  setBoardEntered: (entered: boolean) => void;
  selectCallSheet: (id: string | null) => void;
  setCallSheetFilters: (filters: CallSheetFilters) => void;
  setBookingFilters: (filters: BookingFilters) => void;
  reset: () => void;
}

const initial = {
  activeTab: "all" as BookingTab,
  boardEntered: false,
  selectedCallSheetId: null,
  callSheetFilters: {} as CallSheetFilters,
  bookingFilters: {} as BookingFilters,
};

export const useBookingStore = create<BookingState>()(
  persist(
    (set) => ({
      ...initial,
      setActiveTab: (activeTab) => set({ activeTab }),
      setBoardEntered: (boardEntered) => set({ boardEntered }),
      selectCallSheet: (selectedCallSheetId) => set({ selectedCallSheetId }),
      setCallSheetFilters: (callSheetFilters) => set({ callSheetFilters }),
      setBookingFilters: (bookingFilters) => set({ bookingFilters }),
      reset: () => set(initial),
    }),
    {
      name: "booking-storage",
      partialize: (state) => ({ activeTab: state.activeTab }),
    }
  )
);
