"use client";

import React from "react";
import { List, Grid, RefreshCw } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface JobViewOptionsBarProps {
  viewMode: "productions" | "roles";
  onViewModeChange: (mode: "productions" | "roles") => void;
  onRefresh: () => void;
  sortBy: string;
  onSortByChange: (value: string) => void;
  recommendedActive: boolean;
  onRecommendedClick: () => void;
  savedActive: boolean;
  onSavedClick: () => void;
}

export const JobViewOptionsBar: React.FC<JobViewOptionsBarProps> = ({
  viewMode,
  onViewModeChange,
  onRefresh,
  sortBy,
  onSortByChange,
  recommendedActive,
  onRecommendedClick,
  savedActive,
  onSavedClick,
}) => {
  return (
    <div className="bg-white border my-3 border-zinc-200 rounded-lg shadow-sm px-6 flex flex-col md:flex-row md:items-center justify-between gap-4 md:gap-0">
      {/* LEFT: Tabs */}
      <div
        className="flex items-center gap-6 overflow-x-auto"
        style={{ fontFamily: "Inter, sans-serif" }}
      >
        <button
          onClick={onRecommendedClick}
          className={`text-sm transition-all py-4 px-2 border-b-2 whitespace-nowrap ${
            recommendedActive
              ? "font-bold text-zinc-900 border-zinc-900"
              : "font-medium text-zinc-500 border-transparent hover:text-zinc-900"
          }`}
        >
          Recommended Jobs
        </button>

        <button
          onClick={onSavedClick}
          className={`text-sm transition-all py-4 px-2 border-b-2 whitespace-nowrap ${
            savedActive
              ? "font-bold text-zinc-900 border-zinc-900"
              : "font-medium text-zinc-500 border-transparent hover:text-zinc-900"
          }`}
        >
          Saved Jobs
        </button>
      </div>

      {/* RIGHT: View Mode + Sort + Refresh */}
      <div className="flex items-center justify-between md:justify-end gap-6 pb-4 md:pb-0">
        {/* View Mode Toggle */}
        <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-lg border border-zinc-200">
          <button
            onClick={() => onViewModeChange("productions")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
              viewMode === "productions"
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            <List className="w-4 h-4" />
            Productions
          </button>

          <button
            onClick={() => onViewModeChange("roles")}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium transition-all ${
              viewMode === "roles"
                ? "bg-white text-zinc-900 shadow-sm"
                : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            <Grid className="w-4 h-4" />
            Roles
          </button>
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-zinc-400 font-medium">Sort by</span>
          <Select value={sortBy} onValueChange={onSortByChange}>
            <SelectTrigger className="w-auto p-1 px-2 h-auto border-none bg-transparent rounded-sm text-sm font-semibold text-zinc-900">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectItem value="most-relevant">Most Relevant</SelectItem>
              <SelectItem value="newest">Newest First</SelectItem>
              <SelectItem value="ending-soon">Ending Soon</SelectItem>
              <SelectItem value="highest-pay">Highest Pay</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Refresh */}
        <div className="flex items-center bg-zinc-100 p-1 rounded-lg border border-zinc-200">
          <button
            onClick={onRefresh}
            className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium bg-white text-zinc-900 shadow-sm transition-all duration-150 active:scale-95 active:shadow-inner"
          >
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>
    </div>
  );
};
