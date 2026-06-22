'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Search, X, Check, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';

export type PersonItem = {
  id: string;
  name: string;
  image?: string | null;
  role?: string | null;
  location?: string | null;
};

type CategoryType = 'Cast Members' | 'Crew Member' | 'Rental';

interface LinkPersonModalProps {
  categoryType: CategoryType;
  people: PersonItem[];
  selectedId?: string | null;
  onSelect: (person: PersonItem) => void;
  onRemove: () => void;
  onConfirm: (person: PersonItem) => void;
  onClose: () => void;
  loading?: boolean;
  saving?: boolean;
}

const CONFIG: Record<CategoryType, { title: string; subtitle: string; searchPlaceholder: string; roleLabel: string }> = {
  'Cast Members': {
    title: 'Add Cast Member',
    subtitle: 'Search and select a cast member to link',
    searchPlaceholder: 'Search by name or role…',
    roleLabel: 'Role',
  },
  'Crew Member': {
    title: 'Link Crew Member to ID',
    subtitle: 'Search and select a crew member to link',
    searchPlaceholder: 'Search by name or role…',
    roleLabel: 'Department',
  },
  'Rental': {
    title: "Add Rental Vendor's",
    subtitle: 'Search and select a rental vendor to link',
    searchPlaceholder: 'Search by equipments, studio and others…',
    roleLabel: 'Location',
  },
};

export function LinkPersonModal({
  categoryType,
  people,
  selectedId,
  onSelect,
  onRemove,
  onConfirm,
  onClose,
  loading = false,
  saving = false,
}: LinkPersonModalProps) {
  const [search, setSearch] = useState('');
  const config = CONFIG[categoryType];

  const filtered = people.filter((p) => {
    const q = search.toLowerCase();
    return (
      p.name.toLowerCase().includes(q) ||
      (p.role ?? '').toLowerCase().includes(q) ||
      (p.location ?? '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-[200]">
      <div className="flex flex-col w-[496px] max-h-[600px] rounded-2xl bg-white shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-8 pt-8 pb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">{config.title}</h3>
            <p className="text-sm text-gray-500 mt-0.5">{config.subtitle}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="px-8 pb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={config.searchPlaceholder}
              className="pl-9 h-10 rounded-lg border-gray-200"
              autoFocus
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-4 pb-6">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-gray-400">Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-sm text-gray-400">No results found</div>
          ) : (
            <div className="flex flex-col gap-1">
              {filtered.map((person) => {
                const isSelected = person.id === selectedId;
                return (
                  <div
                    key={person.id}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-50' : 'hover:bg-gray-50'
                    }`}
                    onClick={() => onSelect(person)}
                  >
                    {/* Avatar */}
                    {person.image ? (
                      <Image
                        src={person.image}
                        alt={person.name}
                        width={40}
                        height={40}
                        className="rounded-full object-cover flex-shrink-0"
                        unoptimized
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-sm font-semibold text-gray-600 flex-shrink-0">
                        {person.name.charAt(0).toUpperCase()}
                      </div>
                    )}

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900 truncate">{person.name}</div>
                      {(person.role || person.location) && (
                        <div className="text-xs text-gray-500 truncate">
                          {categoryType === 'Rental' ? person.location : person.role}
                        </div>
                      )}
                    </div>

                    {/* Selection state */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {isSelected && (
                        <>
                          <span className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Selected</span>
                          <div className="w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                            <Check className="w-3 h-3 text-white" strokeWidth={3} />
                          </div>
                          <button
                            onClick={(e) => { e.stopPropagation(); onRemove(); }}
                            className="text-gray-400 hover:text-red-500 transition-colors ml-1"
                            title="Remove link"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-8 py-5 border-t border-gray-100">
          <button
            onClick={onClose}
            className="flex-1 h-10 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              const selected = people.find(p => p.id === selectedId);
              if (selected) onConfirm(selected);
            }}
            disabled={!selectedId || saving}
            className="flex-1 h-10 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? 'Saving…' : 'Confirm'}
          </button>
        </div>
      </div>
    </div>
  );
}
