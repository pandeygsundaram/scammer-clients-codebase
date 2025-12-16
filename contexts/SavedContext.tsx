// contexts/SavedContext.tsx
'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';
import type { TransformedRadioStation } from '@/lib/api/radio';

export interface SavedContextType {
  savedItems: TransformedRadioStation[];
  addToSaved: (item: TransformedRadioStation) => void;
  removeFromSaved: (id: string) => void;
  isSaved: (id: string) => boolean;
  clearSaved: () => void;
}

const SavedContext = createContext<SavedContextType | undefined>(undefined);

export function SavedProvider({ children }: { children: ReactNode }) {
  const [savedItems, setSavedItems] = useState<TransformedRadioStation[]>([]);

  const addToSaved = (item: TransformedRadioStation) => {
    setSavedItems((prev) => {
      // Toggle: if already saved, remove it; otherwise add it
      const exists = prev.some((s) => s.id === item.id);
      if (exists) {
        return prev.filter((s) => s.id !== item.id);
      }
      return [...prev, item];
    });
  };

  const removeFromSaved = (id: string) => {
    setSavedItems((prev) => prev.filter((s) => s.id !== id));
  };

  const isSaved = (id: string) => {
    return savedItems.some((s) => s.id === id);
  };

  const clearSaved = () => {
    setSavedItems([]);
  };

  return (
    <SavedContext.Provider
      value={{
        savedItems,
        addToSaved,
        removeFromSaved,
        isSaved,
        clearSaved,
      }}
    >
      {children}
    </SavedContext.Provider>
  );
}

export function useSaved() {
  const context = useContext(SavedContext);
  if (context === undefined) {
    throw new Error('useSaved must be used within a SavedProvider');
  }
  return context;
}