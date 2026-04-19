"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface FilterOption {
  value: string;
  label: string;
}

interface FilterGroup {
  id: string;
  placeholder: string;
  value: string;
  options: FilterOption[];
  onValueChange: (value: string) => void;
  width?: string;
}

interface JobFilterBarProps {
  title: string;
  filters: FilterGroup[];
  activeFilters: {
    id: string;
    label: string;
    onClear: () => void;
  }[];
  onClearAll: () => void;
}

export const JobFilterBar: React.FC<JobFilterBarProps> = ({
  title,
  filters,
  activeFilters,
  onClearAll,
}) => {
  return (
    <Card className="border border-zinc-200 rounded-xl mt-3 shadow-sm bg-white">
      <div className="p-6" style={{ fontFamily: "Inter, sans-serif" }}>
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6">
          <div className="flex items-center gap-4 shrink-0">
            <h3 className="font-bold text-zinc-900 text-lg">{title}</h3>
            <div className="hidden xl:block w-px h-8 bg-zinc-200"></div>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto">
            {filters.map((filter) => (
              <Select
                key={filter.id}
                value={filter.value}
                onValueChange={filter.onValueChange}
              >
                <SelectTrigger className={`${filter.width || "w-full md:w-[160px]"} rounded-[14px] border-zinc-200 bg-white h-11 text-sm font-medium text-zinc-900 focus:ring-2 focus:ring-blue-500/20 shadow-sm hover:border-zinc-300 transition-colors`}>
                  <SelectValue placeholder={filter.placeholder} />
                </SelectTrigger>
                <SelectContent>
                  {filter.options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ))}
          </div>
        </div>

        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t border-zinc-100">
            {activeFilters.map((filter) => (
              <Badge
                key={filter.id}
                variant="outline"
                className="rounded-full border-blue-200 bg-blue-50 text-blue-700 pl-3 pr-1 py-1 h-8 gap-1 font-medium hover:bg-blue-100 transition-colors"
              >
                {filter.label}
                <button
                  onClick={filter.onClear}
                  className="p-0.5 hover:bg-blue-200 rounded-full transition-colors text-blue-600"
                >
                  <X className="w-3 h-3" />
                </button>
              </Badge>
            ))}

            <button
              onClick={onClearAll}
              className="text-blue-600 hover:text-blue-700 text-xs font-medium flex items-center gap-1.5 transition-colors ml-1"
            >
              <X className="w-3 h-3" /> Clear filters
            </button>
          </div>
        )}
      </div>
    </Card>
  );
};
