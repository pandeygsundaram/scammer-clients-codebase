import { create } from "zustand";
import { persist } from "zustand/middleware";

interface CastCrewState {
  activeTab: "all-jobs" | "interested" | "applications" | "saved-jobs";
  viewMode: "productions" | "roles";
  profile: any;
  selectedJob: string | null;

  // Actions
  setActiveTab: (tab: any) => void;
  setProfile: (profile: any) => void;
  setViewMode: (mode: any) => void;
  setSelectedJob: (job: any) => void;
}

export const useCastCrewStore = create<CastCrewState>()(
  persist(
    (set) => ({
      activeTab: "all-jobs",
      viewMode: "productions",
      profile: null,
      selectedJob: null,

      setActiveTab: (activeTab) => set({ activeTab }),
      setProfile: (profile) => set({ profile }),
      setViewMode: (viewMode) => set({ viewMode }),
      setSelectedJob: (selectedJob) => set({ selectedJob }),
    }),
    {
      name: "cast-crew-storage",
      partialize: (state) => ({ profile: state.profile }),
    }
  )
);
