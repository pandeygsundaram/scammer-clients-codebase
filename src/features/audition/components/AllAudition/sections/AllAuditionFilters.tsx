import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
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
  isFetching?: boolean;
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
  isFetching,
}: AllAuditionFiltersProps) {
  return (
    <Card className="border shadow-none rounded-2xl overflow-hidden">
      <CardContent className="p-6 space-y-6">
        <div className="flex flex-col xl:flex-row items-center gap-4">
          {/* Audition Count Label */}
          <div className="flex items-center gap-3 shrink-0 pr-4 border-r border-slate-100 hidden xl:flex">
            {isFetching ? (
              <Skeleton className="h-6 w-10 rounded-md" />
            ) : (
              <span className="text-[17px] font-semibold text-slate-900">
                {auditionsAllCount}
              </span>
            )}
            <span className="text-[15px] font-medium text-slate-400">
              Auditions
            </span>
          </div>

          {/* Search bar and selects row */}
          <div className="flex flex-1 flex-col md:flex-row items-center gap-3 w-full">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
              <Input
                placeholder="Search by Role / Character Name / Job Title"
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

            {/* <Select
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
            </Select> */}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row items-center justify-between gap-6 pt-2">
          {/* Status Pills */}
          <div className="flex flex-wrap items-center gap-2.5">
            {[
              { id: "all", label: "All", count: auditionCounts.All || 0, color: "blue" },
              { id: "active", label: "Active", count: auditionCounts.Active, color: "emerald" },
              { id: "draft", label: "Draft", count: auditionCounts.Draft || 0, color: "slate" },
              { id: "paused", label: "Paused", count: auditionCounts.Paused || 0, color: "amber" },
              { id: "closed", label: "Closed", count: auditionCounts.Closed || 0, color: "rose" },
              { id: "archived", label: "Archived", count: auditionCounts.Archived || 0, color: "gray" },
            ].map((status) => {
              const pillStyles: Record<string, { active: string; dot: string }> = {
                blue: {
                  active: "bg-blue-50 border-blue-200 text-blue-700 ring-1 ring-blue-100",
                  dot: "bg-blue-500",
                },
                emerald: {
                  active: "bg-emerald-50 border-emerald-200 text-emerald-700 ring-1 ring-emerald-100",
                  dot: "bg-emerald-500",
                },
                slate: {
                  active: "bg-slate-50 border-slate-200 text-slate-700 ring-1 ring-slate-100",
                  dot: "bg-slate-500",
                },
                amber: {
                  active: "bg-amber-50 border-amber-200 text-amber-700 ring-1 ring-amber-100",
                  dot: "bg-amber-500",
                },
                rose: {
                  active: "bg-rose-50 border-rose-200 text-rose-700 ring-1 ring-rose-100",
                  dot: "bg-rose-500",
                },
                gray: {
                  active: "bg-gray-50 border-gray-200 text-gray-700 ring-1 ring-gray-100",
                  dot: "bg-gray-500",
                },
              };
              const style = pillStyles[status.color] || pillStyles.slate;

              return (
                <button
                  key={status.id}
                  onClick={() => setStatusFilter(status.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-[14px] font-semibold transition-all shadow-sm ${statusFilter === status.id
                    ? style.active
                    : "bg-white border-slate-100 text-slate-500 hover:border-slate-300"
                    }`}
                >
                  {status.id !== "all" && (
                    <div
                      className={`w-2 h-2 rounded-full shadow-sm ${style.dot}`}
                    />
                  )}
                  {status.label} {isFetching ? (
                    <Skeleton className="h-4 w-6 rounded-md inline-block ml-1 align-middle" />
                  ) : (
                    status.count
                  )}
                </button>
              );
            })}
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
                  <SelectItem value="deadline_soon">Deadline Soon</SelectItem>
                  <SelectItem value="most_applications">Most Applications</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex bg-slate-50 p-1 rounded-xl">
              <button
                onClick={() => setViewMode("grid")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all ${viewMode === "grid"
                  ? "bg-white text-slate-900 shadow-sm font-semibold"
                  : "text-slate-400 hover:bg-white/50 font-medium"
                  }`}
              >
                <LayoutGrid className="w-4.5 h-4.5" />
                <span className="text-[13px]">Grid</span>
              </button>
              <button
                onClick={() => setViewMode("detailed")}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg transition-all ${viewMode === "detailed"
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
