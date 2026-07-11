"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  ClipboardList,
  Wallet,
  MapPin,
  Clock,
  MessageSquare,
  Phone,
  Mail,
  User,
  Building2,
  Check,
  Loader2,
  ExternalLink,
  Download,
  Receipt,
  History,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { useBookingChatStore } from "@/store/useBookingChatStore";
import { useOrderDetailQuery } from "../../lib/api/queries";
import type { OrderRole, DetailDay, DetailLineItem, ActivityEntry } from "../../lib/api/orderDetail";
import { BookingStatusBadge } from "../shared/BookingStatusBadge";
import { BookingActions } from "../AllBookings/expanded/BookingActions";
import type { BookingStatus } from "../../lib/utils/types";

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/* Progress stepper. Order of the booking lifecycle from the design. */
const STEPS = [
  "Booking Created",
  "Notification Sent",
  "Accepted",
  "Confirmed",
  "In Progress",
  "Wrapped",
  "Completed",
] as const;

/** How many steps are complete for a given raw order status. */
function completedSteps(status: string): number {
  switch (status) {
    case "pending":
      return 2; // created + notified, awaiting acceptance
    case "accepted":
      return 3;
    case "confirmed":
    case "published":
      return 4;
    case "in_progress":
      return 5;
    case "completed":
      return 7;
    default:
      return 2;
  }
}

const RAW_TO_BADGE: Record<string, BookingStatus> = {
  pending: "pending",
  accepted: "confirmed",
  confirmed: "confirmed",
  published: "confirmed",
  in_progress: "in_progress",
  completed: "completed",
  cancelled: "cancelled",
  refunded: "cancelled",
  rejected: "declined",
  declined: "declined",
};

type Tab = "overview" | "payment" | "activity";

