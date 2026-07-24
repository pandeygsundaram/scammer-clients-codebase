"use client";

import React from "react";
import Link from "next/link";
import {
  Building2,
  CalendarDays,
  Clapperboard,
  Film,
  FolderOpen,
  MapPin,
  MessageSquare,
  Monitor,
  Users,
} from "lucide-react";
import {
  CategoryChip,
  StatusPill,
  inrFull,
  shortDate,
  type ApplicationStatus,
  type AuditionMode,
} from "@/features/dashboard";

/** Small styled separator between meta items (ASCII-only, no unicode dot). */
function MetaDot() {
  return (
    <span className="h-1 w-1 shrink-0 rounded-full bg-zinc-300" aria-hidden />
  );
}

/**
 * Map the audition format to its stakeholder-approved label + icon.
 * Rendered as a neutral gray pill (icon + label), per the approved design.
 */
export function modeBadge(
  mode: AuditionMode | null | undefined,
): { label: string; icon: React.ElementType } | null {
  switch (mode) {
    case "self_tape":
    case "virtual":
      return { label: "Self Tape Online", icon: Monitor };
    case "in_person":
      return { label: "In-Person Audition Offline", icon: Users };
    case "hybrid":
      return { label: "Hybrid", icon: Monitor };
    case "interview_only":
      return { label: "Interview", icon: MessageSquare };
    case "portfolio_only":
      return { label: "Portfolio", icon: FolderOpen };
    default:
      return null;
  }
}

export interface ApplicationRowProps {
  title: string;
  movieName: string | null;
  productionHouse: string | null;
  type: string | null;
  location: string | null;
  pay: number;
  deadline: string | null;
  /** "applied" shows the StatusPill; "recommended" shows the mode badge + Apply Now. */
  variant: "applied" | "recommended";
  status?: ApplicationStatus;
  mode?: AuditionMode | null;
  /** Where the Apply Now link points (recommended variant only). */
  applyHref?: string;
  /** Project cover/banner image; falls back to a clapperboard icon when absent. */
  bannerUrl?: string | null;
}

export function ApplicationRow({
  title,
  movieName,
  productionHouse,
  type,
  location,
  pay,
  deadline,
  variant,
  status,
  mode,
  applyHref = "/cast-crew/audition-jobs",
  bannerUrl,
}: ApplicationRowProps) {
  const badge = variant === "recommended" ? modeBadge(mode) : null;
  const deadlineLabel = shortDate(deadline);

  const meta: React.ReactNode[] = [];
  if (movieName) {
    meta.push(
      <span key="movie" className="flex items-center gap-1">
        <Film className="h-3.5 w-3.5 text-zinc-400" />
        {movieName}
      </span>,
    );
  }
  if (productionHouse) {
    meta.push(
      <span key="house" className="flex items-center gap-1">
        <Building2 className="h-3.5 w-3.5 text-zinc-400" />
        {productionHouse}
      </span>,
    );
  }
  if (type) {
    meta.push(<CategoryChip key="type" value={type} />);
  }
  if (location) {
    meta.push(
      <span key="loc" className="flex items-center gap-1">
        <MapPin className="h-3.5 w-3.5 text-zinc-400" />
        {location}
      </span>,
    );
  }

  return (
    <div className="flex gap-3 py-3.5">
      {bannerUrl ? (
        // Project banner when present; the clapperboard tile is the fallback.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={bannerUrl}
          alt=""
          className="h-12 w-16 shrink-0 rounded-lg border border-zinc-100 object-cover"
        />
      ) : (
        <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
          <Clapperboard className="h-5 w-5" />
        </span>
      )}

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h4 className="text-[15px] font-semibold text-zinc-900">{title}</h4>
            {variant === "applied" && status ? (
              <StatusPill status={status} />
            ) : null}
            {badge ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[12px] font-semibold text-zinc-800 whitespace-nowrap">
                <badge.icon className="h-3.5 w-3.5 text-zinc-500" />
                {badge.label}
              </span>
            ) : null}
          </div>

          <div className="text-right">
            <div className="text-[15px] font-bold leading-none text-zinc-900">
              {inrFull(pay)}
            </div>
            {variant === "applied" ? (
              deadlineLabel ? (
                <div className="mt-1.5 flex items-center justify-end gap-1.5 text-[12px] font-medium text-zinc-500">
                  <CalendarDays className="h-3.5 w-3.5 text-zinc-400" />
                  {deadlineLabel}
                </div>
              ) : null
            ) : null}
          </div>
        </div>

        {meta.length > 0 ? (
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium text-zinc-500">
            {meta.map((item, index) => (
              <React.Fragment key={index}>
                {index > 0 ? <MetaDot /> : null}
                {item}
              </React.Fragment>
            ))}
          </div>
        ) : null}

        {variant === "recommended" ? (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-[12px] font-medium text-zinc-500">
              <CalendarDays className="h-3.5 w-3.5 text-zinc-400" />
              Last Date: {deadlineLabel || "Open"}
            </span>
            <Link
              href={applyHref}
              className="text-[13px] font-semibold text-blue-600 transition-colors hover:text-blue-700"
            >
              Apply Now -&gt;
            </Link>
          </div>
        ) : null}
      </div>
    </div>
  );
}
