"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface CustomTagInputProps {
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  className?: string;
}

/**
 * Custom tag input to add items. Can be styled/resized by the caller.
 * Uses controlled state for reliability.
 */
export function CustomTagInput({
  values,
  onChange,
  placeholder = "Add other...",
  className = "",
}: CustomTagInputProps) {
  const [inputValue, setInputValue] = useState("");

  const addValue = () => {
    const val = inputValue.trim();
    if (!val) return;
    if (!values.includes(val)) {
      onChange([...values, val]);
    }
    setInputValue("");
  };

  return (
    <div className={cn("flex gap-2 items-center bg-slate-50 p-4 rounded-lg w-full max-w-md", className)}>
      <div className="relative flex-1">
        <Plus className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder={placeholder}
          className="pl-8 rounded-lg h-9 w-full text-xs border border-slate-200 text-slate-500 placeholder:text-slate-400 focus:bg-white transition-colors bg-white px-3"
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              addValue();
            }
          }}
        />
      </div>
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          addValue();
        }}
        className="h-9 px-4 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-xs font-semibold transition-colors flex items-center gap-1 shrink-0"
      >
        Add
      </button>
    </div>
  );
}

