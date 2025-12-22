// contexts/SavedContext.tsx
'use client';

import React, { createContext, useContext, useState, ReactNode } from 'react';

// Generic media type that works for both Radio and TV


export interface SavedMedia {
  id: string | number;
  name: string;
  city?: string;
  language?: string;
  description?: string;
  imageUrl?: string;
  image?: string; // Support both imageUrl and image
  rating?: number;
  price?: number;
  starting_price?: number | number[]; // Support newspaper pricing
  location?: string; // Support newspaper location
  type?: string;
  [key: string]: any; // Allow other properties
}

interface SavedContextType {
  savedItems: SavedMedia[];
  addToSaved: (item: SavedMedia) => void;
  removeFromSaved: (id: string) => void;
  isSaved: (id: string) => boolean;
  clearSaved: () => void;
}

const SavedContext = createContext<SavedContextType | undefined>(undefined);

export function SavedProvider({ children }: { children: ReactNode }) {
  const [savedItems, setSavedItems] = useState<SavedMedia[]>([]);

  const addToSaved = (item: SavedMedia) => {
    setSavedItems((prev) => {
      // Don't add duplicates
      if (prev.some((s) => s.id === item.id)) {
        return prev;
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