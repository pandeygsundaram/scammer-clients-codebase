"use client";

import { CalendarDays, ChevronLeft, ChevronRight, LayoutGrid, List, Columns3, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { VIEW_MODES } from "../config";
import type { CalendarFilterOption, CalendarViewMode } from "../types";
import { periodLabel } from "../utils";

const VIEW_ICONS: Record<CalendarViewMode, React.ElementType> = {
  month: LayoutGrid,
  week: Columns3,
  day: CalendarDays,
  agenda: List,
};

/** View switch, period stepper, search and the two dropdown filters. */
export function CalendarToolbar({
  view,
  onViewChange,
  anchor,
  onPrev,
  onNext,
  search,
  onSearchChange,
  searchPlaceholder,
  typeOptions,
  typeValue,
  onTypeChange,
  statusOptions,
  statusValue,
  onStatusChange,
}: {
  view: CalendarViewMode;
  onViewChange: (view: CalendarViewMode) => void;
  anchor: Date;
  onPrev: () => void;
  onNext: () => void;
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  typeOptions: CalendarFilterOption[];
  typeValue: string;
  onTypeChange: (value: string) => void;
  statusOptions: CalendarFilterOption[];
  statusValue: string;
  onStatusChange: (value: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-zinc-200/80 bg-white px-3 py-2.5 flex flex-wrap items-center gap-3">
      {/* View switch */}
      <div className="flex items-center gap-0.5 rounded-xl bg-zinc-50 p-0.5">
        {VIEW_MODES.map(({ key, label }) => {
          const Icon = VIEW_ICONS[key];
          const active = key === view;
          return (
            <Button
              key={key}
              type="button"
              variant="ghost"
              size="sm"
              aria-pressed={active}
              onClick={() => onViewChange(key)}
              className={cn(
                "h-8 gap-1.5 rounded-lg px-3 text-[13px] hover:bg-white",
                active
                  ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/80"
                  : "text-zinc-500 border border-transparent",
              )}
              style={{ fontWeight: active ? 600 : 500 }}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </Button>
          );
        })}
      </div>

      {/* Period stepper. Agenda always starts at today, so it has nothing to
          step through and hides the controls rather than showing dead arrows. */}
      {view !== "agenda" && (
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Previous period"
            onClick={onPrev}
            className="h-8 w-8 p-0 rounded-lg"
          >
            <ChevronLeft className="h-4 w-4 text-zinc-500" />
          </Button>
          <p
            className="text-[14px] text-zinc-900 min-w-[190px] text-center"
            style={{ fontWeight: 600 }}
          >
            {periodLabel(view, anchor)}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label="Next period"
            onClick={onNext}
            className="h-8 w-8 p-0 rounded-lg"
          >
            <ChevronRight className="h-4 w-4 text-zinc-500" />
          </Button>
        </div>
      )}

      <div className="flex-1 min-w-[12px]" />

      <div className="relative w-full sm:w-[240px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400 pointer-events-none" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={searchPlaceholder}
          className="h-9 pl-9 rounded-xl text-[13px] bg-zinc-50/50 border-zinc-200"
        />
      </div>

      <Select value={typeValue} onValueChange={onTypeChange}>
        <SelectTrigger className="h-9 w-[150px] rounded-xl text-[13px]" aria-label="Filter by type">
          <SelectValue placeholder="All Types" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Types</SelectItem>
          {typeOptions.map((option) => (
            <SelectItem key={option.key} value={option.key}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select value={statusValue} onValueChange={onStatusChange}>
        <SelectTrigger className="h-9 w-[150px] rounded-xl text-[13px]" aria-label="Filter by status">
          <SelectValue placeholder="All Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All Status</SelectItem>
          {statusOptions.map((option) => (
            <SelectItem key={option.key} value={option.key}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
