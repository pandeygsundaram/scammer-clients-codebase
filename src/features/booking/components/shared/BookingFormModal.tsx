"use client";

import { useEffect, useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { Booking, BookingResourceType, BookingStatus, CreateBookingPayload } from "../../lib/utils/types";
import type { BookingCategory } from "../../lib/roles";
import { CATEGORY_RESOURCE_TYPES } from "../../lib/roles";

const ALL_TYPES: BookingResourceType[] = [
  "cast", "crew", "location", "equipment", "vehicle", "prop", "costume", "studio", "agency", "marketing",
];
const STATUSES: BookingStatus[] = ["pending", "confirmed", "in_progress", "completed", "cancelled"];

type FormState = {
  type: BookingResourceType;
  resource_name: string;
  contact_name: string;
  contact_phone: string;
  start_date: string;
  end_date: string;
  status: BookingStatus;
  notes: string;
};

function initialState(category: BookingCategory, booking?: Booking | null): FormState {
  const allowed = CATEGORY_RESOURCE_TYPES[category] ?? ALL_TYPES;
  return {
    type: booking?.type ?? allowed[0],
    resource_name: booking?.resource_name ?? "",
    contact_name: booking?.contact_name ?? "",
    contact_phone: booking?.contact_phone ?? "",
    start_date: booking?.start_date ?? "",
    end_date: booking?.end_date ?? "",
    status: booking?.status ?? "pending",
    notes: booking?.notes ?? "",
  };
}

/**
 * Create/edit form for a booking. Shared: the Producer creates here; the type
 * options are scoped to the active category. In edit mode it's pre-filled.
 */
export function BookingFormModal({
  open,
  onOpenChange,
  category,
  projectId,
  booking,
  onSubmit,
  submitting,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: BookingCategory;
  projectId: string;
  /** Present → edit mode; absent → create mode. */
  booking?: Booking | null;
  onSubmit: (payload: CreateBookingPayload) => void;
  submitting?: boolean;
}) {
  const isEdit = !!booking;
  const [form, setForm] = useState<FormState>(() => initialState(category, booking));

  // Re-seed the form each time the modal opens (or the target booking changes).
  useEffect(() => {
    if (open) setForm(initialState(category, booking));
  }, [open, category, booking]);

  const typeOptions = CATEGORY_RESOURCE_TYPES[category] ?? ALL_TYPES;
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const valid = form.resource_name.trim() !== "" && form.start_date !== "";

  const handleSubmit = () => {
    if (!valid) return;
    onSubmit({
      project_id: projectId,
      type: form.type,
      resource_name: form.resource_name.trim(),
      contact_name: form.contact_name.trim() || undefined,
      contact_phone: form.contact_phone.trim() || undefined,
      start_date: form.start_date,
      end_date: form.end_date || form.start_date,
      status: form.status,
      notes: form.notes.trim() || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit booking" : "New booking"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Update this reservation's details." : "Reserve a resource for this project."}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4 py-1">
          <div className="col-span-2 space-y-1.5">
            <Label htmlFor="resource_name">Name</Label>
            <Input
              id="resource_name"
              value={form.resource_name}
              onChange={(e) => set("resource_name", e.target.value)}
              placeholder="e.g. ARRI Alexa Mini LF"
            />
          </div>

          <div className="space-y-1.5">
            <Label>Type</Label>
            <Select value={form.type} onValueChange={(v) => set("type", v as BookingResourceType)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {typeOptions.map((t) => (
                  <SelectItem key={t} value={t} className="capitalize">
                    {t}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label>Status</Label>
            <Select value={form.status} onValueChange={(v) => set("status", v as BookingStatus)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((s) => (
                  <SelectItem key={s} value={s} className="capitalize">
                    {s.replace(/_/g, " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="start_date">Start date</Label>
            <Input id="start_date" type="date" value={form.start_date} onChange={(e) => set("start_date", e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="end_date">End date</Label>
            <Input id="end_date" type="date" value={form.end_date} onChange={(e) => set("end_date", e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contact_name">Contact</Label>
            <Input id="contact_name" value={form.contact_name} onChange={(e) => set("contact_name", e.target.value)} />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="contact_phone">Phone</Label>
            <Input id="contact_phone" value={form.contact_phone} onChange={(e) => set("contact_phone", e.target.value)} />
          </div>

          <div className="col-span-2 space-y-1.5">
            <Label htmlFor="notes">Notes</Label>
            <Textarea id="notes" rows={3} value={form.notes} onChange={(e) => set("notes", e.target.value)} />
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="brand" onClick={handleSubmit} disabled={!valid} loading={submitting}>
            {isEdit ? "Save changes" : "Create booking"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
