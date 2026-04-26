"use client";

import { JSX, useCallback, useEffect, useState, useMemo } from "react";
import { useAuditionTab, useIntersection } from "@/hooks/audition";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import {
  Search,
  LayoutGrid,
  LayoutList,
  Calendar,
  Trash2,
  MoreVertical,
  Download,
  Share2,
  Archive,
  Send,
  Play,
  CheckCircle2,
  XCircle,
  AlertCircle,
  TrendingUp,
  MapPin,
  DollarSign,
  Film,
  Camera,
  Clapperboard,
  Mail,
  SlidersHorizontal,
  RefreshCw,
  Plus,
  X,
  ChevronDown,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  Loader,
  FileText,
  Pause,
  BarChart3,
  Bell,
  Users,
} from "lucide-react";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { api } from "@/lib/api/client";
import { NormalizedAudition } from "../../lib";
import { AllAuditionStats } from "./sections/AllAuditionStats";
import { AllAuditionFilters } from "./sections/AllAuditionFilters";
import AuditionCardGrid from "./components/AuditionCardGrid";
import AuditionCardDetailed from "./components/AuditionCardDetailed";
import { ViewMode } from "storybook/internal/types";

interface AllAuditionsExpertProps {
  onNavigateToPipeline?: (auditionId: string) => void;
  initialData?: any[];
  initialStatistics?: any;
}

export default function AllAuditionsExpert({
  onNavigateToPipeline,
  initialData,
  initialStatistics,
}: AllAuditionsExpertProps) {
  // Queries
  const { data: statisticsData, error: statsError, refetch: refetchStats } = useQuery({
    queryKey: ["audition-statistics"],
    queryFn: async () => {
      const res: any = await api.get("/auditions/statistics/");
      return res.data || res;
    },
    enabled: !initialStatistics,
  });

  const statistics = initialStatistics || statisticsData;

  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<any>("All");
  const [selectedType, setSelectedType] = useState("All");
  const [selectedPriority, setSelectedPriority] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedAuditions, setSelectedAuditions] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [featuredAuditions, setFeaturedAuditions] = useState<string[]>([]);

  const [page, setPage] = useState(1);
  const [auditionsAll, setAuditionsAll] = useState<any[]>(initialData || []);
  const [hasNext, setHasNext] = useState(true);

  const { setAuditionTab } = useAuditionTab();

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
        location: a.project_setup?.project_name || "TBD",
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
    data: auditionsData,
    fetchNextPage,
    hasNextPage,
    isFetching: isFetchingNextPage,
    isLoading: isFetching,
    error: auditionsError,
    refetch: refetchAuditions,
  } = useInfiniteQuery({
    queryKey: ["all-auditions", searchQuery, statusFilter, selectedType, selectedPriority],
    queryFn: async ({ pageParam = 1 }) => {
      const res: any = await api.get("/audition-projects/all-auditions/", {
        params: {
          page: pageParam,
          search: searchQuery || undefined,
          status: statusFilter !== "All" ? statusFilter : undefined,
          role_type: selectedType !== "All" ? selectedType : undefined,
          priority: selectedPriority !== "All" ? selectedPriority : undefined,
        },
      });
      return res.data || res;
    },
    getNextPageParam: (lastPage: any) => {
      const nextLink = lastPage.links?.next || lastPage.next;
      if (nextLink) {
        try {
          const url = new URL(nextLink);
          return parseInt(url.searchParams.get("page") || "1");
        } catch (e) {
          // If it's just a number or relative path
          return null;
        }
      }
      return undefined;
    },
    initialPageParam: 1,
    enabled: !initialData,
  });

  const audits = useMemo(
    () => initialData || auditionsData?.pages.flatMap((page: any) => page.results || page.data || []) || [],
    [initialData, auditionsData]
  );

  const handleRetry = () => {
    if (statsError) refetchStats();
    if (auditionsError) refetchAuditions();
  };

  const loadMore = useCallback(() => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const loadMoreRef = useIntersection(loadMore);

  // Filter and sort auditions based on UI state
  const filteredAndSortedAuditions = (auditionsAll || audits)
    .slice()
    .sort((a: any, b: any) => {
      switch (sortBy) {
        case "newest":
          return (
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
        case "oldest":
          return (
            new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
          );
        case "deadline":
          const deadlineA = new Date(a.audition_end_date || 0).getTime();
          const deadlineB = new Date(b.audition_end_date || 0).getTime();
          return deadlineA - deadlineB;
        case "applications":
          return (b.no_of_application || 0) - (a.no_of_application || 0);
        default:
          return 0;
      }
    });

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

  if (isFetching && auditionsAll.length === 0) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading auditions...</p>
        </div>
      </div>
    );
  }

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
          Active: statistics?.active_auditions || statistics?.activeAuditions || 0,
          Draft: statistics?.draft_auditions || statistics?.draftAuditions || 0,
          Paused: statistics?.paused_auditions || statistics?.pausedAuditions || 0,
          Closed: statistics?.closed_auditions || statistics?.closedAuditions || 0,
          Archived: statistics?.archived_auditions || statistics?.archivedAuditions || 0,
        }}
        auditionsAllCount={auditionsAll.length}
      />



      {/* Results Count with Quick Actions */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {auditionsAll.length} of {auditionsAll.length} auditions
        </p>
        <div className="flex gap-2">
          {selectedAuditions.length === 0 && (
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
          )}
        </div>
      </div>

      {/* Error State hidden per user request */}

      {/* Auditions Display */}
      {auditionsAll.length > 0 ? (
        <>
          {viewMode === "grid" && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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

      <div ref={loadMoreRef} className="h-10" />

      {isFetching && (
        <p className="text-center py-4 text-sm text-muted-foreground">
          Loading more auditions...
        </p>
      )}
    </div>
  );
}

