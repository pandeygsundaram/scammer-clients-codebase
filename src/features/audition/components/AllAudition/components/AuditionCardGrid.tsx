"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ChevronDown, CircleDot, ExternalLink, Star } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import QuickActions from "./QuickActions";
import { useState } from "react";
import { useAuditionStore } from "@/store/useAuditionStore";
import ExtendDeadline from "./ExtendDeadline";
import { useAuditionTab } from "@/hooks/audition";
import { useQueryClient } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";
import toast from "react-hot-toast";
import {
  formatRupeeAmount,
  getRoleLocationLabel,
} from "@/features/cast-crew/lib/auditionDisplay";

// Hoisted so each render doesn't re-allocate the same 5-key object.
// A grid of 24 cards was minting 24x these literals per render.
const STATUS_STYLES: Record<string, { active: string; dot: string }> = {
  Active: {
    active: "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100/50",
    dot: "bg-emerald-500",
  },
  Paused: {
    active: "bg-amber-50 border-amber-200 text-amber-700 hover:bg-amber-100/50",
    dot: "bg-amber-500",
  },
  Draft: {
    active: "bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100/50",
    dot: "bg-slate-400",
  },
  Closed: {
    active: "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100/50",
    dot: "bg-rose-500",
  },
  Archived: {
    active: "bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200/50",
    dot: "bg-slate-500",
  },
};

const PRIORITY_STYLES: Record<string, string> = {
  Critical: "bg-rose-50 border-rose-100 text-rose-700 hover:bg-rose-100/50",
  High: "bg-rose-50 border-rose-100 text-rose-700 hover:bg-rose-100/50",
  Medium: "bg-blue-50 border-blue-100 text-blue-700 hover:bg-blue-100/50",
  Low: "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100/50",
};

// Shared en-GB date formatter used across every date field on the card.
// Previously the Shooting Period row used toISOString().split('T')[0]
// which emitted a raw '2026-06-27' next to formatted 'Jun 27, 2026' from
// the same card.
function formatDate(dateStr: string | null | undefined): string {
  if (!dateStr) return "TBD";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "TBD";
    return d.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "TBD";
  }
}

