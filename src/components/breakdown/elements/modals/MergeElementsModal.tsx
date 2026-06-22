'use client';

import { useState } from 'react';
import { GitMerge } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { CUSTOM_ID_CATEGORIES } from '@/lib/breakdown/constants';

type ElementToMerge = {
  id: string;
  name: string;
  element_number?: string | null;
  categoryName?: string | null;
};

interface MergeElementsModalProps {
  elements: ElementToMerge[];
  categoryName: string;
  onMerge: (newName: string, newElementNumber?: string) => void;
  onClose: () => void;
  isMerging?: boolean;
}

const ID_LABEL: Record<string, string> = {
  'Cast Members': 'Cast ID',
  'Crew Member': 'Crew ID',
  'Rental': 'Rental ID',
};

const ID_PLACEHOLDER: Record<string, string> = {
  'Cast Members': 'e.g. C001',
  'Crew Member': 'e.g. CRW001',
  'Rental': 'e.g. RA001',
};

export function MergeElementsModal({
  elements,
  categoryName,
  onMerge,
  onClose,
  isMerging = false,
}: MergeElementsModalProps) {
  const [newName, setNewName] = useState('');
  const [newElementNumber, setNewElementNumber] = useState('');

  const showIdField = CUSTOM_ID_CATEGORIES.includes(categoryName as typeof CUSTOM_ID_CATEGORIES[number]);
  const count = elements.length;
  const idLabel = ID_LABEL[categoryName] ?? 'ID';
  const idPlaceholder = ID_PLACEHOLDER[categoryName] ?? 'e.g. ID001';

  const selectedIds = elements
    .map((e) => e.element_number)
    .filter(Boolean) as string[];

  const handleMerge = () => {
    if (!newName.trim()) return;
    onMerge(newName.trim(), showIdField ? newElementNumber.trim() || undefined : undefined);
  };

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-[200]">
      <div className="flex flex-col w-[420px] rounded-2xl bg-white shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] overflow-hidden">

        {/* Icon */}
        <div className="flex flex-col items-center pt-8 pb-2 px-8 gap-4">
          <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
            <GitMerge className="w-6 h-6 text-blue-500" />
          </div>

          {/* Title */}
          <div className="text-center">
            <h3 className="text-xl font-semibold text-gray-900">Merge Elements</h3>
            <p className="mt-2 text-sm text-gray-500 leading-relaxed">
              Do you want to merge these{' '}
              <span className="font-semibold text-gray-900">{count} {categoryName}?</span>
              <br />
              Once merged, the new element will replace all current references
              <br />
              to them in the stripboard and scene breakdowns.
            </p>
          </div>
        </div>

        {/* Fields */}
        <div className="flex flex-col gap-5 px-8 py-6">
          {/* Selected IDs chips (Cast/Crew/Rental only) */}
          {showIdField && selectedIds.length > 0 && (
            <div className="flex flex-col gap-2">
              <Label className="text-xs font-bold uppercase tracking-widest text-gray-500">
                Selected {idLabel}
              </Label>
              <div className="flex flex-wrap gap-2">
                {selectedIds.map((sid) => (
                  <span
                    key={sid}
                    className="px-3 py-1 bg-gray-100 rounded-full text-sm font-medium text-gray-700"
                  >
                    {sid}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* New ID (Cast/Crew/Rental only) */}
          {showIdField && (
            <div className="flex flex-col gap-1">
              <Label className="text-xs font-bold uppercase tracking-widest text-gray-500">
                New {idLabel}
              </Label>
              <Input
                value={newElementNumber}
                onChange={(e) => setNewElementNumber(e.target.value)}
                placeholder={idPlaceholder}
                className="border-0 border-b border-gray-200 rounded-none shadow-none px-0.5 pt-3.5 pb-1.5 focus-visible:ring-0"
              />
            </div>
          )}

          {/* Name */}
          <div className="flex flex-col gap-1">
            <Label className="text-xs font-bold uppercase tracking-widest text-gray-500">Name</Label>
            <Input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') handleMerge(); if (e.key === 'Escape') onClose(); }}
              placeholder="E.g., New elements name"
              autoFocus={!showIdField}
              className="border-0 border-b border-gray-200 rounded-none shadow-none px-0.5 pt-3.5 pb-1.5 focus-visible:ring-0"
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 px-8 pb-8">
          <button
            onClick={onClose}
            disabled={isMerging}
            className="flex-1 h-11 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleMerge}
            disabled={!newName.trim() || isMerging}
            className="flex-1 h-11 rounded-xl bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isMerging ? 'Merging…' : `Merge ${count} ${categoryName}`}
          </button>
        </div>
      </div>
    </div>
  );
}
