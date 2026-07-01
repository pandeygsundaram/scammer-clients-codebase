import { useState } from "react";
import { Studio, StudioStatus, StudioType } from "../types/addStudio";
import {
  Activity,
  Archive,
  BarChart3,
  BookOpen,
  CalendarCheck,
  CalendarClock,
  CircleDot,
  Clock,
  Copy,
  Eye,
  IndianRupee,
  MapPin,
  Mic2,
  MoreHorizontal,
  Pencil,
  Trash2,
  Users,
  Video,
} from "lucide-react";
import { statusConfig, typeConfig } from "../config/rental";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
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
import { getMixServiceDisplayPrice } from "@/lib/rental/mixMastering";

export function StudioGridCard({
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
  const typeStyle =
    type === "Audio"
      ? "text-violet-600 bg-violet-50 border-violet-200"
      : "text-sky-600 bg-sky-50 border-sky-200";

  const mappedType = mapToStudioType[type];

  const getHourlyPrice = () => {
    for (const item of studio?.service_rates || []) {
      const hourlyRate = item.rates?.find(
        (rate: any) => rate.rate_type?.unit === "hour",
      );

      if (hourlyRate) {
        return Number(hourlyRate.price);
      }

      const mixPrice = getMixServiceDisplayPrice(item);
      if (mixPrice !== null) {
        return mixPrice;
      }
    }

    return 0;
  };

  const typeConf = mappedType ? typeConfig[mappedType] : null;
  const TypeIcon = type === "Audio" ? Mic2 : Video;
  const formattedStatus: StudioStatus =
    studio?.rental_item?.status?.charAt(0)?.toUpperCase() +
    studio?.rental_item?.status?.slice(1);
  const statusConf = statusConfig[formattedStatus];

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
          src={studio?.rental_item?.images?.[0]?.image}
          alt={studio?.rental_item?.name}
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
                {studio?.rental_item?.name}
              </h3>
              <span className="text-[9px] font-mono text-zinc-400 shrink-0">
                {studio?.rental_item?.id}
              </span>
            </div>
            <div className="flex items-center gap-1 mt-0.5 text-[11px] text-zinc-500">
              <MapPin className="h-2.5 w-2.5 shrink-0" />
              <span className="truncate">
                {studio?.rental_item?.city?.name},{" "}
                {studio?.rental_item?.state?.name}
              </span>
            </div>
          </div>
        </div>

        {/* Badges Row */}
        <div className="flex items-center gap-1.5 mt-2">
          <Badge
            variant="outline"
            className={cn(
              "text-[9px] px-1.5 py-0 font-medium shrink-0",
              typeStyle,
            )}
          >
            {TypeIcon && <TypeIcon className="h-2.5 w-2.5 mr-0.5" />}
            {studio?.rental_item?.category?.name?.split(" ")?.[0]}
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
            {formattedStatus}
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
              {(studio.monthlyRevenue || "₹0").replace("₹", "")}
            </p>
            <p className="text-[9px] text-zinc-400 mt-0.5">Mon. Rev.</p>
          </div>
          <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-2.5 py-2 text-center">
            <div className="flex items-center justify-center gap-1 mb-0.5">
              <BarChart3 className="h-3 w-3 text-violet-500" />
            </div>
            <p className="text-[14px] font-semibold text-zinc-800">
              {studio.totalBookings ?? 0}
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
              {getHourlyPrice() || 0}/hr
            </span>
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
              <Users className="h-3 w-3 text-zinc-400" />
              <span>Capacity</span>
            </div>
            <span className="text-[12px] font-semibold text-zinc-800">
              {studio.capacity || 20} pax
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
            onClick={() => onViewBookings(studio)}
          >
            <Eye className="h-3 w-3" />
            View
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="flex-1 h-7 text-[11px] gap-1 rounded-lg"
            onClick={() => onEdit?.(studio)}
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
                Actions — {studio?.rental_item?.name}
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
                        description: `"${studio?.rental_item?.name}" is now Available`,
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
                      // onStatusChange(studio.id, "Booked");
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
                      // onStatusChange(studio.id, "Maintenance");
                      toast.info("Status updated", {
                        description: `"${studio?.rental_item?.name}" is now under Maintenance`,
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

        {/* Delete Confirmation Dialog */}
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent className="max-w-[400px]">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-[16px]">
                Delete "{studio?.rental_item?.name}"?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-[13px]">
                This will permanently remove{" "}
                <span className="font-medium text-zinc-700">
                  {studio?.rental_item?.name}
                </span>{" "}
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
                  onDelete(studio?.id);
                  toast.success("Studio deleted", {
                    description: `"${studio?.rental_item?.name}" has been removed from inventory`,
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
                Archive "{studio?.rental_item?.name}"?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-[13px]">
                Archiving will hide{" "}
                <span className="font-medium text-zinc-700">
                  {studio?.rental_item?.name}
                </span>{" "}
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
                    description: `"${studio?.rental_item?.name}" has been moved to archives`,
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
