"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useCastCrewStore } from "@/store/useCastCrewStore";
import ProductionJobs from "./ProductionJobs";
import { useGetAuditionsQuery } from "@/features/cast-crew/api";
import { useIntersection } from "@/hooks/cast-crew/hooks";
import Listing from "./Listing";
import { ProductionCardSkeleton, RoleCardSkeleton } from "./Skeletons";
import { List, LayoutGrid } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";

interface AlljobsProps {
  totalRoleCount: number;
  totalProductionCount: number;
  onTotalCountChange?: (payload: {
    totalRoles?: number;
    totalProjects?: number;
    count?: number;
    mode: "productions" | "roles";
  }) => void;
}

export default function Alljobs({
  totalRoleCount,
  totalProductionCount,
  onTotalCountChange,
}: AlljobsProps) {
  const { activeTab, viewMode, setViewMode } = useCastCrewStore();

  const [searchQuery, setSearchQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);

  // Filters State
  const [genderFilter, setGenderFilter] = useState("any");
  const [ageFilter, setAgeFilter] = useState("any");
  const [ordering, setOrdering] = useState("");

  const [page, setPage] = useState(1);
  const [items, setItems] = useState<any[]>([]);

  // Fetch gender categories from API so we have UUIDs to send
  const { data: genderCategories = [] } = useQuery({
    queryKey: ["gender-categories"],
    queryFn: async () => {
      const res: any = await api.get("/audition-projects/gender-category/?paginate=False");
      return res?.data?.results || res?.data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data, isFetching, isLoading, refetch } = useGetAuditionsQuery({
    viewMode,
    page,
    search: searchQuery,
    gender: genderFilter,
    age: ageFilter,
    ordering,
  });

  const hasNextPage = Boolean(data?.links?.next);

  useEffect(() => {
    if (
      typeof data?.total_count === "number" ||
      typeof data?.total_roles === "number" ||
      typeof data?.total_projects === "number"
    ) {
      onTotalCountChange?.({
        count: data?.total_count,
        totalRoles: data?.total_roles,
        totalProjects: data?.total_projects,
        mode: viewMode,
      });
    }
  }, [
    data?.total_count,
    data?.total_roles,
    data?.total_projects,
    onTotalCountChange,
    viewMode,
  ]);

  // Reset page and items when viewMode or filters change
  useEffect(() => {
    setItems([]);
    setPage(1);
  }, [viewMode, searchQuery, genderFilter, ageFilter, savedOnly, ordering]);

  useEffect(() => {
    if (!data?.results) return;

    setItems((prev) => {
      if (page === 1) return data.results;
      return [...prev, ...data.results];
    });
  }, [data, page]);

  const loadMore = useCallback(() => {
    if (isFetching) return;
    if (!hasNextPage) return;
    setPage((current) => current + 1);
  }, [isFetching, hasNextPage]);

  const loaderRef = useIntersection(loadMore);

  const isFiltered = searchQuery.trim() !== "" ||
    genderFilter !== "any" ||
    ageFilter !== "any" ||
    savedOnly;

  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      if (savedOnly) {
        const savedValue =
          item?.is_saved ??
          item?.saved ??
          item?.isBookmarked ??
          item?.bookmarked ??
          item?.saved_job ??
          item?.savedJob;
        if (!savedValue) return false;
      }
      return true;
    });
  }, [items, savedOnly]);

  const visibleRoleCount = viewMode === "productions"
    ? visibleItems.reduce((acc, item) => acc + (Array.isArray(item?.audition_role) ? item.audition_role.length : 0), 0)
    : visibleItems.length;

  const visibleProjectCount = viewMode === "productions" ? visibleItems.length : Math.max(1, Math.round(visibleItems.length / 2));

  const displayRoleCount = isFiltered
    ? visibleRoleCount
    : totalRoleCount;

  const displayProjectCount = isFiltered
    ? visibleProjectCount
    : totalProductionCount;

  const handleClearAll = () => {
    setSearchQuery("");
    setSavedOnly(false);
    setGenderFilter("any");
    setAgeFilter("any");
    setOrdering("");
  };

  const [activeSegmentTab, setActiveSegmentTab] = useState("all-jobs");

  return (
    <div className="space-y-6">

      {/* Info & Filters Bar */}
      <div className="bg-white border border-zinc-200 rounded-[24px] px-6 py-4 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4 shrink-0 md:border-r md:border-zinc-200 md:pr-6">
            <h3 className="font-bold text-zinc-800 text-sm">
              {displayProjectCount} Project{displayProjectCount === 1 ? "" : "s"} • {displayRoleCount} Role{displayRoleCount === 1 ? "" : "s"} Available
            </h3>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto justify-end">
            {/* Gender Select — uses UUIDs from API */}
            <Select value={genderFilter} onValueChange={setGenderFilter}>
              <SelectTrigger className="w-full sm:w-[130px] rounded-full border-zinc-200 bg-white h-10 text-xs font-semibold text-zinc-750 shadow-sm focus:ring-0">
                <SelectValue placeholder="Any Gender" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any" className="text-xs">Any Gender</SelectItem>
                {genderCategories.map((g: any) => (
                  <SelectItem key={g.id} value={g.id} className="text-xs">
                    {g.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* Age Select */}
            <Select value={ageFilter} onValueChange={setAgeFilter}>
              <SelectTrigger className="w-full sm:w-[120px] rounded-full border-zinc-200 bg-white h-10 text-xs font-semibold text-zinc-750 shadow-sm focus:ring-0">
                <SelectValue placeholder="Any Age" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any" className="text-xs">Any Age</SelectItem>
                <SelectItem value="18-25" className="text-xs">18-25</SelectItem>
                <SelectItem value="25-35" className="text-xs">25-35</SelectItem>
                <SelectItem value="35-50" className="text-xs">35-50</SelectItem>
                <SelectItem value="50+" className="text-xs">50+</SelectItem>
              </SelectContent>
            </Select>

            {/* Clear All */}
            {isFiltered && (
              <button
                onClick={handleClearAll}
                className="text-xs font-semibold text-zinc-500 hover:text-zinc-900 transition-colors whitespace-nowrap"
              >
                Clear All
              </button>
            )}
          </div>
        </div>
      </div>

      {/* List / Tabs Sorting Bar */}
      <div className="bg-white border border-zinc-200 rounded-[20px] px-6 py-3 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-6">
          <button
            onClick={() => setSavedOnly(false)}
            className={cn(
              "text-xs transition-all py-2 border-b-2 whitespace-nowrap",
              !savedOnly ? "font-bold text-zinc-900 border-zinc-950" : "font-medium text-zinc-500 border-transparent hover:text-zinc-900"
            )}
          >
            Recommended Jobs
          </button>
          <button
            onClick={() => setSavedOnly(true)}
            className={cn(
              "text-xs transition-all py-2 border-b-2 whitespace-nowrap",
              savedOnly ? "font-bold text-zinc-900 border-zinc-950" : "font-medium text-zinc-500 border-transparent hover:text-zinc-900"
            )}
          >
            Saved Jobs
          </button>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-6">
          {/* View Mode Toggle Switch */}
          <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl border border-zinc-200">
            <button
              onClick={() => {
                setItems([]);
                setPage(1);
                setViewMode("productions");
              }}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
                viewMode === "productions" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-900"
              )}
            >
              <List className="w-3.5 h-3.5" />
              Productions
            </button>
            <button
              onClick={() => {
                setItems([]);
                setPage(1);
                setViewMode("roles");
              }}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5",
                viewMode === "roles" ? "bg-white text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-900"
              )}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Roles
            </button>
          </div>

          {/* Sort By — wired to state & API */}
          <div className="flex items-center gap-1.5 text-xs text-zinc-500 shrink-0">
            <span className="w-20">Sort by</span>
            <Select
              value={ordering || "relevant"}
              onValueChange={(val) => setOrdering(val === "relevant" ? "" : val)}
            >
              <SelectTrigger className="border-0 bg-transparent h-auto p-0 text-xs font-bold text-zinc-900 focus:ring-0 shadow-none gap-1">
                <SelectValue placeholder="Most Relevant" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relevant" className="text-xs">Most Relevant</SelectItem>
                <SelectItem value="-created_at" className="text-xs">Newest First</SelectItem>
                <SelectItem value="created_at" className="text-xs">Oldest First</SelectItem>
                <SelectItem value="audition_start_date" className="text-xs">Audition Date</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Main Listings */}
      {activeSegmentTab === "all-jobs" &&
        (viewMode === "roles" ? (
          <Listing filteredProductions={visibleItems} viewMode={viewMode} />
        ) : (
          <ProductionJobs filteredProductions={visibleItems} viewMode={viewMode} />
        ))}

      <div ref={loaderRef} className="h-1 w-full" />

      {(isFetching || isLoading) &&
        (viewMode === "roles" ? (
          <RoleCardSkeleton />
        ) : (
          <ProductionCardSkeleton />
        ))}
    </div>
  );
}
