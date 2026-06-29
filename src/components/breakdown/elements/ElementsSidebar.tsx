'use client';

import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { Plus, ChevronDown, ChevronRight, MoreVertical, Pencil, Trash2, User, PanelLeftOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CATEGORY_ICON_MAP } from '@/components/breakdown/elements/modals/ElementCategoryModal';

type CategoryItem = {
  id: string;
  name: string;
  default_color: string | null;
  icon?: string | null;
};

type ElementItem = {
  id: string;
  name: string;
  color: string;
  categoryId: string;
};

interface ElementsSidebarProps {
  collapsed: boolean;
  categories: CategoryItem[];
  elements: ElementItem[];
  selectedCategory: string | null;
  onSelectCategory: (id: string | null) => void;
  onOpenAddCategory: () => void;
  getCategoryCount: (id: string) => number;
  totalCount: number;
  onEditElement?: (id: string, name: string) => void;
  onDeleteElement?: (id: string, name: string) => void;
  onAddElement?: (categoryId: string) => void;
  onToggleSidebar: () => void;
}

export function ElementsSidebar({
  collapsed,
  categories,
  elements,
  selectedCategory,
  onSelectCategory,
  onOpenAddCategory,
  getCategoryCount,
  totalCount,
  onAddElement,
  onEditElement,
  onDeleteElement,
  onToggleSidebar,
}: ElementsSidebarProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [openElementMenuId, setOpenElementMenuId] = useState<string | null>(null);
  const [elementMenuPos, setElementMenuPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  const toggleExpand = (id: string) => {
    setExpandedCategory(prev => (prev === id ? null : id));
  };

  if (collapsed) {
    return (
      <Button
        variant="outline"
        onClick={onToggleSidebar}
        className="absolute left-0 top-4 z-20 rounded-l-none shadow-sm h-10 px-3 bg-white"
      >
        <PanelLeftOpen className="w-4 h-4 mr-2" />
        Categories
      </Button>
    );
  }

  return (
    <>
      <aside className="w-[260px] border-r bg-white h-full flex flex-col shrink-0">
        {/* Header */}
        <div className="px-3 py-3 flex items-center justify-between bg-blue-500">
          <h2 className="text-sm font-black text-white uppercase tracking-wide">
            All Elements ({totalCount})
          </h2>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={onOpenAddCategory} className="h-7 w-7 text-white hover:bg-blue-400 hover:text-white">
              <Plus className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={onToggleSidebar} className="h-7 w-7 text-white hover:bg-blue-400 hover:text-white">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto py-2 space-y-1">
          {/* All Elements item */}
          {/* Category rows */}
          {categories.map((category) => {
            const count = getCategoryCount(category.id);
            const expanded = expandedCategory === category.id;
            const isSelected = selectedCategory === category.id;
            const color = category.default_color || '#94a3b8';
            const IconComp = category.icon ? CATEGORY_ICON_MAP[category.icon] : null;
            const categoryElements = elements.filter(el => el.categoryId === category.id);

            return (
              <div
                key={category.id}
                className="mx-2 rounded-lg transition-colors"
              >
                {/* Category header row */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      onSelectCategory(isSelected ? null : category.id);
                      toggleExpand(category.id);
                    }}
                    className={`flex-1 flex items-center gap-1.5 px-2 py-2 rounded-md transition hover:bg-slate-50 outline-none ${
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
                    <ChevronDown
                      size={13}
                      className={`text-slate-400 shrink-0 transition-transform ${expanded ? '' : '-rotate-90'}`}
                    />
                  </button>

                </div>

                {/* Expanded elements list */}
                {expanded && (
                  <div className="pb-1 px-1">
                    <div className="space-y-0.5">
                      {categoryElements.length > 0 ? (
                        categoryElements.map(el => (
                          <div
                            key={el.id}
                            className="flex items-center gap-1.5 pl-5 pr-1 py-1 rounded hover:bg-slate-50 group"
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: el.color }}
                            />
                            <span className="flex-1 text-[13px] text-slate-700 truncate">{el.name}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                                setElementMenuPos({ top: rect.top, left: rect.right + 4 });
                                setOpenElementMenuId(openElementMenuId === el.id ? null : el.id);
                              }}
                              className="p-0.5 rounded hover:bg-slate-200 opacity-0 group-hover:opacity-100 shrink-0"
                            >
                              <MoreVertical className="w-3 h-3 text-slate-400" />
                            </button>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400 pl-5 py-1 italic">No elements yet</p>
                      )}
                    </div>
                    <button
                      onClick={() => onAddElement?.(category.id)}
                      className="flex items-center gap-1 pl-5 py-1 text-xs text-blue-500 hover:text-blue-700 transition-colors mt-0.5"
                    >
                      <Plus className="w-3 h-3" />
                      Add {category.name}
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {/* Footer */}
          <div className="px-3 pb-3 pt-2">
            <button
              onClick={onOpenAddCategory}
              className="w-full py-2 text-sm font-semibold text-slate-600 hover:text-slate-900 flex items-center justify-center gap-1.5 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add More Category
            </button>
          </div>
        </div>
      </aside>

      {/* Element context menu */}
      {openElementMenuId && typeof document !== 'undefined' && createPortal(
        <>
          <div className="fixed inset-0 z-[199]" onClick={() => setOpenElementMenuId(null)} />
          <div
            className="fixed z-[200] bg-white border border-slate-200 rounded-xl shadow-xl py-1 w-44"
            style={{ top: elementMenuPos.top, left: elementMenuPos.left }}
          >
            {(() => {
              const el = elements.find(e => e.id === openElementMenuId);
              if (!el) return null;
              return (
                <>
                  <button
                    className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3 rounded-t-xl"
                    onClick={() => { onEditElement?.(el.id, el.name); setOpenElementMenuId(null); }}
                  >
                    <Pencil className="w-4 h-4 text-slate-400 shrink-0" /> Edit Name
                  </button>
                  <button
                    className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 flex items-center gap-3 rounded-b-xl"
                    onClick={() => { onDeleteElement?.(el.id, el.name); setOpenElementMenuId(null); }}
                  >
                    <Trash2 className="w-4 h-4 shrink-0" /> Delete
                  </button>
                </>
              );
            })()}
          </div>
        </>,
        document.body
      )}
    </>
  );
}
