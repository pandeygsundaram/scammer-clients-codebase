import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  Project,
  AuditionRole,
  AuditionFilterOptions,
  SortOptions,
  PaginationOptions
} from "@/features/audition/lib/utils/types";

interface AuditionState {
  selectedMovie: Project | null;
  selectedAuditionId: string;
  selectedRoleType: string | null;
  auditionTab: string | null;
  auditionMode: { id: string; status: boolean };
  auditions: AuditionRole[];
  filters: AuditionFilterOptions;
  sort: SortOptions;
  pagination: PaginationOptions;
  loading: boolean;
  error: string | null;

  // Actions
  selectMovie: (movie: Project) => void;
  clearSelectedMovie: () => void;
  setFilters: (filters: AuditionFilterOptions) => void;
  setAuditions: (auditions: AuditionRole[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setAuditionTab: (tab: string | null) => void;
  setAuditionMode: (mode: { id: string; status: boolean }) => void;
  setSelectedAuditionId: (id: string) => void;
  setSelectedRoleType: (roleType: string | null) => void;
}

export const useAuditionStore = create<AuditionState>()(
  persist(
    (set) => ({
      selectedMovie: null,
      selectedAuditionId: "",
      selectedRoleType: null,
      auditionTab: null,
      auditionMode: { id: "", status: false },
      auditions: [],
      filters: {},
      sort: { sortBy: "createdAt", order: "desc" },
      pagination: { page: 1, limit: 20 },
      loading: false,
      error: null,

      selectMovie: (movie: Project) => set({ selectedMovie: movie }),
      clearSelectedMovie: () => set({ selectedMovie: null }),
      setFilters: (filters: AuditionFilterOptions) =>
        set((state: AuditionState) => ({ filters: { ...state.filters, ...filters } })),
      setAuditions: (auditions: AuditionRole[]) => set({ auditions }),
      setLoading: (loading: boolean) => set({ loading }),
      setError: (error: string | null) => set({ error }),
      setAuditionTab: (auditionTab: string | null) => set({ auditionTab }),
      setAuditionMode: (auditionMode: { id: string; status: boolean }) => set({ auditionMode }),
      setSelectedAuditionId: (selectedAuditionId: string) =>
        set({ selectedAuditionId }),
      setSelectedRoleType: (selectedRoleType: string | null) =>
        set({ selectedRoleType }),
    }),
    {
      name: "audition-storage",
      partialize: (state: AuditionState) => ({
        selectedMovie: state.selectedMovie,
        auditionTab: state.auditionTab,
      }),
    }
  )
);
