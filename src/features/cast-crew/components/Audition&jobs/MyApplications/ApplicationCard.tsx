"use client";

import React from "react";
import {
  BriefcaseBusiness,
  Building2,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  CircleCheck,
  Clapperboard,
  Clock,
  Clock3,
  Eye,
  ExternalLink,
  FileVideo,
  MapPin,
  MessageCircle,
  Phone,
  Star,
  UserRoundX,
  UsersRound,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface ApplicationCardProps {
  application: any;
  onViewDetails: () => void;
  onViewRoleDetails: () => void;
  onMessage: (application: any) => void;
  onShowContractSigning: (application: any) => void;
}

const STATUS_CONFIG: Record<string, { label: string; className: string; icon: React.ElementType }> = {
  pending: { label: "Under Review", className: "border-[#FEE685] bg-[#FFFBEB] text-[#BB4D00]", icon: Clock3 },
  shortlisted_1: { label: "Shortlisted", className: "border-[#A4F4CF] bg-[#ECFDF5] text-[#007A55]", icon: Star },
  shortlisted_2: { label: "Shortlisted", className: "border-[#A4F4CF] bg-[#ECFDF5] text-[#007A55]", icon: Star },
  shortlisted: { label: "Shortlisted", className: "border-[#A4F4CF] bg-[#ECFDF5] text-[#007A55]", icon: Star },
  audition_scheduled: { label: "Callback Invited", className: "border-[#A4F4CF] bg-[#ECFDF5] text-[#007A55]", icon: Star },
  negotiation_callback: { label: "Offer Received", className: "border-[#DDD6FF] bg-[#F5F3FF] text-[#7008E7]", icon: BriefcaseBusiness },
  selected: { label: "Booked", className: "border-[#007FFF33] bg-[#007FFF1A] text-[#007FFF]", icon: CircleCheck },
  rejected: { label: "Not Selected", className: "border-[#FFC9C9] bg-[#FEF2F2] text-[#E7000B]", icon: XCircle },
  withdrawn: { label: "Withdrawn", className: "border-[#FFD6A8] bg-[#FFF7ED] text-[#CA3500]", icon: UserRoundX },
  expired: { label: "Expired No Response", className: "border-[#FFC9C9] bg-[#FEF2F2] text-[#E7000B]", icon: XCircle },
};

const STEPS = ["Submitted", "Viewed", "Reviewed", "Shortlisted", "Call Back Schedule", "Booked", "Role Confirmed"];
const ACTIVE_STEP: Record<string, number> = {
  pending: 2,
  shortlisted_1: 3,
  shortlisted_2: 3,
  shortlisted: 3,
  audition_scheduled: 4,
  negotiation_callback: 4,
  selected: 5,
};

function dateRange(start?: string, end?: string) {
  if (!start) return "TBA";
  const format = (value: string) => new Date(value).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
  // Keep the API order exactly as received. Do not reorder start/end dates.
  return end && end !== start ? `${format(start)} - ${format(end)}` : format(start);
}

function relativeAppliedDate(value?: string) {
  if (!value) return "recently";
  const days = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 86_400_000));
  if (days === 0) return "today";
  if (days === 1) return "1 day ago";
  if (days < 14) return `${days} days ago`;
  const weeks = Math.floor(days / 7);
  return `${weeks} ${weeks === 1 ? "week" : "weeks"} ago`;
}

function formatTime(value?: string) {
  if (!value) return "";
  const [hours = "0", minutes = "00"] = value.split(":");
  const hour = Number(hours);
  if (Number.isNaN(hour)) return value;
  const suffix = hour >= 12 ? "PM" : "AM";
  const displayHour = hour % 12 || 12;
  return `${displayHour}:${minutes} ${suffix}`;
}

function timeRange(start?: string, end?: string) {
  const startTime = formatTime(start);
  const endTime = formatTime(end);
  if (startTime && endTime) return `${startTime} - ${endTime}`;
  return startTime || endTime || undefined;
}

