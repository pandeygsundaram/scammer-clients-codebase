"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  BriefcaseBusiness,
  CalendarDays,
  Clock3,
  FileText,
  MapPin,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";

type Props = {
  application: any;
  onClose: () => void;
  getStatusIcon?: (status: string) => any;
  getStatusColor?: (status: string) => string;
  onAcceptOffer?: (appId: number) => void;
  onShowContractSigning?: (app: any) => void;
};

const STATUS_META: Record<string, { label: string; className: string }> = {
  pending: { label: "Pending: Under Review", className: "border-amber-200 bg-amber-50 text-amber-700" },
  shortlisted: { label: "Shortlisted: Callback Scheduled", className: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  audition_scheduled: { label: "Callback Scheduled", className: "border-emerald-200 bg-emerald-50 text-emerald-700" },
  negotiation_callback: { label: "Offer and Negotiation", className: "border-blue-200 bg-blue-50 text-blue-700" },
  selected: { label: "Booked: Role Confirmed", className: "border-blue-200 bg-blue-50 text-blue-700" },
  rejected: { label: "Rejected: Not Selected", className: "border-red-200 bg-red-50 text-red-600" },
  withdrawn: { label: "Withdrawn", className: "border-orange-200 bg-orange-50 text-orange-700" },
  expired: { label: "Expired: No Response", className: "border-red-200 bg-red-50 text-red-600" },
  cancelled: { label: "Cancelled", className: "border-orange-200 bg-orange-50 text-orange-700" },
};

function normalizeStatus(value?: string) {
  const status = String(value || "pending").trim().toLowerCase();
  const aliases: Record<string, string> = {
    "under review": "pending",
    "1st shortlist": "shortlisted",
    "2nd shortlist": "shortlisted",
    shortlisted_1: "shortlisted",
    shortlisted_2: "shortlisted",
    "audition scheduled": "audition_scheduled",
    "negotiation & callback": "negotiation_callback",
    offer: "negotiation_callback",
    selected: "selected",
    booked: "selected",
    rejected: "rejected",
    withdrawn: "withdrawn",
    expired: "expired",
    cancelled: "cancelled",
  };
  return aliases[status] || status;
}

function formatDate(value?: string, withYear = true) {
  if (!value) return "TBA";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(withYear ? { year: "numeric" } : {}),
  });
}

function formatTime(value?: string) {
  if (!value) return "";
  const [hours = "0", minutes = "00"] = value.split(":");
  const hour = Number(hours);
  if (Number.isNaN(hour)) return value;
  return `${hour % 12 || 12}:${minutes} ${hour >= 12 ? "PM" : "AM"}`;
}

function timeRange(start?: string, end?: string) {
  const from = formatTime(start);
  const to = formatTime(end);
  return from && to ? `${from} - ${to}` : from || to || "TBA";
}

