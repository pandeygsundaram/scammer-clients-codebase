"use client";

import { useRef } from "react";
import { Input } from "@/components/ui/input";
import { Plus } from "lucide-react";

interface CustomTagInputProps {
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  className?: string;
}

/**
 * Full-width "Add other..." input rendered below a checkbox grid.
 * Press Enter to commit a value. Duplicates are ignored.
 * Chips for added values are shown in the parent's selection bar.
 */
export function CustomTagInput({
  values,
  onChange,
  placeholder = "Add other...",
  className = "",
}: CustomTagInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  const addValue = (raw: string) => {
    const val = raw.trim();
    if (!val) return;
    if (!values.includes(val)) {
      onChange([...values, val]);
    }
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className={`relative flex items-center bg-slate-50 p-4 ${className}`}>
      <Plus className="absolute left-6 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
      <Input
        ref={inputRef}
        placeholder={placeholder}
        className="pl-7 rounded-lg h-9 w-full text-xs  border border-slate-200 text-slate-500 placeholder:text-slate-400 focus:bg-white transition-colors"
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            addValue(e.currentTarget.value);
          }
        }}
      />
    </div>
  );
}
