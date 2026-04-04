import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { TransformedTVStation } from "@/features/tv/api/tv";

interface TVState {
  compareList: TransformedTVStation[];
  
  // Actions
  addToCompare: (station: TransformedTVStation) => void;
  removeFromCompare: (id: string | number) => void;
  isComparing: (id: string | number) => boolean;
  clearCompare: () => void;
}

export const useTVStore = create<TVState>()(
  persist(
    (set, get) => ({
      compareList: [],

      addToCompare: (station: TransformedTVStation) => {
        const { compareList } = get();
        if (compareList.length >= 3) return;
        if (compareList.some((s) => s.id === station.id)) return;
        set({ compareList: [...compareList, station] });
      },

      removeFromCompare: (id: string | number) => {
        set({ compareList: get().compareList.filter((s) => s.id !== id) });
      },

      isComparing: (id: string | number) => {
        return get().compareList.some((s) => s.id === id);
      },

      clearCompare: () => {
        set({ compareList: [] });
      },
    }),
    {
      name: 'tv-storage',
    }
  )
);
