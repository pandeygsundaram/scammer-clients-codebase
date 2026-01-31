"use client";

import { useEffect, useRef, useState } from "react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Badge } from "../ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import { Textarea } from "../ui/textarea";
import { Checkbox } from "../ui/checkbox";
import { ApplicationStatus, AuditionRoleExtended } from "../../lib/utils/types";
import {
  Mail,
  Phone,
  MapPin,
  Star,
  FileText,
  Video,
  ExternalLink,
  ChevronRight,
  Filter,
  X,
  Plus,
  Sliders,
  Save,
  Trash,
  Search,
  MoreVertical,
  Calendar,
  MessageSquare,
  Tag,
  UserPlus,
  Clock,
  TrendingUp,
  Download,
  Eye,
  CheckSquare,
  Send,
  Edit,
  Copy,
  Archive,
  AlertCircle,
  BarChart3,
  Maximize2,
  GripVertical,
  Loader,
} from "lucide-react";
import { ScrollArea } from "../ui/scroll-area";
import { Separator } from "../ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { useAppSelector, useAppDispatch } from "@/shared/store/hooks";
import { fetchAuditions } from "../../redux/auditionSlice";

const PIPELINE_STAGES = Object.values(ApplicationStatus);

const STAGE_COLORS: Record<ApplicationStatus, string> = {
  New: "bg-gray-100 border-gray-300",
  Shortlisted: "bg-blue-50 border-blue-300",
  "Audition Scheduled": "bg-purple-50 border-purple-300",
  Callback: "bg-yellow-50 border-yellow-300",
  Selected: "bg-green-50 border-green-300",
  Rejected: "bg-red-50 border-red-300",
  Hold: "bg-orange-50 border-orange-300",
  Withdrawn: "bg-slate-50 border-slate-300",
};

// Drag and Drop Types
const ItemTypes = {
  APPLICATION_CARD: "application_card",
};

interface DragItem {
  id: string;
  status: ApplicationStatus;
}

interface Application {
  id: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  applicantPhoto?: string;
  age: number;
  gender: string;
  location: string;
  experience: string;
  status: ApplicationStatus;
  rating?: number;
  roleName: string;
  projectTitle: string;
  appliedDate: string;
  lastUpdated: string;
  coverLetter: string;
  portfolioLink?: string;
  videoLink?: string;
  resume?: string;
}

// Draggable Application Card Component
interface DraggableCardProps {
  application: Application;
  onSelect: (app: Application) => void;
  onMove: (id: string, newStatus: ApplicationStatus) => void;
  isSelected?: boolean;
  onToggleSelect?: (appId: string) => void;
}

