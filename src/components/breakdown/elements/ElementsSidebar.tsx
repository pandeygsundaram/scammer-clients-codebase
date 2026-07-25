'use client';

import React from 'react';
import { Plus, ChevronsLeft, ChevronsRight, LayoutGrid, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CATEGORY_ICON_MAP } from '@/components/breakdown/elements/modals/ElementCategoryModal';

type CategoryItem = {
  id: string;
  name: string;
  default_color: string | null;
  icon?: string | null;
};

interface ElementsSidebarProps {
  collapsed: boolean;
  categories: CategoryItem[];
  selectedCategory: string | null;
  onSelectCategory: (id: string | null) => void;
  onOpenAddCategory: () => void;
  getCategoryCount: (id: string) => number;
  totalCount: number;
  onToggleSidebar: () => void;
}

export function ElementsSidebar({
  collapsed,
  categories,
  selectedCategory,
  onSelectCategory,
  onOpenAddCategory,
  getCategoryCount,
  totalCount,
  onToggleSidebar,
}: ElementsSidebarProps) {
  if (collapsed) {
    // Collapsed: a thin left rail stays in place with an expand arrow, so the
    // categories are always one click away (never fully gone) - matches Docs
    // and the Breakdown tagger.
    return (
      <div className="sticky top-26 self-start h-[calc(100vh-6.5rem)] flex w-10 shrink-0 flex-col items-center border-r border-gray-200 bg-white pt-3">
        <button
          type="button"
          aria-label="Show categories"
          onClick={onToggleSidebar}
          className="rounded-md p-1.5 text-gray-500 transition-colors hover:bg-gray-100"
        >
          <ChevronsRight size={18} />
        </button>
      </div>
    );
  }

  return (
    // Sticks under the sub header (topbar 3.5rem + toolbar 3rem) so the
    // categories stay put while the table scrolls.
    <aside className="sticky top-26 self-start h-[calc(100vh-6.5rem)] w-[260px] border-r bg-white flex flex-col shrink-0">
      {/* Header */}
      <div className="px-3 py-3 flex items-center justify-between border-b border-gray-200">
        <h2 className="text-sm font-black text-slate-800 uppercase tracking-wide">
          All Category ({totalCount})
        </h2>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Collapse categories"
          onClick={onToggleSidebar}
          className="h-7 w-7 text-slate-500"
        >
          <ChevronsLeft className="w-4 h-4" />
        </Button>
      </div>

      {/* Add category - pinned above the list so it stays reachable once the
          list grows and scrolls (same placement as Docs' Add Folder). */}
      <button
        type="button"
        onClick={onOpenAddCategory}
        className="mx-3 mt-3 mb-2 flex shrink-0 items-center gap-2 rounded-lg bg-blue-50 px-4 py-2.5 text-sm font-medium text-blue-600 hover:bg-blue-100 transition-colors"
      >
        <Plus size={18} />
        Add More Category
      </button>

      {/* Body - selecting a row loads it in the content panel; rows never expand */}
      <div className="min-h-0 flex-1 overflow-y-auto pb-2 space-y-1">
        {/* All Elements */}
        <div className="mx-2">
          <button
            onClick={() => onSelectCategory(null)}
            className={`w-full flex items-center gap-1.5 px-2 py-2 rounded-md transition hover:bg-slate-50 outline-none ${
              selectedCategory === null ? 'bg-blue-50' : ''
            }`}
          >
            <span className="w-[3px] h-4 rounded-full shrink-0 bg-slate-400" />
            <LayoutGrid size={13} className="shrink-0 text-slate-500" />
            <span className={`flex-1 text-left text-[15px] font-semibold truncate ${selectedCategory === null ? 'text-blue-700' : 'text-slate-800'}`}>
              All Elements
            </span>
            <span className="text-[11px] font-bold text-slate-700 bg-slate-100 rounded-full px-1.5 py-0.5 shrink-0">
              {totalCount}
            </span>
          </button>
        </div>

        {/* Category rows */}
        {categories.map((category) => {
          const count = getCategoryCount(category.id);
          const isSelected = selectedCategory === category.id;
          const color = category.default_color || '#94a3b8';
          const IconComp = category.icon ? CATEGORY_ICON_MAP[category.icon] : null;

          return (
            <div key={category.id} className="mx-2">
              <button
                onClick={() => onSelectCategory(category.id)}
                className={`w-full flex items-center gap-1.5 px-2 py-2 rounded-md transition hover:bg-slate-50 outline-none ${
                  isSelected ? 'bg-blue-50' : ''
                }`}
              >
                <span className="w-[3px] h-4 rounded-full shrink-0" style={{ backgroundColor: color }} />
                {IconComp
                  ? <IconComp size={13} className="shrink-0" style={{ color }} />
                  : <User size={13} className="shrink-0" style={{ color }} />
                }
                <span className={`flex-1 text-left text-[15px] font-semibold truncate ${isSelected ? 'text-blue-700' : 'text-slate-800'}`}>
                  {category.name}
                </span>
                <span className="text-[11px] font-bold text-slate-700 bg-slate-100 rounded-full px-1.5 py-0.5 shrink-0">
                  {count}
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
