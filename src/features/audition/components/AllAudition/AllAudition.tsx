"use client";

import { JSX, useCallback, useEffect, useState, useMemo } from "react";
import { useAuditionTab } from "@/hooks/audition";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Search,
  Trash2,
  Archive,
  Play,
  XCircle,
  FileText,
  Pause,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { NormalizedAudition } from "../../lib";
import { AllAuditionFilters } from "./sections/AllAuditionFilters";
import AuditionCardGrid from "./components/AuditionCardGrid";
import AuditionCardDetailed from "./components/AuditionCardDetailed";
import { ConfirmModal } from "@/components/docs/ConfirmModal";

const EMPTY_ARRAY: any[] = [];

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

  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'detailed'>("grid");
  const [selectedAuditions, setSelectedAuditions] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [featuredAuditions, setFeaturedAuditions] = useState<string[]>([]);
  const [auditionsAll, setAuditionsAll] = useState<any[]>(initialData || []);
  const [showBulkDeleteConfirm, setShowBulkDeleteConfirm] = useState(false);
  const [isBulkDeleting, setIsBulkDeleting] = useState(false);

  const { setAuditionTab } = useAuditionTab();
  const queryClient = useQueryClient();

  const handleBulkDelete = async () => {
    setIsBulkDeleting(true);
    try {
      await Promise.all(
        selectedAuditions.map((id) =>
          api.delete(`/audition-projects/all-auditions/${id}/`)
        )
      );
      setAuditionsAll((prev) =>
        prev.filter((audition) => !selectedAuditions.includes(audition.id))
      );
      setSelectedAuditions([]);
      refetchAuditions();
      queryClient.invalidateQueries({ queryKey: ["all-auditions"] });
    } catch (err) {
      console.error("Bulk delete failed", err);
    } finally {
      setIsBulkDeleting(false);
      setShowBulkDeleteConfirm(false);
    }
  };

  // URL State Synced parameters
  const statusFilter = searchParams.get("status") || "all";
  const selectedType = searchParams.get("user_type") === "cast_actor" ? "Cast" : searchParams.get("user_type") === "crew_technician" ? "Crew" : "All";
  const selectedPriority = searchParams.get("priority") ? (searchParams.get("priority")!.charAt(0).toUpperCase() + searchParams.get("priority")!.slice(1)) : "All";
  const sortBy = searchParams.get("sort_by") || "newest";
  const currentPage = parseInt(searchParams.get("page") || "1", 10);

  // Search input local state to prevent laggy rendering
  const [searchQuery, setSearchQuery] = useState(searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);

  useEffect(() => {
    setSearchQuery(searchParams.get("search") || "");
  }, [searchParams]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 400);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const setUrlParam = useCallback((name: string, value: string | undefined) => {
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
  }, [router, pathname, searchParams]);

  const setStatusFilter = (val: string) => setUrlParam("status", val !== "all" ? val : undefined);
  const setSelectedType = (val: string) => setUrlParam("user_type", val === "Cast" ? "cast_actor" : val === "Crew" ? "crew_technician" : undefined);
  const setSelectedPriority = (val: string) => setUrlParam("priority", val !== "All" ? val.toLowerCase() : undefined);
  const setSortBy = (val: string) => setUrlParam("sort_by", val || undefined);

  useEffect(() => {
    const sp = new URLSearchParams(searchParams.toString());
    if (debouncedSearch) {
      sp.set("search", debouncedSearch);
    } else {
      sp.delete("search");
    }
    sp.delete("page");
    const qs = sp.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [debouncedSearch]);

  // Toggle featured status for a single audition
  const toggleFeatured = (id: string) => {
    setFeaturedAuditions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const normalizeAudition = (a: any): NormalizedAudition => {
    const isCrew = a.type?.toLowerCase().includes("crew");

    return {
      id: a.id,

      roleName: a.title,
      projectTitle:
        a.project_setup?.movie?.title ||
        a.project_setup?.project_name ||
        "Untitled Project",

      status: new Date(a.audition_end_date) < new Date() ? "Closed" : "Active",

      priority: "Medium",

      isForCrew: isCrew,

      auditionDetails: {
        location: (() => {
          const isUuid = (val: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
          const getCityName = (val: any) => {
            if (!val) return "";
            if (typeof val === "object") return val.name || "";
            if (typeof val === "string" && !isUuid(val)) return val;
            return "";
          };

          const shootCity = getCityName(a.city_shooting) || getCityName(a.shooting_city);
          const shootAddr = a.shooting_address || "";
          const shootLoc = shootCity || shootAddr;

          const auditCity = getCityName(a.city_audition) || getCityName(a.audition_city);
          const auditAddr = a.audition_address || "";
          const auditLoc = auditCity || auditAddr;

          const cleanShoot = String(shootLoc).trim();
          const cleanAudit = String(auditLoc).trim();

          if (cleanShoot && cleanAudit) {
            // Avoid duplicate strings if both are exactly the same
            if (cleanShoot.toLowerCase() === cleanAudit.toLowerCase()) {
              return cleanShoot;
            }
            return `${cleanShoot} (Audition: ${cleanAudit})`;
          }
          return cleanShoot || cleanAudit || "TBD";
        })(),
        endDate: a.audition_end_date,
      },

      compensation: {
        paymentAmount: a.payment?.total_amount
          ? `₹${Number(a.payment.total_amount).toLocaleString('en-IN')}`
          : "Negotiable",
      },

      totalApplications: a.no_of_application || 0,
      acceptedApplications: a.shortlisted || 0,
      selectedCandidate: (a.shortlisted || 0) > 0,
    };
  };

  const {
    data: auditionsResponse,
    isLoading: isFetching,
    error: auditionsError,
    refetch: refetchAuditions,
  } = useQuery({
    queryKey: [
      "all-auditions",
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
          search: debouncedSearch || undefined,
          status: statusFilter !== "all" ? statusFilter : undefined,
          user_type: selectedType !== "All" ? (selectedType === "Cast" ? "cast_actor" : "crew_technician") : undefined,
          priority: selectedPriority !== "All" ? selectedPriority.toLowerCase() : undefined,
          sort_by: sortBy || undefined,
        },
      });
      return res.data || res;
    },
    enabled: !initialData,
  });

  const audits = useMemo(
    () => initialData || auditionsResponse?.results || auditionsResponse?.data?.results || EMPTY_ARRAY,
    [initialData, auditionsResponse]
  );

  const handleRetry = () => {
    if (auditionsError) refetchAuditions();
  };

  const count = auditionsResponse?.count || auditionsResponse?.data?.count || audits.length || 0;
  const totalCount = auditionsResponse?.total_count || auditionsResponse?.data?.total_count || count;
  const nextPage = auditionsResponse?.page?.next || auditionsResponse?.data?.page?.next || null;
  const prevPage = auditionsResponse?.page?.previous || auditionsResponse?.data?.page?.previous || null;
  const pageSize = nextPage !== null ? Math.max(count, 1) : count || 1;
  const totalPages = nextPage !== null
    ? Math.max(currentPage, Math.ceil(totalCount / pageSize))
    : currentPage;

  const pagination = {
    count,
    totalCount,
    page: currentPage,
    nextPage,
    prevPage,
    totalPages
  };

  const filteredAndSortedAuditions = auditionsAll;

  const toggleSelectAudition = (id: string) => {
    setSelectedAuditions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    );
  };

  const selectAllAuditions = () => {
    if (selectedAuditions.length === filteredAndSortedAuditions.length) {
      setSelectedAuditions([]);
    } else {
      setSelectedAuditions(filteredAndSortedAuditions.map((a: any) => a.id));
    }
  };

  useEffect(() => {
    if (audits.length >= 0) {
      setAuditionsAll(audits);
    }
  }, [audits]);

  const getStatusBadge = (status: string) => {
    const statusConfig: Record<string, { color: string; icon: JSX.Element }> = {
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
    const config = statusConfig[status] || statusConfig["Draft"];
    return (
      <Badge
        variant="outline"
        className={`${config.color} flex items-center gap-1`}
      >
        {config.icon}
        {status}
      </Badge>
    );
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig: Record<string, string> = {
      Critical: "bg-red-50 text-red-700 border-red-200",
      High: "bg-red-50 text-red-700 border-red-200",
      Medium: "bg-blue-50 text-blue-700 border-blue-200",
      Low: "bg-slate-50 text-slate-600 border-slate-200",
    };
    return (
      <Badge
        variant="outline"
        className={
          priorityConfig[priority] ||
          "bg-slate-50 text-slate-700 border-slate-200"
        }
      >
        {priority}
      </Badge>
    );
  };



  const renderCardSkeletons = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-2 gap-6">
      {[1, 2, 3, 4].map((i) => (
        <Card key={i} className="rounded-[20px] border border-slate-100 overflow-hidden bg-white p-5 space-y-4">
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

  return (
    <div className="space-y-6">
      {/* Premium Header Card */}
      <Card className="border-none shadow-sm overflow-hidden">
        <CardContent className="p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6 bg-white">
          <div className="space-y-1.5">
            <h1 className="text-[34px] font-semibold text-slate-900 tracking-tight leading-tight">
              All Auditions
            </h1>
            <p className="text-slate-500 text-[17px] font-normal max-w-2xl leading-relaxed">
              Manage and track all your casting calls and crew postings
            </p>
          </div>
          <Button
            onClick={() => setAuditionTab("create")}
            className="bg-[#3B82F6] hover:bg-blue-600 text-white font-semibold px-6 py-5 rounded-md text-[15px] shadow-sm transition-all active:scale-[0.98]"
          >
            Create New Audition
          </Button>
        </CardContent>
      </Card>

      {/* Enhanced Stats Cards - Commented out to match the clean UI design requested */}
      {/* 
      <AllAuditionStats
        statistics={statistics}
        totalAuditions={auditionsAll.length}
      /> 
      */}

      {/* Filters and Actions Bar */}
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



      {/* Results Count with Quick Actions */}
      <div className="flex items-center justify-between">
        {isFetching ? (
          <Skeleton className="h-5 w-48 rounded-md" />
        ) : (
          <p className="text-sm text-muted-foreground">
            Showing {auditionsAll.length} of {totalCount} auditions
          </p>
        )}
        <div className="flex gap-2">
          {selectedAuditions.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowBulkDeleteConfirm(true)}
              className="border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700 flex items-center gap-1.5 font-semibold transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Delete Selected ({selectedAuditions.length})
            </Button>
          )}
          {/* {selectedAuditions.length === 0 && (
            <>
              <Button variant="ghost" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export All
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {}}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </>
          )} */}
        </div>
      </div>

      {/* Error State hidden per user request */}

      {/* Auditions Display */}
      {isFetching && auditionsAll.length === 0 ? (
        renderCardSkeletons()
      ) : auditionsAll.length > 0 ? (
        <>
          {viewMode === "grid" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {auditionsAll.map((audition: any) => (
                <AuditionCardGrid
                  key={audition.id}
                  setauditionsAll={setAuditionsAll}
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

          {/* {viewMode === "list" && (
            <div className="space-y-3">
              {filteredAndSortedAuditions.map((audition: any) => (
                <AuditionCardList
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
          )} */}

          {viewMode === "detailed" && (
            <div className="space-y-4">
              {auditionsAll.map((audition: any) => (
                <AuditionCardDetailed
                  key={audition.id}
                  audition={audition}
                  setauditionsAll={setAuditionsAll}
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
        <Card className="p-12">
          <div className="text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="font-semibold text-lg mb-2">No auditions found</h3>
            <p className="text-muted-foreground mb-6">
              Try adjusting your search or filter criteria
            </p>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("");
                setStatusFilter("All");
                setSelectedType("All");
                setSelectedPriority("All");
              }}
            >
              Clear All Filters
            </Button>
          </div>
        </Card>
      )}

      {/* Pagination Footer */}
      {!isFetching && pagination && pagination.totalPages > 1 && (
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
                  pagination.prevPage === 1
                    ? undefined
                    : String(pagination.prevPage)
                )
              }
              disabled={pagination.prevPage === null}
              className="flex items-center gap-1 px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition"
            >
              ← Prev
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
              Next →
            </button>
          </div>
        </div>
      )}
      <ConfirmModal
        open={showBulkDeleteConfirm}
        title="Delete Selected Auditions?"
        message={`Are you sure you want to delete the following ${selectedAuditions.length} audition(s): "${auditionsAll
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

