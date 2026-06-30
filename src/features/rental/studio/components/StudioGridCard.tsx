import { useState } from "react";
import { Studio, StudioStatus, StudioType } from "../types/addStudio";
import {
  Activity,
  Archive,
  BarChart3,
  CalendarCheck,
  CalendarDays,
  CircleDot,
  Clock,
  Copy,
  Eye,
  IndianRupee,
  MapPin,
  Mic2,
  MonitorPlay,
  MoreHorizontal,
  Pencil,
  Trash2,
  Users,
  Video,
} from "lucide-react";
import { cn } from "@/lib/utils";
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

function formatIndianNumber(value: number | string): string {
  const num = typeof value === "string" ? parseFloat(value.replace(/[^\d.]/g, "")) : value;
  if (!Number.isFinite(num)) return "0";
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(num);
}

function formatStudioCode(studio: Record<string, unknown>): string {
  const rentalItem = studio.rental_item as Record<string, unknown> | undefined;
  const explicit =
    (rentalItem?.code as string | undefined) ??
    (studio.code as string | undefined);
  if (explicit && explicit.length <= 12) {
    return explicit.toUpperCase();
  }
  const id = String(rentalItem?.id ?? studio.id ?? "");
  const compact = id.replace(/-/g, "").toUpperCase();
  if (compact.length >= 3) {
    return `STD-${compact.slice(-3)}`;
  }
  return id.slice(0, 8).toUpperCase();
}

function getCategoryBadge(category?: { code?: string; name?: string }) {
  const code = (category?.code ?? "").toLowerCase();
  const name = category?.name ?? "";

  if (code === "vfx_studio" || /vfx|cg/i.test(name)) {
    return {
      label: name.replace(/\s*studio\s*$/i, "").trim() || "VFX & CG",
      Icon: MonitorPlay,
      className:
        "bg-[#FFFBEB] text-[#E17100] border-[rgba(254,230,133,0.6)]",
    };
  }
  if (code === "video_studio" || /^video/i.test(name)) {
    return {
      label: name.replace(/\s*studio\s*$/i, "").trim() || "Video",
      Icon: Video,
      className: "bg-sky-50 text-sky-600 border-sky-200/60",
    };
  }
  return {
    label: name.replace(/\s*studio\s*$/i, "").trim() || "Audio",
    Icon: Mic2,
    className: "bg-violet-50 text-violet-600 border-violet-200/60",
  };
}

function getStatusBadge(status: StudioStatus) {
  switch (status) {
    case "Booked":
      return {
        className: "bg-sky-50 text-sky-700 border-sky-200/60",
        dot: "bg-sky-500",
      };
    case "Maintenance":
      return {
        className: "bg-amber-50 text-amber-700 border-amber-200/60",
        dot: "bg-amber-500",
      };
    default:
      return {
        className: "bg-[#ECFDF5] text-[#007A55] border-[rgba(164,244,207,0.6)]",
        dot: "bg-[#00BC7D]",
      };
  }
}

function CardDivider() {
  return <div className="h-px w-full bg-black/10" />;
}

