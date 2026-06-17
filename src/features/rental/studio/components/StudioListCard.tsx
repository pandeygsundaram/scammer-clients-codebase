import { useState } from "react";
import { Studio, StudioStatus, StudioType } from "../types/addStudio";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  Archive,
  BookOpen,
  CalendarCheck,
  CircleDot,
  Copy,
  Eye,
  MapPin,
  Mic2,
  MoreHorizontal,
  Pencil,
  Trash2,
  Video,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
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
import { toast } from "sonner";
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
import { mapToStudioType } from "../config/addStudio";
import { statusConfig, typeConfig } from "../config/rental";

export function StudioListRow({
  studio,
  onDelete,
  onArchive,
  onStatusChange,
  onViewBookings,
  onEdit,
}: {
  studio: any;
  onDelete: (id: string) => void;
  onArchive: (id: string) => void;
  onStatusChange: (id: string, status: string) => void;
  onViewBookings: (studio: Studio) => void;
  onEdit?: (studio: any) => void;
}) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);
  const type: StudioType = studio?.rental_item?.category?.name?.split(" ")?.[0];
  const mappedType = mapToStudioType[type];
  const typeConf = mappedType ? typeConfig[mappedType] : null;
  const TypeIcon = type === "Audio" ? Mic2 : Video;
  const formattedStatus: StudioStatus =
    studio?.rental_item?.status?.charAt(0)?.toUpperCase() +
    studio?.rental_item?.status?.slice(1);
  const statusConf = statusConfig[formattedStatus];
  const typeStyle =
    type === "Audio"
      ? "text-violet-600 bg-violet-50 border-violet-200"
      : "text-sky-600 bg-sky-50 border-sky-200";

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
              src={studio?.rental_item?.images?.[0]?.image}
              alt={studio?.rental_item?.name}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/10" />
            <span className="absolute bottom-1 left-1 text-[8px] font-mono text-white/80 bg-black/40 backdrop-blur-sm rounded px-1 py-0.5">
              {/* {studio.id} */}
            </span>
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-[14px] font-semibold text-zinc-900 truncate">
                {studio?.rental_item?.name}
              </h3>
              <Badge
                variant="outline"
                className={cn(
                  "text-[9px] px-1.5 py-0 font-medium shrink-0",
                  typeStyle,
                )}
              >
                <TypeIcon className="h-2.5 w-2.5 mr-1" />
                {studio?.rental_item?.category?.name?.split(" ")?.[0]}
              </Badge>
            </div>
            <div className="flex items-center gap-1 mt-0.5 text-[12px] text-zinc-500">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">
                {studio?.rental_item?.city?.name}
              </span>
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
                {studio.ratePerHour || 0}
              </p>
            </div>
          </div>

          {/* Status + Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <Badge
              variant="outline"
              className={cn(
                "text-[10px] px-2 py-0.5 font-medium",
                statusConf.className,
              )}
            >
              <span
                className={cn(
                  "h-1.5 w-1.5 rounded-full mr-1.5 shrink-0",
                  statusConf.dot,
                )}
              />
              {formattedStatus}
            </Badge>
            <div className="hidden sm:flex items-center gap-1">
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onViewBookings(studio)}
                  >
                    <Eye className="h-3.5 w-3.5 text-zinc-400" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>View</p>
                </TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7"
                    onClick={() => onEdit?.(studio)}
                  >
                    <Pencil className="h-3.5 w-3.5 text-zinc-400" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>
                  <p>Edit</p>
                </TooltipContent>
              </Tooltip>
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
                        disabled={formattedStatus === "Available"}
                        onClick={() => {
                          onStatusChange(studio.id, "Available".toLowerCase());
                          toast.success("Status updated", {
                            description: `"${studio.name}" is now Available`,
                          });
                        }}
                      >
                        <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                        Available
                        {formattedStatus === "Available" && (
                          <span className="ml-auto text-[10px] text-zinc-400">
                            Current
                          </span>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-[12px] gap-2 cursor-pointer"
                        disabled={formattedStatus === "Booked"}
                        onClick={() => {
                          onStatusChange(studio.id, "Booked".toLowerCase());
                          toast.success("Status updated", {
                            description: `"${studio.name}" is now Booked`,
                          });
                        }}
                      >
                        <span className="h-2 w-2 rounded-full bg-sky-500 shrink-0" />
                        Booked
                        {formattedStatus === "Booked" && (
                          <span className="ml-auto text-[10px] text-zinc-400">
                            Current
                          </span>
                        )}
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        className="text-[12px] gap-2 cursor-pointer"
                        disabled={formattedStatus === "Maintenance"}
                        onClick={() => {
                          onStatusChange(
                            studio.id,
                            "Maintenance".toLowerCase(),
                          );
                          toast.info("Status updated", {
                            description: `"${studio.name}" is now under Maintenance`,
                          });
                        }}
                      >
                        <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
                        Maintenance
                        {formattedStatus === "Maintenance" && (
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
                  onArchive(studio.id);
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
