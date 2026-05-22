import { create } from "zustand";
import { persist } from "zustand/middleware";

interface LayoutState {
  sidebarExpanded: boolean;
  setSidebarExpanded: (expanded: boolean) => void;
  toggleSidebar: () => void;
}

/**
 * Sidebar expand/collapse state, persisted to localStorage so the user's
 * choice survives reloads and is restored on next visit.
 */
export const useLayoutStore = create<LayoutState>()(
  persist(
    (set) => ({
      sidebarExpanded: false,
      setSidebarExpanded: (expanded: boolean) => set({ sidebarExpanded: expanded }),
      toggleSidebar: () =>
        set((state) => ({ sidebarExpanded: !state.sidebarExpanded })),
    }),
    {
      name: "cineartery:sidebar-expanded",
      // only persist the flag, not the actions
      partialize: (state) => ({ sidebarExpanded: state.sidebarExpanded }),
    }
  )
);