export default function AuditionCardGrid({
  audition,
  isSelected,
  onToggleSelect,
  isFeatured,
  onToggleFeatured,
  onNavigateToPipeline,
}: any) {
  const [deadline, setDeadline] = useState(false);
  // viewMode used to open a RoleDetailsDrawer inline, but the drawer
  // received a `role` prop that was always null - fully dead branch.
  // The QuickActions menu is the surviving entry point.
  const [viewMode, setViewMode] = useState(false);

  const { setAuditionTab } = useAuditionTab();
  const queryClient = useQueryClient();

  // Pull both setters through the same selector hook so React re-renders
  // when either changes. The previous getState() call inside the button
  // click was outside React lifecycle - callers reading store state that
  // way don't subscribe to updates.
  const setSelectedAuditionId = useAuditionStore(
    (s: any) => s.setSelectedAuditionId,
  );
  const setSelectedRoleType = useAuditionStore(
    (s: any) => s.setSelectedRoleType,
  );

  const handleStatusChange = async (newStatus: string) => {
    try {
      await apiClient.post("/audition-projects/audition/bulk-update-status/", {
        roles: [audition.id],
        status: newStatus.toLowerCase(),
      });
      toast.success(`Audition status updated to ${newStatus}!`);
      // Rely on TanStack to reconcile the list; the parent no longer
      // mirrors the server list in local state.
      queryClient.invalidateQueries({ queryKey: ["all-auditions"] });
    } catch (error) {
      console.error("Failed to update status", error);
      toast.error("Failed to update status.");
    }
  };

  const isCrew = audition.type?.toLowerCase().includes("crew");
  const totalApplications = audition.no_of_application ?? 0;
  const shortlisted = audition.shortlisted ?? 0;
  // Show 0 when BE hasn't supplied a real view count. The old
  // Math.random() fallback generated a different number on every render,
  // so users watched the count flicker as they interacted with the card.
  const views = audition.views ?? 0;

  const priorityLabel =
    typeof audition.priority === "string"
      ? audition.priority.charAt(0).toUpperCase() +
        audition.priority.slice(1).toLowerCase()
      : "Medium";

  const statusLabel =
    typeof audition.status === "string"
      ? audition.status.charAt(0).toUpperCase() +
        audition.status.slice(1).toLowerCase()
      : "Active";

  const genderLabel = Array.isArray(audition.gender_role)
    ? audition.gender_role
        .map((g: any) =>
          typeof g === "object" && g !== null ? g.name || "" : g,
        )
        .filter(Boolean)
        .join(", ")
    : audition.gender;

  const currentStatusStyle = STATUS_STYLES[statusLabel] || STATUS_STYLES.Draft;
  const currentPriorityStyle =
    PRIORITY_STYLES[priorityLabel] || PRIORITY_STYLES.Medium;

  const subdepartmentName =
    typeof audition.subdepartment === "object" && audition.subdepartment !== null
      ? audition.subdepartment.name
      : audition.subdepartment;

  const compensationText =
    audition.compensation || formatRupeeAmount(audition.payment?.total_amount) || "Negotiable";
  const locationLabel = audition?.city_audition?.name && audition?.state_audition?.name
    ? `${audition.city_audition.name}, ${audition.state_audition.name}`
    : "TBD";
  const shootingPeriodText =
    audition.shooting_start_date && audition.shooting_end_date
      ? `${formatDate(audition.shooting_start_date)} to ${formatDate(audition.shooting_end_date)}`
      : "TBD";

  return (
  <Card
  className={`group relative w-full  w-[290px] min-h-[420px]
    transition-all duration-200 hover:shadow-md
    rounded-[14px] border border-slate-200
    overflow-hidden bg-white
    ${
      isSelected ? "ring-2 ring-blue-500" : ""
    }
  `}
>
  {/* Top accent */}
  <div
    className={`absolute top-0 left-0 right-0 h-[3px] ${
      isCrew ? "bg-slate-800" : "bg-[#3B82F6]"
    }`}
  />

  <CardContent className="px-[12px] pt-[16px] pb-3 flex flex-col h-full">
    {/* Header */}
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-1.5 min-w-0">
        <Badge
          className={`h-[15px] px-2 py-[2px] rounded-[8px]
            font-[900] text-[11px] tracking-[0.88px]
            border-none shadow-none uppercase
            ${
              isCrew
                ? "bg-slate-100 text-slate-600"
                : "bg-[#D1E9FF] text-[#1266D4]"
            }
          `}
        >
          {isCrew ? "CREW" : "CAST"}
        </Badge>

        {(subdepartmentName ||
          audition.role_category_name ||
          audition.role_category?.name) && (
          <span className="text-[11px] font-bold text-[#90A1B9] uppercase tracking-[0.88px]  ">
            {subdepartmentName ||
              audition.role_category_name ||
              audition.role_category?.name}
          </span>
        )}

        {totalApplications > 0 && (
          <span className="inline-flex items-center justify-center min-w-[26px] h-[20px] px-1.5 py-[2px] rounded-[8px] bg-red-50 text-red-500 text-[10px] font-bold">
            +{totalApplications > 99 ? "99" : totalApplications}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5 shrink-0">
        {/* Featured */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFeatured?.();
          }}
          className="w-[24px] h-[24px] rounded-[8px] flex items-center justify-center bg-[#FFFBEB] hover:bg-amber-100 transition-colors"
          aria-label="Toggle featured"
        >
          <Star
            className={`w-3.5 h-3.5 ${
              isFeatured
                ? "fill-amber-400 text-amber-400"
                : "text-amber-400"
            }`}
          />
        </button>

        <Checkbox
          checked={!!isSelected}
          onCheckedChange={onToggleSelect}
          className="w-[16px] h-[16px] rounded-[4px] border-slate-200"
          aria-label="Select audition"
        />
      </div>
    </div>

    {/* Role */}
    <div className="mt-3">
      <p className="text-[9px] leading-none font-bold text-[#90A1B9] uppercase tracking-[0.9px] ">
        {isCrew ? "POSITION / JOB TITLE" : "ROLE / CHARACTER NAME"}
      </p>

      <h3
        className="text-[15px] font-bold text-[#0F172B] leading-[20px] truncate pt-[2px]"
        title={audition.title}
      >
        {audition.title || "Untitled Role"}
      </h3>
    </div>

    {/* Basic tags */}
    <div className="flex items-center flex-wrap gap-1.5 mt-2.5">
      {genderLabel && (
        <span className="px-1.5 py-[2px] rounded-[4px] border border-slate-200 bg-[#F8FAFC] text-[10px] leading-[15px] font-medium text-slate-500">
          {genderLabel}
        </span>
      )}

      {(audition.age_from || audition.age_to) && (
        <span className="px-1.5 py-[2px] rounded-[4px] border border-slate-200 bg-[#F8FAFC] text-[10px] leading-[15px] font-medium text-slate-500">
          {audition.age_from || "0"}-{audition.age_to || "100"} yrs
        </span>
      )}

      {audition.audition_format && (
        <span className="px-1.5 py-[2px] rounded-[4px] border border-slate-200 bg-[#F8FAFC] text-[10px] leading-[15px] font-medium text-slate-500">
          {audition.audition_format}
        </span>
      )}

      {audition.payment?.total_amount && (
        <span className="px-1.5 py-[2px] rounded-[4px] border border-emerald-200 bg-emerald-50 text-[10px] font-semibold text-emerald-600">
          Paid
        </span>
      )}
    </div>

    {/* Status + Priority */}
    <div className="flex items-center gap-1.5 mt-3">
      <Select
        value={statusLabel}
        onValueChange={handleStatusChange}
      >
        <SelectTrigger
          className={`w-auto h-[22px] min-h-0 px-2 py-[2px]
            rounded-[6px] border
            text-[12px] font-[500]
            focus:ring-0 gap-1
            [&>svg]:hidden
            ${currentStatusStyle.active}
          `}
        >
          <div className="flex items-center gap-1">
            <span className="text-[12px]">▷</span>
            <SelectValue />
            <ChevronDown className="w-3 h-3 pl-[2px]" />
          </div>
        </SelectTrigger>

        <SelectContent>
          <SelectItem value="Active">Active</SelectItem>
          <SelectItem value="Draft">Draft</SelectItem>
          <SelectItem value="Paused">Paused</SelectItem>
          <SelectItem value="Closed">Closed</SelectItem>
          <SelectItem value="Archived">Archived</SelectItem>
        </SelectContent>
      </Select>

      {/* Priority - visual only */}
      <div
        className={`h-[22px] px-2 py-[2px] rounded-[8px] border
          inline-flex items-center gap-1 text-[12px] leading-[16px] font-[500]
          ${currentPriorityStyle}
        `}
      >
        <CircleDot className="w-2.5 h-2.5" />

        <span>{priorityLabel}</span>

        <ChevronDown className="w-3 h-3 pl-[2px]" />
      </div>
    </div>

    {/* Details */}
    <div className="space-y-[6px] text-[9px] mt-3">
      <div className="flex justify-between items-center ">
        <span className="text-[#8492AB] text-[11px] font-[500] leading-[16.5px]">Location</span>

        <span
          className="font-semibold text-[11px] leading-[16.5px] text-[#374151] truncate max-w-[145px] text-right"
          title={locationLabel}
        >
          {locationLabel}
        </span>
      </div>

      <div className="flex justify-between items-center gap-2">
        <span className="text-[#8492AB] text-[11px] font-[500] leading-[16.5px]">Compensation</span>

        <span className="font-bold text-[11px] leading-[16.5px] text-[#1F2937] truncate max-w-[145px]">
          {compensationText}
        </span>
      </div>

      <div className="flex justify-between items-center gap-2">
        <span className="text-[#8492AB] text-[11px] font-[500] leading-[16.5px]">Audition Start</span>

        <span className="font-semibold text-[11px] leading-[16.5px] text-[#008236]">
          {formatDate(
            audition.audition_date ||
              audition.audition_start_date,
          )}
        </span>
      </div>

      <div className="flex justify-between items-center gap-2">
        <span className="text-[#8492AB] text-[11px] font-[500] leading-[16.5px]">Created On</span>

        <span className="font-medium text-[11px] leading-[16.5px] text-[#62748E]">
          {formatDate(audition.created_at)}
        </span>
      </div>

      <div className="flex justify-between items-center gap-2">
        <span className="font-semibold text-[11px] leading-[16.5px] text-[#0D53BD]">
          Application Deadline
        </span>

        <span className="font-semibold text-[11px] leading-[16.5px] text-[#1D293D]">
          {formatDate(audition.audition_end_date)}
        </span>
      </div>

      <div className="flex justify-between items-center gap-2">
        <span className="text-[#8492AB] text-[11px] font-[500] leading-[16.5px]">
          Shooting Period
        </span>

        <span
          className="font-medium text-[11px] leading-[16.5px] text-[#314158] text-right truncate max-w-[155px]"
          title={shootingPeriodText}
        >
          {shootingPeriodText}
        </span>
      </div>
    </div>

    {/* Divider */}
    <div className="border-t border-slate-100 my-3" />

    {/* Stats */}
    <div className="grid grid-cols-3 gap-2  ">
      <div className="h-[46px] rounded-[10px] bg-[#F8FAFC] flex flex-col items-center justify-center">
        <span className="text-[15px] leading-none font-extrabold text-[#3F82F0]">
          {totalApplications}
        </span>

        <span className="mt-[2px] text-[9px] leading-[13.5px] tracking-[0.45px] font-bold uppercase text-[#90A1B9]">
          Applied
        </span>
      </div>

      <div className="h-[46px] rounded-[10px] bg-[#F7F9FC] flex flex-col items-center justify-center">
        <span className="text-[15px] leading-none font-extrabold text-[#00A63E]">
          {shortlisted}
        </span>

        <span className="mt-[2px] text-[9px] leading-[13.5px] tracking-[0.45px] font-bold uppercase text-[#90A1B9]">
          Shortlisted
        </span>
      </div>

      <div className="h-[46px] rounded-[10px] bg-[#F7F9FC] flex flex-col items-center justify-center">
        <span className="text-[15px] leading-none font-extrabold text-[#62748E]">
          {views}
        </span>

        <span className="mt-[2px] text-[9px] leading-[13.5px] tracking-[0.45px] font-bold uppercase text-[#90A1B9]">
          Views
        </span>
      </div>
    </div>

    {/* Footer */}
    <div className="grid grid-cols-2 gap-2 mt-3">
      <Button
        onClick={() => {
          setAuditionTab("pipeline");
          setSelectedAuditionId(audition.id);
          setSelectedRoleType(isCrew ? "crew" : "cast");
        }}
        className="h-[32px] rounded-[8px] px-3 bg-[#3F82F0] hover:bg-[#2563EB] text-white text-[12px] leading-[16px] font-semibold shadow-none"
      >
        Pipeline
      </Button>

      <QuickActions
        setAuditionTab={setAuditionTab}
        audition={audition.id}
        auditionName={audition.title}
        setDeadline={setDeadline}
        setViewMode={setViewMode}
        status={audition.status}
        trigger={
          <Button
            variant="outline"
            className="w-full h-[32px] rounded-[8px] border-slate-200 bg-white text-slate-700 text-[12px] font-semibold hover:bg-slate-50"
          >
            Actions
          </Button>
        }
      />
    </div>

    {deadline && (
      <ExtendDeadline
        auditionId={audition.id}
        setDeadline={setDeadline}
      />
    )}
  </CardContent>
</Card>
  );
}
