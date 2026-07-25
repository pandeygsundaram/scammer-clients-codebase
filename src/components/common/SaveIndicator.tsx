'use client';

import { CloudCheck } from 'lucide-react';

interface SaveIndicatorProps {
  isSaving: boolean;
  showSaved: boolean;
}

export function SaveIndicator({ isSaving, showSaved }: SaveIndicatorProps) {
  if (!showSaved) return null;

  return (
    <span className="flex items-center gap-1.5 text-xs font-medium text-gray-700 bg-gray-100 px-3 py-1.5 rounded-full shrink-0">
      <CloudCheck className="w-4 h-4 text-gray-500" />
      Saved
    </span>
  );
}
