"use client";

import { CalendarDays, Clock, FileText, IndianRupee, Mail, Phone, XCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { statusStyle, typeStyle } from "../config";
import type { CalendarEventRow } from "../types";
import { formatCurrency, formatDuration, formatShortDate, formatTimeRange } from "../utils";

function Field({
  icon: Icon,
  label,
  children,
}: {
  icon: React.ElementType;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/40 p-3">
      <div className="flex items-center gap-1.5 mb-1.5">
        <Icon className="h-3.5 w-3.5 text-zinc-400" />
        <span className="text-[10px] text-zinc-400 uppercase tracking-wider">{label}</span>
      </div>
      {children}
    </div>
  );
}

/** Full booking detail, opened by clicking any event in any of the four views. */
export function EventDetailModal({
  event,
  open,
  onOpenChange,
}: {
  event: CalendarEventRow | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!event) return null;

  const sStyle = statusStyle(event.status);
  const tStyle = typeStyle(event.type_key);
  const TypeIcon = tStyle.icon;
  const contact = event.counterparty;
  const isCancelled = event.status === "cancelled";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[520px] p-0 gap-0 rounded-2xl overflow-hidden">
        <DialogHeader className="px-5 py-4 border-b border-zinc-100 space-y-1 text-left">
          <div className="flex items-center gap-2.5">
            <DialogTitle className="text-[19px] text-zinc-900" style={{ fontWeight: 700 }}>
              {event.code || event.type_label}
            </DialogTitle>
            <Badge variant="outline" className={cn("text-[11px] rounded-lg", sStyle.className)}>
              {event.status_label}
            </Badge>
          </div>
          <DialogDescription className="text-[13px] text-zinc-500">
            {event.project || event.event_type_label}
          </DialogDescription>
        </DialogHeader>

        <div className="px-5 py-4 space-y-3 max-h-[70vh] overflow-y-auto">
          {/* Subject of the booking - inventory when there is one, else the title. */}
          <div className="flex items-center gap-3 rounded-xl border border-zinc-200/80 p-3">
            <div
              className={cn(
                "h-11 w-11 rounded-xl flex items-center justify-center shrink-0 border",
                tStyle.bg,
                tStyle.border,
              )}
            >
              <TypeIcon className={cn("h-5 w-5", tStyle.color)} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] text-zinc-900 truncate" style={{ fontWeight: 600 }}>
                {event.inventory?.name || event.title}
              </p>
              <p className="text-[12px] text-zinc-400 truncate">
                {[event.inventory?.code, event.inventory?.location].filter(Boolean).join(" · ") ||
                  event.event_type_label}
              </p>
            </div>
            <Badge
              variant="outline"
              className={cn("text-[11px] rounded-lg shrink-0", tStyle.bg, tStyle.color, tStyle.border)}
            >
              {event.type_label}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field icon={CalendarDays} label="Date">
              <p className="text-[13px] text-zinc-900" style={{ fontWeight: 600 }}>
                {event.start_date ? formatShortDate(event.start_date) : "-"}
              </p>
              {event.duration_days > 1 && event.end_date && (
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  to {formatShortDate(event.end_date)} ({event.duration_days} days)
                </p>
              )}
            </Field>

            <Field icon={Clock} label="Time">
              <p className="text-[13px] text-zinc-900" style={{ fontWeight: 600 }}>
                {formatTimeRange(event)}
              </p>
              {event.duration_hours ? (
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  ({formatDuration(event.duration_hours)})
                </p>
              ) : null}
            </Field>
          </div>

          {contact && (
            <div className="rounded-xl border border-zinc-200/80 p-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-[#007FFF]/10 flex items-center justify-center shrink-0">
                  <span className="text-[12px] text-[#007FFF]" style={{ fontWeight: 700 }}>
                    {contact.initials}
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-[14px] text-zinc-900 truncate" style={{ fontWeight: 600 }}>
                    {contact.name}
                  </p>
                  {contact.company && (
                    <p className="text-[12px] text-zinc-400 truncate">{contact.company}</p>
                  )}
                </div>
              </div>

              {(contact.phone || contact.email) && (
                <div className="mt-3 pt-3 border-t border-zinc-100 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {contact.phone && (
                    <a
                      href={`tel:${contact.phone}`}
                      className="flex items-center gap-1.5 text-[12px] text-zinc-600 hover:text-[#007FFF] min-w-0"
                    >
                      <Phone className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                      <span className="truncate">{contact.phone}</span>
                    </a>
                  )}
                  {contact.email && (
                    <a
                      href={`mailto:${contact.email}`}
                      className="flex items-center gap-1.5 text-[12px] text-zinc-600 hover:text-[#007FFF] min-w-0"
                    >
                      <Mail className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                      <span className="truncate">{contact.email}</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          )}

          {event.amount > 0 && (
            <div className="rounded-xl border border-[#007FFF]/20 bg-[#007FFF]/[0.04] p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <IndianRupee className="h-3.5 w-3.5 text-[#007FFF]" />
                <span className="text-[10px] text-[#007FFF] uppercase tracking-wider">Amount</span>
              </div>
              <p className="text-[22px] text-zinc-900" style={{ fontWeight: 700 }}>
                {formatCurrency(event.amount)}
              </p>
            </div>
          )}

          {/* Cancellations are kept, not deleted - surface when and why. */}
          {isCancelled && (
            <div className="rounded-xl border border-red-200 bg-red-50/60 p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <XCircle className="h-3.5 w-3.5 text-red-500" />
                <span className="text-[10px] text-red-600 uppercase tracking-wider">Cancelled</span>
              </div>
              <p className="text-[13px] text-red-700">
                {event.cancel_reason || "This booking was cancelled."}
              </p>
              {event.cancelled_at && (
                <p className="text-[11px] text-red-400 mt-1">
                  on {new Date(event.cancelled_at).toLocaleString("en-IN")}
                </p>
              )}
            </div>
          )}

          {event.note && (
            <Field icon={FileText} label="Notes">
              <p className="text-[13px] text-zinc-700 whitespace-pre-wrap">{event.note}</p>
            </Field>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
