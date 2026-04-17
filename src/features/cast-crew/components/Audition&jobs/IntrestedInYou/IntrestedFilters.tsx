"use client";

import React from "react";
import { Card } from "@/components/ui/card";
import { Clock, Users, TrendingUp } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface IntrestedFiltersProps {
  totalInterests: number;
  newInterests: number;
  statusFilter: string;
  onStatusChange: (value: string) => void;
  roleTypeFilter: string;
  onRoleTypeChange: (value: string) => void;
  sortBy: string;
  onSortByChange: (value: string) => void;
}

export const IntrestedFilters: React.FC<IntrestedFiltersProps> = ({
  totalInterests,
  newInterests,
  statusFilter,
  onStatusChange,
  roleTypeFilter,
  onRoleTypeChange,
  sortBy,
  onSortByChange,
}) => {
  return (
    <Card className="border border-zinc-200 rounded-[24px] shadow-sm bg-white">
      <div className="p-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h2 className="font-bold text-zinc-900 text-xl mb-1">
              Productions Interested in You
            </h2>
            <p className="text-zinc-500 text-sm">
              {totalInterests} productions • {newInterests} new
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:w-auto w-full">
            <div>
              <label className="text-[10px] font-bold text-zinc-400 uppercase flex items-center gap-1.5 mb-1.5">
                <Clock className="w-3.5 h-3.5" /> Status
              </label>
              <Select value={statusFilter} onValueChange={onStatusChange}>
                <SelectTrigger className="h-11 rounded-[14px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="read">Read</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-zinc-400 uppercase flex items-center gap-1.5 mb-1.5">
                <Users className="w-3.5 h-3.5" /> Role Type
              </label>
              <Select value={roleTypeFilter} onValueChange={onRoleTypeChange}>
                <SelectTrigger className="h-11 rounded-[14px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All</SelectItem>
                  <SelectItem value="Lead">Lead</SelectItem>
                  <SelectItem value="Supporting">Supporting</SelectItem>
                  <SelectItem value="Commercial">Commercial</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-[10px] font-bold text-zinc-400 uppercase flex items-center gap-1.5 mb-1.5">
                <TrendingUp className="w-3.5 h-3.5" /> Sort
              </label>
              <Select value={sortBy} onValueChange={onSortByChange}>
                <SelectTrigger className="h-11 rounded-[14px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest</SelectItem>
                  <SelectItem value="pay">Highest Pay</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
