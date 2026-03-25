"use client";

import React, { createContext, useContext, useState, useCallback } from "react";
import { NewsAgency } from "@/lib/api/newsAgency";
import toast from "react-hot-toast";

interface CompareContextType {
  compareList: NewsAgency[];
  addToCompare: (agency: NewsAgency) => void;
  removeFromCompare: (id: string | number) => void;
  clearCompare: () => void;
  isComparing: (id: string | number) => boolean;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [compareList, setCompareList] = useState<NewsAgency[]>([]);

  const addToCompare = useCallback((agency: NewsAgency) => {
    setCompareList((prev) => {
      // Check if already in compare list
      if (prev.some((item) => item.id === agency.id)) {
        toast.error(`${agency.name} is already in comparison`);
        return prev;
      }

      // Check if limit reached (max 4)
      if (prev.length >= 4) {
        toast.error("Maximum 4 items can be compared");
        return prev;
      }

      // Add to compare list
      toast.success(`${agency.name} added to comparison`);
      return [...prev, agency];
    });
  }, []);

  const removeFromCompare = useCallback((id: string | number) => {
    setCompareList((prev) => {
      const item = prev.find((item) => item.id === id);
      if (item) {
        toast.success(`${item.name} removed from comparison`);
      }
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const clearCompare = useCallback(() => {
    if (compareList.length > 0) {
      setCompareList([]);
      toast.success("Comparison cleared");
    }
  }, [compareList.length]);

  const isComparing = useCallback(
    (id: string | number) => {
      return compareList.some((item) => item.id === id);
    },
    [compareList],
  );

  return (
    <CompareContext.Provider
      value={{
        compareList,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isComparing,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const context = useContext(CompareContext);
  if (context === undefined) {
    throw new Error("useCompare must be used within a CompareProvider");
  }
  return context;
}
