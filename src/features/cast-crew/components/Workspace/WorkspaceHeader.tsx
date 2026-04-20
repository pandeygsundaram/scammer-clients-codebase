"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, Plus } from "lucide-react";
import React from "react";

interface WorkspaceHeaderProps {
  onSearchChange?: (value: string) => void;
  onNewProjectClick?: () => void;
}

export const WorkspaceHeader: React.FC<WorkspaceHeaderProps> = ({
  onSearchChange,
  onNewProjectClick,
}) => {
  return (
    <div className="flex items-center justify-between bg-white px-6 py-5 border border-zinc-200 rounded-md shadow-sm">
      <div>
        <h2
          className="text-2xl font-bold text-zinc-900 tracking-tight mb-0.5"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          My Workspace
        </h2>
        <p
          className="text-[14px] text-zinc-500 font-medium"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Access all your film projects, scripts, and breakdowns
        </p>
      </div>
      <div className="flex items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <Input
            placeholder="Search workspace..."
            onChange={(e) => onSearchChange?.(e.target.value)}
            className="pl-9 w-64 border-zinc-200 rounded-md bg-white text-[13px] h-10 shadow-sm focus-visible:ring-1 focus-visible:ring-zinc-900 transition-all placeholder:text-zinc-400"
            style={{ fontFamily: "Poppins, sans-serif" }}
          />
        </div>
        <Button
          onClick={onNewProjectClick}
          className="bg-zinc-900 hover:bg-zinc-800 text-white rounded-md px-4 h-10 shadow-md transition-all"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          <Plus className="w-4 h-4 mr-2" />
          <span className="font-semibold text-[13px]">New Project</span>
        </Button>
      </div>
    </div>
  );
};
