'use client';

import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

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
  openMenuId: string | null;
  onOpenMenu: (id: string | null) => void;
  getCategoryCount: (id: string) => number;
  totalCount: number;
  onEditCategory: (id: string, name: string, color?: string | null, icon?: string | null) => void;
  onDeleteCategory: (id: string, name: string) => void;
}

export function ElementsSidebar({
  collapsed,
  categories,
  selectedCategory,
  onSelectCategory,
  onOpenAddCategory,
  openMenuId,
  onOpenMenu,
  getCategoryCount,
  totalCount,
  onEditCategory,
  onDeleteCategory,
}: ElementsSidebarProps) {
  return (
    <aside
      className={`bg-white border-r border-gray-200 transition-all duration-300 flex flex-col shrink-0 ${
        collapsed ? 'w-0 overflow-hidden' : 'w-64 hidden sm:flex'
      }`}
    >
      <div className="p-4 flex-1 overflow-y-auto">
        {/* All Elements button */}
        <Button
          variant={!selectedCategory ? 'brand' : 'secondary'}
          className="w-full justify-start mb-4"
          onClick={() => onSelectCategory(null)}
        >
          All Elements ({totalCount})
        </Button>

        {/* Categories header */}
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Categories</span>
          <Button
            variant="ghost"
            size="icon"
            onClick={onOpenAddCategory}
            className="h-6 w-6 text-gray-400 hover:text-blue-600"
            title="Add new category"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        {/* Category list */}
        <div className="space-y-1">
          {categories.map((category) => (
            <div key={category.id} className="flex items-center gap-1 group">
              <Button
                variant="ghost"
                onClick={() => onSelectCategory(category.id)}
                className={`flex-1 justify-start gap-3 px-3 ${
                  selectedCategory === category.id ? 'bg-blue-50 text-blue-700' : 'text-gray-700'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: category.default_color || '#cccccc' }}
                />
                <span className="flex-1 truncate text-left">{category.name}</span>
                <span className="text-xs text-gray-400">{getCategoryCount(category.id)}</span>
              </Button>

              <div className="relative">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-gray-500"
                  title="Category options"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenMenu(openMenuId === category.id ? null : category.id);
                  }}
                >
                  <Image src="/3.svg" alt="Options" width={16} height={16} />
                </Button>

                <div
                  id={`category-menu-${category.id}`}
                  className={`absolute right-1 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-200 z-50 ${
                    openMenuId === category.id ? '' : 'hidden'
                  }`}
                >
                  <button
                    onClick={() => { onEditCategory(category.id, category.name, category.default_color, category.icon); onOpenMenu(null); }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 first:rounded-t-lg"
                  >
                    Edit Name
                  </button>
                  <button
                    onClick={() => { onDeleteCategory(category.id, category.name); onOpenMenu(null); }}
                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 last:rounded-b-lg"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
