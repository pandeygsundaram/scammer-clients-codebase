"use client";

import React, { useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface Option {
  id: string;
  name: string;
  is_other?: boolean;
}

interface OnboardingDropdownProps {
  label: string;
  subtitle: string;
  selectedIds: string[]; // Changed from selectedId to selectedIds for multi-select support
  options: Option[];
  isOpen: boolean;
  onToggle: () => void;
  onSelect: (option: Option) => void;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
  isMultiSelect?: boolean;
}

export const OnboardingDropdown = ({
  label,
  subtitle,
  selectedIds,
  options,
  isOpen,
  onToggle,
  onSelect,
  disabled,
  className,
  placeholder,
  isMultiSelect = false,
}: OnboardingDropdownProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  // Find name if exactly one is selected
  const firstSelectedName = useMemo(() => {
    if (selectedIds.length === 1) {
      // For Cast&Crew roles, the ID in selectedIds is "deptId::roleId"
      const targetId = selectedIds[0].includes("::") ? selectedIds[0].split("::")[1] : selectedIds[0];
      return options.find(o => o.id === targetId)?.name;
    }
    return null;
  }, [selectedIds, options]);

  // Close when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isOpen && containerRef.current && !containerRef.current.contains(event.target as Node)) {
        onToggle();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onToggle]);

  const displayTitle = useMemo(() => {
    if (selectedIds.length > 1) {
      return `${selectedIds.length} Roles Selected`;
    }
    return firstSelectedName || placeholder || label;
  }, [selectedIds, firstSelectedName, placeholder, label]);

  return (
    <div 
      className={cn(
        "flex flex-col gap-2 pb-2 relative w-full", 
        className, 
        disabled && "opacity-30 pointer-events-none"
      )} 
      ref={containerRef}
    >
      <button 
        onClick={onToggle} 
        className="w-full text-left group min-h-[44px] outline-none"
      >
        <h3
          className={cn(
            "text-2xl sm:text-3xl md:text-4xl lg:text-5xl tracking-tight transition-colors duration-300",
            selectedIds.length > 0 ? "text-zinc-900" : "text-zinc-300 group-hover:text-zinc-400"
          )}
          style={{ fontWeight: 600 }}
        >
          {displayTitle}
        </h3>
        <p className="text-sm sm:text-base text-zinc-400 font-light mt-1">
          {subtitle}
        </p>
      </button>
      <div className="h-[1.5px] bg-zinc-100 mt-3" />

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-zinc-950 max-h-[320px] overflow-y-auto shadow-2xl"
          >
            {options.map((opt) => {
              const isSelected = selectedIds.some(sid => 
                sid === opt.id || (sid.includes("::") && sid.split("::")[1] === opt.id)
              );
              
              return (
              <button
                key={opt.id}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect(opt);
                }}
                className={cn(
                  "w-full px-4 sm:px-6 py-3 sm:py-3.5 min-h-[50px] text-left transition-all border-b border-zinc-100 last:border-0 flex items-center justify-between gap-4",
                  isSelected
                    ? "bg-blue-50 text-blue-700"
                    : "bg-white text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50"
                )}
              >
                <div className="flex flex-col">
                  <span className="text-[15px] sm:text-[16px] font-semibold">
                    {opt.name}
                  </span>
                  {opt.is_other && (
                    <span className="text-[11px] text-zinc-400 font-normal mt-0.5 uppercase tracking-wider">
                      Specify below
                    </span>
                  )}
                </div>
                {isSelected && (
                  <div className="w-6 h-6 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />
                  </div>
                )}
              </button>
            )})}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
