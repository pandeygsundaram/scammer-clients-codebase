'use client';

import Image from 'next/image';

type CategoryItem = {
  id: string;
  name: string;
  default_color: string | null;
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
  onEditCategory: (id: string, name: string) => void;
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
        <button
          onClick={() => onSelectCategory(null)}
          className={`w-full text-left px-4 py-3 rounded-lg mb-4 font-medium transition-colors ${
            !selectedCategory
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          All Elements ({totalCount})
        </button>

        {/* Categories header */}
        <div className="mb-2 flex items-center justify-between">
          <div className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Categories</div>
          <button
            onClick={onOpenAddCategory}
            className="text-gray-400 hover:text-blue-600 p-1 rounded hover:bg-gray-100"
            title="Add new category"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        {/* Category list */}
        <div className="space-y-1">
          {categories.map((category) => (
            <div key={category.id} className="flex items-center gap-1 group">
              <button
                onClick={() => onSelectCategory(category.id)}
                className={`flex-1 flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                  selectedCategory === category.id
                    ? 'bg-blue-50 text-blue-700'
                    : 'hover:bg-gray-50 text-gray-700'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: category.default_color || '#cccccc' }}
                />
                <span className="flex-1 truncate">{category.name}</span>
                <span className="text-xs text-gray-400">{getCategoryCount(category.id)}</span>
              </button>

              <div className="relative">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenMenu(openMenuId === category.id ? null : category.id);
                  }}
                  className="p-1 rounded hover:bg-gray-200 transition-colors text-gray-500 hover:text-gray-700"
                  title="Category options"
                >
                  <Image src="/3.svg" alt="Options" width={16} height={16} />
                </button>

                <div
                  id={`category-menu-${category.id}`}
                  className={`absolute right-1 top-full mt-1 w-40 bg-white rounded-lg shadow-lg border border-gray-200 z-50 ${
                    openMenuId === category.id ? '' : 'hidden'
                  }`}
                >
                  <button
                    onClick={() => {
                      onEditCategory(category.id, category.name);
                      onOpenMenu(null);
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 first:rounded-t-lg"
                  >
                    Edit Name
                  </button>
                  <button
                    onClick={() => {
                      onDeleteCategory(category.id, category.name);
                      onOpenMenu(null);
                    }}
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
