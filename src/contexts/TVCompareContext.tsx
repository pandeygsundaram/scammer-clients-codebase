// contexts/TVCompareContext.tsx
"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import type { TransformedTVStation } from "@/lib/api/tv";

export interface TVCompareContextType {
  compareList: TransformedTVStation[];
  addToCompare: (station: TransformedTVStation) => void;
  removeFromCompare: (id: string) => void;
  isComparing: (id: string) => boolean;
  clearCompare: () => void;
}

const TVCompareContext = createContext<TVCompareContextType | undefined>(
  undefined,
);

export function TVCompareProvider({ children }: { children: ReactNode }) {
  const [compareList, setCompareList] = useState<TransformedTVStation[]>([]);

  const addToCompare = (station: TransformedTVStation) => {
    setCompareList((prev) => {
      // Limit to 3 stations for comparison
      if (prev.length >= 3) {
        return prev;
      }
      // Don't add duplicates
      if (prev.some((s) => s.id === station.id)) {
        return prev;
      }
      return [...prev, station];
    });
  };

  const removeFromCompare = (id: string) => {
    setCompareList((prev) => prev.filter((s) => s.id !== id));
  };

  const isComparing = (id: string) => {
    return compareList.some((s) => s.id === id);
  };

  const clearCompare = () => {
    setCompareList([]);
  };

  return (
    <TVCompareContext.Provider
      value={{
        compareList,
        addToCompare,
        removeFromCompare,
        isComparing,
        clearCompare,
      }}
    >
      {children}
    </TVCompareContext.Provider>
  );
}

export function useTVCompare() {
  const context = useContext(TVCompareContext);
  if (context === undefined) {
    throw new Error("useTVCompare must be used within a TVCompareProvider");
  }
  return context;
}
