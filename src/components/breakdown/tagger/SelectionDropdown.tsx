'use client';

import React, { useState, useRef, useEffect } from 'react';
import type { ElementItem } from '@/types/breakdown';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Search, X } from 'lucide-react';
import { CATEGORY_ICON_MAP } from '@/components/breakdown/elements/modals/ElementCategoryModal';

type SelectionDropdownProps = {
  visible: boolean;
  top: number;
  left: number;
  text: string;
  qty: number;
  elements: ElementItem[];
  selectedCategoryId: string | null;
  tagAllScene: boolean;
  tagAllScript: boolean;
  submitting: boolean;
  isEdit?: boolean;
  onClose: () => void;
  onSelectCategory: (id: string) => void;
  onQtyChange: (qty: number) => void;
  onTagAllSceneChange: (checked: boolean) => void;
  onTagAllScriptChange: (checked: boolean) => void;
  onSubmit: () => void;
  onRemove?: () => void;
};

export const SelectionDropdown = ({
  visible,
  top,
  left,
  text,
  qty,
  elements,
  selectedCategoryId,
  tagAllScene,
  tagAllScript,
  submitting,
  isEdit = false,
  onClose,
  onSelectCategory,
  onQtyChange,
  onTagAllSceneChange,
  onTagAllScriptChange,
  onSubmit,
  onRemove,
}: SelectionDropdownProps) => {
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) searchInputRef.current?.focus();
  }, [searchOpen]);

  if (!visible) return null;

  const filtered = elements.filter(el =>
    el.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div
      id="selection-dropdown"
      className="absolute z-50 bg-white border border-gray-200 rounded-xl shadow-xl w-[318px]"
      style={{ top: `${top}px`, left: `${left}px` }}
      onMouseDown={e => e.stopPropagation()}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100" style={{ height: 45, paddingTop: 8, paddingBottom: 8, paddingLeft: 16, paddingRight: 16 }}>
        <span style={{ width: 107.17, height: 24, fontWeight: 700, fontSize: 16, lineHeight: '24px', color: '#111827' }}>Tag Element</span>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Element Name + Qty */}
      <div className="px-4 py-2 border-b border-gray-100" style={{ minHeight: 56.5 }}>
        <div className="flex gap-2 items-end" style={{ gap: 8 }}>
          <div className="flex-1">
            <label className="text-xs font-bold text-gray-800 uppercase tracking-wide mb-1 block">Element Name</label>
            <input
              type="text"
              value={text}
              readOnly
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 text-sm outline-none"
            />
          </div>
          <div className="w-16 shrink-0">
            <label className="text-xs font-bold text-gray-800 uppercase tracking-wide mb-1 block">Qty</label>
            <input
              type="number"
              min={1}
              value={qty}
              onChange={e => onQtyChange(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg px-2 py-1.5 text-sm outline-none text-center"
            />
          </div>
        </div>
      </div>

      {/* Category Selection */}
      <div className="px-4 py-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-gray-800 uppercase tracking-wide">Select Category</span>
          <button
            onClick={() => { setSearchOpen(o => !o); if (searchOpen) setSearch(''); }}
            className="p-1 rounded hover:bg-gray-100 text-blue-500 transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
        {searchOpen && (
          <div className="relative mb-2">
            <Search className="w-3.5 h-3.5 text-blue-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-8 pr-8 py-1.5 text-sm border border-gray-200 rounded-lg bg-gray-50 outline-none"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}
        <div className="max-h-44 overflow-y-auto rounded-lg border border-gray-100">
          {filtered.map(element => {
            const IconComp = element.icon ? CATEGORY_ICON_MAP[element.icon] : null;
            const selected = selectedCategoryId === element.id;
            return (
              <button
                key={element.id}
                onClick={() => onSelectCategory(element.id)}
                className={`w-full flex items-center gap-2 px-2 text-left transition-colors border-y ${
                  selected
                    ? 'border-y-gray-200 bg-white border-l-[3px] border-l-gray-900'
                    : 'border-y-transparent border-l-[3px] border-l-transparent hover:bg-gray-50'
                }`}
                style={{ paddingTop: 4, paddingBottom: 4, minHeight: 34 }}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                  style={{ backgroundColor: element.default_color || '#cccccc' }}
                />
                {IconComp && (
                  <IconComp size={14} className="shrink-0 text-gray-500" />
                )}
                <span className="text-sm text-gray-700 flex-1">{element.name}</span>
                {selected && (
                  <svg className="w-4 h-4 text-gray-700 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            );
          })}
          {filtered.length === 0 && (
            <p className="text-xs text-gray-400 px-3 py-2">No categories found</p>
          )}
        </div>
      </div>

      {/* Checkboxes */}
      <div className="px-4 pb-3 space-y-2">
        <label className="flex items-center gap-2.5 cursor-pointer">
          <Checkbox checked={tagAllScene} onCheckedChange={c => onTagAllSceneChange(!!c)} />
          <span className="text-sm text-gray-700">Tag all mentions in scene</span>
        </label>
        <label className="flex items-center gap-2.5 cursor-pointer">
          <Checkbox checked={tagAllScript} onCheckedChange={c => onTagAllScriptChange(!!c)} />
          <span className="text-sm text-gray-700">Tag all mentions in entire script</span>
        </label>
      </div>

      {/* Buttons */}
      <div className="border-t border-gray-100 flex gap-2" style={{ height: 53, paddingTop: 8, paddingBottom: 8, paddingLeft: 16, paddingRight: 16, gap: 8, backgroundColor: '#F2F4F6' }}>
        {isEdit ? (
          <>
            <Button variant="outline" className="flex-1 h-full bg-white" onClick={onRemove}>Remove</Button>
            <Button variant="brand" className="flex-1 h-full" onClick={onSubmit} disabled={!selectedCategoryId || submitting}>
              {submitting ? 'Updating...' : '+ Update Element'}
            </Button>
          </>
        ) : (
          <>
            <Button variant="outline" className="flex-1 h-full bg-white" onClick={onClose}>Cancel</Button>
            <Button variant="brand" className="flex-1 h-full" onClick={onSubmit} disabled={!selectedCategoryId || submitting}>
              {submitting ? 'Adding...' : '+ Add Element'}
            </Button>
          </>
        )}
      </div>
    </div>
  );
};