export const ApplicationCard: React.FC<ApplicationCardProps> = ({ application, onViewDetails, onViewRoleDetails, onMessage, onShowContractSigning }) => {
  const [showNegotiationDetails, setShowNegotiationDetails] = React.useState(false);
  const config = STATUS_CONFIG[application.status] || STATUS_CONFIG.pending;
  const StatusIcon = config.icon;
  const isArchived = ["rejected", "withdrawn", "expired"].includes(application.status);
  const currentStep = ACTIVE_STEP[application.status] ?? 0;
  const isSelfTape = String(application.auditionFormat).toLowerCase().includes("self");
  const callbackSchedule = application.callback_schedules?.[0];
  const hasCallbackNote =
    application.status === "audition_scheduled" &&
    Boolean(callbackSchedule?.subject?.trim() || callbackSchedule?.message?.trim());
  const paymentNegotiations = application.payment_negotiations || [];
  const latestNegotiation = paymentNegotiations[paymentNegotiations.length - 1];
  const shootingSchedules = application.shooting_schedules || [];
  const latestShootingSchedule = shootingSchedules[shootingSchedules.length - 1];
  const hasNegotiation =
    ["negotiation_callback", "selected"].includes(application.status) &&
    Boolean(latestNegotiation);
  const hasBookingConfirmation =
    application.status === "selected" && Boolean(latestShootingSchedule);
  const offerStartDate =
    application.status === "selected"
      ? latestShootingSchedule?.shooting_start_date || latestNegotiation?.shooting_start_date
      : latestNegotiation?.shooting_start_date;
  const offerEndDate =
    application.status === "selected"
      ? latestShootingSchedule?.shooting_end_date || latestNegotiation?.shooting_end_date
      : latestNegotiation?.shooting_end_date;
  const externalLink = application.external_link || application.externalLink;

  const archivedMessage = application.status === "withdrawn"
    ? `Withdrawn by you${application.note ? ` · ${application.note}` : ""}`
    : application.status === "expired"
      ? "Audition Date Expired No Response"
      : `Not Selected by production${application.rejectReason ? " · after callback" : ""}`;

  return (
    <Card className="rounded-[24px] border-2 border-[#E4E4E7] bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="py-4 px-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={`gap-1.5 rounded-[6px] border px-2.5 py-1 text-[12px] font-bold uppercase tracking-wide ${config.className}`}>
              <StatusIcon className="h-3.5 w-3.5" />{config.label}
            </Badge>
            <Badge variant="outline" className="gap-1.5 border-[#E4E4E7] bg-[#FAFAFA] text-[10px] leading-[15px] font-semibold text-[#52525C] py-1.5 px-2.5">
              {isSelfTape ? <FileVideo className="h-3 w-3" /> : <UsersRound className="h-3 w-3" />}
              {application.auditionFormat}
            </Badge>
          </div>
          <span className="shrink-0 text-xs font-semibold text-zinc-800">Applied {relativeAppliedDate(application.appliedDateISO)}</span>
        </div>

        <div className="mt-3">
          <h3 className="text-[16px]  font-semibold text-[#18181B] leading-[22px]">{application.roleName}</h3>
          <div className="mt-[2px] flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-zinc-600">
            <span className="flex items-center gap-1.5 text-[14px] font-semibold text-[#3F3F47]"><Clapperboard  className="h-4 w-4 text-[#9F9FA9]" />{application.productionTitle}</span>
            <span className="flex items-center gap-1.5 text-[12px] font-[500] text-[#71717B]"><Building2  className="h-4 w-4 text-[#9F9FA9]" />{application.productionCompany}</span>
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] text-[#71717B]">
            <span className="flex items-center gap-1.5 "><BriefcaseBusiness  className="h-4 w-4 text-[#9F9FA9]" />{application.type}</span><span>•</span>
            <span className="flex items-center gap-1"><MapPin className="h-3.5 w-3.5" />{[application.location, application.state].filter(Boolean).join(", ")}</span>
          </div>
        </div>

        <div className="mt-2 grid grid-cols-4 gap-4 w-[80%]">
          <Info icon="₹" iconClassName="bg-[#FAFAFA] text-[#52525C] font-[500] border border-[#E4E4E7]" label="Budget" value={application.pay} />
          <Info
            icon={<CalendarDays className="h-4 w-4" />}
            iconClassName="bg-[#DBEAFE80] text-[#007FFF] border border-[#DBEAFE80]"
            label="Audition Date"
            value={dateRange(application.auditionStartDate, application.auditionEndDate)}
            subDetail={timeRange(application.auditionStartTime, application.auditionEndTime)}
          />
          <Info
            icon={<Phone className="h-4 w-4" />}
            iconClassName="bg-[#ECFDF5] text-emerald-600 border border-[#D0FAE580]"
            label="Call Back"
            value={application.callbackDate ? dateRange(application.callbackDate) : "TBA"}
          />
          {(application.address || application.location) && (
            <Info
              icon={<MapPin className="h-4 w-4" />}
              iconClassName="bg-[#DBEAFE80] text-[#007FFF] border border-[#DBEAFE80]"
              label="Address"
              value={application.address || application.location}
              subDetail={[application.location, application.state].filter(Boolean).join(", ")}
              link={application.mapLink}
            />
          )}
        </div>

        {hasNegotiation && (
          <div className="mt-2 overflow-hidden rounded-[14px] border border-[#DDD6FF] bg-white">
            <button
              type="button"
              onClick={() => setShowNegotiationDetails((current) => !current)}
              className="flex w-full items-center justify-between gap-3 px-6 py-3 text-left"
              aria-expanded={showNegotiationDetails}
            >
              <span className="flex items-center gap-2 text-[14px] font-bold uppercase tracking-wide text-[#7008E7]">
                <span className="text-base">$</span>
                New Offer &amp; Negotiation Details
              </span>
              <span className="flex items-center gap-2">
                <Badge
                  className={
                    latestNegotiation.payment_method === "installment"
                      ? "bg-[#FEE685] text-[#E17100]"
                      : "bg-emerald-100 text-emerald-700"
                  }
                >
                  {latestNegotiation.payment_method === "installment"
                    ? "Installment"
                    : "Full Payment"}
                </Badge>
                <span className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white shadow-sm">
                  <ChevronDown
                    className={`h-4 w-4 text-zinc-500 transition-transform ${
                      showNegotiationDetails ? "rotate-180" : ""
                    }`}
                  />
                </span>
              </span>
            </button>

            {showNegotiationDetails && (
              <div className=" px-4 pb-4 ">
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
                    <p className="text-[12px] font-bold uppercase tracking-wide text-[#007A55]">
                      Contract Value
                    </p>
                    <p className="mt-1 text-[24px] leading-[32px] font-bold text-[#004F3B]">
                      {formatCurrency(latestNegotiation.professional_fee)}
                    </p>
                    <p className="mt-1 text-[12px] font-[500] text-[#009966]">
                      {latestNegotiation.total_shoot_days || 0} total shooting days
                    </p>
                  </div>

                  <div className="rounded-xl bg-zinc-50 p-4 border border-[#F4F4F5]">
                    <p className="text-[12px] font-bold uppercase tracking-wide text-[#9F9FA9]">
                      Shooting Days
                    </p>
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <DateValue label="Start Date" value={offerStartDate} />
                      <ChevronRight className="h-4 w-4 shrink-0 text-zinc-300" />
                      <DateValue label="End Date" value={offerEndDate} />
                    </div>
                    {application.status === "selected" &&
                      (latestShootingSchedule?.call_time_from ||
                        latestShootingSchedule?.call_time_to) && (
                        <p className="mt-2 text-[11px] font-medium text-zinc-600">
                          Call time: {timeRange(
                            latestShootingSchedule.call_time_from,
                            latestShootingSchedule.call_time_to,
                          )}
                        </p>
                      )}
                  </div>
                </div>

                {application.status === "selected" &&
                  (latestShootingSchedule?.address ||
                    latestShootingSchedule?.location ||
                    latestShootingSchedule?.city) && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl border border-zinc-200 p-3">
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-500">
                        <MapPin className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
                          Shooting Location
                        </p>
                        <p className="text-xs font-bold text-zinc-900">
                          {latestShootingSchedule.address ||
                            latestShootingSchedule.location ||
                            latestShootingSchedule.city}
                        </p>
                        <p className="text-[11px] text-zinc-500">
                          {[
                            latestShootingSchedule.city,
                            latestShootingSchedule.state,
                            latestShootingSchedule.pincode,
                          ]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                        {latestShootingSchedule.google_map_link && (
                          <a
                            href={latestShootingSchedule.google_map_link}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(event) => event.stopPropagation()}
                            className="text-[11px] font-semibold text-blue-600 hover:underline"
                          >
                            View on Google Maps →
                          </a>
                        )}
                      </div>
                    </div>
                  )}

                <p className="mb-2 mt-3 text-[10px] font-semibold uppercase tracking-wide text-zinc-400">
                  Payment Method
                </p>

                {latestNegotiation.payment_method === "installment" ? (
                  <div className="grid gap-2 md:grid-cols-2">
                    {(latestNegotiation.payment_structures || []).map((structure: any) => (
                      <div
                        key={structure.id || `${structure.milestone}-${structure.percentage}`}
                        className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 px-3 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-[11px] font-semibold uppercase text-zinc-700">
                            {structure.milestone || "Payment milestone"}
                            {structure.percentage ? ` (${formatPercentage(structure.percentage)})` : ""}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-bold text-zinc-900">
                          {formatCurrency(structure.amount)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 px-3 py-2.5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase text-zinc-700">
                        Full Payment (100%)
                      </p>
                      {latestNegotiation.payment_due_date && (
                        <p className="mt-0.5 text-[10px] text-zinc-500">
                          Due on {dateRange(latestNegotiation.payment_due_date)}
                        </p>
                      )}
                    </div>
                    <span className="text-xs font-bold text-zinc-900">
                      {formatCurrency(latestNegotiation.professional_fee)}
                    </span>
                  </div>
                )}

                {(latestNegotiation.subject?.trim() ||
                  latestNegotiation.message?.trim() ||
                  latestNegotiation.payment_note?.trim()) && (
                  <div className="mt-3 rounded-xl bg-zinc-50 px-3 py-2.5 text-xs text-zinc-700">
                    {latestNegotiation.subject?.trim() && (
                      <p className="font-semibold text-zinc-900">{latestNegotiation.subject}</p>
                    )}
                    {latestNegotiation.message?.trim() && (
                      <p className="mt-1">{latestNegotiation.message}</p>
                    )}
                    {latestNegotiation.payment_note?.trim() && (
                      <p className="mt-1 text-zinc-500">{latestNegotiation.payment_note}</p>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {(externalLink || (isSelfTape && application.applicationFile)) && !isArchived && (
          <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-xs text-zinc-600">
            <div className="flex flex-wrap items-center gap-2 rounded-lg border border-emerald-100 bg-white/70 px-3 py-2">
              <CircleCheck className="h-4 w-4 text-emerald-600" />
              {externalLink ? (
                <a
                  href={externalLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(event) => event.stopPropagation()}
                  className="flex max-w-52 items-center gap-1 truncate font-medium text-zinc-700 hover:text-blue-600 hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">External Link</span>
                </a>
              ) : (
                <span className="max-w-52 truncate">
                  {application.applicationFile.split("/").pop()}
                </span>
              )}
              <Badge className="bg-emerald-100 text-[10px] text-emerald-700">Submitted</Badge>
              <Badge className="bg-amber-100 text-[10px] text-amber-700">
                {application.auditionFormat}
              </Badge>
            </div>
            <p className="mt-2 border-t border-emerald-100 pt-2 text-zinc-500">› &nbsp;Next: Callback invite will be sent once the production team reviews your materials</p>
          </div>
        )}

        {isArchived ? (
          <div className={`mt-4 border-l-2 px-3 py-2 text-sm font-semibold ${application.status === "withdrawn" ? "border-orange-400 bg-orange-50 text-orange-700" : "border-red-400 bg-red-50 text-red-600"}`}>
            {archivedMessage}
          </div>
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-1 rounded-xl border border-amber-200 bg-amber-50/40 px-3 py-2 text-[11px]">
            {STEPS.map((step, index) => (
              <React.Fragment key={step}>
                <span className={index < currentStep ? "font-semibold text-emerald-600" : index === currentStep ? "font-semibold text-amber-600" : "text-zinc-300"}>
                  {index < currentStep && <Check className="mr-1 inline h-3 w-3" />}{step}
                </span>
                {index < STEPS.length - 1 && <ChevronRight className="h-3 w-3 text-zinc-300" />}
              </React.Fragment>
            ))}
          </div>
        )}

        {hasCallbackNote && (
          <div className="mt-3 rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-2.5 text-xs text-zinc-700">
            {callbackSchedule.subject?.trim() && (
              <p className="font-semibold text-zinc-900">
                {callbackSchedule.subject}
              </p>
            )}
            {callbackSchedule.message?.trim() && (
              <p className={callbackSchedule.subject?.trim() ? "mt-1" : ""}>
                {callbackSchedule.message}
              </p>
            )}
          </div>
        )}

        {hasBookingConfirmation &&
          (latestShootingSchedule.subject?.trim() ||
            latestShootingSchedule.message?.trim()) && (
          <div className="mt-3 rounded-xl bg-zinc-50 px-3 py-2.5 text-xs text-zinc-700">
            {latestShootingSchedule.subject?.trim() && (
              <p className="font-semibold text-zinc-900">
                {latestShootingSchedule.subject}
              </p>
            )}
            {latestShootingSchedule.message?.trim() && (
              <p className={latestShootingSchedule.subject?.trim() ? "mt-1" : ""}>
                {latestShootingSchedule.message}
              </p>
            )}
          </div>
        )}

        <div className="mt-3 flex flex-wrap justify-end gap-2">
          {!isArchived && (
            <Button
              variant="outline"
              size="sm"
              className="rounded-xl"
              onClick={() => onMessage(application)}
            >
              <MessageCircle className="mr-2 h-4 w-4" />
              Message {application.unreadMessagesCount > 0 && `(${application.unreadMessagesCount})`}
            </Button>
          )}
          <Button variant="outline" size="sm" onClick={onViewDetails} className="rounded-xl"><Eye className="mr-2 h-4 w-4" />Audition Status</Button>
          <Button variant="outline" size="sm" onClick={onViewRoleDetails} className="rounded-xl"><Eye className="mr-2 h-4 w-4" />View Role Details</Button>
          {application.status === "selected" && application.subStatus === "Contract Pending" && (
            <Button size="sm" onClick={() => onShowContractSigning(application)} className="rounded-xl bg-[#007FFF]">Sign Contract</Button>
          )}
        </div>
      </div>
    </Card>
  );
};

function Info({
  icon,
  iconClassName,
  label,
  value,
  subDetail,
  link,
}: {
  icon: React.ReactNode;
  iconClassName: string;
  label: string;
  value: string;
  subDetail?: string;
  link?: string;
}) {
  return (
    <div className="flex min-w-0 items-start gap-2 border-r border-zinc-100 pr-3 last:border-r-0">
      <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${iconClassName}`}>{icon}</div>
      <div className="min-w-0">
        <p className="text-[10px] font-bold uppercase tracking-wide text-[#9F9FA9]">{label}</p>
        <p className="text-[12px] font-bold text-[#18181B]">{value}</p>
        {subDetail && <p className="text-[12px] font-[500] flex  text-[#3F3F47] leading-[16px] italic">
          {label == "Audition Date" && <Clock className="mr-2 h-4 w-3" />}{subDetail}</p>}
        {link && (
          <a
            href={link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-semibold text-blue-600 hover:underline"
            onClick={(event) => event.stopPropagation()}
          >
            View on Google Maps →
          </a>
        )}
      </div>
    </div>
  );
}

function DateValue({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-[10px] font-bold  uppercase text-zinc-400">{label}</p>
      <p className="mt-1 text-[18px] font-bold text-zinc-900">{dateRange(value)}</p>
    </div>
  );
}

function formatCurrency(value?: string | number) {
  const amount = Number(value || 0);
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })}`;
}

function formatPercentage(value?: string | number) {
  const percentage = Number(value || 0);
  return `${percentage.toLocaleString("en-IN", {
    maximumFractionDigits: 2,
  })}%`;
}