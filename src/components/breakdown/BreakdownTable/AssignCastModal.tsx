'use client';

import React from 'react';
import Image from 'next/image';
import { IoPeople } from 'react-icons/io5';

type CastMember = { id: string; name: string };

export type AssignCastModalProps = {
  open: boolean;
  onClose: () => void;
  castList: CastMember[];
  selectedCastIds: Set<string>;
  onToggleCast: (id: string) => void;
  castSearch: string;
  onSearchChange: (value: string) => void;
  showAddInline: boolean;
  onToggleAddInline: (show: boolean) => void;
  newCastName: string;
  onNewCastNameChange: (value: string) => void;
  onCreateCast: () => void;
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
  showAddInline,
  onToggleAddInline,
  newCastName,
  onNewCastNameChange,
  onCreateCast,
  tagAllMentionsChecked,
  onTagAllMentionsChange,
  assigning,
  onApply,
}: AssignCastModalProps) {
  if (!open) return null;

  const filtered = castList.filter(c =>
    c.name.toLowerCase().includes(castSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end">
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      <div className="relative bg-white rounded-2xl w-full max-w-[704px] mt-[126px] mr-4 p-8 shadow-xl">
        <div className="flex justify-center mb-4">
          <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center">
            <Image src="/script/c.svg" alt="Character" width={28} height={28} />
          </div>
        </div>

        <h3 className="text-xl font-bold text-center text-gray-900 mb-5">Assign Casts</h3>

        <div className="relative mb-4">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
          <input
            className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-sm outline-none focus:border-blue-400"
            placeholder="Search cast by name"
            value={castSearch}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="max-h-52 overflow-y-auto mb-4 space-y-1">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-gray-400">
              <Image src="/script/c.svg" alt="No cast" width={40} height={40} className="mb-2 opacity-30" />
              <span className="text-sm">No cast members found</span>
            </div>
          ) : (
            filtered.map(cast => (
              <label key={cast.id} className="flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-gray-50 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 accent-blue-600"
                  checked={selectedCastIds.has(cast.id)}
                  onChange={() => onToggleCast(cast.id)}
                />
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-semibold flex-shrink-0">
                  {cast.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm text-gray-800">{cast.name}</span>
              </label>
            ))
          )}
        </div>

        {!showAddInline ? (
          <button
            className="flex items-center gap-2 text-sm text-blue-600 hover:underline mb-4"
            onClick={() => onToggleAddInline(true)}
          >
            <span className="text-lg leading-none">+</span>
            <span>Add Cast</span>
          </button>
        ) : (
          <div className="flex items-center gap-2 mb-4">
            <IoPeople className="text-gray-400 flex-shrink-0" />
            <input
              className="flex-1 border-b border-gray-300 py-1 text-sm outline-none focus:border-blue-400"
              placeholder="Cast Name..."
              maxLength={10}
              value={newCastName}
              onChange={(e) => onNewCastNameChange(e.target.value)}
              autoFocus
            />
            <span className="text-xs text-gray-400">{newCastName.length}/10</span>
            <button
              className="px-3 py-1 bg-blue-600 text-white text-sm rounded-lg disabled:opacity-50"
              disabled={!newCastName.trim()}
              onClick={onCreateCast}
            >Create</button>
            <button
              className="px-3 py-1 text-sm text-gray-500 hover:text-gray-700"
              onClick={() => { onToggleAddInline(false); onNewCastNameChange(''); }}
            >Cancel</button>
          </div>
        )}

        <label className="flex items-center gap-3 mb-6 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 accent-blue-600"
            checked={tagAllMentionsChecked}
            onChange={(e) => onTagAllMentionsChange(e.target.checked)}
          />
          <span className="text-sm text-gray-700">Tag all mentions in script</span>
        </label>

        <button
          className="w-full py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition disabled:opacity-50"
          disabled={selectedCastIds.size === 0 || assigning}
          onClick={onApply}
        >
          {assigning ? 'Applying...' : 'Apply'}
        </button>
      </div>
    </div>
  );
}
