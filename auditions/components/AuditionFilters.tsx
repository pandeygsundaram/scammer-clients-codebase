// app/auditions/components/AuditionFilters.tsx
"use client";

import { useAuditionFilters } from "../lib/hooks/useAuditionFilters";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Filter } from "lucide-react";

export function AuditionFilters() {
  const { filters, updateSearch, updateStatus, updateSort } =
    useAuditionFilters();

  return (
    <div className="flex gap-4 mb-6 items-center">
      {/* Search */}
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
        <Input
          placeholder="Search by title, project, or location..."
          value={filters.search}
          onChange={(e) => updateSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Status Filter */}
      <Select value={filters.status} onValueChange={updateStatus}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Status" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All</SelectItem>
          <SelectItem value="active">Active</SelectItem>
          <SelectItem value="draft">Draft</SelectItem>
          <SelectItem value="paused">Paused</SelectItem>
          <SelectItem value="closed">Closed</SelectItem>
        </SelectContent>
      </Select>

      {/* Sort */}
      <Select value={filters.sort} onValueChange={updateSort}>
        <SelectTrigger className="w-40">
          <SelectValue placeholder="Sort By" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="-created_at">Newest First</SelectItem>
          <SelectItem value="created_at">Oldest First</SelectItem>
          <SelectItem value="-deadline">Deadline Soon</SelectItem>
          <SelectItem value="title">Title (A-Z)</SelectItem>
        </SelectContent>
      </Select>

      {/* Filters Button */}
      <Button variant="outline" size="icon">
        <Filter className="w-4 h-4" />
      </Button>
    </div>
  );
}
