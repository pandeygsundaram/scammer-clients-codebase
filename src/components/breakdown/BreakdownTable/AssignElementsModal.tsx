'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { X, Search, Link, CheckCircle2, Trash2 } from 'lucide-react';

export type AssignableElement = { id: string; name: string | null; role?: string | null; image?: string | null; castId?: string | null };

export type AssignElementsModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  icon: React.ReactNode;
  idLabel: string;
  listLabel: string;
  searchPlaceholder: string;
  emptyLabel: string;
  saveLabel: string;
  list: AssignableElement[];
  loading?: boolean;
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
  search: string;
  onSearchChange: (value: string) => void;
  assigning: boolean;
  onApply: () => void;
};

export default function AssignElementsModal({
  open,
  onClose,
  title,
  icon,
  idLabel,
  listLabel,
  searchPlaceholder,
  emptyLabel,
  saveLabel,
  list,
  loading = false,
  selectedIds,
  onToggle,
  search,
  onSearchChange,
  assigning,
  onApply,
}: AssignElementsModalProps) {
  const [knownItems, setKnownItems] = useState<Record<string, AssignableElement>>({});

  useEffect(() => {
    setKnownItems(prev => {
      const next: Record<string, AssignableElement> = {};
      let changed = false;
      // Keep entries for currently selected ids (needed for the chip row even once
      // search filters them out of `list`), plus everything in the current list.
      for (const id of selectedIds) {
        if (prev[id]) next[id] = prev[id];
      }
      for (const item of list) {
        next[item.id] = item;
      }
      const prevKeys = Object.keys(prev);
      const nextKeys = Object.keys(next);
      if (nextKeys.length !== prevKeys.length) {
        changed = true;
      } else {
        for (const key of nextKeys) {
          if (next[key] !== prev[key]) { changed = true; break; }
        }
      }
      return changed ? next : prev;
    });
  }, [list, selectedIds]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onMouseDown={onClose}>
      <div
        className="relative bg-white rounded-2xl w-[520px] max-w-[calc(100vw-2rem)] mx-4 flex flex-col shadow-2xl max-h-[90vh]"
        onMouseDown={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-8 pt-8 pb-4 shrink-0">
          <button onClick={onClose} className="absolute top-5 right-5 p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
              {icon}
            </div>
            <h3 className="text-xl font-bold text-gray-900">{title}</h3>
          </div>

          {/* Selected ID chips (read-only) */}
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">{idLabel}</label>
          <div className="flex flex-wrap items-center gap-2 border-b-2 border-blue-400 py-2 min-h-[38px]">
            {selectedIds.size === 0 ? (
              <span className="text-sm text-gray-300">None selected yet</span>
            ) : (
              Array.from(selectedIds).map(id => {
                const item = knownItems[id];
                if (!item) return null;
                return (
                  <span
                    key={id}
                    className="px-4 py-1.5 rounded-full bg-gray-100 text-gray-900 text-sm font-bold shrink-0"
                  >
                    {item.castId ?? item.name}
                  </span>
                );
              })
            )}
          </div>

          {/* Search (list label + search bar) */}
          <div className="mt-6">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">{listLabel}</p>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={search}
                onChange={e => onSearchChange(e.target.value)}
                autoFocus
                className="w-full bg-gray-100 rounded-full py-2.5 pl-10 pr-9 text-sm outline-none placeholder:text-gray-400"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-200 transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* List */}
        <div className="max-h-[320px] overflow-y-auto px-4 pb-2 shrink-0">
          {loading ? (
            <div className="flex items-center justify-center py-10 text-sm text-gray-400">Loading…</div>
          ) : list.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-gray-400">
              <Search className="w-6 h-6 mb-2 opacity-30" />
              <span className="text-sm">{emptyLabel}</span>
            </div>
          ) : (
            <div className="space-y-1 py-2">
              {list.map((item, idx) => {
                const isSelected = selectedIds.has(item.id);
                const initials = (item.name ?? '??').split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2);

                return (
                  <div
                    key={item.id}
                    onClick={() => onToggle(item.id)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-colors hover:bg-gray-50"
                  >
                    <span className={`min-w-[32px] h-8 px-1.5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      isSelected ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {item.castId ?? idx + 1}
                    </span>

                    <Link className="w-3.5 h-3.5 text-gray-300 shrink-0" />

                    {item.image ? (
                      <Image src={item.image} alt={item.name ?? ''} width={36} height={36} className="w-9 h-9 rounded-full object-cover shrink-0" unoptimized />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                        {initials}
                      </div>
                    )}

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{item.name}</p>
                      {item.role && (
                        <p className="text-[11px] font-semibold text-blue-500 uppercase tracking-wide truncate">{item.role}</p>
                      )}
                    </div>

                    {isSelected ? (
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="bg-[#F0FDF4] text-green-600 text-xs font-extrabold uppercase rounded-[4px] px-2 py-0.5">
                          Selected
                        </span>
                        <CheckCircle2 className="w-5 h-5 text-blue-500" />
                        <button
                          type="button"
                          onClick={e => { e.stopPropagation(); onToggle(item.id); }}
                          className="p-1 rounded text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 shrink-0">
                        <div className="w-5 h-5 rounded-full border-2 border-gray-200" />
                        <Trash2 className="w-4 h-4 text-gray-200" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-8 py-5 border-t border-gray-100 shrink-0">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-3 border border-gray-200 rounded-full text-sm font-bold uppercase tracking-wider text-gray-600 hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={selectedIds.size === 0 || assigning}
              onClick={onApply}
              className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-full text-sm font-bold uppercase tracking-wider transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {assigning ? 'Saving...' : saveLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
