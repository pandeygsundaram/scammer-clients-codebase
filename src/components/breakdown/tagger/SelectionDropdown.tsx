'use client';

import React from 'react';
import type { ElementItem } from '@/types/breakdown';

type SelectionDropdownProps = {
  visible: boolean;
  top: number;
  left: number;
  text: string;
  elements: ElementItem[];
  selectedCategoryId: string | null;
  tagAllMentions: boolean;
  submitting: boolean;
  onClose: () => void;
  onSelectCategory: (id: string) => void;
  onTagAllChange: (checked: boolean) => void;
  onSubmit: () => void;
};

export const SelectionDropdown = ({
  visible,
  top,
  left,
  text,
  elements,
  selectedCategoryId,
  tagAllMentions,
  submitting,
  onClose,
  onSelectCategory,
  onTagAllChange,
  onSubmit,
}: SelectionDropdownProps) => {
  if (!visible) return null;

  return (
    <div
      id="selection-dropdown"
      className="absolute z-50 bg-white border border-gray-300 rounded-lg shadow-xl w-80"
      style={{ top: `${top}px`, left: `${left}px` }}
      onMouseDown={e => e.stopPropagation()}
    >
      {/* Element Name */}
      <div className="p-4 border-b border-gray-200">
        <label className="text-xs font-bold text-gray-800 mb-2 block">ELEMENT NAME</label>
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded px-3 py-2">
          <input
            type="text"
            value={text}
            readOnly
            className="flex-1 bg-transparent outline-none text-sm"
          />
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600" title="Close">
            ✕
          </button>
        </div>
      </div>

      {/* Category Selection */}
      <div className="p-4 border-b border-gray-200">
        <label className="text-xs font-bold text-gray-800 mb-3 flex items-center justify-between">
          SELECT CATEGORY
          <svg className="w-4 h-4 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
            <circle cx="10" cy="10" r="8" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </label>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {elements.map(element => (
            <button
              key={element.id}
              onClick={() => onSelectCategory(element.id)}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded text-left transition-colors ${
                selectedCategoryId === element.id
                  ? 'bg-blue-50 border border-blue-300'
                  : 'hover:bg-gray-50 border border-transparent'
              }`}
            >
              <span
                className="w-3 h-3 rounded-full flex-shrink-0"
                style={{ backgroundColor: element.default_color || '#cccccc' }}
              />
              <span className="text-sm text-gray-700">{element.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Tag All Mentions */}
      <div className="p-4 border-b border-gray-200 flex items-center gap-3">
        <input
          type="checkbox"
          id="tag-all-mentions"
          checked={tagAllMentions}
          onChange={e => onTagAllChange(e.target.checked)}
          className="w-4 h-4 cursor-pointer"
        />
        <label htmlFor="tag-all-mentions" className="text-sm text-gray-700 cursor-pointer">
          Tag all mentions in script
        </label>
      </div>

      {/* Submit */}
      <div className="p-4">
        <button
          onClick={onSubmit}
          disabled={!selectedCategoryId || submitting}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          {submitting ? 'Adding...' : 'Add Element'}
        </button>
      </div>
    </div>
  );
};
