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
  openMenuId: string | null;
  onOpenMenu: (id: string | null) => void;
  getCategoryCount: (id: string) => number;
  totalCount: number;
  onEditCategory: (id: string, name: string, color?: string | null, icon?: string | null) => void;
  onDeleteCategory: (id: string, name: string) => void;
  onToggleSidebar: () => void;
  onDropElement?: (elementIds: string[], targetCategoryId: string) => void;
  draggingElementIds?: string[];
}

export function ElementsSidebar({
  collapsed,
  categories,
  elements,
  selectedCategory,
  onSelectCategory,
  onOpenAddCategory,
  openMenuId,
  onOpenMenu,
  getCategoryCount,
  totalCount,
  onEditCategory,
  onDeleteCategory,
  onToggleSidebar,
  onDropElement,
  draggingElementIds = [],
}: ElementsSidebarProps) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [dropTargetId, setDropTargetId] = useState<string | null>(null);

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
        <div
          className="px-3 py-3 flex items-center justify-between border-b"
          style={{ backgroundColor: '#F2F4F6', borderBottomColor: '#C6C6CD' }}
        >
          <h2 className="text-sm font-black text-slate-800 uppercase tracking-wide">
            Categories ({totalCount})
          </h2>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={onOpenAddCategory} className="h-7 w-7">
              <Plus className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={onToggleSidebar} className="h-7 w-7">
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto py-2 space-y-1">
          {/* All Elements item */}
          <div className="mx-2">
            <button
              onClick={() => onSelectCategory(null)}
              className={`w-full flex items-center gap-1.5 px-2 py-2 rounded-md transition hover:bg-slate-50 outline-none ${
                !selectedCategory ? 'bg-blue-50' : ''
              }`}
            >
              <span className="w-[3px] h-4 rounded-full shrink-0 bg-blue-500" />
              <User size={13} className="shrink-0 text-blue-500" />
              <span className={`flex-1 text-left text-[15px] font-semibold truncate ${!selectedCategory ? 'text-blue-700' : 'text-slate-800'}`}>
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
            const expanded = expandedCategory === category.id;
            const isSelected = selectedCategory === category.id;
            const color = category.default_color || '#94a3b8';
            const IconComp = category.icon ? CATEGORY_ICON_MAP[category.icon] : null;
            const categoryElements = elements.filter(el => el.categoryId === category.id);

            const isDropTarget = dropTargetId === category.id;

            return (
              <div
                key={category.id}
                className={`mx-2 rounded-lg transition-colors ${expanded ? 'border border-slate-200 bg-slate-50/50' : ''} ${isDropTarget ? 'ring-2 ring-blue-400 bg-blue-50' : ''}`}
                onDragOver={(e) => {
                  if (draggingElementIds.length === 0) return;
                  e.preventDefault();
                  setDropTargetId(category.id);
                }}
                onDragLeave={(e) => {
                  if (!(e.currentTarget as HTMLElement).contains(e.relatedTarget as Node)) {
                    setDropTargetId(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setDropTargetId(null);
                  if (draggingElementIds.length > 0) {
                    onDropElement?.(draggingElementIds, category.id);
                  }
                }}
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

                  {/* 3-dot menu trigger */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
                      setMenuPos({ top: rect.top, left: rect.right + 4 });
                      onOpenMenu(openMenuId === category.id ? null : category.id);
                    }}
                    className="p-1 rounded hover:bg-slate-200 shrink-0 mr-1"
                  >
                    <MoreVertical className="w-3.5 h-3.5 text-slate-400" />
                  </button>
                </div>

                {/* Expanded elements list */}
                {expanded && (
                  <div className="pb-2 px-1">
                    <div className="space-y-0.5">
                      {categoryElements.length > 0 ? (
                        categoryElements.map(el => (
                          <div
                            key={el.id}
                            className="flex items-center gap-1.5 pl-5 pr-2 py-1 rounded hover:bg-slate-50"
                          >
                            <span
                              className="w-1.5 h-1.5 rounded-full shrink-0"
                              style={{ backgroundColor: el.color }}
                            />
                            <span className="flex-1 text-[13px] text-slate-700 truncate">{el.name}</span>
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-slate-400 pl-5 py-1 italic">No elements yet</p>
                      )}
                    </div>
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

      {/* Category context menu — portal to escape overflow */}
      {openMenuId && typeof document !== 'undefined' && createPortal(
        <>
          <div className="fixed inset-0 z-[199]" onClick={() => onOpenMenu(null)} />
          <div
            className="fixed z-[200] bg-white border border-slate-200 rounded-xl shadow-xl py-1 w-44"
            style={{ top: menuPos.top, left: menuPos.left }}
          >
            {(() => {
              const cat = categories.find(c => c.id === openMenuId);
              if (!cat) return null;
              return (
                <>
                  <button
                    className="w-full text-left px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 flex items-center gap-3 rounded-t-xl"
                    onClick={() => {
                      onEditCategory(cat.id, cat.name, cat.default_color, cat.icon);
                      onOpenMenu(null);
                    }}
                  >
                    <Pencil className="w-4 h-4 text-slate-400 shrink-0" /> Edit Name
                  </button>
                  <button
                    className="w-full text-left px-4 py-2.5 text-sm text-red-500 hover:bg-red-50 flex items-center gap-3 rounded-b-xl"
                    onClick={() => {
                      onDeleteCategory(cat.id, cat.name);
                      onOpenMenu(null);
                    }}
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