export function StudioGridCard({
  studio,
  onDelete,
  onArchive,
  onStatusChange,
  onViewBookings,
  onEdit,
}: {
  studio: Record<string, unknown>;
  onDelete: (id: string) => void;
  onArchive: (id: string) => void;
  onStatusChange: (id: string, status: string) => void;
  onViewBookings: (studio: Studio) => void;
  onEdit?: (studio: Record<string, unknown>) => void;
}) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false);

  const rentalItem = studio.rental_item as Record<string, unknown> | undefined;
  const category = rentalItem?.category as
    | { code?: string; name?: string }
    | undefined;
  const categoryCode = category?.code;
  const mappedType: StudioType | undefined = categoryCode
    ? mapToStudioType[categoryCode as keyof typeof mapToStudioType]
    : undefined;

  const categoryBadge = getCategoryBadge(category);
  const CategoryIcon = categoryBadge.Icon;

  const rawStatus = String(rentalItem?.status ?? "available");
  const formattedStatus: StudioStatus =
    (rawStatus.charAt(0).toUpperCase() + rawStatus.slice(1)) as StudioStatus;
  const statusBadge = getStatusBadge(formattedStatus);

  const getHourlyPrice = () => {
    const serviceRates = (studio.service_rates as unknown[]) ?? [];
    for (const item of serviceRates) {
      const rateRow = item as Record<string, unknown>;
      const rates = (rateRow.rates as unknown[]) ?? [];
      const hourlyRate = rates.find(
        (rate) =>
          (rate as { rate_type?: { unit?: string } })?.rate_type?.unit ===
          "hour",
      ) as { price?: string | number } | undefined;

      if (hourlyRate?.price) {
        return Number(hourlyRate.price);
      }

      const mixPrice = getMixServiceDisplayPrice(rateRow);
      if (mixPrice !== null) {
        return mixPrice;
      }
    }
    return 0;
  };

  const utilization = Number(studio.utilization ?? 0);
  const hourlyPrice = getHourlyPrice();
  const studioName = String(rentalItem?.name ?? "Studio");
  const studioCode = formatStudioCode(studio);
  const cityName = (rentalItem?.city as { name?: string } | undefined)?.name;
  const stateName = (rentalItem?.state as { name?: string } | undefined)?.name;
  const locationLabel = [cityName, stateName].filter(Boolean).join(", ");
  const imageUrl = (
    rentalItem?.images as { image?: string }[] | undefined
  )?.[0]?.image;

  const monthlyRevenueRaw = String(studio.monthlyRevenue ?? "0").replace(
    /[₹,\s]/g,
    "",
  );
  const totalBookings = Number(studio.totalBookings ?? 0);
  const nextBooking = studio.nextBooking as string | null | undefined;
  const capacity = Number(studio.capacity ?? rentalItem?.capacity ?? 20);

  return (
    <article
      className={cn(
        "flex w-full max-w-[300px] flex-col overflow-hidden rounded-[14px] border border-[rgba(228,228,231,0.8)] bg-white",
        "shadow-[0px_1px_3px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)]",
        "transition-shadow duration-200 hover:shadow-[0px_4px_12px_rgba(0,0,0,0.08)]",
      )}
    >
      {/* Hero image */}
      <div className="relative h-[130px] w-full shrink-0 overflow-hidden bg-zinc-100">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={studioName}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-zinc-100 to-zinc-200">
            {mappedType === "VFX" ? (
              <MonitorPlay className="h-10 w-10 text-zinc-300" />
            ) : mappedType === "Video" ? (
              <Video className="h-10 w-10 text-zinc-300" />
            ) : (
              <Mic2 className="h-10 w-10 text-zinc-300" />
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col p-3.5">
        {/* Title + code */}
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-1.5">
            <h3 className="min-w-0 flex-1 truncate text-[14px] font-semibold leading-[18px] text-[#18181B]">
              {studioName}
            </h3>
            <span className="shrink-0 font-mono text-[9px] leading-[14px] text-[#9F9FA9]">
              {studioCode}
            </span>
          </div>
          {locationLabel ? (
            <div className="flex items-center gap-1 pt-0.5">
              <MapPin className="h-2.5 w-2.5 shrink-0 text-[#71717B]" />
              <span className="truncate text-[11px] leading-4 text-[#71717B]">
                {locationLabel}
              </span>
            </div>
          ) : null}
        </div>

        {/* Category + status badges */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2">
          <span
            className={cn(
              "inline-flex h-4 items-center gap-0.5 rounded-full border px-1.5 text-[9px] font-medium leading-[14px]",
              categoryBadge.className,
            )}
          >
            <CategoryIcon className="h-2.5 w-2.5 shrink-0" />
            {categoryBadge.label}
          </span>
          <span
            className={cn(
              "inline-flex h-4 items-center gap-1 rounded-full border px-1.5 text-[9px] font-medium leading-[14px]",
              statusBadge.className,
            )}
          >
            <span
              className={cn("h-1.5 w-1.5 shrink-0 rounded-full", statusBadge.dot)}
            />
            {formattedStatus}
          </span>
        </div>

        <div className="pt-3">
          <CardDivider />
        </div>

        {/* KPI row */}
        <div className="grid grid-cols-3 gap-2 pt-3">
          <div className="flex flex-col items-center rounded-[10px] border border-[#F4F4F5] bg-[#FAFAFA] px-2.5 py-2">
            <Activity className="mb-0.5 h-3 w-3 text-[#E17100]" />
            <p className="text-center text-[14px] font-semibold leading-[21px] text-[#E17100]">
              {utilization}%
            </p>
            <p className="text-center text-[9px] leading-[14px] text-[#9F9FA9]">
              Utilization
            </p>
          </div>
          <div className="flex flex-col items-center rounded-[10px] border border-[#F4F4F5] bg-[#FAFAFA] px-2.5 py-2">
            <IndianRupee className="mb-0.5 h-3 w-3 text-[#007FFF]" />
            <p className="text-center text-[14px] font-semibold leading-[21px] text-[#27272A]">
              {formatIndianNumber(monthlyRevenueRaw)}
            </p>
            <p className="text-center text-[9px] leading-[14px] text-[#9F9FA9]">
              Mon. Rev.
            </p>
          </div>
          <div className="flex flex-col items-center rounded-[10px] border border-[#F4F4F5] bg-[#FAFAFA] px-2.5 py-2">
            <BarChart3 className="mb-0.5 h-3 w-3 text-[#8E51FF]" />
            <p className="text-center text-[14px] font-semibold leading-[21px] text-[#27272A]">
              {totalBookings}
            </p>
            <p className="text-center text-[9px] leading-[14px] text-[#9F9FA9]">
              Bookings
            </p>
          </div>
        </div>

        {/* Utilization bar */}
        <div className="pt-3">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#F4F4F5]">
            <div
              className="h-full rounded-full bg-[#FE9A00] transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(0, utilization))}%` }}
            />
          </div>
        </div>

        <div className="pt-3">
          <CardDivider />
        </div>

        {/* Details */}
        <div className="space-y-2 pt-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-[11px] leading-4 text-[#71717B]">
              <Clock className="h-3 w-3 text-[#9F9FA9]" />
              <span>Rate</span>
            </div>
            <span className="text-[12px] font-semibold leading-[18px] text-[#27272A]">
              {hourlyPrice > 0
                ? `₹${formatIndianNumber(hourlyPrice)}/hr`
                : "—"}
            </span>
          </div>
          <div className="flex items-center justify-between pt-0.5">
            <div className="flex items-center gap-1.5 text-[11px] leading-4 text-[#71717B]">
              <Users className="h-3 w-3 text-[#9F9FA9]" />
              <span>Capacity</span>
            </div>
            <span className="text-[12px] font-semibold leading-[18px] text-[#27272A]">
              {capacity} pax
            </span>
          </div>
          <div className="flex items-center justify-between pt-0.5">
            <div className="flex items-center gap-1.5 text-[11px] leading-4 text-[#71717B]">
              <CalendarDays className="h-3 w-3 text-[#9F9FA9]" />
              <span>Next Booking</span>
            </div>
            <span
              className={cn(
                "text-[12px] leading-[18px]",
                nextBooking
                  ? "font-medium text-[#27272A]"
                  : "font-medium text-[#9F9FA9]",
              )}
            >
              {nextBooking || "—"}
            </span>
          </div>
        </div>

        <div className="pt-3">
          <CardDivider />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 pt-3">
          <Button
            type="button"
            variant="outline"
            className="h-7 flex-1 gap-1 rounded-[10px] border-[#E4E4E7] bg-white px-3 text-[11px] font-medium leading-4 text-[#09090B] shadow-[0px_1px_3px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)] hover:bg-zinc-50"
            onClick={() => onViewBookings(studio as unknown as Studio)}
          >
            <Eye className="h-3 w-3" />
            View
          </Button>
          <Button
            type="button"
            variant="outline"
            className="h-7 flex-1 gap-1 rounded-[10px] border-[#E4E4E7] bg-white px-3 text-[11px] font-medium leading-4 text-[#09090B] shadow-[0px_1px_3px_rgba(0,0,0,0.1),0px_1px_2px_-1px_rgba(0,0,0,0.1)] hover:bg-zinc-50"
            onClick={() => onEdit?.(studio)}
          >
            <Pencil className="h-3 w-3" />
            Edit
          </Button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-7 w-7 shrink-0 rounded-full hover:bg-zinc-100"
              >
                <MoreHorizontal className="h-3.5 w-3.5 text-[#9F9FA9]" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[200px]">
              <DropdownMenuLabel className="px-2 py-1.5 text-[11px] font-medium text-zinc-400">
                Actions — {studioName}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuItem
                  className="cursor-pointer gap-2 text-[12px]"
                  onClick={() => {
                    navigator.clipboard.writeText(String(studio.id));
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
                <DropdownMenuSubTrigger className="cursor-pointer gap-2 text-[12px]">
                  <CircleDot className="h-3.5 w-3.5 text-zinc-500" />
                  Change Status
                </DropdownMenuSubTrigger>
                <DropdownMenuSubContent className="min-w-[160px]">
                  <DropdownMenuItem
                    className="cursor-pointer gap-2 text-[12px]"
                    disabled={formattedStatus === "Available"}
                    onClick={() => {
                      onStatusChange(String(studio.id), "available");
                      toast.success("Status updated", {
                        description: `"${studioName}" is now Available`,
                      });
                    }}
                  >
                    <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-500" />
                    Available
                    {formattedStatus === "Available" && (
                      <span className="ml-auto text-[10px] text-zinc-400">
                        Current
                      </span>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer gap-2 text-[12px]"
                    disabled={formattedStatus === "Booked"}
                    onClick={() => {
                      toast.success("Status updated", {
                        description: `"${studioName}" is now Booked`,
                      });
                    }}
                  >
                    <span className="h-2 w-2 shrink-0 rounded-full bg-sky-500" />
                    Booked
                    {formattedStatus === "Booked" && (
                      <span className="ml-auto text-[10px] text-zinc-400">
                        Current
                      </span>
                    )}
                  </DropdownMenuItem>
                  <DropdownMenuItem
                    className="cursor-pointer gap-2 text-[12px]"
                    disabled={formattedStatus === "Maintenance"}
                    onClick={() => {
                      toast.info("Status updated", {
                        description: `"${studioName}" is now under Maintenance`,
                      });
                    }}
                  >
                    <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />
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
                className="cursor-pointer gap-2 text-[12px]"
                onClick={() => onViewBookings(studio as unknown as Studio)}
              >
                <CalendarCheck className="h-3.5 w-3.5 text-zinc-500" />
                View Bookings
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="cursor-pointer gap-2 text-[12px] text-amber-600 focus:text-amber-600"
                onClick={() => setArchiveDialogOpen(true)}
              >
                <Archive className="h-3.5 w-3.5" />
                Archive Studio
              </DropdownMenuItem>
              <DropdownMenuItem
                className="cursor-pointer gap-2 text-[12px] text-red-600 focus:text-red-600"
                onClick={() => setDeleteDialogOpen(true)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete Studio
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogContent className="max-w-[400px]">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-[16px]">
                Delete &quot;{studioName}&quot;?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-[13px]">
                This will permanently remove{" "}
                <span className="font-medium text-zinc-700">{studioName}</span>{" "}
                ({String(studio.id)}) from your inventory, including all booking
                history and analytics data. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="h-8 text-[12px]">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                className="h-8 bg-red-600 text-[12px] text-white hover:bg-red-700"
                onClick={() => {
                  onDelete(String(studio.id));
                  toast.success("Studio deleted", {
                    description: `"${studioName}" has been removed from inventory`,
                  });
                }}
              >
                Delete Studio
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        <AlertDialog
          open={archiveDialogOpen}
          onOpenChange={setArchiveDialogOpen}
        >
          <AlertDialogContent className="max-w-[400px]">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-[16px]">
                Archive &quot;{studioName}&quot;?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-[13px]">
                Archiving will hide{" "}
                <span className="font-medium text-zinc-700">{studioName}</span>{" "}
                from the active inventory and pause all incoming bookings. You
                can restore it anytime from the archived list.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel className="h-8 text-[12px]">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                className="h-8 bg-amber-600 text-[12px] text-white hover:bg-amber-700"
                onClick={() => {
                  onArchive(String(studio.id));
                  toast.success("Studio archived", {
                    description: `"${studioName}" has been moved to archives`,
                  });
                }}
              >
                Archive Studio
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </article>
  );
}
