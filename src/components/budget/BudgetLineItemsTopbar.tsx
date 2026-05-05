"use client";

import { ChevronDown, RefreshCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface BudgetLineItemsTopbarProps {
  budgetName?: string;
  projectName?: string;
  viewMode?: "line-items" | "day-wise";
  onViewModeChange?: (mode: "line-items" | "day-wise") => void;
  onCompareVersions?: () => void;
}

export default function BudgetLineItemsTopbar({
  budgetName = "New Draft Budget 1",
  projectName = "THE LAST HORIZON",
  viewMode = "line-items",
  onViewModeChange,
  onCompareVersions,
}: BudgetLineItemsTopbarProps) {
  return (
    <div className="bg-white rounded-xl border border-gray-100 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left section */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold tracking-widest text-gray-400 uppercase">
              Active Budget Version
            </span>
            <span className="text-gray-300">|</span>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-sm font-semibold text-gray-800">
                {projectName}
              </span>
            </div>
          </div>
          <button className="flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition">
            <h2 className="text-xl font-semibold text-gray-900">{budgetName}</h2>
            <ChevronDown className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-3">
          {/* Line Items / Day Wise toggle */}
          <div className="flex items-center border border-gray-200 rounded-lg overflow-hidden">
            <button
              className={cn(
                "px-4 py-2 text-sm font-medium transition-colors cursor-pointer",
                viewMode === "line-items"
                  ? "bg-[#1C2434] text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              )}
              onClick={() => onViewModeChange?.("line-items")}
            >
              Line Items
            </button>
            <button
              className={cn(
                "px-4 py-2 text-sm font-medium transition-colors cursor-pointer",
                viewMode === "day-wise"
                  ? "bg-[#1C2434] text-white"
                  : "bg-white text-gray-600 hover:bg-gray-50"
              )}
              onClick={() => onViewModeChange?.("day-wise")}
            >
              Day Wise
            </button>
          </div>

          {/* Compare Versions */}
          <Button
            variant="outline"
            className="gap-2 rounded-lg border-gray-200 text-gray-700 font-medium cursor-pointer"
            onClick={onCompareVersions}
          >
            <RefreshCcw className="w-4 h-4" />
            Compare Versions
          </Button>
        </div>
      </div>
    </div>
  );
}
