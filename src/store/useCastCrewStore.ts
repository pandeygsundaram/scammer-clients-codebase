import { create } from "zustand";
import { persist } from "zustand/middleware";
import { ApiUserAccountResponse } from "@/features/cast-crew/types/apiProfile";

interface CastCrewState {
  activeTab: "all-jobs" | "interested" | "applications" | "saved-jobs";
  viewMode: "productions" | "roles";
  profile: ApiUserAccountResponse | null;
  selectedJob: string | null;

  // Actions
  setActiveTab: (tab: "all-jobs" | "interested" | "applications" | "saved-jobs") => void;
  setProfile: (profile: ApiUserAccountResponse | null) => void;
  setViewMode: (mode: "productions" | "roles") => void;
  setSelectedJob: (job: string | null) => void;
}

export const useCastCrewStore = create<CastCrewState>()(
  persist(
    (set) => ({
      activeTab: "all-jobs",
      viewMode: "productions",
      profile: null,
      selectedJob: null,

      setActiveTab: (activeTab: "all-jobs" | "interested" | "applications" | "saved-jobs") => set({ activeTab }),
      setProfile: (profile: ApiUserAccountResponse | null) => set({ profile }),
      setViewMode: (viewMode: "productions" | "roles") => set({ viewMode }),
      setSelectedJob: (selectedJob: string | null) => set({ selectedJob }),
    }),
    {
      name: "cast-crew-storage",
      partialize: (state: CastCrewState) => ({ profile: state.profile }),
    }
  )
);
