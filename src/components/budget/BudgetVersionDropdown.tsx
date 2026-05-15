"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Plus } from "lucide-react";

export interface BudgetListOption {
  id: string;
  name: string;
}

interface BudgetVersionDropdownProps {
  lists: BudgetListOption[];
  activeListId: string | null;
  onSelect: (id: string) => void;
  onCreateNew?: () => void;
  nameClassName?: string;
}

export default function BudgetVersionDropdown({
  lists,
  activeListId,
  onSelect,
  onCreateNew,
  nameClassName = "text-xl font-bold text-gray-900",
}: BudgetVersionDropdownProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const active = lists.find((l) => l.id === activeListId);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 cursor-pointer group"
      >
        <h2 className={nameClassName}>{active?.name ?? "Select Budget"}</h2>
        <ChevronDown className="w-5 h-5 text-gray-500 group-hover:text-gray-700 transition" />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 p-3">
          {lists.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-4">No budget lists found</p>
          ) : (
            lists.map((l) => (
              <button
                key={l.id}
                onClick={() => { onSelect(l.id); setOpen(false); }}
                className="flex items-center justify-between w-full px-4 py-3 rounded-xl hover:bg-gray-50 transition cursor-pointer text-left"
              >
                <span className="font-semibold text-gray-900 text-sm">{l.name}</span>
                {l.id === activeListId && (
                  <Check className="w-4 h-4 text-blue-600 flex-shrink-0" />
                )}
              </button>
            ))
          )}

          {onCreateNew && (
            <div className="border-t border-gray-100 mt-2 pt-2">
              <button
                onClick={() => { onCreateNew(); setOpen(false); }}
                className="flex items-center gap-3 w-full px-4 py-3 rounded-xl hover:bg-gray-50 transition cursor-pointer text-blue-500"
              >
                <Plus className="w-4 h-4 flex-shrink-0" />
                <span className="text-sm font-medium">Create New Budget List</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
