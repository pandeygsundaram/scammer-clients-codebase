// contexts/RadioCompareContext.tsx
'use client';

import React, { createContext, useContext, useState, useCallback } from 'react';
import { RadioStation } from '@/lib/data/mockRadioData';
import toast from 'react-hot-toast';

interface RadioCompareContextType {
  compareList: RadioStation[];
  addToCompare: (station: RadioStation) => void;
  removeFromCompare: (id: string) => void;
  clearCompare: () => void;
  isComparing: (id: string) => boolean;
}

const RadioCompareContext = createContext<RadioCompareContextType | undefined>(undefined);

export function RadioCompareProvider({ children }: { children: React.ReactNode }) {
  const [compareList, setCompareList] = useState<RadioStation[]>([]);

  const addToCompare = useCallback((station: RadioStation) => {
    setCompareList((prev) => {
      // Check if already in compare list
      if (prev.some((item) => item.id === station.id)) {
        // Don't call toast inside setState
        setTimeout(() => toast.error(`${station.name} is already in comparison`), 0);
        return prev;
      }

      // Check if limit reached
      if (prev.length >= 4) {
        setTimeout(() => toast.error('Maximum 4 stations can be compared'), 0);
        return prev;
      }

      // Show success toast after state update
      setTimeout(() => toast.success(`${station.name} added to comparison`), 0);
      return [...prev, station];
    });
  }, []);

  const removeFromCompare = useCallback((id: string) => {
    setCompareList((prev) => {
      const item = prev.find((item) => item.id === id);
      if (item) {
        setTimeout(() => toast.success(`${item.name} removed from comparison`), 0);
      }
      return prev.filter((item) => item.id !== id);
    });
  }, []);

  const clearCompare = useCallback(() => {
    setCompareList((prev) => {
      if (prev.length > 0) {
        setTimeout(() => toast.success('Comparison cleared'), 0);
        return [];
      }
      return prev;
    });
  }, []);

  const isComparing = useCallback(
    (id: string) => {
      return compareList.some((item) => item.id === id);
    },
    [compareList]
  );

  return (
    <RadioCompareContext.Provider
      value={{
        compareList,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isComparing,
      }}
    >
      {children}
    </RadioCompareContext.Provider>
  );
}

export function useRadioCompare() {
  const context = useContext(RadioCompareContext);
  if (context === undefined) {
    throw new Error('useRadioCompare must be used within a RadioCompareProvider');
  }
  return context;
}