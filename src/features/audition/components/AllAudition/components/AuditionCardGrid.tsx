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
import { ChevronDown, ExternalLink } from "lucide-react";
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
      // Rely on TanStack to reconcile the list - the parent no longer
      // hands us a setauditionsAll prop (shadow state was removed).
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
  const locationLabel = getRoleLocationLabel(audition, "TBD");
  const shootingPeriodText =
    audition.shooting_start_date && audition.shooting_end_date
      ? `${formatDate(audition.shooting_start_date)} to ${formatDate(audition.shooting_end_date)}`
      : "TBD";

  return (
    <Card
      className={`group relative transition-all duration-300 hover:shadow-xl rounded-[20px] border border-slate-200/80 overflow-hidden bg-white ${
        isSelected ? "ring-2 ring-blue-500" : ""
      } ${isCrew ? "border-t-4 border-t-slate-900" : "border-t-4 border-t-blue-500"}`}
    >
      <CardContent className="p-5 flex flex-col h-full">
        {/* Top Header Row */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Badge
              className={`px-2.5 py-0.5 rounded-md font-bold text-[10px] tracking-wider border-none shadow-none uppercase ${
                isCrew ? "bg-slate-100 text-slate-600" : "bg-blue-50 text-[#1E40AF]"
              }`}
            >
              {isCrew ? "CREW" : "CAST"}
            </Badge>
            {(subdepartmentName || audition.role_category_name || audition.role_category?.name) && (
              <span className="text-[12px] font-bold text-slate-500 truncate max-w-[120px] uppercase tracking-wider">
                {subdepartmentName || audition.role_category_name || audition.role_category?.name}
              </span>
            )}
            {totalApplications > 0 && (
              <div className="bg-rose-50 text-rose-500 text-[11px] font-bold px-2 py-0.5 rounded-full">
                +{totalApplications > 99 ? "99" : totalApplications}
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Checkbox
              checked={!!isSelected}
              onCheckedChange={onToggleSelect}
              className="w-5 h-5 rounded-md border-slate-200 bg-slate-50/50"
              aria-label="Select audition"
            />
          </div>
        </div>

        {/* Title Section */}
        <div className="mb-4">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 opacity-70">
            {isCrew ? "POSITION / JOB TITLE" : "ROLE / CHARACTER NAME"}
          </p>
          <h3 className="text-[20px] font-bold text-slate-900 leading-tight">
            {audition.title || "Untitled Role"}
          </h3>
        </div>

        {/* Feature Tags Row */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {genderLabel && (
            <div className="border border-slate-200 text-slate-500 bg-white px-2.5 py-1 rounded-md text-[12px] font-semibold">
              {genderLabel}
            </div>
          )}
          {(audition.age_from || audition.age_to) && (
            <div className="border border-slate-200 text-slate-500 bg-white px-2.5 py-1 rounded-md text-[12px] font-semibold">
              {audition.age_from || "0"}-{audition.age_to || "100"} yrs
            </div>
          )}
          {audition.audition_format && (
            <div className="border border-slate-200 text-slate-500 bg-white px-2.5 py-1 rounded-md text-[12px] font-semibold">
              {audition.audition_format}
            </div>
          )}
        </div>

        {/* Interactive Selectors Row */}
        <div className="flex items-center gap-3 mb-5">
          <Select value={statusLabel} onValueChange={handleStatusChange}>
            <SelectTrigger
              className={`w-fit h-9 px-3 border rounded-full font-semibold text-[13px] focus:ring-0 [&>svg]:hidden ${currentStatusStyle.active}`}
              aria-label="Change status"
            >
              <div className="flex items-center gap-2">
                <span className={`w-1.5 h-1.5 rounded-full ${currentStatusStyle.dot}`} />
                <SelectValue />
                <ChevronDown className="w-3.5 h-3.5 ml-1 opacity-80" />
              </div>
            </SelectTrigger>
            <SelectContent className="rounded-xl border-slate-100 shadow-xl">
              <SelectItem value="Active" className="rounded-lg">Active</SelectItem>
              <SelectItem value="Draft" className="rounded-lg">Draft</SelectItem>
              <SelectItem value="Paused" className="rounded-lg">Paused</SelectItem>
              <SelectItem value="Closed" className="rounded-lg">Closed</SelectItem>
              <SelectItem value="Archived" className="rounded-lg">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Information Table */}
        <div className="space-y-2.5 mb-5 text-[14px]">
          <div className="flex justify-between items-center">
            <span className="text-slate-500 font-medium">Location</span>
            <span
              className="text-slate-900 font-bold truncate max-w-[180px]"
              title={locationLabel}
            >
              {locationLabel}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-500 font-medium">Compensation</span>
            <span className="text-slate-900 font-bold">{compensationText}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-500 font-medium">Audition Start</span>
            <span className="text-emerald-600 font-bold">
              {formatDate(audition.audition_date || audition.audition_start_date)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-500 font-medium">Created On</span>
            <span className="text-slate-900 font-bold">
              {formatDate(audition.created_at)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-blue-600 font-bold">Application Deadline</span>
            <span className="text-blue-600 font-bold">
              {formatDate(audition.audition_end_date)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-500 font-medium">Shooting Period</span>
            <span className="text-slate-900 font-bold">{shootingPeriodText}</span>
          </div>
        </div>

        {/* Stats Section */}
        <div className="grid grid-cols-3 gap-3 mb-5 mt-auto">
          <div className="bg-blue-50/30 rounded-2xl py-3 text-center border border-blue-100/60">
            <div className="text-blue-600 text-[20px] font-extrabold mb-0.5">
              {totalApplications}
            </div>
            <div className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">
              Applied
            </div>
          </div>
          <div className="bg-emerald-50/30 rounded-2xl py-3 text-center border border-emerald-100/60">
            <div className="text-emerald-600 text-[20px] font-extrabold mb-0.5">
              {shortlisted}
            </div>
            <div className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">
              Shortlisted
            </div>
          </div>
          <div className="bg-slate-50/50 rounded-2xl py-3 text-center border border-slate-100/80">
            <div className="text-slate-600 text-[20px] font-extrabold mb-0.5">
              {views}
            </div>
            <div className="text-slate-500 text-[10px] font-bold uppercase tracking-wider">
              Views
            </div>
          </div>
        </div>

        {/* Card Footer Actions */}
        <div className="flex gap-3">
          <Button
            onClick={() => {
              setAuditionTab("pipeline");
              setSelectedAuditionId(audition.id);
              // Uses the selector-subscribed setter so downstream store
              // consumers actually re-render.
              setSelectedRoleType(isCrew ? "crew" : "cast");
            }}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold h-11 rounded-xl text-[14px] shadow-none flex items-center justify-center transition-colors"
          >
            <ExternalLink className="w-4 h-4 mr-2" />
            Go To Pipeline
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
                className="w-full border-slate-200 text-slate-800 font-bold h-11 rounded-xl text-[14px] hover:bg-slate-50 transition-colors"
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
