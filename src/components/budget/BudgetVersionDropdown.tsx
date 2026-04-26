"use client";

import { useState, useRef, useEffect } from "react";
import { ChevronDown, Copy, Plus } from "lucide-react";

const VERSIONS = ["Standard Budget", "Low Budget Option", "Blockbuster Scale"];

interface BudgetVersionDropdownProps {
  activeVersion?: string;
  onSelect?: (v: string) => void;
}

export default function BudgetVersionDropdown({
  activeVersion = "Standard Budget",
  onSelect,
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

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 cursor-pointer group"
      >
        <h2 className="text-xl font-bold text-gray-900">{activeVersion}</h2>
        <ChevronDown className="w-5 h-5 text-gray-500 group-hover:text-gray-700 transition" />
      </button>

      {open && (
        <div className="absolute left-0 top-full mt-2 w-72 bg-white rounded-2xl shadow-xl border border-gray-100 z-50 p-3">
          {VERSIONS.map((v) => (
            <button
              key={v}
              onClick={() => {
                onSelect?.(v);
                setOpen(false);
              }}
              className="flex items-center justify-between w-full px-4 py-3 rounded-xl hover:bg-gray-50 transition cursor-pointer text-left"
            >
              <span className="font-semibold text-gray-900 text-sm">{v}</span>
              {v === activeVersion && (
                <span className="w-2.5 h-2.5 rounded-full bg-blue-600 flex-shrink-0" />
              )}
            </button>
          ))}

          <div className="border-t border-gray-100 mt-2 pt-2">
            <button className="flex items-center gap-3 w-full px-4 py-3 rounded-xl hover:bg-gray-50 transition cursor-pointer text-gray-600">
              <Copy className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm">Duplicate Current Version</span>
            </button>
            <button className="flex items-center gap-3 w-full px-4 py-3 rounded-xl hover:bg-gray-50 transition cursor-pointer text-blue-500">
              <Plus className="w-4 h-4 flex-shrink-0" />
              <span className="text-sm font-medium">Create New Blank Budget</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