function currency(value?: string | number) {
  return `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

function historyDescription(event: any) {
  if (event.note) return event.note;
  const status = normalizeStatus(event.to_status);
  const descriptions: Record<string, string> = {
    pending: "Casting team reviewing application",
    shortlisted: "Selected for callback round",
    audition_scheduled: "Callback meeting confirmed",
    negotiation_callback: "Offer received",
    selected: "Role confirmed",
    rejected: "Not selected for role",
    withdrawn: "Application withdrawn",
    expired: "No response received",
    cancelled: "Application cancelled",
  };
  return descriptions[status] || "Application status updated";
}

export function ApplicationDetailsDialogEnhanced({ application, onClose }: Props) {
  const [showWithdrawConfirm, setShowWithdrawConfirm] = useState(false);
  const [withdrawing, setWithdrawing] = useState(false);
  const [withdrawalReason, setWithdrawalReason] = useState("");
  const [error, setError] = useState("");

  const status = normalizeStatus(
    application.application_status || application.backendStatus || application.status,
  );
  const statusMeta = STATUS_META[status] || STATUS_META.pending;

  const history = useMemo(
    () => [...(application.application_history || [])].reverse(),
    [application.application_history],
  );
  const callbacks = application.callback_schedules || [];
  const negotiations = application.payment_negotiations || [];
  const shootings = application.shooting_schedules || [];
  const callback = callbacks[callbacks.length - 1];
  const negotiation = negotiations[negotiations.length - 1];
  const shooting = shootings[shootings.length - 1];

  const withdraw = async () => {
    setWithdrawing(true);
    setError("");
    try {
      await api.patch("/audition-projects/submit-application/", {
        instance: application.id,
        withdrawal_reason: withdrawalReason.trim(),
      });
      onClose();
    } catch (requestError) {
      console.error("Failed to withdraw application", requestError);
      setError("Unable to withdraw the application. Please try again.");
    } finally {
      setWithdrawing(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[92vh] w-[calc(100%-24px)] max-w-[430px] overflow-y-auto rounded-xl p-0">
        <DialogTitle className="sr-only">Audition status</DialogTitle>
        <DialogDescription className="sr-only">Application timeline and audition details</DialogDescription>

        <div className="p-5">
          <div className="flex items-start justify-between gap-4 pr-6">
            <div>
              <h2 className="text-lg font-bold text-zinc-900">{application.roleName}</h2>
              <p className="mt-1 text-xs text-zinc-500">
                {application.productionTitle} • {application.productionCompany}
              </p>
            </div>
          </div>

          <Badge className={`mt-4 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase ${statusMeta.className}`}>
            {statusMeta.label}
          </Badge>

          <section className="mt-5">
            <SectionTitle icon={<Clock3 className="h-4 w-4" />}>Application Timeline</SectionTitle>
            {history.length ? (
              <div className="relative ml-2 mt-3 space-y-3 border-l border-zinc-200 pl-5">
                {history.map((event: any, index: number) => {
                  const latest = index === history.length - 1;
                  return (
                    <div key={event.id || index} className="relative">
                      <span className={`absolute -left-[27px] top-2 h-3 w-3 rounded-full border-2 border-white ${latest ? "bg-blue-500" : "bg-emerald-500"}`} />
                      <div className={`rounded-lg border p-3 ${latest ? "border-blue-300 bg-blue-50" : "border-zinc-200 bg-white"}`}>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex min-w-0 items-center gap-1.5">
                            <p className={`truncate text-xs font-bold ${latest ? "text-blue-600" : "text-zinc-900"}`}>
                              {event.to_status || "Applied"}
                            </p>
                            {latest && <Badge className="bg-blue-500 px-1.5 py-0.5 text-[8px] text-white">Latest</Badge>}
                          </div>
                          <span className="shrink-0 text-[9px] text-zinc-500">◷ {formatDate(event.created_at, false)}</span>
                        </div>
                        <p className="mt-1 text-[10px] text-zinc-500">{historyDescription(event)}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-3 text-xs text-zinc-500">No timeline history available.</p>
            )}
          </section>

          {status === "audition_scheduled" && callback && (
            <>
              <section className="mt-5">
                <SectionTitle icon={<BriefcaseBusiness className="h-4 w-4" />}>Last Audition Date</SectionTitle>
                <DateRangePanel start={application.auditionStartDate} end={application.auditionEndDate} />
              </section>

              <section className="mt-5">
                <SectionTitle icon={<CalendarDays className="h-4 w-4" />}>New Callback Details</SectionTitle>
                <div className="mt-3 rounded-xl border border-zinc-300 p-3">
                  <div className="grid grid-cols-2 gap-3">
                    <Detail label="Date and Time" value={formatDate(callback.date)} subValue={timeRange(callback.call_time_from, callback.call_time_to)} />
                    <Detail label="Location" value={callback.address || callback.location || callback.city || "TBA"} subValue={[callback.city, callback.state, callback.pincode].filter(Boolean).join(", ")} />
                  </div>
                  {callback.google_map_link && <MapLink href={callback.google_map_link} />}
                  {(callback.subject?.trim() || callback.message?.trim()) && (
                    <MessageNote subject={callback.subject} message={callback.message} />
                  )}
                </div>
              </section>
            </>
          )}

          {status === "negotiation_callback" && negotiation && (
            <PaymentDetails negotiation={negotiation} />
          )}

          {status === "selected" && (shooting || negotiation) && (
            <ShootingDetails shooting={shooting} negotiation={negotiation} />
          )}

          {error && <p className="mt-4 rounded-lg bg-red-50 p-3 text-xs text-red-600">{error}</p>}

          <div className="mt-5 flex gap-2 border-t border-zinc-100 pt-4">
            <Button variant="outline" className="h-10 flex-1 rounded-lg text-xs" onClick={onClose}>Close</Button>
            {status === "pending" && (
              <Button variant="outline" className="h-10 flex-1 rounded-lg border-red-300 text-xs text-red-500 hover:bg-red-50" onClick={() => setShowWithdrawConfirm(true)}>
                Withdraw Application
              </Button>
            )}
            {status === "audition_scheduled" && callback && (
              <Button className="h-10 flex-1 rounded-lg bg-blue-500 text-xs hover:bg-blue-600">
                <CalendarDays className="mr-2 h-4 w-4" /> Add to Calendar
              </Button>
            )}
          </div>
        </div>

        {showWithdrawConfirm && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full rounded-[22px] bg-white p-5 shadow-2xl">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-100">
                  <AlertCircle className="h-5 w-5 text-red-500" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-zinc-900">
                    Withdraw Application?
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-500">
                    Are you sure you want to withdraw your application for{" "}
                    <strong className="text-zinc-700">{application.roleName}</strong>
                    {" "}in{" "}
                    <strong className="text-zinc-700">{application.productionTitle}</strong>?
                  </p>
                </div>
              </div>

              <label
                htmlFor="withdrawal-reason"
                className="mt-4 block text-[11px] font-medium text-zinc-700"
              >
                Reason (Optional)
              </label>
              <textarea
                id="withdrawal-reason"
                value={withdrawalReason}
                onChange={(event) => setWithdrawalReason(event.target.value)}
                placeholder="e.g., Scheduling conflict, accepted another role..."
                rows={3}
                className="mt-2 w-full resize-none rounded-lg border border-zinc-300 px-3 py-2.5 text-xs text-zinc-900 outline-none placeholder:text-zinc-400 focus:border-red-400 focus:ring-2 focus:ring-red-100"
              />

              <div className="mt-4 flex gap-2">
                <Button
                  variant="outline"
                  className="h-10 flex-1 rounded-xl"
                  disabled={withdrawing}
                  onClick={() => setShowWithdrawConfirm(false)}
                >
                  Cancel
                </Button>
                <Button
                  className="h-10 flex-1 rounded-xl bg-red-500 hover:bg-red-600"
                  disabled={withdrawing}
                  onClick={withdraw}
                >
                  {withdrawing ? "Withdrawing..." : "Withdraw Application"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function SectionTitle({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return <h3 className="flex items-center gap-2 text-xs font-bold text-zinc-900">{icon}{children}</h3>;
}

function Detail({ label, value, subValue }: { label: string; value: string; subValue?: string }) {
  return (
    <div>
      <p className="text-[8px] font-semibold uppercase tracking-wide text-zinc-400">{label}</p>
      <p className="mt-1 text-xs font-bold text-zinc-900">{value}</p>
      {subValue && <p className="mt-0.5 text-[9px] text-zinc-500">{subValue}</p>}
    </div>
  );
}

function DateRangePanel({ start, end }: { start?: string; end?: string }) {
  return (
    <div className="mt-3 flex items-center justify-between rounded-lg border border-zinc-200 p-3">
      <Detail label="Start Date" value={formatDate(start)} />
      <span className="text-[9px] text-zinc-400">→</span>
      <Detail label="End Date" value={formatDate(end)} />
    </div>
  );
}

function MapLink({ href }: { href: string }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="mt-1 inline-block text-[10px] font-semibold text-blue-600 hover:underline">View on Google Maps →</a>;
}

function MessageNote({ subject, message }: { subject?: string; message?: string }) {
  if (!subject?.trim() && !message?.trim()) return null;
  return (
    <div className="mt-3 rounded-lg bg-zinc-50 p-3 text-[10px] text-zinc-700">
      {subject?.trim() && <p className="font-bold text-zinc-900">{subject}</p>}
      {message?.trim() && <p className={subject?.trim() ? "mt-1 whitespace-pre-line" : "whitespace-pre-line"}>{message}</p>}
    </div>
  );
}

function PaymentDetails({ negotiation }: { negotiation: any }) {
  return (
    <section className="mt-5">
      <SectionTitle icon={<FileText className="h-4 w-4" />}>Payment Details</SectionTitle>
      <div className="mt-3 rounded-xl border border-emerald-400 p-3">
        <DateRangePanel start={negotiation.shooting_start_date} end={negotiation.shooting_end_date} />
        <div className="mt-3 rounded-lg border border-emerald-100 bg-emerald-50 p-3">
          <p className="text-[8px] font-semibold uppercase text-emerald-700">Total Pay</p>
          <p className="mt-1 text-xl font-bold text-emerald-800">{currency(negotiation.professional_fee)}</p>
          <p className="text-[9px] text-emerald-700">Per Call Sheet • {negotiation.total_shoot_days || 0} shooting days</p>
        </div>
        <PaymentSchedule negotiation={negotiation} />
        <MessageNote subject={negotiation.subject} message={negotiation.message || negotiation.payment_note} />
      </div>
    </section>
  );
}

function PaymentSchedule({ negotiation }: { negotiation: any }) {
  const installment = negotiation.payment_method === "installment";
  return (
    <div className="mt-3">
      <div className="flex items-center justify-between">
        <p className="text-[9px] font-bold text-zinc-900">Payment Schedule</p>
        <Badge className={installment ? "bg-amber-100 text-[8px] text-amber-700" : "bg-emerald-100 text-[8px] text-emerald-700"}>
          {installment ? "Installment" : "Full Payment"}
        </Badge>
      </div>
      <div className="mt-2 space-y-2">
        {installment ? (
          (negotiation.payment_structures || []).map((item: any) => (
            <div key={item.id} className="flex items-center justify-between rounded-lg border border-zinc-200 p-2.5">
              <div><p className="text-[9px] font-semibold uppercase text-zinc-700">{item.milestone} ({Number(item.percentage)}%)</p></div>
              <p className="text-[10px] font-bold">{currency(item.amount)}</p>
            </div>
          ))
        ) : (
          <div className="flex items-center justify-between rounded-lg border border-zinc-200 p-2.5">
            <div><p className="text-[9px] font-semibold uppercase text-zinc-700">Full Payment (100%)</p>{negotiation.payment_due_date && <p className="text-[8px] text-zinc-400">On {formatDate(negotiation.payment_due_date)}</p>}</div>
            <p className="text-[10px] font-bold">{currency(negotiation.professional_fee)}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function ShootingDetails({ shooting, negotiation }: { shooting?: any; negotiation?: any }) {
  const start = shooting?.shooting_start_date || negotiation?.shooting_start_date;
  const end = shooting?.shooting_end_date || negotiation?.shooting_end_date;
  return (
    <section className="mt-5">
      <SectionTitle icon={<CalendarDays className="h-4 w-4" />}>Shooting Details</SectionTitle>
      <div className="mt-3 rounded-xl border border-emerald-400 p-3">
        <DateRangePanel start={start} end={end} />
        {shooting && (shooting.address || shooting.location || shooting.city) && (
          <div className="mt-3 rounded-lg border border-zinc-200 p-3">
            <div className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 text-blue-500" />
              <div>
                <p className="text-[8px] font-semibold uppercase text-zinc-400">Address</p>
                <p className="text-xs font-bold">{shooting.address || shooting.location || shooting.city}</p>
                <p className="text-[9px] text-zinc-500">{[shooting.city, shooting.state, shooting.pincode].filter(Boolean).join(", ")}</p>
                {shooting.google_map_link && <MapLink href={shooting.google_map_link} />}
                {(shooting.call_time_from || shooting.call_time_to) && <p className="mt-1 text-[9px] text-zinc-600">◷ {timeRange(shooting.call_time_from, shooting.call_time_to)}</p>}
              </div>
            </div>
          </div>
        )}
        {negotiation && (
          <>
            <div className="mt-3 rounded-lg border border-emerald-100 bg-emerald-50 p-3">
              <p className="text-[8px] font-semibold uppercase text-emerald-700">Total Pay</p>
              <p className="text-xl font-bold text-emerald-800">{currency(negotiation.professional_fee)}</p>
              <p className="text-[9px] text-emerald-700">Per Call Sheet</p>
            </div>
            <PaymentSchedule negotiation={negotiation} />
          </>
        )}
        <MessageNote subject={shooting?.subject || negotiation?.subject} message={shooting?.message || negotiation?.message || negotiation?.payment_note} />
      </div>
    </section>
  );
}