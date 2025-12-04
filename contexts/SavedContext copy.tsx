'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { NewsAgency } from '@/lib/api/newsAgency';
import toast from 'react-hot-toast';

interface SavedContextType {
  savedList: NewsAgency[];
  addToSaved: (agency: NewsAgency) => void;
  removeFromSaved: (id: string | number) => void;
  isSaved: (id: string | number) => boolean;
}

const SavedContext = createContext<SavedContextType | undefined>(undefined);

export function SavedProvider({ children }: { children: React.ReactNode }) {
  const [savedList, setSavedList] = useState<NewsAgency[]>([]);

  const addToSaved = useCallback((agency: NewsAgency) => {
    setSavedList((prev) => {
      if (prev.find((item) => item.id === agency.id)) {
        const filtered = prev.filter((item) => item.id !== agency.id);
        toast.success('Removed from saved');
        return filtered;
      }
      toast.success('Saved for later');
      return [...prev, agency];
    });
  }, []);

  const removeFromSaved = useCallback((id: string | number) => {
    setSavedList((prev) => {
      const filtered = prev.filter((item) => item.id !== id);
      if (filtered.length !== prev.length) {
        toast.success('Removed from saved');
      }
      return filtered;
    });
  }, []);

  const isSaved = useCallback(
    (id: string | number) => {
      return savedList.some((item) => item.id === id);
    },
    [savedList]
  );

  return (
    <SavedContext.Provider
      value={{
        savedList,
        addToSaved,
        removeFromSaved,
        isSaved,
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
