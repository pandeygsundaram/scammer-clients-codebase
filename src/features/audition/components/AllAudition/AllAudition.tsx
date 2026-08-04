"use client";

import { JSX, useCallback, useEffect, useRef, useState, useMemo } from "react";
import { useAuditionTab } from "@/hooks/audition";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import toast from "react-hot-toast";
import {
  Search,
  Trash2,
  Archive,
  Play,
  XCircle,
  FileText,
  Pause,
  Loader2,
  UserSearch,
  Plus,
  Send,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { AllAuditionFilters } from "./sections/AllAuditionFilters";
import AuditionCardGrid from "./components/AuditionCardGrid";
import AuditionCardDetailed from "./components/AuditionCardDetailed";
import { ConfirmModal } from "@/components/docs/ConfirmModal";

const EMPTY_ARRAY: any[] = [];
const SEARCH_DEBOUNCE_MS = 400;
const SKELETON_KEYS = [1, 2, 3, 4];

// Hoisted so these config objects aren't re-allocated per render.
// Every card the list renders reads through them, and each render was
// spinning a new {} literal.
const STATUS_CONFIG: Record<string, { color: string; icon: JSX.Element }> = {
  Published: {
    color: "bg-green-100 text-green-700 border-green-200",
    icon: <Play className="w-3 h-3" />,
  },
  Active: {
    color: "bg-green-100 text-green-700 border-green-200",
    icon: <Play className="w-3 h-3" />,
  },
  Draft: {
    color: "bg-gray-100 text-gray-700 border-gray-200",
    icon: <FileText className="w-3 h-3" />,
  },
  Paused: {
    color: "bg-amber-100 text-amber-700 border-amber-200",
    icon: <Pause className="w-3 h-3" />,
  },
  Closed: {
    color: "bg-red-100 text-red-700 border-red-200",
    icon: <XCircle className="w-3 h-3" />,
  },
  Archived: {
    color: "bg-slate-100 text-slate-700 border-slate-200",
    icon: <Archive className="w-3 h-3" />,
  },
};

const PRIORITY_CONFIG: Record<string, string> = {
  Critical: "bg-red-50 text-red-700 border-red-200",
  High: "bg-red-50 text-red-700 border-red-200",
  Medium: "bg-blue-50 text-blue-700 border-blue-200",
  Low: "bg-slate-50 text-slate-600 border-slate-200",
};

function getStatusBadge(status: string) {
  const config = STATUS_CONFIG[status] || STATUS_CONFIG["Draft"];
  return (
    <Badge
      variant="outline"
      className={`${config.color} flex items-center gap-1`}
    >
      {config.icon}
      {status}
    </Badge>
  );
}

function getPriorityBadge(priority: string) {
  return (
    <Badge
      variant="outline"
      className={
        PRIORITY_CONFIG[priority] || "bg-slate-50 text-slate-700 border-slate-200"
      }
    >
      {priority}
    </Badge>
  );
}

interface AllAuditionsExpertProps {
  onNavigateToPipeline?: (auditionId: string) => void;
  initialData?: any[];
  initialStatistics?: any;
}

export default function AllAuditionsExpert({
  onNavigateToPipeline,
  initialData,
}: AllAuditionsExpertProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const [viewMode, setViewMode] = useState<"grid" | "list" | "detailed">("grid");
  const [selectedAuditions, setSelectedAuditions] = useState<string[]>([]);
  const [featuredAuditions, setFeaturedAuditions] = useState<string[]>([]);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);
  const [isBulkArchiving, setIsBulkArchiving] = useState(false);

  const { setAuditionTab } = useAuditionTab();
  const queryClient = useQueryClient();

  // Scope the list to the currently-selected movie. `useSelectedMovieId`
  // resolves the movie id from either selectedMovie shape (flat movie pick vs
  // nested project-setup), so this stays correct whether or not project setup
  // is complete. Without it the endpoint returns every audition across all the
  // user's projects, so switching movies never changed the results.
  const movieId = useSelectedMovieId();

  // URL-synced parameters. Read once per render, then used directly - no
  // local shadow copies so there's a single source of truth.
  const statusFilter = searchParams.get("status") || "all";
  const selectedType =
    searchParams.get("user_type") === "cast_actor"
      ? "Cast"
      : searchParams.get("user_type") === "crew_technician"
        ? "Crew"
        : "All";
  const selectedPriority = searchParams.get("priority")
    ? searchParams.get("priority")!.charAt(0).toUpperCase() +
      searchParams.get("priority")!.slice(1)
    : "All";
  const sortBy = searchParams.get("sort_by") || "newest";
  const currentPage = parseInt(searchParams.get("page") || "1", 10);
  const filtersApplied =
    statusFilter !== "all" ||
    selectedType !== "All" ||
    selectedPriority !== "All" ||
    !!searchParams.get("search");

  // Live search input mirrors the URL on mount, but does NOT snap back on
  // every URL change. The previous "reset from URL on every searchParams
  // change" effect fought with the debounced write and clobbered
  // half-typed queries mid-flight.
  const [searchQuery, setSearchQuery] = useState(
    () => searchParams.get("search") || "",
  );
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const setUrlParam = useCallback(
    (name: string, value: string | undefined) => {
      const sp = new URLSearchParams(searchParams.toString());
      if (value) {
        sp.set(name, value);
      } else {
        sp.delete(name);
      }
      if (name !== "page") {
        sp.delete("page");
      }
      const qs = sp.toString();
      router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
      if (name === "page") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    },
    [router, pathname, searchParams],
  );

  const setStatusFilter = (val: string) =>
    setUrlParam("status", val !== "all" ? val : undefined);
  const setSelectedType = (val: string) =>
    setUrlParam(
      "user_type",
      val === "Cast" ? "cast_actor" : val === "Crew" ? "crew_technician" : undefined,
    );
  const setSelectedPriority = (val: string) =>
    setUrlParam("priority", val !== "All" ? val.toLowerCase() : undefined);
  const setSortBy = (val: string) => setUrlParam("sort_by", val || undefined);

  // Write debounced search to the URL only when it differs from what's
  // already in the query string. Depending on searchParams.toString()
  // rather than the searchParams object identity avoids the every-render
  // rewrite that used to loop with the URL->local effect.
  const searchParamsKey = searchParams.toString();
  useEffect(() => {
    const currentUrlSearch = new URLSearchParams(searchParamsKey).get("search") || "";
    if (currentUrlSearch === debouncedSearch) return;
    const sp = new URLSearchParams(searchParamsKey);
    if (debouncedSearch) {
      sp.set("search", debouncedSearch);
    } else {
      sp.delete("search");
    }
    sp.delete("page");
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    // pathname / router are stable; only the debounced value and the URL
    // signature drive this effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, searchParamsKey]);

  const toggleFeatured = (id: string) => {
    setFeaturedAuditions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const {
    data: auditionsResponse,
    isLoading: isFetching,
    error: auditionsError,
    refetch: refetchAuditions,
  } = useQuery({
    queryKey: [
      "all-auditions",
      movieId,
      debouncedSearch,
      statusFilter,
      selectedType,
      selectedPriority,
      sortBy,
      currentPage,
    ],
    queryFn: async () => {
      const res: any = await api.get("/audition-projects/all-auditions/", {
        params: {
          page: currentPage,
          movie: movieId || undefined,
          search: debouncedSearch || undefined,
          status: statusFilter !== "all" ? statusFilter : undefined,
          user_type:
            selectedType !== "All"
              ? selectedType === "Cast"
                ? "cast_actor"
                : "crew_technician"
              : undefined,
          priority:
            selectedPriority !== "All"
              ? selectedPriority.toLowerCase()
              : undefined,
          sort_by: sortBy || undefined,
        },
      });
      return res.data || res;
    },
    enabled: !initialData,
  });

  const audits: any[] = useMemo(
    () =>
      initialData ||
      auditionsResponse?.results ||
      auditionsResponse?.data?.results ||
      EMPTY_ARRAY,
    [initialData, auditionsResponse],
  );

  // Toast on query error, once per failure. Was silently swallowed before.
  const lastErrorRef = useRef<unknown>(null);
  useEffect(() => {
    if (auditionsError && auditionsError !== lastErrorRef.current) {
      lastErrorRef.current = auditionsError;
      toast.error("Failed to load auditions. Please try again.");
    }
    if (!auditionsError && lastErrorRef.current) {
      lastErrorRef.current = null;
    }
  }, [auditionsError]);

  const handleRetry = () => {
    if (auditionsError) refetchAuditions();
  };

  const count =
    auditionsResponse?.count ||
    auditionsResponse?.data?.count ||
    audits.length ||
    0;
  const totalCount =
    auditionsResponse?.total_count ||
    auditionsResponse?.data?.total_count ||
    count;
  const nextPage =
    auditionsResponse?.page?.next ||
    auditionsResponse?.data?.page?.next ||
    null;
  const prevPage =
    auditionsResponse?.page?.previous ||
    auditionsResponse?.data?.page?.previous ||
    null;
  // Prefer the backend's declared page_size when it publishes one. Fallback
  // heuristic (results length while a next link exists) works but was the
  // only signal available before, and collapsed totalPages when the last
  // page was partially full.
  const backendPageSize =
    auditionsResponse?.page_size ??
    auditionsResponse?.data?.page_size ??
    null;
  const pageSize =
    Number.isFinite(backendPageSize) && backendPageSize! > 0
      ? backendPageSize!
      : nextPage !== null
        ? Math.max(count, 1)
        : count || 1;
  const totalPages = Math.max(
    currentPage,
    Math.ceil(totalCount / Math.max(pageSize, 1)) || 1,
  );

  const pagination = {
    count,
    totalCount,
    page: currentPage,
    nextPage,
    prevPage,
    totalPages,
  };

  const toggleSelectAudition = (id: string) => {
    setSelectedAuditions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const handleBulkDelete = async () => {
    setIsBulkDeleting(true);
    try {
      // Promise.allSettled so one failure does not stop the loop or clear
      // the whole selection. We only drop successful ids from the
      // selection; failed ones stay checked so the user can retry.
      const results = await Promise.allSettled(
        selectedAuditions.map((id) =>
          api
            .delete(`/audition-projects/all-auditions/${id}/`)
            .then(() => id),
        ),
      );

      const successful = new Set<string>();
      let failedCount = 0;
      results.forEach((r) => {
        if (r.status === "fulfilled") successful.add(r.value as string);
        else failedCount += 1;
      });

      if (successful.size > 0) {
        // Optimistic remove from the selection; the refetch below reconciles
        // the actual data list from the server.
        setSelectedAuditions((prev) =>
          prev.filter((id) => !successful.has(id)),
        );
      }

      refetchAuditions();
      queryClient.invalidateQueries({ queryKey: ["all-auditions"] });

      if (failedCount === 0) {
        toast.success(`Deleted ${successful.size} audition(s).`);
      } else if (successful.size === 0) {
        toast.error("Failed to delete auditions. Please try again.");
      } else {
        toast.error(
          `Deleted ${successful.size}, but ${failedCount} failed. Try again for the remaining.`,
        );
      }
    } catch (err) {
      console.error("Bulk delete failed", err);
      toast.error("Failed to delete auditions. Please try again.");
    } finally {
      setIsBulkDeleting(false);
      setShowBulkDeleteConfirm(false);
    }
  };

  const handleBulkArchive = async () => {
    if (selectedAuditions.length === 0) return;

    setIsBulkArchiving(true);
    try {
      await api.post("/audition-projects/audition/bulk-update-status/", {
        roles: selectedAuditions,
        status: "archived",
      });

      toast.success(
        `${selectedAuditions.length} audition${
          selectedAuditions.length > 1 ? "s" : ""
        } archived successfully.`,
      );

      setSelectedAuditions([]);

      await queryClient.invalidateQueries({
        queryKey: ["all-auditions"],
      });
      await refetchAuditions();
    } catch (error) {
      console.error("Failed to archive selected auditions", error);
      toast.error("Failed to archive selected auditions. Please try again.");
    } finally {
      setIsBulkArchiving(false);
    }
  };

  const clearAllFilters = () => {
    setSearchQuery("");
    // router.push resets all URL params at once so the UI does not lag
    // 400ms waiting for the search debounce to fire.
    router.push(pathname, { scroll: false });
  };

  const renderCardSkeletons = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-6">
      {SKELETON_KEYS.map((i) => (
        <Card
          key={i}
          className="rounded-[20px] border border-slate-100 overflow-hidden bg-white p-5 space-y-4"
        >
          <div className="flex justify-between items-center">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-5 w-5 rounded-md" />
          </div>
          <div className="space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-6 w-3/4" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-7 w-12 rounded-lg" />
            <Skeleton className="h-7 w-16 rounded-lg" />
            <Skeleton className="h-7 w-14 rounded-lg" />
            <Skeleton className="h-7 w-10 rounded-lg" />
          </div>
          <div className="flex gap-3">
            <Skeleton className="h-9 w-20 rounded-lg" />
            <Skeleton className="h-9 w-20 rounded-lg" />
          </div>
          <div className="space-y-2.5 pt-2">
            <div className="flex justify-between"><Skeleton className="h-4 w-16" /><Skeleton className="h-4 w-24" /></div>
            <div className="flex justify-between"><Skeleton className="h-4 w-24" /><Skeleton className="h-4 w-16" /></div>
            <div className="flex justify-between"><Skeleton className="h-4 w-20" /><Skeleton className="h-4 w-20" /></div>
            <div className="flex justify-between"><Skeleton className="h-4 w-28" /><Skeleton className="h-4 w-24" /></div>
          </div>
          <div className="grid grid-cols-3 gap-3 pt-2">
            <Skeleton className="h-14 rounded-xl" />
            <Skeleton className="h-14 rounded-xl" />
            <Skeleton className="h-14 rounded-xl" />
          </div>
          <div className="flex gap-3 pt-2">
            <Skeleton className="h-11 flex-1 rounded-lg" />
            <Skeleton className="h-11 flex-1 rounded-lg" />
          </div>
        </Card>
      ))}
    </div>
  );

  // Initial load with no filters: we don't yet know whether this movie has
  // auditions (-> list) or none (-> welcome screen), so render a neutral
  // loader rather than the list chrome. Otherwise the full "All Auditions"
  // header + card skeletons flash in for a moment and are then replaced by the
  // welcome screen once the empty response arrives. Filtered loads keep the
  // list chrome + skeletons below, since filtering implies auditions exist.
  if (isFetching && audits.length === 0 && !filtersApplied) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
      </div>
    );
  }

  // Project setup is done but no auditions exist yet: show the "No Audition
  // found" call-to-action (the Discover & Build Team welcome is the separate
  // setup-incomplete gate). The filtered-empty case falls through to the list
  // chrome below so the user can adjust or clear their filters.
  if (!isFetching && !auditionsError && audits.length === 0 && !filtersApplied) {
    return (
      <Card className="border border-slate-100 shadow-sm">
        <div className="flex flex-col items-center text-center px-6 py-20">
          <div className="w-24 h-24 rounded-full bg-indigo-50 flex items-center justify-center mb-8">
            <UserSearch className="w-11 h-11 text-blue-500" />
          </div>
          <h2 className="text-3xl font-bold text-slate-900 mb-4">
            No Audition found
          </h2>
          <p className="text-slate-500 max-w-xl leading-relaxed text-[15px]">
            Initiate your casting workflow by creating your first audition or
            crew Job posting. Centralize your entire production pipeline in a
            single professional hub.
          </p>
          <Button
            onClick={() => setAuditionTab("create")}
            className="mt-10 bg-[#3B82F6] hover:bg-blue-600 text-white font-semibold px-7 py-6 rounded-xl text-[16px] shadow-lg shadow-blue-500/30 transition-all active:scale-[0.98] gap-2"
          >
            Create New Audition
            <Plus className="w-5 h-5" />
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <div>
      {/* Premium Header Card - 12px gap to the filters bar below */}
      <Card className="border-none shadow-sm overflow-hidden mb-3">
        <CardContent className="py-4 px-6 flex flex-col md:flex-row md:items-center md:justify-between gap-3 bg-white">
          <div className="space-y-[2px]">
            <h1 className="text-[24px] font-bold text-[#18181B] tracking-[-0.5px] leading-[30px]">
              All Auditions
            </h1>
            <p className="text-[#71717B] text-[14px] font-normal max-w-2xl leading-[19.5px]">
              Manage and track all your casting calls and crew postings
            </p>
          </div>
          <Button
            onClick={() => setAuditionTab("create")}
            className="bg-[#3F82F0] hover:bg-blue-600 text-white font-[500] px-3 py-5 rounded-md text-[14px] shadow-sm transition-all active:scale-[0.98]"
          >
            Create New Audition
          </Button>
        </CardContent>
      </Card>

      {/* Filters and Actions Bar - 16px gap to the results below */}
      <div className="mb-4">
      <AllAuditionFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        selectedType={selectedType}
        setSelectedType={setSelectedType}
        selectedPriority={selectedPriority}
        setSelectedPriority={setSelectedPriority}
        sortBy={sortBy}
        setSortBy={setSortBy}
        viewMode={viewMode}
        setViewMode={setViewMode}
        auditionCounts={{
          All: auditionsResponse?.total || auditionsResponse?.data?.total || totalCount,
          Active: auditionsResponse?.active || auditionsResponse?.data?.active || 0,
          Draft: auditionsResponse?.draft || auditionsResponse?.data?.draft || 0,
          Paused: auditionsResponse?.paused || auditionsResponse?.data?.paused || 0,
          Closed: auditionsResponse?.closed || auditionsResponse?.data?.closed || 0,
          Archived: auditionsResponse?.archived || auditionsResponse?.data?.archived || 0,
        }}
        auditionsAllCount={totalCount}
        isFetching={isFetching}
      />
      </div>

      {/* The rest of the list keeps the standard 24px vertical rhythm. */}
      <div className="space-y-6">
      {/* Results Count with Quick Actions */}
    {/* Results Count / Selected Actions */}
{selectedAuditions.length > 0 ? (
  <div className="w-full flex items-center justify-between rounded-[10px] border border-[#3F82F01A] bg-[#3F82F00D] px-2.5 py-1.5">
    {/* Selected count */}
    <div className="flex items-center gap-2">
      <div className="h-4 w-4 rounded-[4px] border border-[#D8E1EC] bg-white" />

      <span className="text-[12px] font-semibold leading-[18px] text-[#1266D4]">
        {selectedAuditions.length} selected
      </span>
    </div>

    {/* Bulk actions */}
    <div className="flex items-center gap-1.5">
      <Button
        type="button"
        variant="outline"
        disabled={true}
        size="sm"
        className="h-6 rounded-[8px] border-[#DCE3EC] bg-white px-2.5 text-[12px] font-medium text-[#111827] shadow-none hover:bg-slate-50"
      >
        <Send className="mr-1.5 h-4 w-4" />
        Message
      </Button>

      {/* <Button
        type="button"
        variant="outline"
        size="sm"
        className="h-8 rounded-lg border-[#DCE3EC] bg-white px-3 text-[12px] font-medium text-[#111827] shadow-none hover:bg-slate-50"
      >
        <Download className="mr-1.5 h-3.5 w-3.5" />
        Export
      </Button> */}

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleBulkArchive}
        disabled={isBulkArchiving}
        className="h-6 rounded-[8px] border-[#DCE3EC] bg-white px-2.5 text-[12px] font-medium text-[#111827] shadow-none hover:bg-slate-50 disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isBulkArchiving ? (
          <Loader2 className="mr-1.5 h-4 w-4 animate-spin" />
        ) : (
          <Archive className="mr-1.5 h-4 w-4" />
        )}
        {isBulkArchiving ? "Archiving..." : "Archive"}
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setShowBulkDeleteConfirm(true)}
        className="h-6 rounded-[8px] border-[#FFE2E2] bg-white px-2.5 text-[12px] font-medium text-red-500 shadow-none hover:border-red-300 hover:bg-red-50 hover:text-red-600"
      >
        <Trash2 className="mr-1.5 h-4 w-4" />
        Delete
      </Button>
    </div>
  </div>
) : (
  <div className="flex items-center justify-between">
    {isFetching ? (
      <Skeleton className="h-5 w-48 rounded-md" />
    ) : (
      <p className="text-sm text-muted-foreground">
        Showing {audits.length} of {totalCount} auditions
      </p>
    )}
  </div>
)}

      {/* Error banner + retry, shown alongside whatever we last had cached */}
      {auditionsError && !isFetching && (
        <div className="flex items-center justify-between gap-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm text-red-700">
            Failed to load auditions. Please try again.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={handleRetry}
            className="border-red-200 text-red-700 hover:bg-red-100"
          >
            Retry
          </Button>
        </div>
      )}

      {/* Auditions Display */}
      {isFetching && audits.length === 0 ? (
        renderCardSkeletons()
      ) : audits.length > 0 ? (
        <>
          {viewMode === "grid" && (
            <div className="flex flex-wrap gap-4">
              {audits.map((audition: any) => (
                <AuditionCardGrid
                  key={audition.id}
                  audition={audition}
                  isSelected={selectedAuditions.includes(audition.id)}
                  onToggleSelect={() => toggleSelectAudition(audition.id)}
                  getStatusBadge={getStatusBadge}
                  getPriorityBadge={getPriorityBadge}
                  isFeatured={featuredAuditions.includes(audition.id)}
                  onToggleFeatured={() => toggleFeatured(audition.id)}
                  onNavigateToPipeline={onNavigateToPipeline}
                />
              ))}
            </div>
          )}

          {viewMode === "detailed" && (
            <div className="space-y-4">
              {audits.map((audition: any) => (
                <AuditionCardDetailed
                  key={audition.id}
                  audition={audition}
                  isSelected={selectedAuditions.includes(audition.id)}
                  onToggleSelect={() => toggleSelectAudition(audition.id)}
                  getStatusBadge={getStatusBadge}
                  getPriorityBadge={getPriorityBadge}
                  isFeatured={featuredAuditions.includes(audition.id)}
                  onToggleFeatured={() => toggleFeatured(audition.id)}
                  onNavigateToPipeline={onNavigateToPipeline}
                />
              ))}
            </div>
          )}
        </>
      ) : (
        // Differentiate "no data yet" vs "no results for these filters".
        // The old empty state always said "try adjusting your filters",
        // which is wrong when the user has never created an audition.
        <Card className="p-12">
          <div className="text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-400" />
            </div>
            {filtersApplied ? (
              <>
                <h3 className="font-semibold text-lg mb-2">No auditions match</h3>
                <p className="text-muted-foreground mb-6">
                  Try adjusting your search or filter criteria.
                </p>
                <Button variant="outline" onClick={clearAllFilters}>
                  Clear All Filters
                </Button>
              </>
            ) : (
              <>
                <h3 className="font-semibold text-lg mb-2">
                  No auditions yet
                </h3>
                <p className="text-muted-foreground mb-6">
                  Create your first audition to start collecting applications.
                </p>
                <Button onClick={() => setAuditionTab("create")}>
                  Create New Audition
                </Button>
              </>
            )}
          </div>
        </Card>
      )}

      {/* Pagination Footer */}
      {!isFetching && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between px-5 py-3 bg-white rounded-2xl shadow-sm border border-slate-200 mt-6">
          <span className="text-xs text-gray-500 font-medium">
            Showing {pagination.count} of {pagination.totalCount} auditions
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                pagination.prevPage !== null &&
                setUrlParam(
                  "page",
                  pagination.prevPage === 1 ? undefined : String(pagination.prevPage),
                )
              }
              disabled={pagination.prevPage === null}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              Prev
            </button>
            <span className="text-sm font-semibold text-gray-600">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              onClick={() =>
                pagination.nextPage !== null &&
                setUrlParam("page", String(pagination.nextPage))
              }
              disabled={pagination.nextPage === null}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              Next
            </button>
          </div>
        </div>
      )}
      </div>
      <ConfirmModal
        open={showBulkDeleteConfirm}
        title="Delete Selected Auditions?"
        message={`Are you sure you want to delete the following ${selectedAuditions.length} audition(s): "${audits
          .filter((a) => selectedAuditions.includes(a.id))
          .map((a) => a.title || "Untitled Role")
          .join(", ")}"? This action cannot be undone.`}
        confirmLabel="Delete All"
        busy={isBulkDeleting}
        onCancel={() => setShowBulkDeleteConfirm(false)}
        onConfirm={handleBulkDelete}
      />
    </div>
  );
}