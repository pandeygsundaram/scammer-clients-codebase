// components/tv/TVCompareDrawer.tsx
'use client';

import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TVCompareDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function TVCompareDrawer({ open, onClose }: TVCompareDrawerProps) {
  if (!open) return null;

  return (
    <>
      <div 
        className={cn(
          "fixed inset-0 bg-black/50 z-50 transition-opacity duration-300",
          open ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose} 
      />

      <div 
        className={cn(
          "fixed inset-y-0 right-0 w-full max-w-6xl bg-white shadow-2xl z-50 flex flex-col transition-transform duration-300 ease-out",
          open ? "translate-x-0" : "translate-x-full"
        )}
      >
        {/* Header */}
        <div className="border-b border-gray-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-gray-900">Compare TV Stations</h2>
          <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          <div className="text-center text-gray-500 py-20">
            Comparison feature coming soon...
          </div>
        </div>
      </div>
    </>
  );
}
