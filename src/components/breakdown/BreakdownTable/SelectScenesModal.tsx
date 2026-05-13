'use client';

import React, { useState, useMemo } from 'react';
import { X, Search, Film } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';

type SceneItem = {
  id: string;
  scene_number: number;
  scene_label?: string | null;
  description?: string | null;
};

interface SelectScenesModalProps {
  scenes: SceneItem[];
  onClose: () => void;
  onGenerate: (selectedIds: string[]) => void;
  generating?: boolean;
}

export default function SelectScenesModal({ scenes, onClose, onGenerate, generating }: SelectScenesModalProps) {
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filtered = useMemo(
    () =>
      search
        ? scenes.filter(s =>
            (s.scene_label || s.description || `Scene ${s.scene_number}`)
              .toLowerCase()
              .includes(search.toLowerCase())
          )
        : scenes,
    [scenes, search]
  );

  const allSelected = filtered.length > 0 && filtered.every(s => selectedIds.has(s.id));

  const toggleAll = () => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (allSelected) {
        filtered.forEach(s => next.delete(s.id));
      } else {
        filtered.forEach(s => next.add(s.id));
      }
      return next;
    });
  };

  const toggle = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const count = selectedIds.size;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onMouseDown={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-[480px] max-h-[80vh] mx-4 flex flex-col overflow-hidden"
        onMouseDown={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-bold text-gray-900">Select Scenes</h2>
          <button onClick={onClose} className="p-1 rounded hover:bg-gray-100 text-gray-400">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search */}
        <div className="px-6 pt-4 pb-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search scenes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-300"
            />
          </div>
        </div>

        {/* Select All row */}
        <div className="px-6 py-2 border-b border-gray-100">
          <label className="flex items-center gap-3 cursor-pointer select-none">
            <Checkbox checked={allSelected} onCheckedChange={toggleAll} />
            <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">
              {allSelected ? 'Deselect All' : 'Select All'}
            </span>
          </label>
        </div>

        {/* Scene list */}
        <div className="flex-1 overflow-y-auto px-6 py-2">
          {filtered.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-6">No scenes found</p>
          ) : (
            filtered.map(scene => (
              <label key={scene.id} className="flex items-center gap-3 py-2.5 cursor-pointer group select-none">
                <Checkbox
                  checked={selectedIds.has(scene.id)}
                  onCheckedChange={() => toggle(scene.id)}
                />
                <div className="w-7 h-7 bg-gray-100 rounded flex items-center justify-center flex-shrink-0">
                  <Film className="w-3.5 h-3.5 text-gray-500" />
                </div>
                <div className="flex-1 min-w-0">
                  <span className="text-sm font-semibold text-gray-700">{scene.scene_number}.</span>
                  <span className="text-sm text-gray-700 ml-1.5 truncate">
                    {scene.scene_label || scene.description || `Scene ${scene.scene_number}`}
                  </span>
                </div>
              </label>
            ))
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100">
          <Button
            variant="brand"
            className="w-full h-11"
            disabled={count === 0 || generating}
            onClick={() => onGenerate(Array.from(selectedIds))}
          >
            {generating
              ? 'Generating PDF...'
              : count > 0
              ? `Generate ${count} Scene${count !== 1 ? 's' : ''} Report`
              : 'Select Scenes to Generate Report'}
          </Button>
        </div>
      </div>
    </div>
  );
}
