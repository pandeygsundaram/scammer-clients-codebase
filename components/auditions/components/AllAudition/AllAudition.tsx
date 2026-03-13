"use client";

import { JSX, useCallback, useEffect, useState } from "react";
import { useAuditions, useAuditionTab, useIntersection } from "../../lib/hooks";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Checkbox } from "../ui/checkbox";
import { ScrollArea } from "../ui/scroll-area";
import { Separator } from "../ui/separator";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "../ui/dropdown-menu";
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
import { api } from "@/shared/lib/api/client";
import { NormalizedAudition } from "../../lib";
import AuditionCardGrid from "./components/AuditionCardGrid";
// import AuditionCardList from "./components/AuditionCardList";
import AuditionCardDetailed from "./components/AuditionCardDetailed";

type ViewMode = "grid" | "list" | "detailed";
type StatusFilter =
  | "All"
  | "Draft"
  | "Published"
  | "Active"
  | "Paused"
  | "Closed"
  | "Archived";

export default function AllAuditionsExpert({
  onNavigateToPipeline,
}: {
  onNavigateToPipeline?: (auditionId: string) => void;
}) {
  // Redux hooks for real data
  const {
    auditions,
    loading,
    error,
    filters,
    setFilters,
    loadAuditions,
    statistics,
  } = useAuditions();

  const [viewMode, setViewMode] = useState<ViewMode>("grid");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("All");
  const [selectedType, setSelectedType] = useState("All");
  const [selectedPriority, setSelectedPriority] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedAuditions, setSelectedAuditions] = useState<string[]>([]);
  const [showFilters, setShowFilters] = useState(false);
  const [featuredAuditions, setFeaturedAuditions] = useState<string[]>([]);
  // const [auditionsAll, setauditionsAll] = useState<any[]>([]);

  const [page, setPage] = useState(1);
  const [auditionsAll, setAuditionsAll] = useState<any[]>([]);
  const [hasNext, setHasNext] = useState(true);
  const [isFetching, setIsFetching] = useState(false);

  const { setAuditionTab } = useAuditionTab();

  // Reload auditions when filters change
  // useEffect(() => {
  //   loadAuditions({
  //     ...filters,
  //     search: searchQuery,
  //     status: statusFilter !== "All" ? statusFilter : undefined,
  //     isForCrew:
  //       selectedType === "Crew"
  //         ? true
  //         : selectedType === "Cast"
  //           ? false
  //           : undefined,
  //     priority: selectedPriority !== "All" ? selectedPriority : undefined,
  //   });
  // }, [searchQuery, statusFilter, selectedType, selectedPriority]);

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
          ? `₹${Number(a.payment.total_amount).toLocaleString()}`
          : "Negotiable",
      },

      totalApplications: a.no_of_application || 0,
      acceptedApplications: a.shortlisted || 0,
      selectedCandidate: (a.shortlisted || 0) > 0,
    };
  };

  // useEffect(() => {
  //   async function fetchData() {
  //     const res: any = await api.get("/audition-projects/all-auditions/");
  //     auditionsAll;
  //     const rawData = Array.isArray(res) ? res : res.results;
  //     setAuditionsAll(res.results);
  //     console.log("AUDITIONS", res.results);
  //     const normalized = rawData.map(normalizeAudition);

  //     setFilters((prev: any) => prev); // keep filters intact
  //     loadAuditions({ dataOverride: normalized });
  //   }

  //   fetchData();
  // }, []);

  const fetchAuditions = useCallback(async () => {
    if (isFetching || !hasNext) return;

    setIsFetching(true);

    try {
      const res: any = await api.getWithParams(
        "/audition-projects/all-auditions/",
        {
          page,
          search: searchQuery || undefined,
          status: statusFilter !== "All" ? statusFilter : undefined,
        },
      );

      const results = res?.results || [];

      setAuditionsAll((prev) => {
        if (page === 1) return results;

        const existingIds = new Set(prev.map((a) => a.id));
        const newItems = results.filter((a: any) => !existingIds.has(a.id));

        return [...prev, ...newItems];
      });

      setHasNext(Boolean(res?.links?.next));
    } finally {
      setIsFetching(false);
    }
  }, [page, searchQuery, statusFilter]);
  useEffect(() => {
    fetchAuditions();
  }, [fetchAuditions]);

  useEffect(() => {
    setPage(1);
    setAuditionsAll([]);
    setHasNext(true);
  }, [searchQuery, statusFilter, selectedType, selectedPriority]);

  const loadMore = useCallback(() => {
    if (isFetching) return;
    if (!hasNext) return;

    setPage((prev) => prev + 1);
  }, [isFetching, hasNext]);

  const loadMoreRef = useIntersection(loadMore);

  console.log("AUDIT ALL", auditionsAll);

  // Filter and sort auditions based on UI state
  const filteredAndSortedAuditions = auditions
    .slice()
    .sort((a: any, b: any) => {
      switch (sortBy) {
        case "newest":
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "deadline":
          const deadlineA = new Date(a.auditionDetails?.endDate || 0).getTime();
          const deadlineB = new Date(b.auditionDetails?.endDate || 0).getTime();
          return deadlineA - deadlineB;
        case "applications":
          return (b.totalApplications || 0) - (a.totalApplications || 0);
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

  if (loading && auditions.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <Loader className="w-8 h-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading auditions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">All Auditions</h1>
          <p className="text-muted-foreground mt-1">
            Manage and track all your casting calls and crew postings
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" className="gap-2">
            <BarChart3 className="w-4 h-4" />
            Analytics
          </Button>
          <Button
            onClick={() => setAuditionTab("create")}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="w-4 h-4 mr-2" />
            Create New Audition
          </Button>
        </div>
      </div>

      {/* Enhanced Stats Cards - Producer Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Total Auditions</p>
                <h3 className="text-2xl font-bold mt-1">
                  {statistics?.totalAuditions || auditionsAll.length}
                </h3>
                <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />
                  Active: {statistics?.activeAuditions || 0}
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                <Film className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Active Auditions
                </p>
                <h3 className="text-2xl font-bold mt-1">
                  {statistics?.activeAuditions || 0}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <Badge
                    variant="outline"
                    className="text-xs bg-amber-50 text-amber-700 border-amber-200"
                  >
                    {statistics?.draftAuditions || 0} draft
                  </Badge>
                </div>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">
                  Total Applications
                </p>
                <h3 className="text-2xl font-bold mt-1">
                  {statistics?.totalApplications || 0}
                </h3>
                <div className="flex items-center gap-2 mt-1">
                  <Badge className="text-xs bg-red-100 text-red-700 border-0">
                    <Bell className="w-3 h-3 mr-1" />
                    New
                  </Badge>
                </div>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Avg. Conversion</p>
                <h3 className="text-2xl font-bold mt-1">
                  {statistics?.avgConversionRate?.toFixed(1) || "0"}%
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  views → applications
                </p>
              </div>
              <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Actions Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search by title, project, or location..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-10"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Quick Filters */}
            <div className="flex flex-wrap gap-2">
              <Tabs
                value={statusFilter}
                onValueChange={(v) => setStatusFilter(v as StatusFilter)}
              >
                <TabsList>
                  <TabsTrigger value="All">All</TabsTrigger>
                  <TabsTrigger value="Active">
                    Active
                    <Badge className="ml-1.5 bg-green-100 text-green-700 text-xs px-1.5 py-0">
                      {
                        auditions.filter((a: any) => a.status === "Active")
                          .length
                      }
                    </Badge>
                  </TabsTrigger>
                  <TabsTrigger value="Draft">Draft</TabsTrigger>
                  <TabsTrigger value="Paused">Paused</TabsTrigger>
                  <TabsTrigger value="Closed">Closed</TabsTrigger>
                </TabsList>
              </Tabs>

              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className={showFilters ? "bg-blue-50 border-blue-200" : ""}
              >
                <SlidersHorizontal className="w-4 h-4 mr-2" />
                Filters
                {(selectedType !== "All" || selectedPriority !== "All") && (
                  <Badge className="ml-2 bg-blue-600">
                    {[
                      selectedType !== "All" ? 1 : 0,
                      selectedPriority !== "All" ? 1 : 0,
                    ].reduce((a, b) => a + b)}
                  </Badge>
                )}
              </Button>

              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="deadline">Deadline Soon</SelectItem>
                  <SelectItem value="applications">
                    Most Applications
                  </SelectItem>
                </SelectContent>
              </Select>

              <div className="flex border rounded-md">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="rounded-r-none"
                >
                  <LayoutGrid className="w-4 h-4" />
                </Button>
                {/* <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="rounded-none border-x"
                >
                  <LayoutList className="w-4 h-4" />
                </Button> */}
                <Button
                  variant={viewMode === "detailed" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("detailed")}
                  className="rounded-l-none"
                >
                  <FileText className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Advanced Filters Panel */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t">
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <div>
                  <Label className="text-sm mb-2 block">Role Type</Label>
                  <Select value={selectedType} onValueChange={setSelectedType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Types</SelectItem>
                      <SelectItem value="Cast">Cast</SelectItem>
                      <SelectItem value="Crew">Crew</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm mb-2 block">Priority</Label>
                  <Select
                    value={selectedPriority}
                    onValueChange={setSelectedPriority}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All">All Priorities</SelectItem>
                      <SelectItem value="Critical">Critical</SelectItem>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm mb-2 block">Project Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="All Projects" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Projects</SelectItem>
                      <SelectItem value="film">Feature Film</SelectItem>
                      <SelectItem value="series">Web Series</SelectItem>
                      <SelectItem value="tv">TV Series</SelectItem>
                      <SelectItem value="short">Short Film</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm mb-2 block">Status</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="published">Published</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-sm mb-2 block">
                    Application Status
                  </Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="All" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All</SelectItem>
                      <SelectItem value="new">Has New Apps</SelectItem>
                      <SelectItem value="shortlisted">
                        Has Shortlisted
                      </SelectItem>
                      <SelectItem value="scheduled">Has Scheduled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex justify-end gap-2 mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedType("All");
                    setSelectedPriority("All");
                  }}
                >
                  Clear Filters
                </Button>
              </div>
            </div>
          )}

          {/* Bulk Actions Bar */}
          {/* {selectedAuditions.length > 0 && (
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Checkbox
                    checked={
                      selectedAuditions.length ===
                      filteredAndSortedAuditions.length
                    }
                    onCheckedChange={selectAllAuditions}
                  />
                  <span className="text-sm font-medium">
                    {selectedAuditions.length} selected
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Send className="w-4 h-4 mr-2" />
                    Message All Applicants
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Export Data
                  </Button>
                  <Button variant="outline" size="sm">
                    <Archive className="w-4 h-4 mr-2" />
                    Archive
                  </Button>
                  <Button variant="outline" size="sm">
                    <Pause className="w-4 h-4 mr-2" />
                    Pause All
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </div>
            </div>
          )} */}
        </CardContent>
      </Card>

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
                onClick={() => loadAuditions(filters)}
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </>
          )}
        </div>
      </div>

      {/* Error State */}
      {/* {error && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <div>
                <p className="font-medium text-red-900">
                  Error loading auditions
                </p>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )} */}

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
