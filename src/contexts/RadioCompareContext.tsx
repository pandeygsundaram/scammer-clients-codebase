// contexts/RadioCompareContext.tsx
"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import type { TransformedRadioStation } from "@/lib/api/radio";

export interface RadioCompareContextType {
  compareList: TransformedRadioStation[];
  addToCompare: (station: TransformedRadioStation) => void;
  removeFromCompare: (id: string) => void;
  isComparing: (id: string) => boolean;
  clearCompare: () => void;
}

const RadioCompareContext = createContext<RadioCompareContextType | undefined>(
  undefined,
);

export function RadioCompareProvider({ children }: { children: ReactNode }) {
  const [compareList, setCompareList] = useState<TransformedRadioStation[]>([]);

  const addToCompare = (station: TransformedRadioStation) => {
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
    <RadioCompareContext.Provider
      value={{
        compareList,
        addToCompare,
        removeFromCompare,
        isComparing,
        clearCompare,
      }}
    >
      {children}
    </RadioCompareContext.Provider>
  );
}

export function useRadioCompare() {
  const context = useContext(RadioCompareContext);
  if (context === undefined) {
    throw new Error(
      "useRadioCompare must be used within a RadioCompareProvider",
    );
  }
  return context;
}
