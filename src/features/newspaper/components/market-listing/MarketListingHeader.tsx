"use client";

import { LayoutGrid, List } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ViewMode } from "../../config/types";

interface Props {
  title: string;
  subtitle: string;
  totalCount: number;
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
}

export function PublicationListingHeader({
  title,
  subtitle,
  totalCount,
  viewMode,
  onViewModeChange,
}: Props) {
  return (
    <div className="bg-white dark:bg-card px-6 py-3 ">
      <h1 className="text-[24px] font-bold tracking-tight text-[#0A0A0A] dark:text-white leading-tight">
        {title}
      </h1>

      <p className="text-[14px] text-[#717182CC] max-w-3xl leading-normal font-normal mt-1">
        {subtitle}
      </p>

      <div className="mt-4 flex items-center">
        <div className="h-8 px-4 rounded-full bg-white dark:bg-[#1A1A2E] border border-[#00000010] shadow-[0px_1px_2px_-1px_#0000001A,0px_1px_3px_0px_#0000001A]  dark:border-border flex items-center whitespace-nowrap shrink-0">
          <span className="text-[#030213] dark:text-white text-[12px] font-bold mr-1.5">
            {totalCount}
          </span>

          <span className="text-[#0A0A0ACC] font-medium text-[12px]">
            Premium Placements Available
          </span>
        </div>

        <div className="flex-1 h-px bg-[#0000001A] dark:bg-border mx-4" />

        <div className="hidden lg:flex items-center p-1 bg-[#F5F6FA] dark:bg-[#1A1A2E] rounded-lg border border-[#E8E8EF] dark:border-border shrink-0">
          <button
            onClick={() => onViewModeChange("grid")}
            className={cn(
              "h-7 px-3 rounded-md text-[12px] font-medium flex items-center gap-1.5 transition-all",
              viewMode === "grid"
                ? "bg-white dark:bg-[#030213] text-[#030213] dark:text-white shadow-sm"
                : "text-[#717182] hover:text-[#030213]"
            )}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Grid
          </button>

          <div className="w-px h-4 bg-[#E8E8EF] dark:bg-border mx-0.5" />

          <button
            onClick={() => onViewModeChange("list")}
            className={cn(
              "h-7 px-3 rounded-md text-[12px] font-medium flex items-center gap-1.5 transition-all",
              viewMode === "list"
                ? "bg-white dark:bg-[#030213] text-[#030213] dark:text-white shadow-sm"
                : "text-[#717182] hover:text-[#030213]"
            )}
          >
            <List className="w-3.5 h-3.5" />
            List
          </button>
        </div>
      </div>
    </div>
  );
}