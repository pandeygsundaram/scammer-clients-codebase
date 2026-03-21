"use client";

import React, { useState, useEffect } from "react";
import {
  Plus,
  Search,
  LayoutGrid,
  List,
  MapPin,
  Users,
  IndianRupee,
  Clock,
  MoreHorizontal,
  X,
  Mic2,
  Video,
  Monitor,
  Filter,
  ArrowUpDown,
  Eye,
  Pencil,
  Trash2,
  Star,
  TrendingUp,
  CalendarClock,
  Activity,
  BarChart3,
  Settings,
  Copy,
  Archive,
  CalendarCheck,
  CircleDot,
  Wrench,
  BookOpen,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
  TooltipProvider,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { AddStudioPanel } from "./AddStudioPanel";
import { StudioBookingsPanel } from "./StudioBookingsPanel";
import { StudioResearchPanel } from "./StudioResearchPanel";
import { addStudio, getStudiosListAgency } from "@/lib/api/rental/studio";

// ── Types ──────────────────────────────────────────────────

type StudioType = "Audio" | "Video" | "VFX & CG";
type StudioStatus = "Available" | "Booked" | "Maintenance";
const mapToStudioType: Record<string, StudioType> = {
  audio_studio: "Audio",
  video_studio: "Video",
  vfx_studio: "VFX & CG",
};

interface Studio {
  id: string;
  name: string;
  type: StudioType;
  status: StudioStatus;
  location: string;
  capacity: number;
  ratePerHour: string;
  rating: number;
  description: string;
  image: string;
  amenities: string[];
  // Agency-specific fields
  utilization: number; // percentage 0-100
  monthlyRevenue: string;
  totalBookings: number;
  nextBooking: string | null; // date string or null
  lastMaintenance: string; // date string
}

// ── Mock Data ──────────────────────────────────────────────

const initialStudios: Studio[] = [
  {
    id: "STD-001",
    name: "Harmony Sound Lab",
    type: "Audio",
    status: "Available",
    location: "Andheri West, Mumbai",
    capacity: 12,
    ratePerHour: "₹3,500",
    rating: 4.8,
    description:
      "Fully soundproofed audio recording studio with 5.1 surround mixing, Dolby Atmos support and premium vocal booths.",
    image:
      "https://images.unsplash.com/photo-1769509068789-f242b5a6fc47?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBhdWRpbyUyMHJlY29yZGluZyUyMHN0dWRpb3xlbnwxfHx8fDE3NzA0OTkxNzJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    amenities: ["Dolby Atmos", "Vocal Booth", "5.1 Surround"],
    // Agency-specific fields
    utilization: 75,
    monthlyRevenue: "₹26,250",
    totalBookings: 10,
    nextBooking: "2023-10-15",
    lastMaintenance: "2023-09-20",
  },
  {
    id: "STD-002",
    name: "CineStage Alpha",
    type: "Video",
    status: "Booked",
    location: "Film City, Goregaon",
    capacity: 80,
    ratePerHour: "₹15,000",
    rating: 4.9,
    description:
      "3,200 sq.ft. video production studio with cyclorama wall, LED panels, and integrated control room.",
    image:
      "https://images.unsplash.com/photo-1655195215472-c2d66f170e10?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaWxtJTIwdmlkZW8lMjBwcm9kdWN0aW9uJTIwc3R1ZGlvfGVufDF8fHx8MTc3MDQ5OTE3Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    amenities: ["Cyclorama Wall", "LED Panels", "Control Room"],
    // Agency-specific fields
    utilization: 85,
    monthlyRevenue: "₹127,500",
    totalBookings: 15,
    nextBooking: "2023-10-20",
    lastMaintenance: "2023-09-25",
  },
  {
    id: "STD-003",
    name: "PixelForge Studio",
    type: "VFX & CG",
    status: "Available",
    location: "Powai, Mumbai",
    capacity: 25,
    ratePerHour: "₹8,000",
    rating: 4.7,
    description:
      "High-end VFX & CG workstation cluster with render farm, motion capture space, and Nuke/Houdini licenses.",
    image:
      "https://images.unsplash.com/photo-1760008486655-920728c9ae67?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHwzRCUyMHJlbmRlcmluZyUyMHZpc3VhbCUyMGVmZmVjdHMlMjB3b3Jrc3BhY2V8ZW58MXx8fHwxNzcwNDk5MTc2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    amenities: ["Render Farm", "Mo-Cap Stage", "Nuke/Houdini"],
    // Agency-specific fields
    utilization: 60,
    monthlyRevenue: "₹48,000",
    totalBookings: 8,
    nextBooking: "2023-10-10",
    lastMaintenance: "2023-09-15",
  },
  {
    id: "STD-004",
    name: "Echo Room Studios",
    type: "Audio",
    status: "Maintenance",
    location: "Bandra East, Mumbai",
    capacity: 8,
    ratePerHour: "₹2,200",
    rating: 4.5,
    description:
      "Intimate Foley and ADR recording room with whisper-quiet HVAC and calibrated monitoring system.",
    image:
      "https://images.unsplash.com/photo-1758336716950-370f54b7a43f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzb3VuZCUyMG1peGluZyUyMHJlY29yZGluZyUyMHJvb218ZW58MXx8fHwxNzcwNDk5MTczfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    amenities: ["Foley Pit", "ADR Booth", "Calibrated Monitors"],
    // Agency-specific fields
    utilization: 0,
    monthlyRevenue: "₹0",
    totalBookings: 0,
    nextBooking: null,
    lastMaintenance: "2023-09-30",
  },
  {
    id: "STD-005",
    name: "GreenBox Studio 9",
    type: "Video",
    status: "Available",
    location: "Chandivali, Mumbai",
    capacity: 50,
    ratePerHour: "₹10,500",
    rating: 4.6,
    description:
      "Dedicated chroma-key studio with infinity green screen, motorized lighting grids, and production office.",
    image:
      "https://images.unsplash.com/photo-1655199153917-5f909ea93e99?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncmVlbiUyMHNjcmVlbiUyMGZpbG0lMjBzdHVkaW98ZW58MXx8fHwxNzcwNDk5MTczfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    amenities: ["Green Screen", "Motorized Grid", "Production Office"],
    // Agency-specific fields
    utilization: 55,
    monthlyRevenue: "₹57,750",
    totalBookings: 12,
    nextBooking: "2023-10-18",
    lastMaintenance: "2023-09-22",
  },
  {
    id: "STD-006",
    name: "Vox Audio Suite",
    type: "Audio",
    status: "Available",
    location: "Juhu, Mumbai",
    capacity: 6,
    ratePerHour: "₹4,000",
    rating: 4.9,
    description:
      "Premium podcast and voiceover studio with acoustically treated rooms and broadcast-grade equipment.",
    image:
      "https://images.unsplash.com/photo-1650513737281-882e597ee5e5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb2RjYXN0JTIwc3R1ZGlvJTIwbWljcm9waG9uZXxlbnwxfHx8fDE3NzA0OTkxNzZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    amenities: ["VO Booth", "Broadcast Gear", "Podcast Setup"],
    // Agency-specific fields
    utilization: 90,
    monthlyRevenue: "₹36,000",
    totalBookings: 18,
    nextBooking: "2023-10-25",
    lastMaintenance: "2023-09-30",
  },
];

// ── Helpers ────────────────────────────────────────────────

const typeConfig: Record<
  StudioType,
  { icon: typeof Mic2; color: string; bg: string; border: string }
> = {
  Audio: {
    icon: Mic2,
    color: "text-violet-600",
    bg: "bg-violet-50",
    border: "border-violet-200/60",
  },
  Video: {
    icon: Video,
    color: "text-sky-600",
    bg: "bg-sky-50",
    border: "border-sky-200/60",
  },
  "VFX & CG": {
    icon: Monitor,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200/60",
  },
};

const statusConfig: Record<StudioStatus, { className: string; dot: string }> = {
  Available: {
    className:
      "bg-emerald-50 text-emerald-700 border-emerald-200/60 hover:bg-emerald-50",
    dot: "bg-emerald-500",
  },
  Booked: {
    className: "bg-sky-50 text-sky-700 border-sky-200/60 hover:bg-sky-50",
    dot: "bg-sky-500",
  },
  Maintenance: {
    className:
      "bg-amber-50 text-amber-700 border-amber-200/60 hover:bg-amber-50",
    dot: "bg-amber-500",
  },
};

// ── Studio Card (Grid) ─────────────────────────────────────

function StudioGridCard({
  studio,
  onDelete,
  onDuplicate,
  onStatusChange,
  onViewBookings,
}: {
  studio: Studio;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onStatusChange: (id: string, status: StudioStatus) => void;
  onViewBookings: (studio: Studio) => void;
}) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);
  const mappedType = mapToStudioType[studio.type];

  const typeConf = mappedType ? typeConfig[mappedType] : null;
  const TypeIcon = typeConf?.icon;
  const statusConf = statusConfig[studio.status];

  const utilization = studio.utilization ?? 0;
  const utilizationColor =
    utilization >= 75
      ? "text-emerald-600"
      : utilization >= 40
        ? "text-amber-600"
        : "text-zinc-400";
  const utilizationBg =
    utilization >= 75
      ? "bg-emerald-500"
      : utilization >= 40
        ? "bg-amber-500"
        : "bg-zinc-300";

  return (
    <Card className="rounded-xl border-zinc-200/80 overflow-hidden hover:shadow-md transition-all duration-200 group">
      {/* Image — clean, no overlays */}
      <div className="relative h-[130px] overflow-hidden">
        <img
          src={studio.image}
          alt={studio.name}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      {/* Card Body */}
      <CardContent className="p-3.5">
        {/* Header: Name, ID, Badges */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h3 className="text-[14px] font-semibold text-zinc-900 truncate leading-tight">
                {studio.name}
              </h3>
              <span className="text-[9px] font-mono text-zinc-400 shrink-0">
                {studio.id}
              </span>
            </div>
            <div className="flex items-center gap-1 mt-0.5 text-[11px] text-zinc-500">
              <MapPin className="h-2.5 w-2.5 shrink-0" />
              <span className="truncate">{studio.location}</span>
            </div>
          </div>
        </div>

        {/* Badges Row */}
        <div className="flex items-center gap-1.5 mt-2">
          <Badge
            variant="outline"
            className={cn(
              "text-[9px] px-1.5 py-0 font-medium shrink-0",
              typeConf?.bg,
              typeConf?.color,
              typeConf?.border,
            )}
          >
            {TypeIcon && <TypeIcon className="h-2.5 w-2.5 mr-0.5" />}
            {studio?.type}
          </Badge>
          <Badge
            variant="outline"
            className={cn(
              "text-[9px] px-1.5 py-0 font-medium",
              statusConf?.className,
            )}
          >
            <span
              className={cn(
                "h-1.5 w-1.5 rounded-full mr-1 shrink-0",
                statusConf?.dot,
              )}
            />
            {studio?.status}
          </Badge>
        </div>

        <Separator className="my-3" />

        {/* KPI Row */}
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-2.5 py-2 text-center">
            <div className="flex items-center justify-center gap-1 mb-0.5">
              <Activity className={cn("h-3 w-3", utilizationColor)} />
            </div>
            <p className={cn("text-[14px] font-semibold", utilizationColor)}>
              {utilization}%
            </p>
            <p className="text-[9px] text-zinc-400 mt-0.5">Utilization</p>
          </div>
          <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-2.5 py-2 text-center">
            <div className="flex items-center justify-center gap-1 mb-0.5">
              <IndianRupee className="h-3 w-3 text-[#007FFF]" />
            </div>
            <p className="text-[14px] font-semibold text-zinc-800">
              {(studio?.monthlyRevenue || "₹0").replace("₹", "")}
            </p>
            <p className="text-[9px] text-zinc-400 mt-0.5">Mon. Rev.</p>
          </div>
          <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-2.5 py-2 text-center">
            <div className="flex items-center justify-center gap-1 mb-0.5">
              <BarChart3 className="h-3 w-3 text-violet-500" />
            </div>
            <p className="text-[14px] font-semibold text-zinc-800">
              {studio?.totalBookings ?? 0}
            </p>
            <p className="text-[9px] text-zinc-400 mt-0.5">Bookings</p>
          </div>
        </div>

        {/* Utilization Bar */}
        <div className="mt-3">
          <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                utilizationBg,
              )}
              style={{ width: `${utilization}%` }}
            />
          </div>
        </div>

        <Separator className="my-3" />

        {/* Details Row */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
              <Clock className="h-3 w-3 text-zinc-400" />
              <span>Rate</span>
            </div>
            <span className="text-[12px] font-semibold text-zinc-800">
              {studio?.ratePerHour}/hr
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
              <Users className="h-3 w-3 text-zinc-400" />
              <span>Capacity</span>
            </div>
            <span className="text-[12px] font-semibold text-zinc-800">
              {studio.capacity} pax
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
              <CalendarClock className="h-3 w-3 text-zinc-400" />
              <span>Next Booking</span>
            </div>
            <span
              className={cn(
                "text-[12px] font-medium",
                studio.nextBooking ? "text-zinc-800" : "text-zinc-400",
              )}
            >
              {studio.nextBooking || "—"}
            </span>
          </div>
        </div>

        <Separator className="my-3" />

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="flex-1 h-7 text-[11px] gap-1 rounded-lg"
          >
            <Eye className="h-3 w-3" />
            View
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 h-7 text-[11px] gap-1 rounded-lg"
          >
            <Pencil className="h-3 w-3" />
            Edit
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
                <MoreHorizontal className="h-3.5 w-3.5 text-zinc-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[200px]">
              <DropdownMenuLabel className="text-[11px] text-zinc-400 font-medium px-2 py-1.5">
                Actions — {studio.name}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  className="text-[12px] gap-2 cursor-pointer"
                  onClick={() => {
                    navigator.clipboard.writeText(studio.id);
                    toast.success("Studio ID copied", {
                      description: `${studio.id} copied to clipboard`,
                    });
                  }}
                >
                  <Copy className="h-3.5 w-3.5 text-zinc-500" />
                  Copy Studio ID
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-[12px] gap-2 cursor-pointer"
                  onClick={() => {
                    onDuplicate(studio.id);
                    toast.success("Studio duplicated", {
                      description: `"${studio.name}" has been cloned`,
                    });
                  }}
                >
                  <BookOpen className="h-3.5 w-3.5 text-zinc-500" />
                  Duplicate Studio
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuSub>
                <DropdownMenuSubTrigger className="text-[12px] gap-2 cursor-pointer">
                  <CircleDot className="h-3.5 w-3.5 text-zinc-500" />
                  Change Status
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="min-w-[160px]">
                  <DropdownMenuItem
                    className="text-[12px] gap-2 cursor-pointer"
                    disabled={studio.status === "Available"}
                    onClick={() => {
                      onStatusChange(studio.id, "Available");
                      toast.success("Status updated", {
                        description: `"${studio.name}" is now Available`,
                      });
                    }}
                  >
                    <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                    Available
                    {studio.status === "Available" && (
                      <span className="ml-auto text-[10px] text-zinc-400">
                        Current
                      </span>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-[12px] gap-2 cursor-pointer"
                    disabled={studio.status === "Booked"}
                    onClick={() => {
                      onStatusChange(studio.id, "Booked");
                      toast.success("Status updated", {
                        description: `"${studio.name}" is now Booked`,
                      });
                    }}
                  >
                    <span className="h-2 w-2 rounded-full bg-sky-500 shrink-0" />
                    Booked
                    {studio.status === "Booked" && (
                      <span className="ml-auto text-[10px] text-zinc-400">
                        Current
                      </span>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-[12px] gap-2 cursor-pointer"
                    disabled={studio.status === "Maintenance"}
                    onClick={() => {
                      onStatusChange(studio.id, "Maintenance");
                      toast.info("Status updated", {
                        description: `"${studio.name}" is now under Maintenance`,
                      });
                    }}
                  >
                    <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
                    Maintenance
                    {studio.status === "Maintenance" && (
                      <span className="ml-auto text-[10px] text-zinc-400">
                        Current
                      </span>
                    )}
                  </DropdownMenuItem>
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-[12px] gap-2 cursor-pointer"
                onClick={() => onViewBookings(studio)}
              >
                <CalendarCheck className="h-3.5 w-3.5 text-zinc-500" />
                View Bookings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="text-[12px] gap-2 cursor-pointer text-amber-600 focus:text-amber-600"
                onClick={() => setArchiveDialogOpen(true)}
              >
                <Archive className="h-3.5 w-3.5" />
                Archive Studio
              </DropdownMenuItem>
              <DropdownMenuItem
                className="text-[12px] gap-2 cursor-pointer text-red-600 focus:text-red-600"
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Studio
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent className="max-w-[400px]">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-[16px]">
                Delete "{studio.name}"?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-[13px]">
                This will permanently remove{" "}
                <span className="font-medium text-zinc-700">{studio.name}</span>{" "}
                ({studio.id}) from your inventory, including all booking history
                and analytics data. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="text-[12px] h-8">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                className="text-[12px] h-8 bg-red-600 hover:bg-red-700 text-white"
                onClick={() => {
                  onDelete(studio.id);
                  toast.success("Studio deleted", {
                    description: `"${studio.name}" has been removed from inventory`,
                  });
                }}
              >
                Delete Studio
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Archive Confirmation Dialog */}
        <AlertDialog
          open={archiveDialogOpen}
          onOpenChange={setArchiveDialogOpen}
        >
          <AlertDialogContent className="max-w-[400px]">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-[16px]">
                Archive "{studio.name}"?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-[13px]">
                Archiving will hide{" "}
                <span className="font-medium text-zinc-700">{studio.name}</span>{" "}
                from the active inventory and pause all incoming bookings. You
                can restore it anytime from the archived list.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="text-[12px] h-8">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                className="text-[12px] h-8 bg-amber-600 hover:bg-amber-700 text-white"
                onClick={() => {
                  onDelete(studio.id);
                  toast.success("Studio archived", {
                    description: `"${studio.name}" has been moved to archives`,
                  });
                }}
              >
                Archive Studio
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}

// ── Studio Row (List) ──────────────────────────────────────

function StudioListRow({
  studio,
  onDelete,
  onDuplicate,
  onStatusChange,
  onViewBookings,
}: {
  studio: Studio;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onStatusChange: (id: string, status: StudioStatus) => void;
  onViewBookings: (studio: Studio) => void;
}) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);
  const mappedType = mapToStudioType[studio.type];

  const typeConf = mappedType ? typeConfig[mappedType] : null;
  const TypeIcon = typeConf?.icon;
  const statusConf = statusConfig[studio.status];

  const utilization = studio.utilization ?? 0;
  const utilizationColor =
    utilization >= 75
      ? "text-emerald-600"
      : utilization >= 40
        ? "text-amber-600"
        : "text-zinc-400";
  const utilizationBg =
    utilization >= 75
      ? "bg-emerald-500"
      : utilization >= 40
        ? "bg-amber-500"
        : "bg-zinc-300";

  return (
    <Card className="rounded-xl border-zinc-200/80 hover:shadow-sm transition-all duration-200 group">
      <CardContent className="p-0">
        <div className="flex items-center gap-4 p-3">
          {/* Image */}
          <div className="h-16 w-24 rounded-lg overflow-hidden shrink-0 relative">
            <img
              src={studio.image}
              alt={studio.name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/10" />
            <span className="absolute bottom-1 left-1 text-[8px] font-mono text-white/80 bg-black/40 backdrop-blur-sm rounded px-1 py-0.5">
              {studio.id}
            </span>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-[14px] font-semibold text-zinc-900 truncate">
                {studio.name}
              </h3>
              <Badge
                variant="outline"
                className={cn(
                  "text-[10px] px-1.5 py-0 font-medium shrink-0",
                  typeConf?.bg,
                  typeConf?.color,
                  typeConf?.border,
                )}
              >
                {TypeIcon && <TypeIcon className="h-2.5 w-2.5 mr-1" />}
                {studio.type}
              </Badge>
            </div>
            <div className="flex items-center gap-1 mt-0.5 text-[12px] text-zinc-500">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{studio.location}</span>
            </div>
          </div>

          {/* Agency Meta */}
          <div className="hidden md:flex items-center gap-5 shrink-0">
            <div className="text-center">
              <p className="text-[11px] text-zinc-400">Utilization</p>
              <p className={cn("text-[13px] font-semibold", utilizationColor)}>
                {utilization}%
              </p>
            </div>
            <div className="text-center">
              <p className="text-[11px] text-zinc-400">Revenue</p>
              <p className="text-[13px] font-semibold text-zinc-800">
                {studio.monthlyRevenue || "₹0"}
              </p>
            </div>
            <div className="text-center">
              <p className="text-[11px] text-zinc-400">Bookings</p>
              <p className="text-[13px] font-semibold text-zinc-800">
                {studio.totalBookings ?? 0}
              </p>
            </div>
            <div className="text-center">
              <p className="text-[11px] text-zinc-400">Rate/hr</p>
              <p className="text-[13px] font-semibold text-zinc-800">
                {studio.ratePerHour}
              </p>
            </div>
          </div>

          {/* Status + Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <Badge
              variant="outline"
              className={cn(
                "text-[10px] px-2 py-0.5 font-medium",
                statusConf?.className,
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full mr-1.5 shrink-0",
                  statusConf?.dot,
                )}
              />
              {studio.status}
            </Badge>
            <div className="hidden sm:flex items-center gap-1">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-7 w-7">
                      <Eye className="h-3.5 w-3.5 text-zinc-400" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>View</p>
                  </TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-7 w-7">
                      <Pencil className="h-3.5 w-3.5 text-zinc-400" />
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Edit</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-7 w-7">
                    <MoreHorizontal className="h-3.5 w-3.5 text-zinc-400" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-[200px]">
                  <DropdownMenuLabel className="text-[11px] text-zinc-400 font-medium px-2 py-1.5">
                    Actions — {studio.name}
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      className="text-[12px] gap-2 cursor-pointer"
                      onClick={() => {
                        navigator.clipboard.writeText(studio.id);
                        toast.success("Studio ID copied", {
                          description: `${studio.id} copied to clipboard`,
                        });
                      }}
                    >
                      <Copy className="h-3.5 w-3.5 text-zinc-500" />
                      Copy Studio ID
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      className="text-[12px] gap-2 cursor-pointer"
                      onClick={() => {
                        onDuplicate(studio.id);
                        toast.success("Studio duplicated", {
                          description: `"${studio.name}" has been cloned`,
                        });
                      }}
                    >
                      <BookOpen className="h-3.5 w-3.5 text-zinc-500" />
                      Duplicate Studio
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuSub>
                    <DropdownMenuSubTrigger className="text-[12px] gap-2 cursor-pointer">
                      <CircleDot className="h-3.5 w-3.5 text-zinc-500" />
                      Change Status
                    </DropdownMenuSubTrigger>
                    <DropdownMenuSubContent className="min-w-[160px]">
                      <DropdownMenuItem
                        className="text-[12px] gap-2 cursor-pointer"
                        disabled={studio.status === "Available"}
                        onClick={() => {
                          onStatusChange(studio.id, "Available");
                          toast.success("Status updated", {
                            description: `"${studio.name}" is now Available`,
                          });
                        }}
                      >
                        <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                        Available
                        {studio.status === "Available" && (
                          <span className="ml-auto text-[10px] text-zinc-400">
                            Current
                          </span>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-[12px] gap-2 cursor-pointer"
                        disabled={studio.status === "Booked"}
                        onClick={() => {
                          onStatusChange(studio.id, "Booked");
                          toast.success("Status updated", {
                            description: `"${studio.name}" is now Booked`,
                          });
                        }}
                      >
                        <span className="h-2 w-2 rounded-full bg-sky-500 shrink-0" />
                        Booked
                        {studio.status === "Booked" && (
                          <span className="ml-auto text-[10px] text-zinc-400">
                            Current
                          </span>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-[12px] gap-2 cursor-pointer"
                        disabled={studio.status === "Maintenance"}
                        onClick={() => {
                          onStatusChange(studio.id, "Maintenance");
                          toast.info("Status updated", {
                            description: `"${studio.name}" is now under Maintenance`,
                          });
                        }}
                      >
                        <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
                        Maintenance
                        {studio.status === "Maintenance" && (
                          <span className="ml-auto text-[10px] text-zinc-400">
                            Current
                          </span>
                        )}
                      </DropdownMenuItem>
                    </DropdownMenuSubContent>
                  </DropdownMenuSub>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-[12px] gap-2 cursor-pointer"
                    onClick={() => onViewBookings(studio)}
                  >
                    <CalendarCheck className="h-3.5 w-3.5 text-zinc-500" />
                    View Bookings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    className="text-[12px] gap-2 cursor-pointer text-amber-600 focus:text-amber-600"
                    onClick={() => setArchiveDialogOpen(true)}
                  >
                    <Archive className="h-3.5 w-3.5" />
                    Archive Studio
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="text-[12px] gap-2 cursor-pointer text-red-600 focus:text-red-600"
                    onClick={() => setDeleteDialogOpen(true)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Studio
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent className="max-w-[400px]">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-[16px]">
                Delete "{studio.name}"?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-[13px]">
                This will permanently remove{" "}
                <span className="font-medium text-zinc-700">{studio.name}</span>{" "}
                ({studio.id}) from your inventory, including all booking history
                and analytics data. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="text-[12px] h-8">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                className="text-[12px] h-8 bg-red-600 hover:bg-red-700 text-white"
                onClick={() => {
                  onDelete(studio.id);
                  toast.success("Studio deleted", {
                    description: `"${studio.name}" has been removed from inventory`,
                  });
                }}
              >
                Delete Studio
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* Archive Confirmation Dialog */}
        <AlertDialog
          open={archiveDialogOpen}
          onOpenChange={setArchiveDialogOpen}
        >
          <AlertDialogContent className="max-w-[400px]">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-[16px]">
                Archive "{studio.name}"?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-[13px]">
                Archiving will hide{" "}
                <span className="font-medium text-zinc-700">{studio.name}</span>{" "}
                from the active inventory and pause all incoming bookings. You
                can restore it anytime from the archived list.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="text-[12px] h-8">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                className="text-[12px] h-8 bg-amber-600 hover:bg-amber-700 text-white"
                onClick={() => {
                  onDelete(studio.id);
                  toast.success("Studio archived", {
                    description: `"${studio.name}" has been moved to archives`,
                  });
                }}
              >
                Archive Studio
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </CardContent>
    </Card>
  );
}

// ── Main Component ─────────────────────────────────────────

export function StudiosView() {
  const [studios, setStudios] = useState<Studio[]>(initialStudios);
  const [viewMode, setViewMode] = useState<"grid" | "list">(() => {
    try {
      const saved = sessionStorage.getItem("sv_viewMode");
      return saved === "grid" || saved === "list" ? saved : "grid";
    } catch {
      return "grid";
    }
  });
  const [activeTab, setActiveTab] = useState(() => {
    try {
      return sessionStorage.getItem("sv_activeTab") || "all";
    } catch {
      return "all";
    }
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [bookingsPanelStudio, setBookingsPanelStudio] = useState<Studio | null>(
    null,
  );
  const [researchOpen, setResearchOpen] = useState(() => {
    try {
      return sessionStorage.getItem("sv_researchOpen") === "true";
    } catch {
      return false;
    }
  });

  // Load initial state from sessionStorage to persist across re-renders
  const [panelOpen, setPanelOpen] = useState(() => {
    try {
      const saved = sessionStorage.getItem("studioPanelOpen");
      return saved === "true";
    } catch (e) {
      return false;
    }
  });

  // Persist panel state to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem("studioPanelOpen", String(panelOpen));
    } catch (e) {
      // Ignore storage errors
    }
  }, [panelOpen]);

  // Persist viewMode and activeTab to sessionStorage
  useEffect(() => {
    try {
      sessionStorage.setItem("sv_viewMode", viewMode);
    } catch {}
  }, [viewMode]);

  useEffect(() => {
    try {
      sessionStorage.setItem("sv_activeTab", activeTab);
    } catch {}
  }, [activeTab]);

  useEffect(() => {
    try {
      sessionStorage.setItem("sv_researchOpen", String(researchOpen));
    } catch {}
  }, [researchOpen]);

  useEffect(() => {
    (async () => {
      try {
        const res = await getStudiosListAgency();
        const normalizedStudios = res?.data?.results?.map((item: any) => {
          const rental = item?.rental_item;

          const mappedType = mapToStudioType[rental?.category?.code] || "Audio"; // fallback

          console.log(rental, mappedType, "mapping s 1147");

          return {
            id: item.id,
            name: rental.name,
            studioType: mappedType, // ✅ THIS FIXES EVERYTHING
            city: rental.city?.name || "",
            status: rental.status,
            policies: rental.policies || [],
            raw: item, // keep original if needed
          };
        });
        setStudios(normalizedStudios);
      } catch (error) {
        console.error(error);
      }
    })();
  }, []);

  // New studio form state
  const [newStudio, setNewStudio] = useState({
    name: "",
    type: "Audio" as StudioType,
    location: "",
    capacity: "",
    ratePerHour: "",
    description: "",
  });

  // Filter studios
  const filteredStudios = studios.filter((s) => {
    const matchesTab = activeTab === "all" || s.type === activeTab;
    const matchesSearch =
      searchQuery === "" ||
      s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  // Counts
  const counts = {
    all: studios.length,
    Audio: studios.filter((s) => s.type === "Audio").length,
    Video: studios.filter((s) => s.type === "Video").length,
    "VFX & CG": studios.filter((s) => s.type === "VFX & CG").length,
  };

  console.log(studios, "studios s 1153");

  // Placeholder images by type
  const placeholderImages: Record<StudioType, string> = {
    Audio:
      "https://images.unsplash.com/photo-1769509068789-f242b5a6fc47?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaWonlMjBhdWRpbyUyMHJlY29yZGluZyUyMHN0dWRpb3xlbnwxfHx8fDE3NzA0OTkxNzJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    Video:
      "https://images.unsplash.com/photo-1655195215472-c2d66f170e10?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaWxtJTIwdmlkZW8lMjBwcm9kdWN0aW9uJTIwc3R1ZGlvfGVufDF8fHx8MTc3MDQ5OTE3Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    "VFX & CG":
      "https://images.unsplash.com/photo-1760008486655-920728c9ae67?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHwzRCUyMHJlbmRlcmluZyUyMHZpc3VhbCUyMGVmZmVjdHMlMjB3b3Jrc3BhY2V8ZW58MXx8fHwxNzcwNDk5MTc2fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  };

  const handleAddStudio = () => {
    if (!newStudio.name || !newStudio.location) return;
    const studio: Studio = {
      id: `STD-${String(studios.length + 1).padStart(3, "0")}`,
      name: newStudio.name,
      type: newStudio.type,
      status: "Available",
      location: newStudio.location,
      capacity: parseInt(newStudio.capacity) || 10,
      ratePerHour: `₹${newStudio.ratePerHour || "0"}`,
      rating: 4.5,
      description: newStudio.description || "New studio added to inventory.",
      image: placeholderImages[newStudio.type],
      amenities: ["Standard Setup"],
      // Agency-specific fields
      utilization: 0,
      monthlyRevenue: "₹0",
      totalBookings: 0,
      nextBooking: null,
      lastMaintenance: new Date().toISOString().split("T")[0],
    };
    setStudios((prev) => [studio, ...prev]);
    setNewStudio({
      name: "",
      type: "Audio",
      location: "",
      capacity: "",
      ratePerHour: "",
      description: "",
    });
    setPanelOpen(false);
  };

  const buildFormData = (data: any): FormData => {
    const formData = new FormData();

    // 🟢 Basic Details
    formData.append("rental_item[category]", data.studioType);
    formData.append("rental_item[name]", data.name);
    formData.append("rental_item[description]", data.about);
    formData.append("rental_item[city]", data.location);

    formData.append("response_time", data.responseTime);
    formData.append("established_year", data.establishedYear);

    // 🟡 Arrays
    formData.append("tags", JSON.stringify(data.subType));
    formData.append("amenities", JSON.stringify(data.features));

    // 🔵 Layouts (equipmentSections → layouts[])
    data.equipmentSections.forEach((section: any, i: number) => {
      const layout = {
        title: section.title,
        fields: section.fields.map((f: any) => ({
          key: f.label,
          value: f.value,
        })),
      };

      formData.append(`layouts[${i}]`, JSON.stringify(layout));
    });

    // 🔴 Pricing (services)
    let pricingIndex = 0;

    Object.entries(data.services).forEach(([key, service]: any) => {
      if (!service.enabled) return;

      formData.append(`pricing[${pricingIndex}][service]`, key);

      // Full package
      if (service.fullPackagePrice) {
        formData.append(
          `pricing[${pricingIndex}][full_movie_hour]`,
          service.fullPackageMaxDuration,
        );
        formData.append(
          `pricing[${pricingIndex}][full_movie_price]`,
          service.fullPackagePrice,
        );
      }

      // Rate Types
      const rateTypes = [];

      if (service.hourlyRate) {
        rateTypes.push({
          rate_type: "hourly",
          price: service.hourlyRate,
        });
      }

      if (service.dayShiftRate) {
        rateTypes.push({
          rate_type: "shift",
          price: service.dayShiftRate,
        });
      }

      if (service.perMinuteRate) {
        rateTypes.push({
          rate_type: "minute",
          price: service.perMinuteRate,
        });
      }

      if (service.perReelRate) {
        rateTypes.push({
          rate_type: "reel",
          price: service.perReelRate,
        });
      }

      rateTypes.forEach((rate: any, j: number) => {
        formData.append(
          `pricing[${pricingIndex}][rate_types][${j}][rate_type]`,
          rate.rate_type,
        );
        formData.append(
          `pricing[${pricingIndex}][rate_types][${j}][price]`,
          rate.price,
        );
      });

      // Discounts
      service.volumeDiscountTiers?.forEach((d: any, j: number) => {
        formData.append(
          `pricing[${pricingIndex}][rate_types][0][discounts][${j}][discount_percent]`,
          d.percentOff,
        );
        formData.append(
          `pricing[${pricingIndex}][rate_types][0][discounts][${j}][value]`,
          d.days,
        );
      });

      // Deliverables
      service.deliverables?.forEach((d: any, j: number) => {
        formData.append(
          `pricing[${pricingIndex}][deliverables][${j}][name]`,
          d.heading,
        );
        formData.append(
          `pricing[${pricingIndex}][deliverables][${j}][description]`,
          d.description,
        );
        formData.append(
          `pricing[${pricingIndex}][deliverables][${j}][price]`,
          d.price,
        );
      });

      pricingIndex++;
    });

    // 🟣 Policies
    data.policies.forEach((p: any, i: number) => {
      formData.append(`policy[${i}][title]`, p.heading);
      formData.append(`policy[${i}][description]`, p.details);
    });

    return formData;
  };

  // Handle save from the Add Studio panel
  const handlePanelSave = async (data: any) => {
    const studio: Studio = {
      id: `STD-${String(studios.length + 1).padStart(3, "0")}`,
      name: data.name || "Untitled Studio",
      type: data.studioType || "Audio",
      status: "Available",
      location: data.location || "Mumbai",
      capacity: 20,
      ratePerHour: data.services
        ? `₹${Object.values(data.services as Record<string, any>).find((s: any) => s.enabled)?.hourlyRate || "0"}`
        : "₹0",
      rating: 4.5,
      description: data.about || "New studio added to inventory.",
      image:
        placeholderImages[data.studioType as StudioType] ||
        placeholderImages.Audio,
      amenities: data.features || ["Standard Setup"],
      utilization: 0,
      monthlyRevenue: "₹0",
      totalBookings: 0,
      nextBooking: null,
      lastMaintenance: new Date().toISOString().split("T")[0],
    };
    try {
      await addStudio(buildFormData(data));
    } catch (error) {
      console.error(error);
    }
    // setStudios((prev) => [studio, ...prev]);
    setPanelOpen(false);
  };

  // ── Studio action handlers ──
  const handleDeleteStudio = (id: string) => {
    setStudios((prev) => prev.filter((s) => s.id !== id));
  };

  const handleDuplicateStudio = (id: string) => {
    setStudios((prev) => {
      const original = prev.find((s) => s.id === id);
      if (!original) return prev;
      const newId = `STD-${String(prev.length + 1).padStart(3, "0")}`;
      const clone: Studio = {
        ...original,
        id: newId,
        name: `${original.name} (Copy)`,
        status: "Available",
        utilization: 0,
        monthlyRevenue: "₹0",
        totalBookings: 0,
        nextBooking: null,
      };
      return [clone, ...prev];
    });
  };

  const handleStatusChange = (id: string, newStatus: StudioStatus) => {
    setStudios((prev) =>
      prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s)),
    );
  };

  const handleViewBookings = (studio: Studio) => {
    setBookingsPanelStudio(studio);
  };

  return (
    <>
      <div className="space-y-6">
        {/* ─── Header ──────────────────────────────────────── */}
        <Card className="rounded-xl border-zinc-200/80">
          <CardContent className="p-0">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-5 py-4">
              <div className="flex items-center gap-3">
                <div>
                  <CardTitle className="text-[20px] tracking-tight">
                    Studio & Suites
                  </CardTitle>
                  <CardDescription className="text-[13px] mt-0.5">
                    Manage your audio, video, and VFX studio inventory
                  </CardDescription>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-1.5 h-8 text-[12px] border-zinc-200/80 text-zinc-600 hover:bg-zinc-50 rounded-lg"
                  onClick={() => setResearchOpen(true)}
                >
                  <TrendingUp className="h-3.5 w-3.5 text-[#007FFF]" />
                  Studio Guide
                </Button>
                <Button
                  size="sm"
                  className="gap-1.5 h-8 bg-[#007FFF] hover:bg-[#0066CC]"
                  onClick={() => setPanelOpen(true)}
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Studio
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ─── Filters & View Toggle ───────────────────────── */}
        <Card className="rounded-xl border-zinc-200/80">
          <CardContent className="p-0">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 px-4 py-3">
              {/* Type Tabs */}
              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className="w-full sm:w-auto"
              >
                <TabsList className="h-9 bg-zinc-100/60 p-0.5 gap-0.5 rounded-lg">
                  <TabsTrigger
                    value="all"
                    className={cn(
                      "text-[12px] px-3 rounded-md transition-all duration-200",
                      "data-[state=active]:bg-[#007FFF] data-[state=active]:text-white data-[state=active]:shadow-sm",
                    )}
                  >
                    All
                    <Badge
                      variant="secondary"
                      className={cn(
                        "ml-1.5 text-[10px] px-1.5 py-0 h-4 rounded-full transition-colors",
                        activeTab === "all"
                          ? "bg-white/20 text-white border-transparent"
                          : "bg-zinc-200/60 text-zinc-500",
                      )}
                    >
                      {counts.all}
                    </Badge>
                  </TabsTrigger>
                  <TabsTrigger
                    value="Audio"
                    className={cn(
                      "text-[12px] px-3 rounded-md transition-all duration-200",
                      "data-[state=active]:bg-[#007FFF] data-[state=active]:text-white data-[state=active]:shadow-sm",
                    )}
                  >
                    <Mic2 className="h-3 w-3 mr-1" /> Audio
                    <Badge
                      variant="secondary"
                      className={cn(
                        "ml-1.5 text-[10px] px-1.5 py-0 h-4 rounded-full transition-colors",
                        activeTab === "Audio"
                          ? "bg-white/20 text-white border-transparent"
                          : "bg-zinc-200/60 text-zinc-500",
                      )}
                    >
                      {counts.Audio}
                    </Badge>
                  </TabsTrigger>
                  <TabsTrigger
                    value="Video"
                    className={cn(
                      "text-[12px] px-3 rounded-md transition-all duration-200",
                      "data-[state=active]:bg-[#007FFF] data-[state=active]:text-white data-[state=active]:shadow-sm",
                    )}
                  >
                    <Video className="h-3 w-3 mr-1" /> Video
                    <Badge
                      variant="secondary"
                      className={cn(
                        "ml-1.5 text-[10px] px-1.5 py-0 h-4 rounded-full transition-colors",
                        activeTab === "Video"
                          ? "bg-white/20 text-white border-transparent"
                          : "bg-zinc-200/60 text-zinc-500",
                      )}
                    >
                      {counts.Video}
                    </Badge>
                  </TabsTrigger>
                  <TabsTrigger
                    value="VFX & CG"
                    className={cn(
                      "text-[12px] px-3 rounded-md transition-all duration-200",
                      "data-[state=active]:bg-[#007FFF] data-[state=active]:text-white data-[state=active]:shadow-sm",
                    )}
                  >
                    <Monitor className="h-3 w-3 mr-1" /> VFX & CG
                    <Badge
                      variant="secondary"
                      className={cn(
                        "ml-1.5 text-[10px] px-1.5 py-0 h-4 rounded-full transition-colors",
                        activeTab === "VFX & CG"
                          ? "bg-white/20 text-white border-transparent"
                          : "bg-zinc-200/60 text-zinc-500",
                      )}
                    >
                      {counts["VFX & CG"]}
                    </Badge>
                  </TabsTrigger>
                </TabsList>
              </Tabs>

              {/* Search + View Toggle */}
              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                  <Input
                    placeholder="Search studios..."
                    className="pl-9 h-8 w-full sm:w-[280px] text-[12px] bg-zinc-50/60 border-zinc-200/80 focus-visible:ring-[#007FFF] focus-visible:bg-white transition-colors"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery("")}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 hover:bg-zinc-100 transition-colors"
                    >
                      <X className="h-3 w-3 text-zinc-400 hover:text-zinc-600" />
                    </button>
                  )}
                </div>
                <Separator
                  orientation="vertical"
                  className="h-5 hidden sm:block"
                />
                <div className="flex items-center rounded-lg border border-zinc-200/80 bg-zinc-50/60 p-0.5 gap-0.5">
                  <button
                    onClick={() => setViewMode("grid")}
                    className={cn(
                      "h-7 px-2.5 rounded-md flex items-center gap-1.5 transition-all duration-200 text-[12px]",
                      viewMode === "grid"
                        ? "bg-[#007FFF] text-white shadow-sm"
                        : "text-zinc-400 hover:text-zinc-600 hover:bg-white",
                    )}
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    Grid
                  </button>
                  <div className="w-px h-4 bg-zinc-200/80" />
                  <button
                    onClick={() => setViewMode("list")}
                    className={cn(
                      "h-7 px-2.5 rounded-md flex items-center gap-1.5 transition-all duration-200 text-[12px]",
                      viewMode === "list"
                        ? "bg-[#007FFF] text-white shadow-sm"
                        : "text-zinc-400 hover:text-zinc-600 hover:bg-white",
                    )}
                  >
                    <List className="h-3.5 w-3.5" />
                    List
                  </button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ─── Studio Cards ────────────────────────────────── */}
        {filteredStudios.length === 0 ? (
          <Card className="rounded-xl border-zinc-200/80">
            <CardContent className="py-16 flex flex-col items-center justify-center text-center">
              <div className="h-12 w-12 rounded-full bg-zinc-100 flex items-center justify-center mb-3">
                <Search className="h-5 w-5 text-zinc-400" />
              </div>
              <h3 className="text-[15px] font-semibold text-zinc-700">
                No studios found
              </h3>
              <p className="text-[13px] text-zinc-400 mt-1">
                Try adjusting your search or filter, or add a new studio.
              </p>
              <Button
                size="sm"
                className="mt-4 gap-1.5 text-[12px] bg-[#007FFF] hover:bg-[#0066CC]"
                onClick={() => setPanelOpen(true)}
              >
                <Plus className="h-3.5 w-3.5" />
                Add Studio
              </Button>
            </CardContent>
          </Card>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredStudios.map((studio) => (
              <StudioGridCard
                key={studio.id}
                studio={studio}
                onDelete={handleDeleteStudio}
                onDuplicate={handleDuplicateStudio}
                onStatusChange={handleStatusChange}
                onViewBookings={handleViewBookings}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredStudios.map((studio) => (
              <StudioListRow
                key={studio.id}
                studio={studio}
                onDelete={handleDeleteStudio}
                onDuplicate={handleDuplicateStudio}
                onStatusChange={handleStatusChange}
                onViewBookings={handleViewBookings}
              />
            ))}
          </div>
        )}

        {/* ─── Summary Footer ──────────────────────────────── */}
        <Card className="rounded-xl border-zinc-200/80">
          <CardContent className="px-5 py-3">
            <div className="flex items-center justify-between text-[12px] text-zinc-500">
              <span>
                Showing{" "}
                <span className="font-semibold text-zinc-700">
                  {filteredStudios.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-zinc-700">
                  {studios.length}
                </span>{" "}
                studios
              </span>
              <div className="hidden sm:flex items-center gap-4">
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500" />
                  Available:{" "}
                  {studios.filter((s) => s.status === "Available").length}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-sky-500" />
                  Booked: {studios.filter((s) => s.status === "Booked").length}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-amber-500" />
                  Maintenance:{" "}
                  {studios.filter((s) => s.status === "Maintenance").length}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ─── Add Studio Slide-in Panel ───────────────────── */}
      <AddStudioPanel
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        onSave={handlePanelSave}
      />

      {/* ─── Studio Bookings Slide-in Panel ──────────────── */}
      <StudioBookingsPanel
        open={!!bookingsPanelStudio}
        onClose={() => setBookingsPanelStudio(null)}
        studio={
          bookingsPanelStudio
            ? {
                id: bookingsPanelStudio.id,
                name: bookingsPanelStudio.name,
                type: bookingsPanelStudio.type,
                status: bookingsPanelStudio.status,
                location: bookingsPanelStudio.location,
                image: bookingsPanelStudio.image,
                ratePerHour: bookingsPanelStudio.ratePerHour,
              }
            : null
        }
      />

      {/* ─── Studio Research Slide-in Panel ──────────────── */}
      <StudioResearchPanel
        open={researchOpen}
        onClose={() => setResearchOpen(false)}
      />
    </>
  );
}
