"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCastCrewStore } from "@/store/useCastCrewStore";
import ProductionJobs from "./ProductionJobs";
import { useGetAuditionsQuery } from "@/features/cast-crew/api";
import { useIntersection } from "@/hooks/cast-crew/hooks";
import Listing from "./Listing";
import { ProductionCardSkeleton, RoleCardSkeleton } from "./Skeletons";
import { List, LayoutGrid, RefreshCcw, SearchX, Clock3, VenusAndMars, UsersRound, MapPinned } from "lucide-react";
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

const SEARCH_DEBOUNCE_MS = 300;

// Local debounce so a future search input can drop straight in. Keeps
// #49 fixed pre-emptively without pulling in a third-party hook.
function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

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
  const debouncedSearchQuery = useDebouncedValue(searchQuery, SEARCH_DEBOUNCE_MS);
  const [savedOnly, setSavedOnly] = useState(false);

  const [genderFilter, setGenderFilter] = useState("any");
  const [ageFilter, setAgeFilter] = useState("any");
  const [roleTypeFilter, setRoleTypeFilter] = useState("all");
  const [locationFilter, setLocationFilter] = useState("all");
  const [ordering, setOrdering] = useState("");

  const [page, setPage] = useState(1);
  const [items, setItems] = useState<any[]>([]);

  const { data: genderCategories = [] } = useQuery({
    queryKey: ["gender-categories"],
    queryFn: async () => {
      const res: any = await api.get("/audition-projects/gender-category/?paginate=False");
      return res?.data?.results || res?.data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: cityList = [] } = useQuery({
    queryKey: ["city-list", "job-filters"],
    queryFn: async () => {
      const res: any = await api.get("/hoarding/city-list/?paginate=false");
      return res?.data?.results || res?.data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data, isFetching, isLoading, isError, refetch } = useGetAuditionsQuery({
    viewMode,
    page,
    search: debouncedSearchQuery,
    gender: genderFilter,
    age: ageFilter,
    job_type: roleTypeFilter,
    locations: locationFilter,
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

  // Finding #48/#130: viewMode/filter changes reset via this single
  // effect. The toggle buttons no longer inline-call setItems([]) /
  // setPage(1) because this effect owns those transitions - the
  // inline copies caused two render passes back-to-back.
  useEffect(() => {
    setItems([]);
    setPage(1);
  }, [
    viewMode,
    debouncedSearchQuery,
    genderFilter,
    ageFilter,
    roleTypeFilter,
    locationFilter,
    
    ordering,
  ]);

  // Finding #12: was depending on `data` (a fresh object per fetch),
  // so identical responses still re-ran the setItems merge. Depending
  // on data?.results reuses the same reference when TanStack serves a
  // cached identical page.
  useEffect(() => {
    if (!data?.results) return;
    setItems((prev) => (page === 1 ? data.results : [...prev, ...data.results]));
  }, [data?.results, page]);

  // Finding #131: IntersectionObserver can fire twice in quick
  // succession while isFetching briefly flips false between page
  // transitions. Track the pending page in a ref so a second fire
  // targeting the same page becomes a no-op.
  const inFlightPageRef = useRef<number | null>(null);
  useEffect(() => {
    if (!isFetching) inFlightPageRef.current = null;
  }, [isFetching]);

  const loadMore = useCallback(() => {
    if (isFetching) return;
    if (!hasNextPage) return;
    if (inFlightPageRef.current !== null) return;
    setPage((current) => {
      const next = current + 1;
      inFlightPageRef.current = next;
      return next;
    });
  }, [isFetching, hasNextPage]);

  const loaderRef = useIntersection(loadMore);

  const isFiltered =
    debouncedSearchQuery.trim() !== "" ||
    genderFilter !== "any" ||
    ageFilter !== "any" ||
    roleTypeFilter !== "all" ||
    locationFilter !== "all" ||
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
    ? visibleItems.reduce(
        (acc, item) => acc + (Array.isArray(item?.audition_role) ? item.audition_role.length : 0),
        0,
      )
    : visibleItems.length;

  // Fallback for viewMode === "roles" is the item count halved (each
  // production tends to have two visible roles). Keeps parity with
  // the header's rough "N projects" summary.
  const visibleProjectCount =
    viewMode === "productions"
      ? visibleItems.length
      : Math.max(1, Math.round(visibleItems.length / 2));

  const displayRoleCount = isFiltered ? visibleRoleCount : totalRoleCount;
  const displayProjectCount = isFiltered ? visibleProjectCount : totalProductionCount;

  const handleClearAll = () => {
    setSearchQuery("");
    setSavedOnly(false);
    setGenderFilter("any");
    setAgeFilter("any");
    setRoleTypeFilter("all");
    setLocationFilter("all");
    setOrdering("");
  };

  const isBusy = isFetching || isLoading;
  const showInitialLoader = isBusy && items.length === 0;
  const showEmptyState = !isBusy && !isError && visibleItems.length === 0;
  const showErrorState = isError && items.length === 0;

  return (
    <div className="space-y-4">
      {/* Info & Filters Bar */}
      <div className="rounded-[12px] border border-[#E2E8F0] bg-white px-4 py-3 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0 shrink-0">
            <h3 className="text-[20px] font-bold leading-[28px] text-[#18181B]">
              {displayProjectCount} Project{displayProjectCount === 1 ? "" : "s"} •{" "}
              {displayRoleCount} Role{displayRoleCount === 1 ? "" : "s"} Available
            </h3>
            <p className="mt-1 text-[14px] leading-[20px] text-[#71717A]">
              Auditions & Jobs call form across the India
            </p>
          </div>
{/* Filters */}
<div className="flex min-w-0 flex-1 flex-wrap items-end justify-end gap-3 lg:flex-nowrap">
  {/* Age Range */}
  <div className="w-[145px] shrink-0">
    <div className="mb-1.5 flex items-center gap-1.5 text-[10px] leading-[13px] font-semibold uppercase tracking-[0.55px] text-[#A1A1AA]">
      <Clock3 className="h-3 w-3" />
      Age Range
    </div>

    <Select value={ageFilter} onValueChange={setAgeFilter}>
      <SelectTrigger className="h-[36px] w-[145px] rounded-[12px] border-[#E2E8F0] bg-white px-4 text-[12px] font-medium text-[#27272A] shadow-sm focus:ring-0">
        <SelectValue placeholder="Any Age" />
      </SelectTrigger>

      <SelectContent
        position="popper"
        align="start"
        className="w-[145px]"
      >
        <SelectItem value="any" className="text-xs">
          Any Age
        </SelectItem>
        <SelectItem value="18-25" className="text-xs">
          18-25
        </SelectItem>
        <SelectItem value="25-35" className="text-xs">
          25-35
        </SelectItem>
        <SelectItem value="35-50" className="text-xs">
          35-50
        </SelectItem>
        <SelectItem value="50+" className="text-xs">
          50+
        </SelectItem>
      </SelectContent>
    </Select>
  </div>

  {/* Gender */}
  <div className="w-[145px] shrink-0">
    <div className="mb-1.5 flex items-center gap-1.5 text-[10px] leading-[13px] font-medium uppercase tracking-[0.55px] text-[#A1A1AA]">
      <VenusAndMars className="h-3 w-3" />
      Gender
    </div>

    <Select value={genderFilter} onValueChange={setGenderFilter}>
      <SelectTrigger className="h-[36px] w-[145px] rounded-[12px] border-[#E2E8F0] bg-white px-4 text-[12px] font-medium text-[#27272A] shadow-sm focus:ring-0">
        <SelectValue placeholder="All Gender" />
      </SelectTrigger>

      <SelectContent
        position="popper"
        align="start"
        className="w-[145px]"
      >
        <SelectItem value="any" className="text-xs">
          All Gender
        </SelectItem>

        {genderCategories.map((g: any) => (
          <SelectItem key={g.id} value={g.id} className="text-xs">
            {g.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>

  {/* Role Type */}
  <div className="w-[180px] shrink-0">
    <div className="mb-1.5 flex items-center gap-1.5 text-[10px] leading-[13px] font-semibold uppercase tracking-[0.55px] text-[#A1A1AA]">
      <UsersRound className="h-3 w-3" />
      Role Type
    </div>

    <Select
      value={roleTypeFilter}
      onValueChange={setRoleTypeFilter}
    >
      <SelectTrigger className="h-[36px] w-[180px] rounded-[12px] border-[#E2E8F0] bg-white px-4 text-[12px] font-medium text-[#27272A] shadow-sm focus:ring-0 [&>span]:truncate">
        <SelectValue placeholder="All Role Types" />
      </SelectTrigger>

      <SelectContent
        position="popper"
        align="start"
        className="w-[180px]"
      >
        <SelectItem value="all" className="text-xs">
          All Role Types
        </SelectItem>

        <SelectItem value="cast_actor" className="text-xs">
          Cast / Actor
        </SelectItem>

        <SelectItem value="crew_technician" className="text-xs">
          Crew / Technician
        </SelectItem>
      </SelectContent>
    </Select>
  </div>

  {/* Location */}
  <div className="w-[180px] shrink-0">
    <div className="mb-1.5 flex items-center gap-1.5 text-[10px] leading-[13px] font-semibold uppercase tracking-[0.55px] text-[#A1A1AA]">
      <MapPinned className="h-3 w-3" />
      Location
    </div>

    <Select
      value={locationFilter}
      onValueChange={setLocationFilter}
    >
      <SelectTrigger className="h-[36px] w-[180px] rounded-[12px] border-[#E2E8F0] bg-white px-4 text-[12px] font-medium text-[#27272A] shadow-sm focus:ring-0 [&>span]:truncate">
        <SelectValue placeholder="All Location" />
      </SelectTrigger>

      <SelectContent
        position="popper"
        align="start"
        sideOffset={6}
        className="w-[180px] max-h-[260px]"
      >
        <SelectItem value="all" className="text-xs">
          All Location
        </SelectItem>

        {cityList.map((city: any) => (
          <SelectItem
            key={city.id}
            value={String(city.id)}
            className="text-xs"
          >
            {city.name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  </div>

</div>

          {isFiltered && (
            <div className="flex h-[36px] shrink-0 items-center justify-end self-end">
              <button
                type="button"
                onClick={handleClearAll}
                className="whitespace-nowrap text-[11px] font-medium text-[#64748B] transition-colors hover:text-[#111827]"
              >
                Clear All
              </button>
            </div>
          )}
        </div>
      </div>

      {/* List / Tabs Sorting Bar */}
<div className="bg-white border border-[#E2E8F0] rounded-[10px] px-5  shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
  {/* Recommended / Saved tabs */}
  <div className="flex items-center gap-5 h-[54px]">
    <button
      type="button"
      onClick={() => setSavedOnly(false)}
      className={cn(
        "relative h-full flex items-center text-[14px] font-bold transition-colors whitespace-nowrap",
        !savedOnly
          ? "text-[#2563EB]"
          : "text-[#737373] hover:text-zinc-900",
      )}
    >
      Recommended Jobs

      {!savedOnly && (
        <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] rounded-full bg-[#2563EB]" />
      )}
    </button>

    <button
      type="button"
      onClick={() => setSavedOnly(true)}
      className={cn(
        "relative h-full flex items-center text-[14px] font-bold transition-colors whitespace-nowrap",
        savedOnly
          ? "text-[#2563EB]"
          : "text-[#737373] hover:text-zinc-900",
      )}
    >
      Saved Jobs

      {savedOnly && (
        <span className="absolute bottom-[-1px] left-0 right-0 h-[2px] rounded-full bg-[#2563EB]" />
      )}
    </button>
  </div>

  {/* Right controls */}
  <div className="flex items-center gap-6">
    {/* Productions / Roles toggle */}
    <div className="flex items-center rounded-[12px] bg-[#F3F4F6] p-[4px]">
      <button
        type="button"
        onClick={() => setViewMode("productions")}
        className={cn(
          "h-[32px] px-3 rounded-[6px] text-[14px] font-medium transition-all flex items-center gap-1.5",
          viewMode === "productions"
            ? "bg-white text-[#18181B] shadow-sm"
            : "text-[#71717A] hover:text-[#18181B]",
        )}
      >
        <List className="w-4 h-4" aria-hidden />
        Productions
      </button>

      <button
        type="button"
        onClick={() => setViewMode("roles")}
        className={cn(
          "h-[32px] px-3 rounded-[6px] text-[14px] font-medium transition-all flex items-center gap-1.5",
          viewMode === "roles"
            ? "bg-white text-[#18181B] shadow-sm"
            : "text-[#71717A] hover:text-[#18181B]",
        )}
      >
        <LayoutGrid className="w-4 h-4" aria-hidden />
        Roles
      </button>
    </div>

    {/* Sort */}
    <div className="flex items-center gap-2 whitespace-nowrap">
      <span className="text-[12px] leading-[16px] text-[#A1A1AA]">
        Sort by
      </span>

      <Select
        value={ordering || "relevant"}
        onValueChange={(val) =>
          setOrdering(val === "relevant" ? "" : val)
        }
      >
        <SelectTrigger className="h-auto min-h-0 w-auto border-0 bg-transparent p-0 text-[14px] font-semibold text-[#27272A] shadow-none focus:ring-0 gap-1 [&>svg]:w-3 [&>svg]:h-3">
          <SelectValue placeholder="Most Relevant" />
        </SelectTrigger>

        <SelectContent>
          <SelectItem value="relevant" className="text-xs">
            Most Relevant
          </SelectItem>

          <SelectItem value="-created_at" className="text-xs">
            Newest First
          </SelectItem>

          <SelectItem value="created_at" className="text-xs">
            Oldest First
          </SelectItem>

          <SelectItem value="audition_start_date" className="text-xs">
            Audition Date
          </SelectItem>
        </SelectContent>
      </Select>
    </div>
  </div>
</div>

      {/* Main Listings */}
      {showErrorState ? (
        <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center shadow-sm">
          <p className="text-sm font-semibold text-zinc-900">
            Something went wrong loading these jobs.
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            Check your connection and try again.
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800"
          >
            <RefreshCcw className="w-3.5 h-3.5" aria-hidden />
            Retry
          </button>
        </div>
      ) : showEmptyState ? (
        <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center shadow-sm">
          <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-zinc-100 flex items-center justify-center">
            <SearchX className="w-5 h-5 text-zinc-400" aria-hidden />
          </div>
          <p className="text-sm font-semibold text-zinc-900">No jobs match your filters.</p>
          <p className="text-xs text-zinc-500 mt-1">
            {isFiltered ? "Try clearing filters to see more results." : "Check back soon."}
          </p>
        {isFiltered && (
  <div className="flex h-[36px] shrink-0 items-center justify-end">
    <button
      type="button"
      onClick={handleClearAll}
      className="whitespace-nowrap text-[11px] font-medium text-[#64748B] hover:text-[#111827] transition-colors"
    >
      Clear All
    </button>
  </div>
)}
        </div>
      ) : viewMode === "roles" ? (
        <Listing filteredProductions={visibleItems} viewMode={viewMode} />
      ) : (
        <ProductionJobs filteredProductions={visibleItems} viewMode={viewMode} />
      )}

      <div ref={loaderRef} className="h-1 w-full" />

      {showInitialLoader && (viewMode === "roles" ? <RoleCardSkeleton /> : <ProductionCardSkeleton />)}
      {isBusy && items.length > 0 && (
        <p className="text-center text-xs text-zinc-500">Loading more...</p>
      )}
    </div>
  );
}