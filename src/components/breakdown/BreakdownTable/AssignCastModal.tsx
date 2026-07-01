'use client';

import React from 'react';
import Image from 'next/image';
import { X, Search, Link, CheckCircle2, Trash2 } from 'lucide-react';

type CastMember = { id: string; name: string | null; role?: string | null; image?: string | null };

export type AssignCastModalProps = {
  open: boolean;
  onClose: () => void;
  castList: CastMember[];
  selectedCastIds: Set<string>;
  onToggleCast: (id: string) => void;
  characterNames: Record<string, string>;
  onCharacterNameChange: (castId: string, name: string) => void;
  sceneCharacterNames: string[];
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
  characterNames,
  onCharacterNameChange,
  sceneCharacterNames,
  castSearch,
  onSearchChange,
  tagAllMentionsChecked,
  onTagAllMentionsChange,
  assigning,
  onApply,
}: AssignCastModalProps) {
  if (!open) return null;

  const filtered = castList.filter(c =>
    (c.name ?? '').toLowerCase().includes(castSearch.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onMouseDown={onClose}>
      <div
        className="relative bg-white rounded-2xl w-[520px] flex flex-col shadow-2xl max-h-[90vh]"
        onMouseDown={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-8 pt-8 pb-4 shrink-0">
          <button onClick={onClose} className="absolute top-5 right-5 p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 transition-colors">
            <X className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-3 mb-5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
              <Image src="/script/c.svg" alt="cast" width={18} height={18} />
            </div>
            <h3 className="text-xl font-bold text-gray-900">Assign Cast</h3>
          </div>

          {/* CAST ID label + search */}
          <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">Cast ID</label>
          <div className="relative">
            <input
              type="text"
              placeholder="Select cast..."
              value={castSearch}
              onChange={e => onSearchChange(e.target.value)}
              autoFocus
              className="w-full border-b-2 border-blue-400 py-2 pr-4 text-sm outline-none placeholder:text-gray-300 bg-transparent"
            />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-4 pb-2">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center py-10 text-gray-400">
              <Search className="w-6 h-6 mb-2 opacity-30" />
              <span className="text-sm">No cast members found</span>
            </div>
          ) : (
            <div className="space-y-1 py-2">
              {filtered.map((cast) => {
                const isSelected = selectedCastIds.has(cast.id);
                const idx = castList.findIndex(c => c.id === cast.id);
                const initials = (cast.name ?? '??').split(' ').map((w: string) => w[0]).join('').toUpperCase().slice(0, 2);

                return (
                  <div key={cast.id}>
                  <div
                    onClick={() => onToggleCast(cast.id)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer transition-colors ${
                      isSelected ? 'bg-blue-50 border border-blue-100 rounded-b-none' : 'hover:bg-gray-50'
                    }`}
                  >
                    {/* Index badge */}
                    <span className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      isSelected ? 'bg-gray-900 text-white' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {idx + 1}
                    </span>

                    {/* Link icon */}
                    <Link className="w-3.5 h-3.5 text-gray-300 shrink-0" />

                    {/* Avatar */}
                    {cast.image ? (
                      <Image src={cast.image} alt={cast.name ?? ''} width={36} height={36} className="rounded-full object-cover shrink-0" unoptimized />
                    ) : (
                      <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center text-xs font-bold text-gray-600 shrink-0">
                        {initials}
                      </div>
                    )}

                    {/* Name + role */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{cast.name}</p>
                      {cast.role && (
                        <p className="text-[11px] font-semibold text-blue-500 uppercase tracking-wide truncate">{cast.role}</p>
                      )}
                    </div>

                    {/* Right side */}
                    {isSelected ? (
                      <div className="flex items-center gap-2 shrink-0">
                        <CheckCircle2 className="w-5 h-5 text-blue-500" />
                        <button
                          type="button"
                          onClick={e => { e.stopPropagation(); onToggleCast(cast.id); }}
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
                  {isSelected && (
                    <div className="px-4 py-2 bg-blue-50 border border-blue-100 border-t-0 rounded-b-xl" onClick={e => e.stopPropagation()}>
                      {sceneCharacterNames.length > 0 ? (
                        <div>
                          <p className="text-xs text-gray-400 mb-2">
                            {characterNames[cast.id] ? (
                              <span className="text-gray-600 font-medium">Character: {characterNames[cast.id]}</span>
                            ) : (
                              'Select character name (required)'
                            )}
                          </p>
                          <div className="flex flex-wrap gap-1">
                          {sceneCharacterNames.map(name => (
                            <button
                              key={name}
                              type="button"
                              onClick={() => onCharacterNameChange(cast.id, name)}
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border transition-colors ${
                                characterNames[cast.id] === name
                                  ? 'bg-blue-500 text-white border-blue-500'
                                  : 'bg-white text-blue-600 border-blue-200 hover:bg-blue-100'
                              }`}
                            >
                              {name}
                            </button>
                          ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-gray-400 py-1">No character names available for this scene</p>
                      )}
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
          <label className="flex items-center gap-3 mb-4 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={tagAllMentionsChecked}
              onChange={e => onTagAllMentionsChange(e.target.checked)}
              className="w-4 h-4 accent-blue-500 rounded"
            />
            <span className="text-sm text-gray-600">Tag all mentions in script</span>
          </label>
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
              disabled={
                selectedCastIds.size === 0
                || assigning
                || (sceneCharacterNames.length > 0 && Array.from(selectedCastIds).some(id => !characterNames[id]?.trim()))
              }
              onClick={onApply}
              className="flex-1 py-3 bg-blue-500 hover:bg-blue-600 text-white rounded-full text-sm font-bold uppercase tracking-wider transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {assigning ? 'Saving...' : 'Save Cast'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
