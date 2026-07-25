'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { Search, Trash2, Link2, CheckCircle2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';

export type PersonItem = {
  id: string;
  name: string;
  image?: string | null;
  role?: string | null;
  location?: string | null;
  isLinked?: boolean;
  castId?: string | null;
};

type CategoryType = 'Cast Members' | 'Crew Member' | 'Rental';

interface LinkPersonModalProps {
  categoryType: CategoryType;
  people: PersonItem[];
  selectedId?: string | null;
  onSelect: (person: PersonItem) => void;
  onConfirm: (person: PersonItem) => void;
  onUnlink?: () => void;
  onClose: (didUnlink?: boolean) => void;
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
  onConfirm,
  onUnlink,
  onClose,
  loading = false,
  saving = false,
}: LinkPersonModalProps) {
  const [search, setSearch] = useState('');
  const [didUnlink, setDidUnlink] = React.useState(false);
  const [activeRole, setActiveRole] = useState<string | null>(null);
  const config = CONFIG[categoryType];

  const roles = React.useMemo(() => {
    const seen = new Set<string>();
    const result: string[] = [];
    for (const p of people) {
      const tag = categoryType === 'Rental' ? p.location : p.role;
      if (tag && !seen.has(tag)) { seen.add(tag); result.push(tag); }
    }
    return result;
  }, [people, categoryType]);

  const filtered = people.filter((p) => {
    const q = search.toLowerCase();
    const tag = categoryType === 'Rental' ? p.location : p.role;
    const matchesSearch =
      (p.name ?? '').toLowerCase().includes(q) ||
      (p.role ?? '').toLowerCase().includes(q) ||
      (p.location ?? '').toLowerCase().includes(q);
    const matchesRole = !activeRole || tag === activeRole;
    return matchesSearch && matchesRole;
  });

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(didUnlink); }}>
      <DialogContent className="w-[496px] max-h-[600px] flex flex-col p-0 gap-0 rounded-2xl overflow-hidden">
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-4 shrink-0">
          <DialogTitle className="text-lg font-bold text-gray-900">{config.title}</DialogTitle>
          <DialogDescription className="text-sm text-gray-500 mt-0.5">{config.subtitle}</DialogDescription>
        </DialogHeader>

        {/* Search */}
        <div className="px-6 pb-3 shrink-0">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={config.searchPlaceholder}
              className="pl-10 h-10 rounded-full border-gray-200 bg-gray-50 focus-visible:bg-white"
              autoFocus
            />
          </div>
        </div>

        {/* Role filter chips */}
        {roles.length > 0 && (
          <div className="px-6 pb-3 flex items-center gap-2 overflow-x-auto scrollbar-hide shrink-0" style={{ scrollbarWidth: 'none' }}>
            <button
              onClick={() => setActiveRole(null)}
              className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap flex-shrink-0 transition-colors ${
                !activeRole ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              All
            </button>
            {roles.map((role) => (
              <button
                key={role}
                onClick={() => setActiveRole(activeRole === role ? null : role)}
                className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap flex-shrink-0 transition-colors ${
                  activeRole === role ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {role}
              </button>
            ))}
          </div>
        )}

        {/* List. Every row is the same three-part grid - identity on the left,
            link icon + id in a fixed middle column so the ids line up down the
            list, status and controls on the right. */}
        <div className="flex-1 overflow-y-auto px-5 pb-6">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-sm text-gray-400">Loading…</div>
          ) : filtered.length === 0 ? (
            <div className="flex items-center justify-center py-12 text-sm text-gray-400">No results found</div>
          ) : (
            <div className="flex flex-col gap-1.5">
              {filtered.map((person) => {
                const isSelected = person.id === selectedId;
                const tag = categoryType === 'Rental' ? person.location : person.role;
                return (
                  <div
                    key={person.id}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(person); } }}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer border transition-colors outline-none ${
                      isSelected
                        ? 'bg-white border-gray-200 shadow-sm'
                        : 'border-transparent hover:bg-gray-50 focus-visible:bg-gray-50'
                    }`}
                    onClick={() => onSelect(person)}
                  >
                    {/* Identity */}
                    {person.image ? (
                      <Image
                        src={person.image}
                        alt={person.name}
                        width={36}
                        height={36}
                        className="w-9 h-9 rounded-full object-cover shrink-0"
                        unoptimized
                      />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-xs font-semibold text-gray-600 shrink-0">
                        {(person.name ?? '?').charAt(0).toUpperCase()}
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-gray-900 truncate">{person.name}</div>
                      {tag && (
                        <div className="text-[11px] text-gray-500 uppercase tracking-wide truncate">{tag}</div>
                      )}
                    </div>

                    {/* Middle: link icon + id, same width on every row */}
                    <div className="w-[70px] shrink-0 flex items-center justify-center gap-1.5">
                      {person.isLinked && (
                        <>
                          <Link2 className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          {person.castId && (
                            <span className="h-6 rounded-md bg-gray-900 text-white text-[11px] font-bold flex items-center px-2 tracking-wide shrink-0">
                              {person.castId}
                            </span>
                          )}
                        </>
                      )}
                    </div>

                    {/* Status */}
                    <div className="w-[74px] shrink-0 flex justify-end">
                      {isSelected ? (
                        <span className="px-2 py-0.5 rounded-full bg-green-50 text-green-600 text-[10px] font-bold uppercase tracking-wide">
                          Selected
                        </span>
                      ) : person.isLinked ? (
                        <span className="px-2 py-0.5 rounded-full bg-green-50 text-green-600 text-[10px] font-bold uppercase tracking-wide border border-green-200">
                          Linked
                        </span>
                      ) : null}
                    </div>

                    {/* Controls - the empty circle shows the row is selectable */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isSelected ? (
                        <CheckCircle2 className="w-5 h-5 text-blue-500" />
                      ) : (
                        <span className="w-5 h-5 rounded-full border-2 border-gray-300" />
                      )}
                      <button
                        onClick={(e) => { e.stopPropagation(); setDidUnlink(true); onUnlink?.(); }}
                        disabled={!isSelected}
                        title={isSelected ? 'Remove link' : 'Not linked to this element'}
                        className="text-red-500 hover:text-red-600 transition-colors disabled:text-gray-200 disabled:cursor-not-allowed"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 border-t border-gray-100 shrink-0">
          <button
            onClick={() => onClose(didUnlink)}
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
      </DialogContent>
    </Dialog>
  );
}
