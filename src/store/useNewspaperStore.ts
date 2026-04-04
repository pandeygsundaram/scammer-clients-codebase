import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { NewsAgency } from "@/features/newspaper/api/newsAgency";
import toast from 'react-hot-toast';

interface NewspaperState {
  compareList: NewsAgency[];
  
  // Actions
  addToCompare: (agency: NewsAgency) => void;
  removeFromCompare: (id: string | number) => void;
  isComparing: (id: string | number) => boolean;
  clearCompare: () => void;
}

export const useNewspaperStore = create<NewspaperState>()(
  persist(
    (set, get) => ({
      compareList: [],

      addToCompare: (agency: NewsAgency) => {
        const { compareList } = get();
        if (compareList.some((item) => item.id === agency.id)) {
          toast.error(`${agency.name} is already in comparison`);
          return;
        }
        if (compareList.length >= 4) {
          toast.error('Maximum 4 items can be compared');
          return;
        }
        set({ compareList: [...compareList, agency] });
        toast.success(`${agency.name} added to comparison`);
      },

      removeFromCompare: (id: string | number) => {
        const { compareList } = get();
        const item = compareList.find((item) => item.id === id);
        if (item) {
          set({ compareList: compareList.filter((item) => item.id !== id) });
          toast.success(`${item.name} removed from comparison`);
        }
      },

      isComparing: (id: string | number) => {
        return get().compareList.some((item) => item.id === id);
      },

      clearCompare: () => {
        if (get().compareList.length > 0) {
          set({ compareList: [] });
          toast.success('Comparison cleared');
        }
      },
    }),
    {
      name: 'newspaper-storage',
    }
  )
);
