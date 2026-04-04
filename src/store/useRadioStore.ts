import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { TransformedRadioStation } from "@/features/radio/api/radio";

interface RadioState {
  compareList: TransformedRadioStation[];
  
  // Actions
  addToCompare: (station: TransformedRadioStation) => void;
  removeFromCompare: (id: string | number) => void;
  isComparing: (id: string | number) => boolean;
  clearCompare: () => void;
}

export const useRadioStore = create<RadioState>()(
  persist(
    (set, get) => ({
      compareList: [],

      addToCompare: (station: TransformedRadioStation) => {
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
      name: 'radio-storage',
    }
  )
);
