// components/tv/TVCompareBar.tsx
'use client';

import { X, GitCompare } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTVCompare } from '@/contexts/TVCompareContext';
import { useRouter } from 'next/navigation';

export function TVCompareBar() {
  const { compareList, removeFromCompare, clearCompare } = useTVCompare();
  const router = useRouter();

  if (compareList.length === 0) return null;

  const handleCompare = () => {
    const ids = compareList.map(s => s.id).join(',');
    router.push(`/tv-compare?stations=${ids}`);
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40"
      >
        <div className="bg-white dark:bg-card rounded-2xl shadow-2xl border-2 border-blue-500 px-6 py-4 min-w-[500px]">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <GitCompare className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-gray-900">
                Compare TV Stations ({compareList.length}/3)
              </span>
            </div>
            <button
              onClick={clearCompare}
              className="text-xs text-gray-500 hover:text-gray-700 transition-colors"
            >
              Clear All
            </button>
          </div>

          <div className="flex items-center gap-3 mb-4">
            {compareList.map((station) => (
              <div
                key={station.id}
                className="flex items-center gap-2 px-3 py-2 bg-blue-50 rounded-lg border border-blue-200"
              >
                <span className="text-sm font-medium text-gray-900 truncate max-w-[120px]">
                  {station.name}
                </span>
                <button
                  onClick={() => removeFromCompare(station.id)}
                  className="p-0.5 hover:bg-blue-200 rounded transition-colors"
                >
                  <X className="w-3.5 h-3.5 text-gray-600" />
                </button>
              </div>
            ))}
          </div>

          <button
            onClick={handleCompare}
            disabled={compareList.length < 2}
            className="w-full px-4 py-2.5 bg-blue-600 text-white rounded-lg font-semibold text-sm hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Compare Now
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}