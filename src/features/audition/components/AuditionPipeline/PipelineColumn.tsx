"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useDrop } from "react-dnd";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Search,
  X,
  Sliders,
  Send,
  Mail,
  FileSignature,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  AlertCircle,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import {
  STATUS_OPTIONS,
  STAGE_COLORS,
  STAGE_ACCENTS,
  getLabelForStatus,
} from "./constants";
import { normalizeApplication } from "./types";
import type { PipelineApplication } from "./types";
import {
  DraggableApplicationCard,
  CompactApplicationCard,
  APPLICATION_CARD_ITEM_TYPE,
} from "./ApplicationCard";
import { ListViewApplicationRow } from "./ListViewApplicationRow";
import { useAuditionStore } from "@/store/useAuditionStore";

const PAGE_SIZE = 10;

export interface PipelineColumnProps {
  stageValue: string;
  stageLabel: string;
  stats: any;
  setStats: any;
  onDrop: (id: string, newStatus: string) => void;
  onSelect: (app: PipelineApplication) => void;
  onMove: (id: string, newStatus: string) => void;
  isMaximized: boolean;
  selectedRole: string;
  onToggleMaximize: () => void;
  onInitiateAgreement?: (applicationId: string) => void;
  getAgreementBadge?: (status?: string) => React.ReactNode;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

export function PipelineColumn({
  stageValue,
  setStats,
  stats,
  stageLabel,
  onDrop,
  onSelect,
  onMove,
  selectedRole,
  isMaximized,
  onToggleMaximize,
  onInitiateAgreement,
  getAgreementBadge,
  isCollapsed,
  onToggleCollapse,
}: PipelineColumnProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "rating" | "name" | "age">(
    "date",
  );
  const [viewMode, setViewMode] = useState<"compact" | "detailed">("compact");
  const [quickFilter, setQuickFilter] = useState<
    "all" | "rated" | "young" | "experienced"
  >("all");
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  const [showColumnMenu, setShowColumnMenu] = useState(false);
  const [page, setPage] = useState(1);
  const [accumulated, setAccumulated] = useState<PipelineApplication[]>([]);

  const sentinelRef = useRef<HTMLDivElement | null>(null);
  
  const { selectedRoleType } = useAuditionStore();

  const { data, isFetching } = useQuery({
    queryKey: ["application-listing", { status: stageValue, page, role: selectedRole, roleType: selectedRoleType }],
    queryFn: async () => {
      const params: any = { status: stageValue, page };
      if (selectedRole !== "all") {
        params.role = selectedRole;
      }
      if (selectedRoleType) {
        params.role_type = selectedRoleType; 
      }
      
      const response = await apiClient.get("/audition-projects/application-listing/", { params });
      return response;
    },
  });

  useEffect(() => {
    const d = data as any;
    setStats((prev: Record<string, number>) => ({
      ...prev,
      [stageValue]: d?.count ?? 0,
    }));
  }, [data, stageValue, setStats]);

  useEffect(() => {
    const d = data as any;
    const results = d?.results ?? [];
    if (page === 1) {
      setAccumulated(results);
    } else {
      setAccumulated((prev) => {
        const existingIds = new Set(prev.map((a) => a.id));
        const toAdd = results.filter((a: any) => !existingIds.has(a.id));
        return toAdd.length ? [...prev, ...toAdd] : prev;
      });
    }
  }, [data, page]);

  const hasMore = !!(data as any)?.next;

  const observerCallback = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      const [entry] = entries;
      if (!entry?.isIntersecting || isFetching || !hasMore) return;
      setPage((p) => p + 1);
    },
    [isFetching, hasMore],
  );

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;
    const observer = new IntersectionObserver(observerCallback, {
      root: null,
      rootMargin: "100px",
      threshold: 0.1,
    });
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [observerCallback]);

  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: APPLICATION_CARD_ITEM_TYPE,
    drop: (item: { id: string; status: string }) => {
      if (item.status !== stageValue) onDrop(item.id, stageValue);
    },
    canDrop: (item: { id: string; status: string }) =>
      item.status !== stageValue,
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }));

  const searchFiltered = accumulated.filter(
    (app: any) =>
      app.user_details.user.full_name
        .toLowerCase()
        .includes(searchTerm.toLowerCase()),
    // app.roleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    // app.location.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // const quickFiltered = searchFiltered.filter((app) => {
  //   switch (quickFilter) {
  //     case "rated":
  //       return (app.rating ?? 0) >= 4;
  //     case "young":
  //       return (app.ageMin ?? app.ageMax ?? 0) <= 25;
  //     case "experienced":
  //       return (
  //         app.experience?.toLowerCase().includes("advanced") ||
  //         app.experience?.toLowerCase().includes("expert")
  //       );
  //     default:
  //       return true;
  //   }
  // });

  // const sortedApps = [...quickFiltered].sort((a, b) => {
  //   switch (sortBy) {
  //     case "date":
  //       return (
  //         new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime()
  //       );
  //     case "rating":
  //       return (b.rating ?? 0) - (a.rating ?? 0);
  //     case "name":
  //       return a.applicantName.localeCompare(b.applicantName);
  //     case "age":
  //       return (a.ageMin ?? 0) - (b.ageMin ?? 0);
  //     default:
  //       return 0;
  //   }
  // });

  const toggleCardSelection = (appId: string) => {
    setSelectedCards((prev) =>
      prev.includes(appId)
        ? prev.filter((id) => id !== appId)
        : [...prev, appId],
    );
  };

  const selectAll = () => setSelectedCards(searchFiltered.map((a) => a.id));
  const deselectAll = () => setSelectedCards([]);
  const bulkMoveSelected = (newStatus: string) => {
    selectedCards.forEach((id) => onMove(id, newStatus));
    setSelectedCards([]);
  };

  const dropZoneClasses = cn(
    STAGE_COLORS[stageLabel] ?? "bg-slate-50",
    "border-x-2 border-b-2 border-t-[4px]",
    STAGE_ACCENTS[stageLabel] ?? "border-slate-300",
    isOver && canDrop && "border-blue-500 bg-blue-100 scale-[1.02]",
    canDrop && !isOver && "border-dashed border-blue-300",
    "transition-all duration-200 h-full shadow-sm",
  );

  const accentBadgeClass =
    stageLabel === "Pending"
      ? "bg-slate-100 text-slate-700"
      : stageLabel === "1st Shortlist"
        ? "bg-fuchsia-100 text-fuchsia-700"
        : stageLabel === "2nd Shortlist"
          ? "bg-indigo-100 text-indigo-700"
          : stageLabel === "Audition Scheduled"
            ? "bg-purple-100 text-purple-700"
            : stageLabel === "Negotiation & Callback"
              ? "bg-amber-100 text-amber-700"
              : stageLabel === "Selected"
                ? "bg-emerald-100 text-emerald-700"
                : stageLabel === "Contracted"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-rose-100 text-rose-700";

  if (isCollapsed) {
    return (
      <div
        className="shrink-0 w-12 cursor-pointer group transition-all duration-300 hover:w-14"
        onClick={onToggleCollapse}
        ref={(node) => {
          if (node) drop(node);
        }}
      >
        <Card className={cn("h-full border-black shadow", dropZoneClasses)}>
          <div className="h-full flex flex-col items-center py-4 px-2">
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 hover:bg-slate-200/50 mb-3"
              title="Expand column"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
            <div className="flex-1 flex items-center justify-center">
              <div className="writing-mode-vertical-lr transform rotate-90">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-700 whitespace-nowrap">
                  {stageLabel}
                </span>
              </div>
            </div>
            <Badge
              variant="secondary"
              className={cn(
                "text-xs px-1.5 py-0.5 font-mono font-bold mt-3",
                accentBadgeClass,
              )}
            >
              {searchFiltered.length}
            </Badge>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "shrink-0 transition-all duration-300 h-auto",
        isMaximized ? "flex-1 min-w-0" : "flex-1 min-w-[320px] max-w-[380px]",
      )}
      ref={(node) => {
        if (node) drop(node);
      }}
    >
      <Card className={cn("border-black shadow", dropZoneClasses)}>
        <CardHeader
          className={cn(
            "pb-4 pt-2 px-3 space-y-2 border-b border-black/5 bg-white/60 shadow-sm border-t-2",
            STAGE_ACCENTS[stageLabel] ?? "border-slate-300",
          )}
        >
          <div className="flex items-center w-full justify-between">
            <div className="flex items-center gap-2">
              <CardTitle className="text-sm font-bold uppercase tracking-wide text-slate-700">
                {stageLabel}
              </CardTitle>
              <Badge
                variant="secondary"
                className={cn(
                  "text-xs px-2 py-0.5 font-mono font-bold",
                  accentBadgeClass,
                )}
              >
                {searchFiltered.length}
              </Badge>
            </div>
            <div className="flex items-center gap-1">
              {onToggleCollapse && stageValue !== "pending" && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 hover:bg-slate-200/50"
                  onClick={onToggleCollapse}
                  title="Collapse column"
                >
                  {/* <ChevronLeft className="w-3.5 h-3.5" /> */}
                  <ChevronLeft className="w-4 h-4" />
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 hover:bg-slate-200/50"
                onClick={onToggleMaximize}
                title={isMaximized ? "Minimize column" : "Maximize column"}
              >
                {isMaximized ? (
                  <X className="w-3.5 h-3.5" />
                ) : (
                  <Maximize2 className="w-3.5 h-3.5" />
                )}
              </Button>
              <Popover open={showColumnMenu} onOpenChange={setShowColumnMenu}>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <Sliders className="w-3.5 h-3.5" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  className="w-64 p-3 border-slate-300 shadow-lg"
                  align="end"
                >
                  <div className="space-y-3">
                    <h4 className="font-semibold text-sm text-slate-900">
                      Column Options
                    </h4>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] uppercase tracking-wider font-bold text-slate-600">
                        Sort By
                      </Label>
                      <Select
                        value={sortBy}
                        onValueChange={(
                          v: "date" | "rating" | "name" | "age",
                        ) => setSortBy(v)}
                      >
                        <SelectTrigger className="h-7 text-xs bg-white border-slate-300 text-slate-700 font-medium">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="date">Latest First</SelectItem>
                          <SelectItem value="rating">Highest Rating</SelectItem>
                          <SelectItem value="name">Name (A-Z)</SelectItem>
                          <SelectItem value="age">Age (Low to High)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] uppercase tracking-wider font-bold text-slate-600">
                        View Mode
                      </Label>
                      <div className="grid grid-cols-2 gap-1 bg-slate-200 p-1 rounded-sm">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setViewMode("compact")}
                          className={cn(
                            "h-6 text-[10px] font-semibold rounded-sm",
                            viewMode === "compact"
                              ? "bg-white text-slate-900 shadow-sm"
                              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100",
                          )}
                        >
                          Compact
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setViewMode("detailed")}
                          className={cn(
                            "h-6 text-[10px] font-semibold rounded-sm",
                            viewMode === "detailed"
                              ? "bg-white text-slate-900 shadow-sm"
                              : "text-slate-600 hover:text-slate-900 hover:bg-slate-100",
                          )}
                        >
                          Detailed
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-[10px] uppercase tracking-wider font-bold text-slate-600">
                        Quick Filter
                      </Label>
                      <Select
                        value={quickFilter}
                        onValueChange={(
                          v: "all" | "rated" | "young" | "experienced",
                        ) => setQuickFilter(v)}
                      >
                        <SelectTrigger className="h-7 text-xs bg-white border-slate-300 text-slate-700 font-medium">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Applications</SelectItem>
                          <SelectItem value="rated">
                            High Rated (4+ ⭐)
                          </SelectItem>
                          <SelectItem value="young">Age ≤ 25</SelectItem>
                          <SelectItem value="experienced">
                            Experienced
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
            <Input
              placeholder="Search in this stage..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="h-8 pl-8 text-xs"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute right-2 top-1/2 -translate-y-1/2"
              >
                <X className="w-3 h-3 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </div>

          {selectedCards.length > 0 && (
            <div className="bg-white border border-slate-200 text-slate-900 rounded-sm p-2 shadow-sm flex items-center gap-3 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center gap-2 pl-1">
                <span className="flex items-center justify-center w-5 h-5 rounded-sm bg-slate-800 text-[10px] font-bold text-white shadow-sm">
                  {selectedCards.length}
                </span>
                <span className="text-xs font-medium text-slate-600">
                  Selected
                </span>
              </div>
              <div className="h-4 w-px bg-slate-200 mx-1" />
              <div className="flex items-center gap-1 flex-1 justify-end">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2.5 text-xs font-medium hover:bg-slate-100 text-slate-700"
                    >
                      <Send className="w-3.5 h-3.5 mr-2" />
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-52 p-1 bg-white" align="start">
                    <div className="space-y-0.5">
                      <div className="px-2 py-2 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
                        Move to stage
                      </div>
                      {STATUS_OPTIONS.filter((o) => o.value !== stageValue).map(
                        (o) => (
                          <button
                            key={o.value}
                            onClick={() => bulkMoveSelected(o.value)}
                            className="w-full text-left px-2.5 py-2 text-xs hover:bg-slate-100 rounded-sm text-slate-700 flex items-center gap-2.5 transition-colors"
                          >
                            <div
                              className={cn(
                                "w-2 h-2 rounded-sm",
                                (
                                  STAGE_ACCENTS[o.label] ?? "border-t-slate-400"
                                ).replace("border-t-", "bg-"),
                              )}
                            />
                            {o.label}
                          </button>
                        ),
                      )}
                    </div>
                  </PopoverContent>
                </Popover>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 w-8 p-0 hover:bg-slate-100 text-slate-500 hover:text-slate-900"
                  title="Send Email"
                >
                  <Mail className="w-4 h-4" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7 px-2.5 text-xs font-medium hover:bg-blue-50 text-blue-600"
                  title="Generate Agreements"
                  onClick={() => {
                    if (selectedCards.length === 1)
                      onInitiateAgreement?.(selectedCards[0]);
                    else alert(`Generate ${selectedCards.length} agreements?`);
                  }}
                >
                  <FileSignature className="w-3.5 h-3.5 mr-1.5" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={deselectAll}
                  className="h-7 w-8 p-0 bg-red-50 hover:text-red-600 text-slate-400"
                  title="Clear Selection"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}

          {(searchTerm || quickFilter !== "all" || sortBy !== "date") && (
            <div className="flex flex-wrap gap-1">
              {searchTerm && (
                <Badge
                  variant="outline"
                  className="text-[10px] px-1.5 py-0 h-5"
                >
                  Search: &quot;{searchTerm}&quot;
                </Badge>
              )}
              {quickFilter !== "all" && (
                <Badge
                  variant="outline"
                  className="text-[10px] px-1.5 py-0 h-5"
                >
                  {quickFilter === "rated"
                    ? "4+ ⭐"
                    : quickFilter === "young"
                      ? "≤25 yrs"
                      : "Experienced"}
                </Badge>
              )}
              {sortBy !== "date" && (
                <Badge
                  variant="outline"
                  className="text-[10px] px-1.5 py-0 h-5"
                >
                  Sort: {sortBy}
                </Badge>
              )}
            </div>
          )}

          {isOver && canDrop && (
            <p className="text-[10px] text-blue-600 font-medium">
              Drop here to move
            </p>
          )}
        </CardHeader>

        <CardContent className="px-2 pb-2 space-y-2">
          {searchFiltered.length > 0 && (
            <div className="flex items-center gap-2 px-2 pb-2">
              <Checkbox
                id={`select-all-${stageValue}`}
                checked={
                  selectedCards.length === searchFiltered.length &&
                  searchFiltered.length > 0
                }
                onCheckedChange={(checked) =>
                  checked ? selectAll() : deselectAll()
                }
              />
              <label
                htmlFor={`select-all-${stageValue}`}
                className="text-[10px] text-muted-foreground cursor-pointer"
              >
                Select all ({searchFiltered.length})
              </label>
            </div>
          )}

          <div
            className={cn(
              isMaximized ? "h-[calc(100vh-450px)]" : "h-[calc(100vh-450px)]",
            )}
          >
            {isMaximized ? (
              <div className="h-full overflow-y-auto">
                <div className="pb-4">
                  <div className="flex items-center gap-3 px-5 py-2 border-b border-slate-200 text-[11px] font-semibold text-slate-500 uppercase tracking-wider sticky top-0 z-10 backdrop-blur-sm bg-slate-50/90">
                    <div className="w-8 shrink-0" />
                    <div className="w-[390px] shrink-0">Applicant</div>
                    <div className="w-[180px] shrink-0">Experience</div>
                    <div className="w-[180px] shrink-0">Location</div>
                    <div className="w-[120px] shrink-0">Date</div>
                    <div className="flex-1">Action</div>
                  </div>

                  <div className="bg-white divide-y divide-slate-100 border-b border-slate-100">
                    {searchFiltered.map((app) => (
                      <ListViewApplicationRow
                        key={app.id}
                        subapplication={app}
                        onSelect={onSelect}
                        onMove={onMove}
                        isSelected={selectedCards.includes(app.id)}
                        onToggleSelect={toggleCardSelection}
                      />
                    ))}
                  </div>
                  {searchFiltered.length === 0 && accumulated.length > 0 && (
                    <div className="text-center py-8 text-xs text-muted-foreground">
                      <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>No matches found</p>
                      <Button
                        variant="link"
                        size="sm"
                        onClick={() => {
                          setSearchTerm("");
                          setQuickFilter("all");
                        }}
                        className="text-xs mt-2"
                      >
                        Clear filters
                      </Button>
                    </div>
                  )}
                  {accumulated.length === 0 && !isFetching && (
                    <div className="text-center py-8 text-xs text-muted-foreground">
                      {canDrop
                        ? "Drop cards here"
                        : "No applications in this stage"}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <ScrollArea className="h-full">
                <div className="space-y-2 pr-2">
                  {searchFiltered.map((app) =>
                    viewMode === "detailed" ? (
                      <DraggableApplicationCard
                        key={app.id}
                        application={app}
                        onSelect={onSelect}
                        onMove={onMove}
                        isSelected={selectedCards.includes(app.id)}
                        onToggleSelect={toggleCardSelection}
                        onInitiateAgreement={onInitiateAgreement}
                        getAgreementBadge={getAgreementBadge}
                      />
                    ) : (
                      <CompactApplicationCard
                        key={app.id}
                        application={app}
                        onSelect={onSelect}
                        onMove={onMove}
                        isSelected={selectedCards.includes(app.id)}
                        onToggleSelect={toggleCardSelection}
                        onInitiateAgreement={onInitiateAgreement}
                        getAgreementBadge={getAgreementBadge}
                      />
                    ),
                  )}
                  {searchFiltered.length === 0 && accumulated.length > 0 && (
                    <div className="text-center py-8 text-xs text-muted-foreground">
                      <AlertCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                      <p>No matches found</p>
                      <Button
                        variant="link"
                        size="sm"
                        onClick={() => {
                          setSearchTerm("");
                          setQuickFilter("all");
                        }}
                        className="text-xs mt-2"
                      >
                        Clear filters
                      </Button>
                    </div>
                  )}
                  {accumulated.length === 0 && !isFetching && (
                    <div className="text-center py-8 text-xs text-muted-foreground">
                      {canDrop
                        ? "Drop cards here"
                        : "No applications in this stage"}
                    </div>
                  )}
                  {hasMore && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setPage((p) => p + 1)}
                      disabled={isFetching}
                      className="w-full h-8 text-xs mt-2"
                    >
                      <TrendingUp className="w-3 h-3 mr-1.5" />
                      {isFetching ? "Loading..." : "Load More"}
                    </Button>
                  )}
                  <div ref={sentinelRef} className="h-2 w-full" aria-hidden />
                </div>
              </ScrollArea>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
