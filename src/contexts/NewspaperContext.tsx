import React, { createContext, useContext, useState, ReactNode } from "react";
import { NewsAgency } from "@/lib/api/newsAgency";

interface NewspaperContextType {
  compareList: NewsAgency[];
  savedList: NewsAgency[];
  addToCompare: (newspaper: NewsAgency) => void;
  removeFromCompare: (id: string | number) => void;
  clearCompare: () => void;
  toggleSave: (newspaper: NewsAgency) => void;
  isSaved: (id: string | number) => boolean;
  isComparing: (id: string | number) => boolean;
}

const NewspaperContext = createContext<NewspaperContextType | undefined>(
  undefined,
);

export function NewspaperProvider({ children }: { children: ReactNode }) {
  const [compareList, setCompareList] = useState<NewsAgency[]>([]);
  const [savedList, setSavedList] = useState<NewsAgency[]>([]);

  const addToCompare = (newspaper: NewsAgency) => {
    setCompareList((prev) => {
      if (prev.some((item) => item.id === newspaper.id)) {
        return prev;
      }
      if (prev.length >= 4) {
        return prev;
      }
      return [...prev, newspaper];
    });
  };

  const removeFromCompare = (id: string | number) => {
    setCompareList((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCompare = () => {
    setCompareList([]);
  };

  const toggleSave = (newspaper: NewsAgency) => {
    setSavedList((prev) => {
      const exists = prev.some((item) => item.id === newspaper.id);
      if (exists) {
        return prev.filter((item) => item.id !== newspaper.id);
      }
      return [...prev, newspaper];
    });
  };

  const isSaved = (id: string | number) => {
    return savedList.some((item) => item.id === id);
  };

  const isComparing = (id: string | number) => {
    return compareList.some((item) => item.id === id);
  };

  return (
    <NewspaperContext.Provider
      value={{
        compareList,
        savedList,
        addToCompare,
        removeFromCompare,
        clearCompare,
        toggleSave,
        isSaved,
        isComparing,
      }}
    >
      {children}
    </NewspaperContext.Provider>
  );
}

export function useNewspaper() {
  const context = useContext(NewspaperContext);
  if (context === undefined) {
    throw new Error("useNewspaper must be used within a NewspaperProvider");
  }
  return context;
}
