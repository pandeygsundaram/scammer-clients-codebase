'use client';

import React from 'react';
import { Search, CheckCircle2, Circle, Trash2, Link } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

type CastMember = { id: string; name: string };

export type AssignCastModalProps = {
  open: boolean;
  onClose: () => void;
  castList: CastMember[];
  selectedCastIds: Set<string>;
  onToggleCast: (id: string) => void;
  castSearch: string;
  onSearchChange: (value: string) => void;
  tagAllMentionsChecked: boolean;
  onTagAllMentionsChange: (value: boolean) => void;
  assigning: boolean;
  onApply: () => void;
};

export default function AssignCastModal({
  open,
  onClose,
  castList,
  selectedCastIds,
  onToggleCast,
  castSearch,
  onSearchChange,
  tagAllMentionsChecked,
  onTagAllMentionsChange,
  assigning,
  onApply,
}: AssignCastModalProps) {
  if (!open) return null;

  const filtered = castList.filter(c =>
    c.name?.toLowerCase().includes(castSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end" onMouseDown={onClose}>
      <div
        className="relative bg-white rounded-2xl w-full max-w-[560px] mx-2 sm:mx-4 mt-[126px] shadow-2xl border border-gray-100 max-h-[80vh] overflow-y-auto scroll-smooth"
        onMouseDown={e => e.stopPropagation()}
      >
        {/* Sticky header */}
        <div className="sticky top-0 bg-white rounded-t-2xl px-6 pt-6 pb-4 border-b border-gray-100 z-10">
          <div className="flex justify-center mb-3">
            <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
              <img src="/script/c.svg" alt="cast" width={24} height={24} />
            </div>
          </div>
          <h3 className="text-lg font-bold text-center text-gray-900 mb-4">Assign Cast</h3>
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search cast..."
              value={castSearch}
              onChange={e => onSearchChange(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 rounded-xl pl-9 pr-3 py-2.5 text-sm outline-none focus:border-blue-300"
            />
          </div>
        </div>

        {/* Cast list */}
        <div className="px-4 pt-3 space-y-1">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-gray-400">
              <img src="/script/c.svg" alt="" width={36} height={36} className="mb-2 opacity-20" />
              <span className="text-sm">No cast members found</span>
            </div>
          ) : (
            filtered.map((cast, idx) => {
              const isSelected = selectedCastIds.has(cast.id);
              const initials = (cast.name ?? '??').split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2);
              return (
                <div
                  key={cast.id}
                  onClick={() => onToggleCast(cast.id)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${isSelected ? 'bg-gray-50 border border-gray-200' : 'hover:bg-gray-50'}`}
                >
                  {/* Number badge */}
                  <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${isSelected ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'}`}>
                    {idx + 1}
                  </span>
                  {/* Link icon */}
                  <Link className="w-3.5 h-3.5 text-gray-300 shrink-0" />
                  {/* Avatar */}
                  <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                    {initials}
                  </div>
                  {/* Name */}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-gray-900 truncate">{cast.name}</p>
                  </div>
                  {/* Selected badge */}
                  {isSelected && (
                    <span className="text-[10px] font-bold text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full shrink-0">SELECTED</span>
                  )}
                  {/* Check / circle */}
                  {isSelected
                    ? <CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0" />
                    : <Circle className="w-5 h-5 text-gray-300 shrink-0" />
                  }
                  {/* Delete */}
                  <button
                    type="button"
                    onClick={e => { e.stopPropagation(); if (isSelected) onToggleCast(cast.id); }}
                    className={`p-1 rounded-lg transition-colors shrink-0 ${isSelected ? 'text-red-400 hover:bg-red-50' : 'text-gray-300 hover:bg-red-50 hover:text-red-400'}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>


        {/* Sticky footer */}
        <div className="sticky bottom-0 bg-white rounded-b-2xl px-6 py-4 border-t border-gray-100">
          <label className="flex items-center gap-3 mb-4 cursor-pointer">
            <Checkbox checked={tagAllMentionsChecked} onCheckedChange={checked => onTagAllMentionsChange(!!checked)} />
            <span className="text-sm text-gray-700">Tag all mentions in script</span>
          </label>
          <Button variant="brand" className="w-full" size="lg" disabled={selectedCastIds.size === 0 || assigning} onClick={onApply}>
            {assigning ? 'Applying...' : 'Apply'}
          </Button>
        </div>
      </div>
    </div>
  );
}
