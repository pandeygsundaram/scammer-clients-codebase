import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LayoutGrid, LayoutList, Search } from "lucide-react";
interface AllAuditionFiltersProps {
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  statusFilter: string;
  setStatusFilter: (s: any) => void;
  selectedType: string;
  setSelectedType: (s: string) => void;
  selectedPriority: string;
  setSelectedPriority: (s: string) => void;
  sortBy: string;
  setSortBy: (s: string) => void;
  viewMode: "grid" | "list" | "detailed";
  setViewMode: (v: any) => void;
  auditionCounts: any;
  auditionsAllCount: number;
}

export function AllAuditionFilters({
  searchQuery,
  setSearchQuery,
  statusFilter,
  setStatusFilter,
  selectedType,
  setSelectedType,
  selectedPriority,
  setSelectedPriority,
  sortBy,
  setSortBy,
  viewMode,
  setViewMode,
  auditionCounts,
  auditionsAllCount,
}: AllAuditionFiltersProps) {
  return (
    <Card className="border shadow-none rounded-2xl overflow-hidden">
      <CardContent className="p-6 space-y-6">
        <div className="flex flex-col xl:flex-row items-center gap-4">
          {/* Audition Count Label */}
          <div className="flex items-center gap-3 shrink-0 pr-4 border-r border-slate-100 hidden xl:flex">
            <span className="text-[17px] font-semibold text-slate-900">
              {auditionsAllCount}
            </span>
            <span className="text-[15px] font-medium text-slate-400">
              Auditions
            </span>
          </div>

          {/* Search bar and selects row */}
          <div className="flex flex-1 flex-col md:flex-row items-center gap-3 w-full">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
              <Input
                placeholder="Search by title, project, or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-11 h-12 bg-slate-50/50 border-slate-200 rounded-xl text-[15px] focus:ring-blue-500 focus:border-blue-500 transition-all font-normal"
              />
            </div>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-full md:w-[160px] h-12 rounded-xl bg-white border-slate-200 font-medium text-slate-700">
                <div className="flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4 text-slate-400" />
                  <SelectValue placeholder="Role Type" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="All">All Types</SelectItem>
                <SelectItem value="Cast">Cast</SelectItem>
                <SelectItem value="Crew">Crew</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={selectedPriority}
              onValueChange={setSelectedPriority}
            >
              <SelectTrigger className="w-full md:w-[160px] h-12 rounded-xl bg-white border-slate-200 font-medium text-slate-700">
                <SelectValue placeholder="All Priorities" />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                <SelectItem value="All">All Priorities</SelectItem>
                <SelectItem value="Critical">Critical</SelectItem>
                <SelectItem value="High">High</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 pt-2">
          {/* Status Pills */}
          <div className="flex flex-wrap items-center gap-2.5">
            {[
              { id: "All", label: "All", count: auditionsAllCount, color: "blue" },
              { id: "Active", label: "Active", count: auditionCounts.Active, color: "emerald" },
              { id: "Draft", label: "Draft", count: auditionCounts.Draft || 0, color: "slate" },
              { id: "Paused", label: "Paused", count: auditionCounts.Paused || 0, color: "amber" },
              { id: "Closed", label: "Closed", count: auditionCounts.Closed || 0, color: "rose" },
              { id: "Archived", label: "Archived", count: auditionCounts.Archived || 0, color: "gray" },
            ].map((status) => (
              <button
                key={status.id}
                onClick={() => setStatusFilter(status.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-[14px] font-semibold transition-all shadow-sm ${
                  statusFilter === status.id
                    ? `bg-${status.color}-50 border-${status.color}-200 text-${status.color}-700 ring-1 ring-${status.color}-100`
                    : "bg-white border-slate-100 text-slate-500 hover:border-slate-300"
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full bg-${
                    statusFilter === status.id ? status.color : "slate"
                  }-500 shadow-sm`}
                />
                {status.label} {status.count}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-2 pr-4 border-r border-slate-100">
              <span className="text-[14px] font-semibold text-slate-400">Sort:</span>
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[160px] h-11 border-none bg-transparent hover:bg-slate-50 rounded-lg font-semibold text-slate-900 shadow-none focus:ring-0">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl">
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="deadline">Deadline Soon</SelectItem>
                  <SelectItem value="applications">Most Applications</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex bg-slate-50 p-1 rounded-xl">
              <button
                onClick={() => setViewMode("grid")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all ${
                  viewMode === "grid"
                    ? "bg-white text-slate-900 shadow-sm font-semibold"
                    : "text-slate-400 hover:bg-white/50 font-medium"
                }`}
              >
                <LayoutGrid className="w-4.5 h-4.5" />
                <span className="text-[13px]">Grid</span>
              </button>
              <button
                onClick={() => setViewMode("detailed")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all ${
                  viewMode === "detailed"
                    ? "bg-white text-slate-900 shadow-sm font-semibold"
                    : "text-slate-400 hover:bg-white/50 font-medium"
                }`}
              >
                <LayoutList className="w-4.5 h-4.5" />
                <span className="text-[13px]">List</span>
              </button>
            </div>
          </div>
        </div>

      </CardContent>
    </Card>
  );
}
