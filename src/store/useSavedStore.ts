import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface SavedMedia {
  id: string | number;
  name: string;
  city?: string;
  language?: string;
  description?: string;
  imageUrl?: string;
  image?: string;
  rating?: number;
  price?: number;
  starting_price?: number | number[];
  location?: string;
  type?: string;
  [key: string]: any;
}

interface SavedState {
  savedItems: SavedMedia[];
  
  // Actions
  addToSaved: (item: SavedMedia) => void;
  removeFromSaved: (id: string | number) => void;
  isSaved: (id: string | number) => boolean;
  clearSaved: () => void;
}

export const useSavedStore = create<SavedState>()(
  persist(
    (set, get) => ({
      savedItems: [],

      addToSaved: (item: SavedMedia) => {
        const { savedItems } = get();
        if (savedItems.some((s) => s.id === item.id)) {
          return;
        }
        set({ savedItems: [...savedItems, item] });
      },

      removeFromSaved: (id: string | number) => {
        set({ savedItems: get().savedItems.filter((s) => s.id !== id) });
      },

      isSaved: (id: string | number) => {
        return get().savedItems.some((s) => s.id === id);
      },

      clearSaved: () => {
        set({ savedItems: [] });
      },
    }),
    {
      name: 'saved-items-storage',
    }
  )
);