export function OrderDetailView({ orderId, role }: { orderId: string; role: OrderRole }) {
  const router = useRouter();
  const { data, isLoading, isError } = useOrderDetailQuery(orderId, role);
  const [tab, setTab] = useState<Tab>("overview");

  if (isLoading) {
    return (
      <div className="mx-auto px-4 py-10">
        <div className="flex justify-center items-center gap-2 text-gray-400">
          <Loader2 className="h-5 w-5 animate-spin" /> Loading booking...
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="mx-auto px-4 py-16 text-center">
        <p className="text-lg font-semibold text-gray-800">Booking not found</p>
        <p className="mt-1 text-sm text-gray-500">We couldn&apos;t load this booking&apos;s details.</p>
        <Button variant="outline" className="mt-4" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" /> Go back
        </Button>
      </div>
    );
  }

  const badge = RAW_TO_BADGE[data.status] ?? "pending";
  const isClosed = data.status === "cancelled" || data.status === "rejected" || data.status === "declined";

  return (
    <div className="mx-auto px-4 py-6 sm:px-6">
      {/* Back */}
      <button
        type="button"
        onClick={() => router.push(role === "jobs" ? "/jobs" : "/booking")}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-gray-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to {role === "jobs" ? "Orders & Booking" : "Bookings"}
      </button>

      {/* Header card */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-xl font-bold text-gray-900">{data.talentName ?? "Booking"}</h1>
              <BookingStatusBadge status={badge} />
            </div>
            <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-gray-500">
              {data.orderNumber && <span>Order {data.orderNumber}</span>}
              {data.project && (
                <span className="inline-flex items-center gap-1">
                  <span className="h-1 w-1 rounded-full bg-gray-300" />
                  {data.project}
                </span>
              )}
              {data.orderDate && (
                <span className="inline-flex items-center gap-1">
                  <span className="h-1 w-1 rounded-full bg-gray-300" />
                  Ordered {data.orderDate}
                </span>
              )}
            </div>
          </div>

          {/* Role-aware actions (reuses the row action logic). */}
          {data.primaryBooking && (
            <div className="shrink-0">
              <BookingActions booking={data.primaryBooking} variant={role} hideViewDetails />
            </div>
          )}
        </div>

        {/* Progress stepper */}
        {!isClosed && <Stepper completed={completedSteps(data.status)} />}
      </div>

      {/* Tabs */}
      <div className="mt-5 border-b border-gray-200">
        <div className="flex gap-6 justify-self-start">
          {([
            ["overview", "Overview & Call Sheet"],
            ["payment", "Payment"],
            ["activity", "Activity Log"],
          ] as [Tab, string][]).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`-mb-px border-b-2 pb-3 text-sm font-medium transition-colors ${
                tab === id
                  ? "border-blue-600 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        {tab === "overview" && <OverviewTab data={data} role={role} />}
        {tab === "payment" && <PaymentTab data={data} />}
        {tab === "activity" && <ActivityTab data={data} />}
      </div>
    </div>
  );
}

/* ---------------- Stepper ---------------- */

function Stepper({ completed }: { completed: number }) {
  return (
    <div className="mt-6 overflow-x-auto pb-1">
      <div className="flex min-w-[640px] items-center">
        {STEPS.map((label, i) => {
          const done = i < completed;
          const active = i === completed - 1;
          const isLast = i === STEPS.length - 1;
          return (
            <div key={label} className="flex flex-1 items-center last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs font-semibold ${
                    done
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-gray-300 bg-white text-gray-400"
                  }`}
                >
                  {done ? <Check className="h-4 w-4" /> : i + 1}
                </div>
                <span
                  className={`mt-1.5 whitespace-nowrap text-[11px] ${
                    active ? "font-semibold text-blue-600" : done ? "text-gray-700" : "text-gray-400"
                  }`}
                >
                  {label}
                </span>
              </div>
              {!isLast && (
                <div className={`mx-1 h-0.5 flex-1 ${i < completed - 1 ? "bg-blue-600" : "bg-gray-200"}`} />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ---------------- Overview tab ---------------- */

function OverviewTab({
  data,
  role,
}: {
  data: NonNullable<ReturnType<typeof useOrderDetailQuery>["data"]>;
  role: OrderRole;
}) {
  const [activeDay, setActiveDay] = useState(0);
  const day = data.days[activeDay] ?? data.days[0];

  return (
    <div className="space-y-5">
      {/* Summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <SummaryCard
          icon={<CalendarDays className="h-5 w-5 text-blue-600" />}
          tint="bg-blue-50"
          value={data.shootDaysLabel}
          label={data.shootDaysSub}
        />
        <SummaryCard
          icon={<ClipboardList className="h-5 w-5 text-violet-600" />}
          tint="bg-violet-50"
          value={data.callSheet?.name ?? "-"}
          label="Call sheet"
        />
        <SummaryCard
          icon={<Wallet className="h-5 w-5 text-green-600" />}
          tint="bg-green-50"
          value={inr(data.totalAmount)}
          label="Total fee"
        />
      </div>

      {/* Details + Contact */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm lg:col-span-2">
          <h3 className="mb-4 text-sm font-semibold text-gray-900">
            {role === "jobs" ? "Client & Booking Details" : "Talent / Vendor Details"}
          </h3>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <Field label={role === "jobs" ? "Client" : "Name"} value={role === "jobs" ? data.clientName : data.talentName} />
            <Field label="Project" value={data.project} />
            {data.department && <Field label="Department / Role" value={data.department} />}
            <Field label="Service" value={data.service} sub={data.serviceSub} />
            <Field label="Session Dates" value={[data.startDate, data.endDate].filter(Boolean).join(" - ") || undefined} />
            <Field label="Order Date" value={data.orderDate} />
          </dl>

          {/* Location */}
          {data.location && (data.location.name || data.location.address) && (
            <div className="mt-5 rounded-xl border border-gray-100 bg-gray-50/60 p-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-rose-50">
                  <MapPin className="h-5 w-5 text-rose-500" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-gray-900">{data.location.name ?? "Location"}</p>
                  {[data.location.address, data.location.city, data.location.state].filter(Boolean).length > 0 && (
                    <p className="mt-0.5 text-sm text-gray-500">
                      {[data.location.address, data.location.city, data.location.state].filter(Boolean).join(", ")}
                    </p>
                  )}
                </div>
                {data.location.mapsUrl && (
                  <a
                    href={data.location.mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    Google Maps <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Contact card */}
        <ContactCard data={data} role={role} />
      </div>

      {/* Per-day / per-period call sheets */}
      {data.days.length > 0 && (
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h3 className="mb-4 text-sm font-semibold text-gray-900">Shoot Schedule</h3>
          {data.days.length > 1 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {data.days.map((d, i) => (
                <button
                  key={d.label}
                  type="button"
                  onClick={() => setActiveDay(i)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    i === activeDay
                      ? "border-blue-600 bg-blue-600 text-white"
                      : "border-gray-200 text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          )}
          {day && <DayCard day={day} />}
        </div>
      )}

      {/* Production notes */}
      {data.notes && (
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <h3 className="mb-2 text-sm font-semibold text-gray-900">Production Notes</h3>
          <p className="whitespace-pre-line text-sm leading-relaxed text-gray-600">{data.notes}</p>
        </div>
      )}
    </div>
  );
}

function DayCard({ day }: { day: DetailDay }) {
  return (
    <div className="rounded-xl border border-gray-100 bg-gray-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-gray-900">{day.label}</p>
          <p className="text-sm text-gray-500">{day.dateText || "-"}</p>
        </div>
        {day.callSheet?.name && (
          <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-600">
            {day.callSheet.name}
          </span>
        )}
      </div>
      {(day.callSheet?.from || day.callSheet?.to) && (
        <div className="mt-3 inline-flex items-center gap-1.5 text-sm text-gray-600">
          <Clock className="h-4 w-4 text-gray-400" />
          {[day.callSheet?.from, day.callSheet?.to].filter(Boolean).join(" - ")}
        </div>
      )}
    </div>
  );
}

function ContactCard({
  data,
  role,
}: {
  data: NonNullable<ReturnType<typeof useOrderDetailQuery>["data"]>;
  role: OrderRole;
}) {
  const openChat = useBookingChatStore((s) => s.open);
  const b = data.primaryBooking;
  const contact = data.contact;

  const title = role === "jobs" ? "Client Contact" : "Talent / Vendor Contact";
  const name = contact?.name ?? (role === "jobs" ? data.clientName : data.talentName) ?? "-";

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h3 className="mb-4 text-sm font-semibold text-gray-900">{title}</h3>
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-blue-50 text-blue-600">
          {role === "jobs" ? <Building2 className="h-5 w-5" /> : <User className="h-5 w-5" />}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-gray-900">{name}</p>
          {contact?.role && <p className="truncate text-xs text-gray-500">{contact.role}</p>}
        </div>
      </div>

      <div className="mt-4 space-y-2 text-sm">
        {contact?.phone && (
          <a href={`tel:${contact.phone}`} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <Phone className="h-4 w-4 text-gray-400" /> {contact.phone}
          </a>
        )}
        {contact?.email && (
          <a href={`mailto:${contact.email}`} className="flex items-center gap-2 text-gray-600 hover:text-gray-900">
            <Mail className="h-4 w-4 text-gray-400" /> <span className="truncate">{contact.email}</span>
          </a>
        )}
      </div>

      <Button
        className="mt-4 w-full gap-1.5"
        variant="outline"
        disabled={!b?.resource_id}
        onClick={() => {
          if (!b?.resource_id) return;
          openChat({
            userId: b.resource_id,
            name,
            userType: b.type,
            preResolved: role === "jobs",
          });
        }}
      >
        <MessageSquare className="h-4 w-4" />
        {role === "jobs" ? "Message Client" : "Message Talent / Vendor"}
      </Button>
    </div>
  );
}

/* ---------------- Small pieces ---------------- */

function SummaryCard({
  icon,
  tint,
  value,
  label,
}: {
  icon: React.ReactNode;
  tint: string;
  value: string;
  label: string;
}) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${tint}`}>{icon}</div>
      <p className="truncate text-lg font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500">{label}</p>
    </div>
  );
}

function Field({ label, value, sub }: { label: string; value?: string; sub?: string }) {
  return (
    <div>
      <dt className="text-xs font-medium uppercase tracking-wide text-gray-400">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-gray-900">{value || "-"}</dd>
      {sub && <dd className="text-xs text-gray-500">{sub}</dd>}
    </div>
  );
}

function EmptyState({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 py-16 text-center">
      <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-white text-gray-300 shadow-sm">
        {icon}
      </div>
      <p className="text-sm font-medium text-gray-500">{title}</p>
    </div>
  );
}

/* ---------------- Payment tab ---------------- */

const PAY_STATUS_TONE: { match: RegExp; cls: string }[] = [
  { match: /paid|success|complete/i, cls: "bg-green-50 text-green-600 border-green-100" },
  { match: /partial|advance/i, cls: "bg-amber-50 text-amber-600 border-amber-100" },
  { match: /refund/i, cls: "bg-orange-50 text-orange-600 border-orange-100" },
  { match: /overdue|fail/i, cls: "bg-red-50 text-red-500 border-red-100" },
];
function payTone(status?: string): string {
  const hit = PAY_STATUS_TONE.find((t) => status && t.match.test(status));
  return hit?.cls ?? "bg-gray-100 text-gray-500 border-gray-200";
}

function PaymentTab({
  data,
}: {
  data: NonNullable<ReturnType<typeof useOrderDetailQuery>["data"]>;
}) {
  return (
    <div className="space-y-5">
      {/* Payment summary */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-400">Total Payable</p>
            <p className="mt-1 text-2xl font-bold text-gray-900">{inr(data.totalAmount)}</p>
          </div>
          <span
            className={`rounded-full border px-3 py-1 text-xs font-semibold ${payTone(data.paymentStatus)}`}
          >
            {data.paymentStatus ?? "Pending"}
          </span>
        </div>
        <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 border-t border-gray-100 pt-4 sm:grid-cols-3">
          <Field label="Payment Method" value={data.paymentMethod} />
          <Field label="Transaction ID" value={data.paymentId} />
          <Field label="Order No" value={data.orderNumber} />
        </dl>
      </div>

      {/* Fee breakdown */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
        <h3 className="mb-4 text-sm font-semibold text-gray-900">Fee Breakdown</h3>
        {data.lineItems.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[520px] text-sm">
              <thead>
                <tr className="border-b border-gray-100 text-left text-xs uppercase tracking-wide text-gray-400">
                  <th className="pb-2 font-medium">Item</th>
                  <th className="pb-2 font-medium">Service</th>
                  <th className="pb-2 text-right font-medium">Subtotal</th>
                  <th className="pb-2 text-right font-medium">GST</th>
                  <th className="pb-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody>
                {data.lineItems.map((li: DetailLineItem, i: number) => (
                  <tr key={i} className="border-b border-gray-50 last:border-0">
                    <td className="py-2.5 font-medium text-gray-900">{li.name}</td>
                    <td className="py-2.5 text-gray-500">{li.service ?? "-"}</td>
                    <td className="py-2.5 text-right text-gray-700">{inr(li.subtotal)}</td>
                    <td className="py-2.5 text-right text-gray-700">{inr(li.tax)}</td>
                    <td className="py-2.5 text-right font-semibold text-gray-900">{inr(li.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-sm text-gray-500">No line items.</p>
        )}

        {/* Totals */}
        <div className="mt-4 space-y-2 border-t border-gray-100 pt-4 text-sm">
          <div className="flex justify-between text-gray-500">
            <span>Subtotal</span>
            <span className="text-gray-700">{inr(data.subtotal)}</span>
          </div>
          <div className="flex justify-between text-gray-500">
            <span>GST</span>
            <span className="text-gray-700">{inr(data.gstAmount)}</span>
          </div>
          <div className="flex justify-between text-base font-bold text-gray-900">
            <span>Total</span>
            <span>{inr(data.totalAmount)}</span>
          </div>
        </div>
      </div>

      {/* Invoice (producer detail carries the PDF) */}
      {data.invoiceUrl && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50">
              <Receipt className="h-5 w-5 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-gray-900">
                Invoice {data.invoiceNumber ?? ""}
              </p>
              <p className="text-xs text-gray-500">Tax invoice for this booking</p>
            </div>
          </div>
          <a
            href={data.invoiceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Download className="h-4 w-4" /> Download
          </a>
        </div>
      )}
    </div>
  );
}

/* ---------------- Activity tab ---------------- */

function ActivityTab({
  data,
}: {
  data: NonNullable<ReturnType<typeof useOrderDetailQuery>["data"]>;
}) {
  if (data.activityLog.length === 0) {
    return <EmptyState icon={<History className="h-5 w-5" />} title="No activity recorded yet" />;
  }
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
      <h3 className="mb-5 text-sm font-semibold text-gray-900">Activity Log</h3>
      <ol className="relative space-y-6 border-l border-gray-200 pl-6">
        {data.activityLog.map((a: ActivityEntry, i: number) => (
          <li key={i} className="relative">
            <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-blue-600 shadow-sm" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-gray-900">{a.message ?? "Update"}</p>
              {a.when && <span className="text-xs text-gray-400">{a.when}</span>}
            </div>
            {a.description && <p className="mt-0.5 text-sm text-gray-500">{a.description}</p>}
          </li>
        ))}
      </ol>
    </div>
  );
}
