import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AuditionState {
  selectedMovie: any;
  selectedAuditionId: string;
  auditionTab: string | null;
  auditionMode: { id: string; status: boolean };
  auditions: any[];
  filters: any;
  sort: any;
  pagination: any;
  loading: boolean;
  error: string | null;

  // Actions
  selectMovie: (movie: any) => void;
  clearSelectedMovie: () => void;
  setFilters: (filters: any) => void;
  setAuditions: (auditions: any[]) => void;
  setLoading: (loading: boolean) => void;
  setError: (error: string | null) => void;
  setAuditionTab: (tab: string | null) => void;
  setAuditionMode: (mode: { id: string; status: boolean }) => void;
  setSelectedAuditionId: (id: string) => void;
}

export const useAuditionStore = create<AuditionState>()(
  persist(
    (set) => ({
      selectedMovie: null,
      selectedAuditionId: "",
      auditionTab: null,
      auditionMode: { id: "", status: false },
      auditions: [],
      filters: {},
      sort: { sortBy: "createdAt", order: "desc" },
      pagination: { page: 1, limit: 20 },
      loading: false,
      error: null,

      selectMovie: (movie) => set({ selectedMovie: movie }),
      clearSelectedMovie: () => set({ selectedMovie: null }),
      setFilters: (filters) =>
        set((state) => ({ filters: { ...state.filters, ...filters } })),
      setAuditions: (auditions) => set({ auditions }),
      setLoading: (loading) => set({ loading }),
      setError: (error) => set({ error }),
      setAuditionTab: (auditionTab) => set({ auditionTab }),
      setAuditionMode: (auditionMode) => set({ auditionMode }),
      setSelectedAuditionId: (selectedAuditionId) =>
        set({ selectedAuditionId }),
    }),
    {
      name: "audition-storage",
      partialize: (state) => ({
        selectedMovie: state.selectedMovie,
        auditionTab: state.auditionTab,
      }),
    }
  )
);
