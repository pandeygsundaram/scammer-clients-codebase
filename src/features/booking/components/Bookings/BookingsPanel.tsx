"use client";

import { useMemo, useState } from "react";
import { Search, Plus } from "lucide-react";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";

import {
  useBookingsQuery,
  useCreateBookingMutation,
  useUpdateBookingMutation,
  useDeleteBookingMutation,
} from "../../lib/api/queries";
import type { Booking, BookingStatus, CreateBookingPayload } from "../../lib/utils/types";
import {
  CATEGORY_LABEL,
  CATEGORY_RESOURCE_TYPES,
  CATEGORY_SUBTITLE,
  type BookingCategory,
  type ViewerRole,
} from "../../lib/roles";
import { getBookingViewConfig } from "../../lib/config/bookingViewConfig";
import { BookingTable } from "../shared/BookingTable";
import { BookingDetailDrawer } from "../shared/BookingDetailDrawer";
import { BookingFormModal } from "../shared/BookingFormModal";
import type { BookingRowHandlers } from "../shared/BookingRowActions";

const STATUS_FILTERS: (BookingStatus | "all")[] = ["all", "pending", "confirmed", "cancelled"];

/**
 * Booking management/review surface for one category. The same component serves
 * the Producer (viewerRole="producer") and, later, each reviewing role - the
 * columns, actions and create-ability all come from getBookingViewConfig.
 */
export default function BookingsPanel({
  category,
  viewerRole = "producer",
  title,
  subtitle,
}: {
  category: BookingCategory;
  viewerRole?: ViewerRole;
  title?: string;
  subtitle?: string;
}) {
  const movieId = useSelectedMovieId();
  const projectId = movieId || "demo-project";
  const { data: allBookings = [], isLoading } = useBookingsQuery(projectId);

  const createMutation = useCreateBookingMutation();
  const updateMutation = useUpdateBookingMutation();
  const deleteMutation = useDeleteBookingMutation();

  const config = useMemo(() => getBookingViewConfig(category, viewerRole), [category, viewerRole]);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<BookingStatus | "all">("all");

  const [detail, setDetail] = useState<Booking | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Booking | null>(null);

  const types = CATEGORY_RESOURCE_TYPES[category];
  const bookings = useMemo(() => {
    return allBookings
      .filter((b) => (types ? types.includes(b.type) : true))
      .filter((b) => (statusFilter === "all" ? true : b.status === statusFilter))
      .filter((b) =>
        search.trim() ? b.resource_name.toLowerCase().includes(search.trim().toLowerCase()) : true
      );
  }, [allBookings, types, statusFilter, search]);

  const setStatus = (b: Booking, status: BookingStatus, verb: string) => {
    updateMutation.mutate(
      { id: b.id, payload: { status } },
      {
        onSuccess: () => toast.success(`Booking ${verb}`),
        onError: () => toast.error(`Could not ${verb.replace(/ed$/, "")} booking`),
      }
    );
  };

  const handlers: BookingRowHandlers = {
    onView: (b) => setDetail(b),
    onEdit: (b) => {
      setEditing(b);
      setFormOpen(true);
    },
    onConfirm: (b) => setStatus(b, "confirmed", "confirmed"),
    onCancel: (b) => setStatus(b, "cancelled", "cancelled"),
    onAccept: (b) => setStatus(b, "confirmed", "accepted"),
    onDecline: (b) => setStatus(b, "cancelled", "declined"),
    onDelete: (b) => {
      if (!window.confirm(`Delete booking "${b.resource_name}"?`)) return;
      deleteMutation.mutate(b.id, {
        onSuccess: () => toast.success("Booking deleted"),
        onError: () => toast.error("Could not delete booking"),
      });
    },
  };

  const handleSubmit = (payload: CreateBookingPayload) => {
    if (editing) {
      updateMutation.mutate(
        { id: editing.id, payload },
        {
          onSuccess: () => {
            toast.success("Booking updated");
            setFormOpen(false);
            setEditing(null);
          },
          onError: () => toast.error("Could not update booking"),
        }
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => {
          toast.success("Booking created");
          setFormOpen(false);
        },
        onError: () => toast.error("Could not create booking"),
      });
    }
  };

  const openCreate = () => {
    setEditing(null);
    setFormOpen(true);
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold text-[#202224]">{title ?? CATEGORY_LABEL[category]}</h1>
          <p className="text-sm text-gray-500">{subtitle ?? CATEGORY_SUBTITLE[category]}</p>
        </div>

        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search…"
              className="h-9 w-44 pl-8"
            />
          </div>
          <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as BookingStatus | "all")}>
            <SelectTrigger className="h-9 w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {STATUS_FILTERS.map((s) => (
                <SelectItem key={s} value={s} className="capitalize">
                  {s === "all" ? "All statuses" : s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {config.canCreate && (
            <Button variant="brand" size="sm" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              {config.createLabel}
            </Button>
          )}
        </div>
      </div>

      {isLoading ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : bookings.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center">
          <p className="text-sm text-gray-500">
            {search || statusFilter !== "all" ? "No bookings match your filters." : "No bookings yet."}
          </p>
          {config.canCreate && !search && statusFilter === "all" && (
            <Button variant="brand" size="sm" className="mt-4" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              {config.createLabel}
            </Button>
          )}
        </div>
      ) : (
        <BookingTable bookings={bookings} config={config} handlers={handlers} onRowClick={(b) => setDetail(b)} />
      )}

      <BookingDetailDrawer booking={detail} open={!!detail} onOpenChange={(o) => !o && setDetail(null)} />

      <BookingFormModal
        open={formOpen}
        onOpenChange={(o) => {
          setFormOpen(o);
          if (!o) setEditing(null);
        }}
        category={category}
        projectId={projectId}
        booking={editing}
        onSubmit={handleSubmit}
        submitting={createMutation.isPending || updateMutation.isPending}
      />
    </div>
  );
}
