'use client';

import { X, ArrowRightLeft } from 'lucide-react';
import { CATEGORY_ICON_MAP } from './ElementCategoryModal';
import { User } from 'lucide-react';

type CategoryItem = {
  id: string;
  name: string;
  default_color: string | null;
  icon?: string | null;
};

interface MoveElementsModalProps {
  categories: CategoryItem[];
  getCategoryCount: (id: string) => number;
  totalCount: number;
  onMove: (categoryId: string) => void;
  onClose: () => void;
  isMoving?: boolean;
}

export function MoveElementsModal({
  categories,
  getCategoryCount,
  totalCount,
  onMove,
  onClose,
  isMoving = false,
}: MoveElementsModalProps) {
  return (
    <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-[200]">
      <div className="flex flex-col w-[360px] rounded-2xl bg-white shadow-[0_25px_50px_-12px_rgba(0,0,0,0.25)] overflow-hidden">

        {/* Icon + header */}
        <div className="flex flex-col items-center pt-8 pb-4 px-6 gap-3 relative">
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
            <X className="w-4 h-4" />
          </button>
          <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
            <ArrowRightLeft className="w-5 h-5 text-blue-500" />
          </div>
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900">Move Elements</h3>
            <p className="text-sm text-gray-500 mt-0.5">Select where to place the moved element</p>
          </div>
        </div>

        {/* Category list */}
        <div className="flex flex-col px-4 pb-4 gap-1 max-h-72 overflow-y-auto">
          {/* All category row */}
          <button
            onClick={() => onMove('')}
            disabled={isMoving}
            className="flex items-center gap-3 px-4 py-3 rounded-xl font-semibold text-sm text-gray-800 bg-gray-100 hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            <span>ALL CATEGORY</span>
            <span className="ml-auto text-gray-500 font-normal">({totalCount})</span>
          </button>

          {categories.map((cat) => {
            const count = getCategoryCount(cat.id);
            const color = cat.default_color || '#94a3b8';
            const IconComp = cat.icon ? CATEGORY_ICON_MAP[cat.icon] : null;
            return (
              <button
                key={cat.id}
                onClick={() => onMove(cat.id)}
                disabled={isMoving}
                className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 border border-transparent hover:border-gray-200"
              >
                {IconComp
                  ? <IconComp size={15} style={{ color }} />
                  : <User size={15} style={{ color }} />
                }
                <span className="flex-1 text-left font-medium">{cat.name}</span>
                <span className="text-gray-400 text-xs">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Buttons */}
        <div className="flex gap-3 px-6 pb-6 pt-2 border-t border-gray-100">
          <button
            onClick={onClose}
            disabled={isMoving}
            className="flex-1 h-10 rounded-xl border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            disabled
            className="flex-1 h-10 rounded-xl bg-blue-500 text-white text-sm font-medium opacity-50 cursor-default"
          >
            Move Elements
          </button>
        </div>
      </div>
    </div>
  );
}
