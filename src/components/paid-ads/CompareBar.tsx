// ─────────────────────────────────────────────
// src/app/script/[id]/paid-ads/components/CompareBar.tsx
// ─────────────────────────────────────────────

'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AdPackage } from '@/types/ads';

interface CompareBarProps {
  packages: AdPackage[];
  onRemove: (pkg: AdPackage) => void;
  onCompare: () => void;
  onClear: () => void;
}

export function CompareBar({ packages, onRemove, onCompare, onClear }: CompareBarProps) {
  return (
    <AnimatePresence>
      {packages.length > 0 && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="fixed bottom-0 left-64 right-0 bg-white border-t border-gray-200 shadow-lg z-30"
        >
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4 flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-gray-700">Compare ({packages.length}/4)</span>
                  <Button variant="ghost" size="sm" onClick={onClear} className="h-7 text-xs text-gray-500 hover:text-[#d4183d]">
                    Clear All
                  </Button>
                </div>
                <div className="flex items-center gap-3 flex-1 overflow-x-auto">
                  <AnimatePresence>
                    {packages.map(pkg => (
                      <motion.div
                        key={pkg.id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="flex items-center gap-2 bg-gray-100 rounded-lg px-3 py-2 min-w-fit"
                      >
                        <Badge variant="outline" className="text-xs border-[#6B2FE0] text-[#6B2FE0]">
                          {pkg.platform}
                        </Badge>
                        <span className="text-sm text-gray-700 max-w-[140px] truncate">{pkg.title}</span>
                        <button
                          onClick={() => onRemove(pkg)}
                          className="ml-1 hover:bg-gray-200 rounded p-0.5 transition-colors"
                        >
                          <X className="w-3.5 h-3.5 text-gray-500" />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              </div>
              <Button
                onClick={onCompare}
                disabled={packages.length < 2}
                className="ml-4 bg-[#6B2FE0] hover:bg-[#6B2FE0]/90 gap-2 disabled:opacity-40"
              >
                Compare Now
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
