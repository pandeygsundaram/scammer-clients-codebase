"use client";

import { Search, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface BudgetLineItemsSubheaderProps {
  badgeLabel?: string;
  title?: string;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  onViewFullReport?: () => void;
}

export default function BudgetLineItemsSubheader({
  badgeLabel = "NEW DRAFT BUDGET 4",
  title = "Line Items",
  searchQuery = "",
  onSearchChange,
  onViewFullReport,
}: BudgetLineItemsSubheaderProps) {
  return (
    <div className="flex items-center justify-between gap-4 bg-white rounded-xl border border-gray-100 px-6 py-4">
      {/* Left: badge + title */}
      <div className="flex items-center gap-3 shrink-0">
        <div className="flex flex-col gap-0.5">
          <Badge className="bg-blue-50 text-blue-600 border-blue-100 text-[10px] font-semibold tracking-wide uppercase px-2 py-0.5 hover:bg-blue-50">
            {badgeLabel}
          </Badge>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        </div>
      </div>

      {/* Center: search */}
      <div className="flex-1 max-w-md">
        <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2">
          <Search className="w-4 h-4 text-gray-400 flex-shrink-0" />
          <input
            type="text"
            placeholder="Search line items..."
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-full"
          />
        </div>
      </div>

      {/* Right: View Full Report */}
      <Button
        variant="outline"
        className="gap-2 rounded-lg border-gray-200 text-gray-700 font-medium shrink-0 cursor-pointer"
        onClick={onViewFullReport}
      >
        <FileText className="w-4 h-4" />
        View Full Report
      </Button>
    </div>
  );
}