function DraggableApplicationCard({
  application,
  onSelect,
  onMove,
  isSelected,
  onToggleSelect,
}: DraggableCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [{ isDragging }, drag, preview] = useDrag(() => ({
    type: ItemTypes.APPLICATION_CARD,
    item: { id: application.id, status: application.status },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  drag(ref);

  return (
    <div ref={ref} style={{ opacity: isDragging ? 0.5 : 1 }}>
      <Card
        className="cursor-move hover:shadow-md transition-all hover:scale-[1.01] bg-white group"
        onClick={() => onSelect(application)}
      >
        <CardContent className="p-4">
          <div className="space-y-3">
            {/* Drag Handle Indicator */}
            <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <GripVertical className="w-4 h-4 text-gray-400" />
            </div>

            {/* PRIMARY: Applicant Identity */}
            <div className="flex items-start gap-3">
              <Avatar className="w-12 h-12 flex-shrink-0 ring-2 ring-gray-100">
                <AvatarImage src={application.applicantPhoto} />
                <AvatarFallback className="text-sm font-medium">
                  {application.applicantName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0 space-y-1">
                <h4 className="font-semibold text-sm truncate leading-snug">
                  {application.applicantName}
                </h4>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{application.age} years</span>
                  <span className="text-gray-300">•</span>
                  <span>{application.gender}</span>
                </div>
              </div>
              {application.rating && (
                <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-1 rounded-md border border-amber-200">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="text-xs font-semibold">
                    {application.rating}
                  </span>
                </div>
              )}
            </div>

            {/* SECONDARY: Role Information */}
            <div className="space-y-1.5 pt-2 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0"></div>
                <p className="text-xs font-medium text-gray-900 truncate">
                  {application.roleName}
                </p>
              </div>
              <p className="text-xs text-muted-foreground truncate pl-3.5">
                {application.projectTitle}
              </p>
            </div>

            {/* TERTIARY: Metadata */}
            <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-gray-400" />
                <span className="truncate">{application.location}</span>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                <span className="whitespace-nowrap">
                  {new Date(application.appliedDate).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                    },
                  )}
                </span>
              </div>
            </div>

            {/* ACTIONS: Clear Hierarchy */}
            <div className="flex gap-2 pt-3 border-t border-gray-100">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 px-3 text-xs font-medium hover:bg-gray-50"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreVertical className="w-3.5 h-3.5 mr-1.5" />
                    Actions
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-52 p-2" align="start">
                  <div className="space-y-0.5">
                    <button className="w-full text-left px-3 py-2.5 text-sm hover:bg-gray-100 rounded-md flex items-center gap-3 font-medium transition-colors">
                      <Eye className="w-4 h-4 text-gray-600" />
                      <span>View Details</span>
                    </button>
                    <button className="w-full text-left px-3 py-2.5 text-sm hover:bg-gray-100 rounded-md flex items-center gap-3 font-medium transition-colors">
                      <Calendar className="w-4 h-4 text-gray-600" />
                      <span>Schedule Audition</span>
                    </button>
                    <button className="w-full text-left px-3 py-2.5 text-sm hover:bg-gray-100 rounded-md flex items-center gap-3 font-medium transition-colors">
                      <Send className="w-4 h-4 text-gray-600" />
                      <span>Send Email</span>
                    </button>
                    <button className="w-full text-left px-3 py-2.5 text-sm hover:bg-gray-100 rounded-md flex items-center gap-3 font-medium transition-colors">
                      <MessageSquare className="w-4 h-4 text-gray-600" />
                      <span>Add Note</span>
                    </button>
                    <Separator className="my-1.5" />
                    <button className="w-full text-left px-3 py-2.5 text-sm hover:bg-red-50 text-red-600 rounded-md flex items-center gap-3 font-medium transition-colors">
                      <X className="w-4 h-4" />
                      <span>Reject Application</span>
                    </button>
                  </div>
                </PopoverContent>
              </Popover>
              <Select
                value={application.status}
                onValueChange={(value) =>
                  onMove(application.id, value as ApplicationStatus)
                }
              >
                <SelectTrigger
                  className="h-8 text-xs font-medium flex-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PIPELINE_STAGES.map((s) => (
                    <SelectItem key={s} value={s} className="text-sm">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Compact Application Card Component
interface CompactCardProps {
  application: Application;
  onSelect: (app: Application) => void;
  onMove: (id: string, newStatus: ApplicationStatus) => void;
  isSelected?: boolean;
  onToggleSelect?: (appId: string) => void;
}

function CompactApplicationCard({
  application,
  onSelect,
  onMove,
  isSelected,
  onToggleSelect,
}: CompactCardProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [{ isDragging }, drag, preview] = useDrag(() => ({
    type: ItemTypes.APPLICATION_CARD,
    item: { id: application.id, status: application.status },
    collect: (monitor) => ({
      isDragging: monitor.isDragging(),
    }),
  }));

  drag(ref);

  return (
    <div ref={ref} style={{ opacity: isDragging ? 0.5 : 1 }}>
      <Card
        className="cursor-move hover:shadow-md transition-all hover:scale-[1.01] bg-white group"
        onClick={() => onSelect(application)}
      >
        <CardContent className="p-4">
          <div className="space-y-3">
            {/* Drag Handle Indicator */}
            <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <GripVertical className="w-4 h-4 text-gray-400" />
            </div>

            {/* PRIMARY: Applicant Identity */}
            <div className="flex items-start gap-3">
              <Avatar className="w-12 h-12 flex-shrink-0 ring-2 ring-gray-100">
                <AvatarImage src={application.applicantPhoto} />
                <AvatarFallback className="text-sm font-medium">
                  {application.applicantName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0 space-y-1">
                <h4 className="font-semibold text-sm truncate leading-snug">
                  {application.applicantName}
                </h4>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{application.age} years</span>
                  <span className="text-gray-300">•</span>
                  <span>{application.gender}</span>
                </div>
              </div>
              {application.rating && (
                <div className="flex items-center gap-1 bg-amber-50 text-amber-700 px-2 py-1 rounded-md border border-amber-200">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span className="text-xs font-semibold">
                    {application.rating}
                  </span>
                </div>
              )}
            </div>

            {/* SECONDARY: Role Information */}
            <div className="space-y-1.5 pt-2 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0"></div>
                <p className="text-xs font-medium text-gray-900 truncate">
                  {application.roleName}
                </p>
              </div>
              <p className="text-xs text-muted-foreground truncate pl-3.5">
                {application.projectTitle}
              </p>
            </div>

            {/* TERTIARY: Metadata */}
            <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-gray-400" />
                <span className="truncate">{application.location}</span>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                <Clock className="w-3.5 h-3.5 text-gray-400" />
                <span className="whitespace-nowrap">
                  {new Date(application.appliedDate).toLocaleDateString(
                    "en-US",
                    {
                      month: "short",
                      day: "numeric",
                    },
                  )}
                </span>
              </div>
            </div>

            {/* ACTIONS: Clear Hierarchy */}
            <div className="flex gap-2 pt-3 border-t border-gray-100">
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 px-3 text-xs font-medium hover:bg-gray-50"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <MoreVertical className="w-3.5 h-3.5 mr-1.5" />
                    Actions
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-52 p-2" align="start">
                  <div className="space-y-0.5">
                    <button className="w-full text-left px-3 py-2.5 text-sm hover:bg-gray-100 rounded-md flex items-center gap-3 font-medium transition-colors">
                      <Eye className="w-4 h-4 text-gray-600" />
                      <span>View Details</span>
                    </button>
                    <button className="w-full text-left px-3 py-2.5 text-sm hover:bg-gray-100 rounded-md flex items-center gap-3 font-medium transition-colors">
                      <Calendar className="w-4 h-4 text-gray-600" />
                      <span>Schedule Audition</span>
                    </button>
                    <button className="w-full text-left px-3 py-2.5 text-sm hover:bg-gray-100 rounded-md flex items-center gap-3 font-medium transition-colors">
                      <Send className="w-4 h-4 text-gray-600" />
                      <span>Send Email</span>
                    </button>
                    <button className="w-full text-left px-3 py-2.5 text-sm hover:bg-gray-100 rounded-md flex items-center gap-3 font-medium transition-colors">
                      <MessageSquare className="w-4 h-4 text-gray-600" />
                      <span>Add Note</span>
                    </button>
                    <Separator className="my-1.5" />
                    <button className="w-full text-left px-3 py-2.5 text-sm hover:bg-red-50 text-red-600 rounded-md flex items-center gap-3 font-medium transition-colors">
                      <X className="w-4 h-4" />
                      <span>Reject Application</span>
                    </button>
                  </div>
                </PopoverContent>
              </Popover>
              <Select
                value={application.status}
                onValueChange={(value) =>
                  onMove(application.id, value as ApplicationStatus)
                }
              >
                <SelectTrigger
                  className="h-8 text-xs font-medium flex-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PIPELINE_STAGES.map((s) => (
                    <SelectItem key={s} value={s} className="text-sm">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Droppable Column Component
interface DroppableColumnProps {
  stage: ApplicationStatus;
  applications: Application[];
  onDrop: (id: string, newStatus: ApplicationStatus) => void;
  onSelect: (app: Application) => void;
  onMove: (id: string, newStatus: ApplicationStatus) => void;
}

function DroppableColumn({
  stage,
  applications,
  onDrop,
  onSelect,
  onMove,
}: DroppableColumnProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState<"date" | "rating" | "name" | "age">(
    "date",
  );
  const [viewMode, setViewMode] = useState<"compact" | "detailed">("detailed");
  const [quickFilter, setQuickFilter] = useState<
    "all" | "rated" | "young" | "experienced"
  >("all");
  const [selectedCards, setSelectedCards] = useState<string[]>([]);
  const [showColumnMenu, setShowColumnMenu] = useState(false);
  const [itemsToShow, setItemsToShow] = useState(10);

  const [{ isOver, canDrop }, drop] = useDrop(() => ({
    accept: ItemTypes.APPLICATION_CARD,
    drop: (item: DragItem) => {
      if (item.status !== stage) {
        onDrop(item.id, stage);
      }
    },
    canDrop: (item: DragItem) => item.status !== stage,
    collect: (monitor) => ({
      isOver: monitor.isOver(),
      canDrop: monitor.canDrop(),
    }),
  }));

  const searchFilteredApps = applications.filter(
    (app) =>
      app.applicantName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.roleName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.location.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  const quickFilteredApps = searchFilteredApps.filter((app) => {
    switch (quickFilter) {
      case "rated":
        return app.rating && app.rating >= 4;
      case "young":
        return app.age <= 25;
      case "experienced":
        return (
          app.experience.toLowerCase().includes("advanced") ||
          app.experience.toLowerCase().includes("expert")
        );
      default:
        return true;
    }
  });

  const sortedApps = [...quickFilteredApps].sort((a, b) => {
    switch (sortBy) {
      case "date":
        return (
          new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime()
        );
      case "rating":
        return (b.rating || 0) - (a.rating || 0);
      case "name":
        return a.applicantName.localeCompare(b.applicantName);
      case "age":
        return a.age - b.age;
      default:
        return 0;
    }
  });

  const displayedApps = sortedApps.slice(0, itemsToShow);
  const hasMore = sortedApps.length > itemsToShow;

  const toggleCardSelection = (appId: string) => {
    setSelectedCards((prev) =>
      prev.includes(appId)
        ? prev.filter((id) => id !== appId)
        : [...prev, appId],
    );
  };

  const selectAll = () => {
    setSelectedCards(displayedApps.map((app) => app.id));
  };

  const deselectAll = () => {
    setSelectedCards([]);
  };

  const bulkMoveSelected = (newStatus: ApplicationStatus) => {
    selectedCards.forEach((id) => onMove(id, newStatus));
    setSelectedCards([]);
  };

  const dropZoneClasses = `
    ${STAGE_COLORS[stage]} 
    border-2 
    ${isOver && canDrop ? "border-blue-500 bg-blue-100 scale-[1.02]" : ""}
    ${canDrop && !isOver ? "border-dashed border-blue-300" : ""}
    transition-all duration-200
  `;
  drop(ref);
  return (
    <div className="flex-shrink-0 w-[320px]" ref={ref}>
      <Card className={dropZoneClasses}>
        {/* Enhanced Column Header */}
        <CardHeader className="pb-2 pt-3 px-3 space-y-3">
          {/* Title Row */}
          <div className="flex items-center justify-between">
            <CardTitle className="text-xs font-semibold uppercase tracking-wide">
              {stage}
            </CardTitle>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="text-xs px-2 py-0.5">
                {sortedApps.length}
              </Badge>
              <Popover open={showColumnMenu} onOpenChange={setShowColumnMenu}>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                    <Sliders className="w-3.5 h-3.5" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-72 p-3" align="end">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-sm mb-3">
                        Column Options
                      </h4>

                      {/* Sort Options */}
                      <div className="space-y-2">
                        <Label className="text-xs">Sort By</Label>
                        <Select
                          value={sortBy}
                          onValueChange={(value: any) => setSortBy(value)}
                        >
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="date">Latest First</SelectItem>
                            <SelectItem value="rating">
                              Highest Rating
                            </SelectItem>
                            <SelectItem value="name">Name (A-Z)</SelectItem>
                            <SelectItem value="age">
                              Age (Low to High)
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* View Mode */}
                      <div className="space-y-2 mt-3">
                        <Label className="text-xs">View Mode</Label>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant={
                              viewMode === "compact" ? "default" : "outline"
                            }
                            onClick={() => setViewMode("compact")}
                            className="flex-1 h-8 text-xs"
                          >
                            Compact
                          </Button>
                          <Button
                            size="sm"
                            variant={
                              viewMode === "detailed" ? "default" : "outline"
                            }
                            onClick={() => setViewMode("detailed")}
                            className="flex-1 h-8 text-xs"
                          >
                            Detailed
                          </Button>
                        </div>
                      </div>

                      {/* Quick Filters */}
                      <div className="space-y-2 mt-3">
                        <Label className="text-xs">Quick Filter</Label>
                        <Select
                          value={quickFilter}
                          onValueChange={(value: any) => setQuickFilter(value)}
                        >
                          <SelectTrigger className="h-8 text-xs">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">
                              All Applications
                            </SelectItem>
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
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>

          {/* Search Bar */}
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

          {/* Bulk Actions Bar */}
          {selectedCards.length > 0 && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-blue-700">
                  {selectedCards.length} selected
                </span>
                <button
                  onClick={deselectAll}
                  className="text-xs text-blue-600 hover:text-blue-800"
                >
                  Clear
                </button>
              </div>
              <div className="flex gap-1.5">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-7 text-xs flex-1 bg-white"
                    >
                      <Send className="w-3 h-3 mr-1" />
                      Move To
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-48 p-2" align="start">
                    <div className="space-y-1">
                      {PIPELINE_STAGES.filter((s) => s !== stage).map((s) => (
                        <button
                          key={s}
                          onClick={() => bulkMoveSelected(s)}
                          className="w-full text-left px-3 py-2 text-xs hover:bg-gray-100 rounded-md"
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>
                <Button
                  size="sm"
                  variant="outline"
                  className="h-7 text-xs px-2 bg-white"
                >
                  <Mail className="w-3 h-3" />
                </Button>
              </div>
            </div>
          )}

          {/* Active Filters Info */}
          {(searchTerm || quickFilter !== "all" || sortBy !== "date") && (
            <div className="flex flex-wrap gap-1">
              {searchTerm && (
                <Badge
                  variant="outline"
                  className="text-[10px] px-1.5 py-0 h-5"
                >
                  Search: &qoute;{searchTerm}&quote;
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

        <CardContent className="px-2 pb-2">
          {/* Select All Checkbox */}
          {displayedApps.length > 0 && (
            <div className="flex items-center gap-2 px-2 pb-2">
              <Checkbox
                id={`select-all-${stage}`}
                checked={
                  selectedCards.length === displayedApps.length &&
                  displayedApps.length > 0
                }
                onCheckedChange={(checked) =>
                  checked ? selectAll() : deselectAll()
                }
              />
              <label
                htmlFor={`select-all-${stage}`}
                className="text-[10px] text-muted-foreground cursor-pointer"
              >
                Select all ({displayedApps.length})
              </label>
            </div>
          )}

          <ScrollArea className="h-[calc(100vh-520px)]">
            <div className="space-y-2 pr-2">
              {displayedApps.map((application) =>
                viewMode === "detailed" ? (
                  <DraggableApplicationCard
                    key={application.id}
                    application={application}
                    onSelect={onSelect}
                    onMove={onMove}
                    isSelected={selectedCards.includes(application.id)}
                    onToggleSelect={toggleCardSelection}
                  />
                ) : (
                  <CompactApplicationCard
                    key={application.id}
                    application={application}
                    onSelect={onSelect}
                    onMove={onMove}
                    isSelected={selectedCards.includes(application.id)}
                    onToggleSelect={toggleCardSelection}
                  />
                ),
              )}

              {displayedApps.length === 0 && applications.length > 0 && (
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

              {applications.length === 0 && (
                <div className="text-center py-8 text-xs text-muted-foreground">
                  {canDrop
                    ? "Drop cards here"
                    : "No applications in this stage"}
                </div>
              )}

              {/* Load More Button */}
              {hasMore && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setItemsToShow((prev) => prev + 10)}
                  className="w-full h-8 text-xs mt-2"
                >
                  <TrendingUp className="w-3 h-3 mr-1.5" />
                  Load More ({sortedApps.length - itemsToShow} remaining)
                </Button>
              )}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}

// Export wrapped with DnD Provider
export function AuditionPipeline({
  selectedAuditionId,
}: {
  selectedAuditionId?: string | null;
}) {
  return (
    <DndProvider backend={HTML5Backend}>
      <AuditionPipelineContent selectedAuditionId={selectedAuditionId} />
    </DndProvider>
  );
}

// Filter Types
type FilterType = "location" | "ageRange" | "gender" | "experience" | "rating";

interface ActiveFilter {
  id: string;
  type: FilterType;
  label: string;
  value: any;
}

interface FilterPreset {
  id: string;
  name: string;
  filters: ActiveFilter[];
}

function AuditionPipelineContent({
  selectedAuditionId,
}: {
  selectedAuditionId?: string | null;
}) {
  const dispatch = useAppDispatch();
  const { auditions, loading, error } = useAppSelector(
    (state) => state.audition,
  );

  const [applications, setApplications] = useState<Application[]>([]);
  const [selectedRole, setSelectedRole] = useState<string>(
    selectedAuditionId || "all",
  );
  const [selectedApplication, setSelectedApplication] =
    useState<Application | null>(null);

  // Advanced Filter States
  const [activeFilters, setActiveFilters] = useState<ActiveFilter[]>([]);
  const [filterPresets, setFilterPresets] = useState<FilterPreset[]>([]);
  const [showFilterBuilder, setShowFilterBuilder] = useState(false);
  const [newFilterType, setNewFilterType] = useState<FilterType>("location");

  // Filter Values
  const [locationFilter, setLocationFilter] = useState("");
  const [ageRangeMin, setAgeRangeMin] = useState("");
  const [ageRangeMax, setAgeRangeMax] = useState("");
  const [genderFilter, setGenderFilter] = useState("");
  const [experienceFilter, setExperienceFilter] = useState("");
  const [ratingFilter, setRatingFilter] = useState("");

  // Load auditions on mount
  useEffect(() => {
    // dispatch(fetchAuditions());
  }, [dispatch]);

  // Get available roles from auditions
  const roles = auditions.map((a: any) => ({
    id: a.id,
    name: a.roleName,
    project: a.projectTitle,
  }));

  // TODO: Fetch real applications from API based on selected role
  // For now, applications is empty until API integration
  useEffect(() => {
    if (selectedRole && selectedRole !== "all") {
      // Fetch applications for this role
      // const result = await ApplicationActionHandler.fetchApplications(selectedRole);
      // setApplications(result.data || []);
    } else {
      // Fetch all applications
      // const result = await ApplicationActionHandler.fetchApplications();
      // setApplications(result.data || []);
    }
  }, [selectedRole]);

  // Apply all filters
  const applyFilters = (apps: Application[]) => {
    let filtered = apps;

    // Role filter
    if (selectedRole !== "all") {
      filtered = filtered.filter((app) => app.roleName === selectedRole);
    }

    // Active custom filters
    activeFilters.forEach((filter) => {
      switch (filter.type) {
        case "location":
          filtered = filtered.filter((app) =>
            app.location.toLowerCase().includes(filter.value.toLowerCase()),
          );
          break;
        case "ageRange":
          filtered = filtered.filter(
            (app) => app.age >= filter.value.min && app.age <= filter.value.max,
          );
          break;
        case "gender":
          filtered = filtered.filter(
            (app) => app.gender.toLowerCase() === filter.value.toLowerCase(),
          );
          break;
        case "experience":
          filtered = filtered.filter((app) =>
            app.experience.toLowerCase().includes(filter.value.toLowerCase()),
          );
          break;
        case "rating":
          filtered = filtered.filter(
            (app) => app.rating && app.rating >= parseFloat(filter.value),
          );
          break;
      }
    });

    return filtered;
  };

  const filteredApplications = applyFilters(applications);

  const getApplicationsByStatus = (status: ApplicationStatus) => {
    return filteredApplications.filter((app) => app.status === status);
  };

  const moveApplication = (
    applicationId: string,
    newStatus: ApplicationStatus,
  ) => {
    setApplications((prev) =>
      prev.map((app) =>
        app.id === applicationId
          ? {
              ...app,
              status: newStatus,
              lastUpdated: new Date().toISOString().split("T")[0],
            }
          : app,
      ),
    );
    // TODO: Call API to update application status
    // await ApplicationActionHandler.updateApplicationStatus(applicationId, newStatus);
  };

  // Filter Management Functions
  const addFilter = () => {
    let filterValue: any;
    let filterLabel: string;

    switch (newFilterType) {
      case "location":
        if (!locationFilter) return;
        filterValue = locationFilter;
        filterLabel = `Location: ${locationFilter}`;
        break;
      case "ageRange":
        if (!ageRangeMin || !ageRangeMax) return;
        filterValue = {
          min: parseInt(ageRangeMin),
          max: parseInt(ageRangeMax),
        };
        filterLabel = `Age: ${ageRangeMin}-${ageRangeMax} yrs`;
        break;
      case "gender":
        if (!genderFilter) return;
        filterValue = genderFilter;
        filterLabel = `Gender: ${genderFilter}`;
        break;
      case "experience":
        if (!experienceFilter) return;
        filterValue = experienceFilter;
        filterLabel = `Experience: ${experienceFilter}`;
        break;
      case "rating":
        if (!ratingFilter) return;
        filterValue = ratingFilter;
        filterLabel = `Rating: ${ratingFilter}+ stars`;
        break;
      default:
        return;
    }

    const newFilter: ActiveFilter = {
      id: Date.now().toString(),
      type: newFilterType,
      label: filterLabel,
      value: filterValue,
    };

    setActiveFilters([...activeFilters, newFilter]);

    // Reset form
    setLocationFilter("");
    setAgeRangeMin("");
    setAgeRangeMax("");
    setGenderFilter("");
    setExperienceFilter("");
    setRatingFilter("");
    setShowFilterBuilder(false);
  };

  const removeFilter = (filterId: string) => {
    setActiveFilters(activeFilters.filter((f) => f.id !== filterId));
  };

  const clearAllFilters = () => {
    setActiveFilters([]);
    setSelectedRole("all");
  };

  const saveFilterPreset = () => {
    const presetName = prompt("Enter a name for this filter preset:");
    if (!presetName) return;

    const newPreset: FilterPreset = {
      id: Date.now().toString(),
      name: presetName,
      filters: [...activeFilters],
    };

    setFilterPresets([...filterPresets, newPreset]);
  };

  const loadFilterPreset = (presetId: string) => {
    const preset = filterPresets.find((p) => p.id === presetId);
    if (preset) {
      setActiveFilters([...preset.filters]);
    }
  };

  const deleteFilterPreset = (presetId: string) => {
    setFilterPresets(filterPresets.filter((p) => p.id !== presetId));
  };

  if (loading) {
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
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Audition Pipeline</h2>
          <p className="text-muted-foreground mt-1">
            Drag and drop applications to move between stages
          </p>
        </div>
        <Select value={selectedRole} onValueChange={setSelectedRole}>
          <SelectTrigger className="w-[300px]">
            <SelectValue placeholder="Select role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            {roles.map((role: any) => (
              <SelectItem key={role.id} value={role.id}>
                {role.name} - {role.project}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-6 gap-4">
        {PIPELINE_STAGES.map((stage) => {
          const count = getApplicationsByStatus(stage).length;
          return (
            <Card key={stage}>
              <CardHeader className="pb-3">
                <CardDescription className="text-xs">{stage}</CardDescription>
                <CardTitle className="text-2xl">{count}</CardTitle>
              </CardHeader>
            </Card>
          );
        })}
      </div>

      {/* Error State */}
      {error && (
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
      )}

      {/* Advanced Filter System */}
      <Card className="border-2 border-blue-100 bg-gradient-to-r from-blue-50/50 to-indigo-50/50">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                <Sliders className="w-5 h-5 text-white" />
              </div>
              <div>
                <CardTitle className="text-base">Advanced Filters</CardTitle>
                <CardDescription className="text-xs">
                  {filteredApplications.length} of {applications.length}{" "}
                  applications shown
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {filterPresets.length > 0 && (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" size="sm" className="gap-2">
                      <Save className="w-4 h-4" />
                      Presets ({filterPresets.length})
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-80">
                    <div className="space-y-3">
                      <h4 className="font-medium">Saved Filter Presets</h4>
                      <div className="space-y-2">
                        {filterPresets.map((preset) => (
                          <div
                            key={preset.id}
                            className="flex items-center justify-between p-2 border rounded-lg hover:bg-gray-50"
                          >
                            <button
                              onClick={() => loadFilterPreset(preset.id)}
                              className="flex-1 text-left text-sm font-medium"
                            >
                              {preset.name}
                              <div className="text-xs text-muted-foreground">
                                {preset.filters.length} filters
                              </div>
                            </button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteFilterPreset(preset.id)}
                              className="h-7 px-2"
                            >
                              <Trash className="w-3 h-3 text-red-500" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              )}
              {activeFilters.length > 0 && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={saveFilterPreset}
                    className="gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Save Preset
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearAllFilters}
                    className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <X className="w-4 h-4" />
                    Clear All
                  </Button>
                </>
              )}
              <Popover
                open={showFilterBuilder}
                onOpenChange={setShowFilterBuilder}
              >
                <PopoverTrigger asChild>
                  <Button
                    size="sm"
                    className="gap-2 bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4" />
                    Add Filter
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-96">
                  <div className="space-y-4">
                    <h4 className="font-medium">Add New Filter</h4>

                    <div className="space-y-2">
                      <Label>Filter Type</Label>
                      <Select
                        value={newFilterType}
                        onValueChange={(value) =>
                          setNewFilterType(value as FilterType)
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="location">Location</SelectItem>
                          <SelectItem value="ageRange">Age Range</SelectItem>
                          <SelectItem value="gender">Gender</SelectItem>
                          <SelectItem value="experience">
                            Experience Level
                          </SelectItem>
                          <SelectItem value="rating">Minimum Rating</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Dynamic Filter Inputs */}
                    {newFilterType === "location" && (
                      <div className="space-y-2">
                        <Label>Location</Label>
                        <Input
                          placeholder="e.g., Mumbai, Delhi"
                          value={locationFilter}
                          onChange={(e) => setLocationFilter(e.target.value)}
                        />
                      </div>
                    )}

                    {newFilterType === "ageRange" && (
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <Label>Min Age</Label>
                          <Input
                            type="number"
                            placeholder="18"
                            value={ageRangeMin}
                            onChange={(e) => setAgeRangeMin(e.target.value)}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Max Age</Label>
                          <Input
                            type="number"
                            placeholder="35"
                            value={ageRangeMax}
                            onChange={(e) => setAgeRangeMax(e.target.value)}
                          />
                        </div>
                      </div>
                    )}

                    {newFilterType === "gender" && (
                      <div className="space-y-2">
                        <Label>Gender</Label>
                        <Select
                          value={genderFilter}
                          onValueChange={setGenderFilter}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select gender" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {newFilterType === "experience" && (
                      <div className="space-y-2">
                        <Label>Experience Level</Label>
                        <Select
                          value={experienceFilter}
                          onValueChange={setExperienceFilter}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select experience" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Beginner">Beginner</SelectItem>
                            <SelectItem value="Intermediate">
                              Intermediate
                            </SelectItem>
                            <SelectItem value="Advanced">Advanced</SelectItem>
                            <SelectItem value="Expert">Expert</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {newFilterType === "rating" && (
                      <div className="space-y-2">
                        <Label>Minimum Rating</Label>
                        <Select
                          value={ratingFilter}
                          onValueChange={setRatingFilter}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select rating" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="3">3+ Stars</SelectItem>
                            <SelectItem value="3.5">3.5+ Stars</SelectItem>
                            <SelectItem value="4">4+ Stars</SelectItem>
                            <SelectItem value="4.5">4.5+ Stars</SelectItem>
                            <SelectItem value="5">5 Stars</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    <div className="flex gap-2 pt-2">
                      <Button onClick={addFilter} className="flex-1">
                        Apply Filter
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => setShowFilterBuilder(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </CardHeader>

        {/* Active Filter Chips */}
        {activeFilters.length > 0 && (
          <CardContent className="pt-0">
            <div className="flex flex-wrap gap-2">
              {activeFilters.map((filter) => (
                <Badge
                  key={filter.id}
                  variant="secondary"
                  className="px-3 py-1.5 bg-white border-2 border-blue-200 text-blue-700 hover:bg-blue-50 group"
                >
                  <Filter className="w-3 h-3 mr-1.5" />
                  {filter.label}
                  <button
                    onClick={() => removeFilter(filter.id)}
                    className="ml-2 hover:text-red-600"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </Badge>
              ))}
            </div>
          </CardContent>
        )}
      </Card>

      {/* Pipeline Board */}
      <div className="flex gap-3 overflow-x-auto pb-4">
        {PIPELINE_STAGES.map((stage) => {
          const stageApplications = getApplicationsByStatus(stage);
          return (
            <DroppableColumn
              key={stage}
              stage={stage}
              applications={stageApplications}
              onDrop={moveApplication}
              onSelect={setSelectedApplication}
              onMove={moveApplication}
            />
          );
        })}
      </div>

      {/* Application Detail Modal */}
      {selectedApplication && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedApplication(null)}
        >
          <Card
            className="max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-4">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={selectedApplication.applicantPhoto} />
                    <AvatarFallback>
                      {selectedApplication.applicantName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <CardTitle>{selectedApplication.applicantName}</CardTitle>
                    <CardDescription>
                      {selectedApplication.roleName} •{" "}
                      {selectedApplication.projectTitle}
                    </CardDescription>
                  </div>
                </div>
                <Badge>{selectedApplication.status}</Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Personal Info */}
              <div>
                <h4 className="font-semibold mb-3">Personal Information</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-muted-foreground" />
                    <span>{selectedApplication.applicantEmail}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-muted-foreground" />
                    <span>{selectedApplication.applicantPhone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-muted-foreground" />
                    <span>{selectedApplication.location}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Age:</span>{" "}
                    {selectedApplication.age} years
                  </div>
                  <div>
                    <span className="text-muted-foreground">Gender:</span>{" "}
                    {selectedApplication.gender}
                  </div>
                  <div>
                    <span className="text-muted-foreground">Experience:</span>{" "}
                    {selectedApplication.experience}
                  </div>
                </div>
              </div>

              {/* Cover Letter */}
              <div>
                <h4 className="font-semibold mb-3">Cover Letter</h4>
                <p className="text-sm text-muted-foreground">
                  {selectedApplication.coverLetter}
                </p>
              </div>

              {/* Links */}
              <div>
                <h4 className="font-semibold mb-3">Portfolio & Materials</h4>
                <div className="space-y-2">
                  {selectedApplication.portfolioLink && (
                    <a
                      href={selectedApplication.portfolioLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                    >
                      <ExternalLink className="w-4 h-4" />
                      View Portfolio
                    </a>
                  )}
                  {selectedApplication.videoLink && (
                    <a
                      href={selectedApplication.videoLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                    >
                      <Video className="w-4 h-4" />
                      Watch Showreel
                    </a>
                  )}
                  {selectedApplication.resume && (
                    <a
                      href={selectedApplication.resume}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-sm text-blue-600 hover:underline"
                    >
                      <FileText className="w-4 h-4" />
                      Download Resume
                    </a>
                  )}
                </div>
              </div>

              {/* Application Timeline */}
              <div>
                <h4 className="font-semibold mb-3">Timeline</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Applied:</span>
                    <span>
                      {new Date(
                        selectedApplication.appliedDate,
                      ).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Last Updated:</span>
                    <span>
                      {new Date(
                        selectedApplication.lastUpdated,
                      ).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-4 border-t">
                <Select
                  value={selectedApplication.status}
                  onValueChange={(value) => {
                    moveApplication(
                      selectedApplication.id,
                      value as ApplicationStatus,
                    );
                    setSelectedApplication((prev) =>
                      prev
                        ? { ...prev, status: value as ApplicationStatus }
                        : null,
                    );
                  }}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {PIPELINE_STAGES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={() => setSelectedApplication(null)}>
                  Close
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
