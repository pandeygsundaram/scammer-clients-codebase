"use client";

import { Search, MoreHorizontal } from "lucide-react";

interface BudgetListTopbarProps {
  listName?: string;
  listCount?: number;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
}

export default function BudgetListTopbar({
  listName = "List Name",
  listCount = 5,
  searchQuery = "",
  onSearchChange,
}: BudgetListTopbarProps) {
  return (
    <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-gray-100 h-[60px]">
      {/* Left: list icon + name + count + search */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded bg-gray-900 flex items-center justify-center flex-shrink-0">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <rect x="1" y="1" width="5" height="5" rx="1" fill="white"/>
              <rect x="8" y="1" width="5" height="5" rx="1" fill="white"/>
              <rect x="1" y="8" width="5" height="5" rx="1" fill="white"/>
              <rect x="8" y="8" width="5" height="5" rx="1" fill="white"/>
            </svg>
          </div>
          <span className="font-semibold text-sm text-gray-900">{listName}</span>
        </div>

        <div className="h-5 w-px bg-gray-200" />

        <span className="text-sm text-gray-500 font-medium">{listCount} Lists</span>

        {/* Search */}
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5 w-48">
          <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-full"
          />
        </div>
      </div>

      {/* Right: more options + chat */}
      <div className="flex items-center gap-2">
        <button className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition cursor-pointer">
          <MoreHorizontal className="w-4 h-4 text-gray-600" />
        </button>
      </div>
    </header>
  );
}
