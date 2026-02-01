"use client";

import { JSX, useEffect, useState } from "react";
import { useAuditions } from "../../lib/hooks";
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
  Filter,
  LayoutGrid,
  LayoutList,
  Calendar,
  Clock,
  Users,
  Eye,
  Edit,
  Copy,
  Trash2,
  MoreVertical,
  Download,
  Share2,
  Archive,
  Star,
  Send,
  Pause,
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
  FileText,
  Mail,
  Bell,
  BarChart3,
  SlidersHorizontal,
  RefreshCw,
  Plus,
  X,
  ChevronDown,
  ExternalLink,
  Bookmark,
  BookmarkCheck,
  Loader,
} from "lucide-react";
import { api } from "@/shared/lib/api/client";
import { NormalizedAudition } from "../../lib";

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
  const [auditionsAll, setauditionsAll] = useState<any[]>([]);

  // Reload auditions when filters change
  useEffect(() => {
    loadAuditions({
      ...filters,
      search: searchQuery,
      status: statusFilter !== "All" ? statusFilter : undefined,
      isForCrew:
        selectedType === "Crew"
          ? true
          : selectedType === "Cast"
            ? false
            : undefined,
      priority: selectedPriority !== "All" ? selectedPriority : undefined,
    });
  }, [searchQuery, statusFilter, selectedType, selectedPriority]);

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

  useEffect(() => {
    async function fetchData() {
      const res: any = await api.get("/audition-projects/all-auditions/");
      auditionsAll;
      const rawData = Array.isArray(res) ? res : res.results;
      setauditionsAll(res.results);
      console.log("AUDITIONS", res.results);
      const normalized = rawData.map(normalizeAudition);

      setFilters((prev: any) => prev); // keep filters intact
      loadAuditions({ dataOverride: normalized });
    }

    fetchData();
  }, []);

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
          <Button className="bg-blue-600 hover:bg-blue-700">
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

      {/* Audition Health Overview */}
      <Card className="border-2 border-blue-100 bg-blue-50/30">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-green-500"></div>
                <span className="text-sm font-medium">
                  {auditions.filter((a: any) => a.status === "Active").length}{" "}
                  Active
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                <span className="text-sm font-medium">
                  {auditions.filter((a: any) => a.status === "Paused").length}{" "}
                  Paused
                </span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-red-500"></div>
                <span className="text-sm font-medium">
                  {auditions.filter((a: any) => a.status === "Closed").length}{" "}
                  Closed
                </span>
              </div>
            </div>
            <Button variant="outline" size="sm" className="gap-2">
              <AlertCircle className="w-4 h-4" />
              View Issues
            </Button>
          </div>
        </CardContent>
      </Card>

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
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="rounded-none border-x"
                >
                  <LayoutList className="w-4 h-4" />
                </Button>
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
          {selectedAuditions.length > 0 && (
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
          )}
        </CardContent>
      </Card>

      {/* Results Count with Quick Actions */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Showing {filteredAndSortedAuditions.length} of {auditions.length}{" "}
          auditions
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

          {viewMode === "list" && (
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
          )}

          {viewMode === "detailed" && (
            <div className="space-y-4">
              {filteredAndSortedAuditions.map((audition: any) => (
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
    </div>
  );
}

// Grid Card Component - Updated for real data
// function AuditionCardGrid({
//   audition,
//   isSelected,
//   onToggleSelect,
//   getStatusBadge,
//   getPriorityBadge,
//   isFeatured,
//   onToggleFeatured,
//   onNavigateToPipeline,
// }: any) {
//   const getHealthStatus = () => {
//     const daysUntilDeadline = Math.ceil(
//       (new Date(audition.auditionDetails?.endDate || 0).getTime() -
//         new Date().getTime()) /
//         (1000 * 60 * 60 * 24),
//     );
//     const applications = audition.totalApplications || 0;

//     if (daysUntilDeadline < 3 && applications < 10)
//       return {
//         status: "critical",
//         color: "bg-red-500",
//         label: "Critical",
//       };
//     if (applications < 20)
//       return {
//         status: "attention",
//         color: "bg-amber-500",
//         label: "Needs Attention",
//       };
//     return {
//       status: "healthy",
//       color: "bg-green-500",
//       label: "Healthy",
//     };
//   };

//   const health = getHealthStatus();
//   console.log("AUDITIONS", audition);

//   return (
//     <Card
//       className={`hover:shadow-lg transition-all relative ${isSelected ? "ring-2 ring-blue-600" : ""}`}
//     >
//       <CardContent className="p-5">
//         {/* Health Indicator */}
//         <div className="absolute top-3 right-3 flex items-center gap-2">
//           <div
//             className={`w-2.5 h-2.5 rounded-full ${health.color}`}
//             title={health.label}
//           ></div>
//         </div>

//         <div className="flex items-start justify-between mb-3">
//           <Checkbox checked={isSelected} onCheckedChange={onToggleSelect} />
//         </div>

//         <div className="mb-3">
//           <div className="flex items-center gap-2 mb-1.5">
//             <Film className="w-4 h-4 text-slate-500 flex-shrink-0" />
//             <p className="text-sm font-medium text-slate-600">
//               {audition.projectTitle}
//             </p>
//           </div>
//           <h3 className="font-bold text-lg line-clamp-2 pr-20 text-slate-900">
//             {audition.roleName}
//           </h3>
//         </div>

//         <div className="flex gap-2 mb-3 flex-wrap">
//           {getStatusBadge(audition.status)}
//           {getPriorityBadge(audition.priority)}
//           <Badge
//             variant="outline"
//             className={
//               !audition.isForCrew
//                 ? "bg-blue-50 text-blue-700 border-blue-200"
//                 : "bg-slate-50 text-slate-700 border-slate-200"
//             }
//           >
//             {!audition.isForCrew ? (
//               <Camera className="w-3 h-3 mr-1" />
//             ) : (
//               <Clapperboard className="w-3 h-3 mr-1" />
//             )}
//             {!audition.isForCrew ? "Cast" : "Crew"}
//           </Badge>
//         </div>

//         <div className="space-y-2 mb-4 text-sm">
//           <div className="flex items-center gap-2 text-muted-foreground">
//             <MapPin className="w-4 h-4 flex-shrink-0" />
//             <span className="line-clamp-1">
//               {audition.auditionDetails?.location || "Location TBD"}
//             </span>
//           </div>
//           <div className="flex items-center gap-2 text-muted-foreground">
//             <DollarSign className="w-4 h-4 flex-shrink-0" />
//             <span>{audition.compensation?.paymentAmount || "TBD"}</span>
//           </div>
//           <div className="flex items-center gap-2 text-muted-foreground">
//             <Clock className="w-4 h-4 flex-shrink-0" />
//             <span className="text-xs">
//               Deadline:{" "}
//               {new Date(
//                 audition.auditionDetails?.endDate || 0,
//               ).toLocaleDateString()}
//             </span>
//           </div>
//         </div>

//         <Separator className="mb-4" />

//         {/* Enhanced Stats */}
//         <div className="grid grid-cols-3 gap-3 text-center text-sm mb-3">
//           <div>
//             <div className="font-bold text-blue-600">
//               {audition.totalApplications || 0}
//             </div>
//             <div className="text-xs text-muted-foreground">Applications</div>
//           </div>
//           <div>
//             <div className="font-bold text-green-600">
//               {audition.acceptedApplications || 0}
//             </div>
//             <div className="text-xs text-muted-foreground">Accepted</div>
//           </div>
//           <div>
//             <div className="font-bold text-purple-600">
//               {audition.selectedCandidate ? 1 : 0}
//             </div>
//             <div className="text-xs text-muted-foreground">Selected</div>
//           </div>
//         </div>

//         {/* Producer Actions */}
//         <div className="grid grid-cols-2 gap-2">
//           <Button
//             className="w-full bg-blue-600 hover:bg-blue-700"
//             size="sm"
//             onClick={() => onNavigateToPipeline?.(audition.id)}
//           >
//             <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
//             Go to Pipeline
//           </Button>
//           <DropdownMenu>
//             <DropdownMenuTrigger asChild>
//               <Button variant="outline" size="sm" className="w-full">
//                 <MoreVertical className="w-3.5 h-3.5 mr-1.5" />
//                 Actions
//               </Button>
//             </DropdownMenuTrigger>
//             <DropdownMenuContent align="end" className="w-52">
//               <DropdownMenuLabel className="text-xs">
//                 Quick Actions
//               </DropdownMenuLabel>
//               <DropdownMenuItem>
//                 <Eye className="w-4 h-4 mr-2" />
//                 View Details
//               </DropdownMenuItem>
//               <DropdownMenuItem>
//                 <Edit className="w-4 h-4 mr-2" />
//                 Edit Audition
//               </DropdownMenuItem>
//               <DropdownMenuItem>
//                 <Send className="w-4 h-4 mr-2" />
//                 Message Applicants
//               </DropdownMenuItem>
//               <DropdownMenuSeparator />
//               <DropdownMenuItem>
//                 <Copy className="w-4 h-4 mr-2" />
//                 Duplicate Audition
//               </DropdownMenuItem>
//               <DropdownMenuItem>
//                 <Share2 className="w-4 h-4 mr-2" />
//                 Share Link
//               </DropdownMenuItem>
//               <DropdownMenuSeparator />
//               <DropdownMenuItem>
//                 <Archive className="w-4 h-4 mr-2" />
//                 Archive
//               </DropdownMenuItem>
//               <DropdownMenuItem className="text-red-600">
//                 <Trash2 className="w-4 h-4 mr-2" />
//                 Delete
//               </DropdownMenuItem>
//             </DropdownMenuContent>
//           </DropdownMenu>
//         </div>
//       </CardContent>
//     </Card>
//   );
// }

function AuditionCardGrid({
  audition,
  isSelected,
  onToggleSelect,
  getStatusBadge,
  getPriorityBadge,
  isFeatured,
  onToggleFeatured,
  onNavigateToPipeline,
}: any) {
  /* -----------------------------
     Derived values from real API
  ------------------------------ */

  const isCrew = audition.type?.toLowerCase().includes("crew");

  const endDate = audition.audition_end_date
    ? new Date(audition.audition_end_date)
    : null;

  const totalApplications = audition.no_of_application ?? 0;
  const shortlisted = audition.shortlisted ?? 0;

  /* -----------------------------
     Health status (logic unchanged)
     Uses only real fields
  ------------------------------ */
  const getHealthStatus = () => {
    if (!endDate) {
      return {
        status: "unknown",
        color: "bg-slate-400",
        label: "No Deadline",
      };
    }

    const daysUntilDeadline = Math.ceil(
      (endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
    );

    if (daysUntilDeadline < 3 && totalApplications < 10) {
      return {
        status: "critical",
        color: "bg-red-500",
        label: "Critical",
      };
    }

    if (totalApplications < 20) {
      return {
        status: "attention",
        color: "bg-amber-500",
        label: "Needs Attention",
      };
    }

    return {
      status: "healthy",
      color: "bg-green-500",
      label: "Healthy",
    };
  };

  const health = getHealthStatus();

  return (
    <Card
      className={`relative transition-all hover:shadow-lg ${
        isSelected ? "ring-2 ring-blue-600" : ""
      }`}
    >
      <CardContent className="p-5">
        {/* Health Indicator */}
        <div className="absolute top-3 right-3 flex items-center gap-2">
          <div
            className={`w-2.5 h-2.5 rounded-full ${health.color}`}
            title={health.label}
          />
        </div>

        {/* Selection */}
        <div className="flex items-start justify-between mb-3">
          <Checkbox checked={isSelected} onCheckedChange={onToggleSelect} />
        </div>

        {/* Project + Role */}
        <div className="mb-3">
          <div className="flex items-center gap-2 mb-1.5">
            <Film className="w-4 h-4 text-slate-500" />
            <p className="text-sm font-medium text-slate-600">
              {audition.project_setup?.project_name || "Untitled Project"}
            </p>
          </div>

          <h3 className="pr-20 text-lg font-bold text-slate-900 line-clamp-2">
            {audition.title}
          </h3>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-2 mb-3">
          {/* Not available in API → kept hard-coded */}
          {getStatusBadge?.("open")}
          {getPriorityBadge?.("medium")}

          <Badge
            variant="outline"
            className={
              isCrew
                ? "bg-slate-50 text-slate-700 border-slate-200"
                : "bg-blue-50 text-blue-700 border-blue-200"
            }
          >
            {isCrew ? (
              <Clapperboard className="w-3 h-3 mr-1" />
            ) : (
              <Camera className="w-3 h-3 mr-1" />
            )}
            {isCrew ? "Crew" : "Cast"}
          </Badge>
        </div>

        {/* Details */}
        <div className="mb-4 space-y-2 text-sm">
          {/* Location not in API → hard-coded */}
          <div className="flex items-center gap-2 text-muted-foreground">
            <MapPin className="w-4 h-4" />
            <span>Location TBD</span>
          </div>

          {/* Payment */}
          <div className="flex items-center gap-2 text-muted-foreground">
            <DollarSign className="w-4 h-4" />
            <span>
              {audition.payment?.total_amount
                ? `₹${Number(audition.payment.total_amount).toLocaleString()}`
                : "Payment TBD"}
            </span>
          </div>

          {/* Deadline */}
          <div className="flex items-center gap-2 text-muted-foreground">
            <Clock className="w-4 h-4" />
            <span className="text-xs">
              Deadline:{" "}
              {endDate ? endDate.toLocaleDateString() : "Not specified"}
            </span>
          </div>
        </div>

        <Separator className="mb-4" />

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-3 text-center text-sm">
          <div>
            <div className="font-bold text-blue-600">{totalApplications}</div>
            <div className="text-xs text-muted-foreground">Applications</div>
          </div>

          <div>
            <div className="font-bold text-green-600">{shortlisted}</div>
            <div className="text-xs text-muted-foreground">Shortlisted</div>
          </div>

          {/* Selected not available → hard-coded */}
          <div>
            <div className="font-bold text-purple-600">0</div>
            <div className="text-xs text-muted-foreground">Selected</div>
          </div>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-2 gap-2">
          <Button
            size="sm"
            className="w-full bg-blue-600 hover:bg-blue-700"
            onClick={() => onNavigateToPipeline?.(audition.id)}
          >
            <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
            Go to Pipeline
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button size="sm" variant="outline" className="w-full">
                <MoreVertical className="w-3.5 h-3.5 mr-1.5" />
                Actions
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuLabel className="text-xs">
                Quick Actions
              </DropdownMenuLabel>

              <DropdownMenuItem>
                <Eye className="w-4 h-4 mr-2" />
                View Details
              </DropdownMenuItem>

              <DropdownMenuItem>
                <Edit className="w-4 h-4 mr-2" />
                Edit Audition
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem className="text-red-600">
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );
}

// List Card Component - Updated for real data
function AuditionCardList({
  audition,
  isSelected,
  onToggleSelect,
  getStatusBadge,
  getPriorityBadge,
  isFeatured,
  onToggleFeatured,
  onNavigateToPipeline,
}: any) {
  const getHealthStatus = () => {
    const daysUntilDeadline = Math.ceil(
      (new Date(audition.auditionDetails?.endDate || 0).getTime() -
        new Date().getTime()) /
        (1000 * 60 * 60 * 24),
    );
    const applications = audition.totalApplications || 0;

    if (daysUntilDeadline < 3 && applications < 10)
      return {
        status: "critical",
        color: "bg-red-500",
        label: "Critical",
      };
    if (applications < 20)
      return {
        status: "attention",
        color: "bg-amber-500",
        label: "Needs Attention",
      };
    return {
      status: "healthy",
      color: "bg-green-500",
      label: "Healthy",
    };
  };

  const health = getHealthStatus();

  return (
    <Card
      className={`hover:shadow-md transition-all ${isSelected ? "ring-2 ring-blue-600" : ""}`}
    >
      <CardContent className="p-4">
        <div className="flex items-center gap-4">
          <Checkbox checked={isSelected} onCheckedChange={onToggleSelect} />

          {isFeatured && (
            <div className="text-amber-500">
              <Star className="w-5 h-5 fill-amber-500" />
            </div>
          )}

          {/* Health Indicator */}
          <div
            className={`w-3 h-3 rounded-full ${health.color} flex-shrink-0`}
            title={health.label}
          ></div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-lg line-clamp-1">
                  {audition.roleName}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {audition.projectTitle}
                </p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                {getStatusBadge(audition.status)}
                {getPriorityBadge(audition.priority)}
              </div>
            </div>

            <div className="flex flex-wrap gap-4 mt-3 text-sm">
              <div className="flex items-center gap-1 text-muted-foreground">
                <MapPin className="w-4 h-4" />
                {audition.auditionDetails?.location || "TBD"}
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <DollarSign className="w-4 h-4" />
                {audition.compensation?.paymentAmount || "TBD"}
              </div>
              <div className="flex items-center gap-1 text-muted-foreground">
                <Clock className="w-4 h-4" />
                Deadline:{" "}
                {new Date(
                  audition.auditionDetails?.endDate || 0,
                ).toLocaleDateString()}
              </div>
              <Separator orientation="vertical" className="h-4" />
              <div className="flex items-center gap-1 font-medium text-blue-600">
                <Users className="w-4 h-4" />
                {audition.totalApplications || 0} apps
              </div>
            </div>
          </div>

          <div className="flex gap-2 flex-shrink-0">
            <Button
              className="bg-blue-600 hover:bg-blue-700"
              size="sm"
              onClick={() => onNavigateToPipeline?.(audition.id)}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Go to Pipeline
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <MoreVertical className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="text-xs">
                  Quick Actions
                </DropdownMenuLabel>
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleFeatured();
                  }}
                >
                  <Star
                    className={`w-4 h-4 mr-2 ${isFeatured ? "fill-amber-500 text-amber-500" : ""}`}
                  />
                  {isFeatured ? "Remove from Featured" : "Mark as Featured"}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Eye className="w-4 h-4 mr-2" />
                  View Details
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Edit className="w-4 h-4 mr-2" />
                  Edit Audition
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Copy className="w-4 h-4 mr-2" />
                  Duplicate
                </DropdownMenuItem>
                <DropdownMenuItem>
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Link
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem>
                  <Archive className="w-4 h-4 mr-2" />
                  Archive
                </DropdownMenuItem>
                <DropdownMenuItem className="text-red-600">
                  <Trash2 className="w-4 h-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Detailed Card Component - Updated for real data
function AuditionCardDetailed({
  audition,
  isSelected,
  onToggleSelect,
  getStatusBadge,
  getPriorityBadge,
  isFeatured,
  onToggleFeatured,
  onNavigateToPipeline,
}: any) {
  const getHealthStatus = () => {
    const daysUntilDeadline = Math.ceil(
      (new Date(audition.auditionDetails?.endDate || 0).getTime() -
        new Date().getTime()) /
        (1000 * 60 * 60 * 24),
    );
    const applications = audition.totalApplications || 0;

    if (daysUntilDeadline < 3 && applications < 10)
      return {
        status: "critical",
        color: "bg-red-500",
        text: "text-red-700",
        label: "Critical - Low applications & deadline approaching",
      };
    if (applications < 20)
      return {
        status: "attention",
        color: "bg-amber-500",
        text: "text-amber-700",
        label: "Needs Attention - Below average performance",
      };
    return {
      status: "healthy",
      color: "bg-green-500",
      text: "text-green-700",
      label: "Healthy - Good application flow",
    };
  };

  const health = getHealthStatus();

  return (
    <Card
      className={`hover:shadow-lg transition-all ${isSelected ? "ring-2 ring-blue-600" : ""}`}
    >
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <Checkbox
            checked={isSelected}
            onCheckedChange={onToggleSelect}
            className="mt-1"
          />

          <div className="flex-1">
            {/* Header with Health Status */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  {isFeatured && (
                    <Badge className="bg-amber-100 text-amber-700 border-amber-200">
                      <Star className="w-3 h-3 mr-1" />
                      Featured
                    </Badge>
                  )}
                  {getStatusBadge(audition.status)}
                  {getPriorityBadge(audition.priority)}
                </div>
                <h3 className="font-bold text-xl mb-1">{audition.roleName}</h3>
                <p className="text-muted-foreground">{audition.projectTitle}</p>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuLabel className="text-xs">
                    Quick Actions
                  </DropdownMenuLabel>
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFeatured();
                    }}
                  >
                    <Star
                      className={`w-4 h-4 mr-2 ${isFeatured ? "fill-amber-500 text-amber-500" : ""}`}
                    />
                    {isFeatured ? "Remove from Featured" : "Mark as Featured"}
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Eye className="w-4 h-4 mr-2" />
                    View Full Details
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Edit className="w-4 h-4 mr-2" />
                    Edit Audition
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Copy className="w-4 h-4 mr-2" />
                    Duplicate Audition
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <Archive className="w-4 h-4 mr-2" />
                    Archive
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-red-600">
                    <Trash2 className="w-4 h-4 mr-2" />
                    Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Audition Info Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
              <div className="flex items-center gap-2 text-sm">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  {!audition.isForCrew ? (
                    <Camera className="w-5 h-5 text-blue-600" />
                  ) : (
                    <Clapperboard className="w-5 h-5 text-blue-600" />
                  )}
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Role Type</div>
                  <div className="font-medium">
                    {!audition.isForCrew ? "Cast" : "Crew"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Location</div>
                  <div className="font-medium line-clamp-1">
                    {audition.auditionDetails?.location || "TBD"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <DollarSign className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">
                    Compensation
                  </div>
                  <div className="font-medium">
                    {audition.compensation?.paymentAmount || "TBD"}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 text-sm">
                <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Clock className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <div className="text-xs text-muted-foreground">Deadline</div>
                  <div className="font-medium">
                    {new Date(
                      audition.auditionDetails?.endDate || 0,
                    ).toLocaleDateString()}
                  </div>
                </div>
              </div>
            </div>

            <Separator className="mb-4" />

            {/* Performance Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4">
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-3 text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {audition.totalApplications || 0}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Applications
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-green-50 border-green-200">
                <CardContent className="p-3 text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {audition.acceptedApplications || 0}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Accepted
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-purple-50 border-purple-200">
                <CardContent className="p-3 text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {audition.selectedCandidate ? 1 : 0}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Selected
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-amber-50 border-amber-200">
                <CardContent className="p-3 text-center">
                  <div className="text-2xl font-bold text-amber-600">0</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Interviews
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-slate-50 border-slate-200">
                <CardContent className="p-3 text-center">
                  <div className="text-2xl font-bold text-slate-600">0%</div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Conversion
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Producer Action Buttons */}
            <div className="flex flex-wrap gap-2">
              <Button
                className="bg-blue-600 hover:bg-blue-700"
                size="sm"
                onClick={() => onNavigateToPipeline?.(audition.id)}
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Go to Pipeline
              </Button>
              <Button variant="outline" size="sm">
                <Send className="w-4 h-4 mr-2" />
                Message Applicants
              </Button>
              <Button variant="outline" size="sm">
                <BarChart3 className="w-4 h-4 mr-2" />
                View Analytics
              </Button>
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export Data
              </Button>
              <Button variant="outline" size="sm">
                <Share2 className="w-4 h-4 mr-2" />
                Share Link
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
