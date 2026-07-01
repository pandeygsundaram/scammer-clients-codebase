"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Bookmark,
  Building2,
  ChevronRight,
  Clock,
  Eye,
  MapPin,
  Users,
} from "lucide-react";
import {
  getRoleLocationLabel,
  formatPostedRelative,
  formatRupeeAmount,
} from "@/features/cast-crew/lib/auditionDisplay";

interface RoleCardProps {
  role: any;
  handleShare: (url: string) => void;
  onBookmark?: (roleId: string) => void;
  /** Whether this role is bookmarked by the current user (controls the
   * filled-vs-outline Bookmark icon). Defaults to false. */
  isBookmarked?: boolean;
}

export const RoleCard: React.FC<RoleCardProps> = ({
  role,
  onBookmark,
  isBookmarked = false,
}) => {
  const title =
    role?.title ||
    role?.role_category?.name ||
    role?.subdepartment?.name ||
    role?.type ||
    "Untitled Role";

  const productionName =
    role?.project_setup?.production_details?.registered_name ||
    role?.project_setup?.production_details?.brand_name ||
    role?.project_setup?.producer_name ||
    "";
  const productionTitle =
    role?.project_setup?.movie?.title ||
    role?.project_setup?.project_name ||
    "";
  const roleDetailsHref = role?.project_setup?.id
    ? `/cast-crew/audition-jobs/role/${role?.id}?job=${role.project_setup.id}`
    : `/cast-crew/audition-jobs/role/${role?.id}`;
  const location = getRoleLocationLabel(role, "No location details");
  const postedDate = role?.created_at || role?.audition_start_date || "";
  const postedRelative = formatPostedRelative(postedDate);
  const projectType =
    role?.project_setup?.project_type?.name ||
    role?.project_setup?.project_type ||
    "";
  const languages = (Array.isArray(role?.project_setup?.language)
    ? role.project_setup.language
    : []
  )
    .map((item: any) => item?.name || item)
    .filter(Boolean)
    .join(", ");
  const genderLabel = Array.isArray(role?.gender_role)
    ? role.gender_role.map((gender: any) => gender?.name || gender).join(", ")
    : "";
  const ageLabel =
    role?.age_from && role?.age_to
      ? `${role.age_from}-${role.age_to} yrs`
      : "All ages";
  const payAmount = formatRupeeAmount(role?.payment?.total_amount);
  const openings = Number(role?.num_of_opening) || 0;
  const description = role?.description || "No description available";
  const category =
    role?.subdepartment?.name ||
    role?.role_category?.name ||
    role?.role_category ||
    "Role";
  const director = role?.project_setup?.director_name || role?.director || "";
  const producer = role?.project_setup?.producer_name || role?.producer || "";
  const auditionFormat = role?.audition_format || "";
  const shootingCountry = role?.shooting_country || "";
  const callbackDate = role?.callback_date
    ? new Date(role.callback_date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    })
    : "";
  const hasProductionMeta = Boolean(productionName || productionTitle);
  const posterImage = role?.project_setup?.image;
  const posterAlt = productionTitle || title || "Production poster";
  const rightPanelItems = [
    category ? { label: "Role Category", value: category } : null,
    auditionFormat ? { label: "Audition Format", value: auditionFormat } : null,
    [genderLabel || "Any Gender", ageLabel].filter(Boolean).join(" - ")
      ? {
          label: "Casting Needs",
          value: [genderLabel || "Any Gender", ageLabel].filter(Boolean).join(" - "),
        }
      : null,
    callbackDate ? { label: "Callback Date", value: callbackDate } : null,
    shootingCountry ? { label: "Country", value: shootingCountry } : null,
    projectType ? { label: "Project Type", value: projectType } : null,
  ].filter(Boolean) as Array<{ label: string; value: string }>;

  return (
    // Card body is a Link so middle-click / open-in-new-tab work natively.
    // The inner Bookmark button + View Details link stop propagation so the
    // outer nav is only triggered by clicks on the card chrome itself.
    <Link
      href={roleDetailsHref}
      className="block outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:rounded-[24px]"
      aria-label={`Open role ${title}`}
    >
      <Card className="overflow-hidden rounded-[24px] border border-zinc-200 bg-white shadow-sm transition-all duration-300 hover:border-zinc-300 hover:shadow-[0_10px_32px_rgba(0,0,0,0.06)]">
        <div className="p-5 sm:p-6">
          <div className="flex flex-col items-stretch gap-6 xl:flex-row">
            <div className="flex min-w-0 flex-1 gap-5">
              <div className="shrink-0 w-[120px] sm:w-[150px]">
                <div className="group relative aspect-[2/3] w-full overflow-hidden rounded-[20px] border border-zinc-100 shadow-sm bg-zinc-50">
                  {posterImage ? (
                    <Image
                      src={posterImage}
                      alt={posterAlt}
                      fill
                      sizes="(max-width: 640px) 120px, 150px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    // Local placeholder. Avoids the previous Unsplash CDN
                    // fallback (external dependency + not whitelisted in
                    // next.config images.remotePatterns).
                    <div className="flex h-full w-full items-center justify-center text-zinc-300">
                      <Eye className="h-6 w-6" />
                    </div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                    <Eye className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-full space-y-2">
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="truncate pr-2 text-xl font-bold leading-tight text-zinc-900 transition-colors hover:text-blue-600 sm:text-2xl">
                        {title}
                      </h3>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          type="button"
                          aria-label={isBookmarked ? "Remove bookmark" : "Bookmark role"}
                          aria-pressed={isBookmarked}
                          className={`h-8 w-8 rounded-full ${
                            isBookmarked
                              ? "text-blue-600 hover:bg-blue-50"
                              : "text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
                          }`}
                          onClick={(event) => {
                            event.stopPropagation();
                            event.preventDefault();
                            if (onBookmark) onBookmark(role?.id);
                          }}
                        >
                          <Bookmark
                            className="h-4 w-4"
                            fill={isBookmarked ? "currentColor" : "none"}
                          />
                        </Button>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-500">
                      {productionName ? (
                        <span className="flex items-center gap-1.5 text-[13px] font-semibold text-zinc-700">
                          <Building2 className="h-4 w-4 text-zinc-400" />
                          {productionName}
                        </span>
                      ) : null}
                      {productionName ? <span className="text-zinc-300">•</span> : null}
                      <span className="flex items-center gap-1.5 text-zinc-500">
                        <MapPin className="h-4 w-4 text-zinc-400" />
                        {location}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <Badge className="rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-zinc-700">
                        {category}
                      </Badge>
                      {postedRelative && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[11px] font-medium text-zinc-500">
                          <Clock className="h-3 w-3 text-zinc-400" />
                          {postedRelative}
                        </span>
                      )}
                    </div>

                    {hasProductionMeta ? (
                      <div className="text-[12px] pt-1 text-zinc-500">
                        {productionTitle ? (
                          <>
                            <span className="font-bold uppercase tracking-wider text-zinc-400">
                              Production:
                            </span>{" "}
                            <span className="font-semibold text-zinc-800">
                              {productionTitle}
                            </span>
                          </>
                        ) : null}
                        {productionTitle && director ? (
                          <span className="mx-1 text-zinc-300">/</span>
                        ) : null}
                        {director ? (
                          <>
                            <span className="font-bold uppercase tracking-wider text-zinc-400">
                              Director:
                            </span>{" "}
                            <span className="font-semibold text-zinc-800">
                              {director}
                            </span>
                          </>
                        ) : null}
                        {(productionTitle || director) && producer ? (
                          <span className="mx-1 text-zinc-300">/</span>
                        ) : null}
                        {producer ? (
                          <>
                            <span className="font-bold uppercase tracking-wider text-zinc-400">
                              Producer:
                            </span>{" "}
                            <span className="font-semibold text-zinc-800">
                              {producer}
                            </span>
                          </>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                </div>

                <p className="mt-3 mb-4 line-clamp-2 text-sm leading-relaxed text-zinc-600">
                  {description}
                </p>

                <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-b border-zinc-100 py-3 text-xs">
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                      TYPE
                    </span>
                    <span className="font-semibold text-zinc-800">
                      {role?.type || "Role"}
                    </span>
                  </div>
                  <div className="hidden h-3 w-px bg-zinc-200 sm:block" />
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                      GENDER
                    </span>
                    <span className="font-semibold text-zinc-800">
                      {genderLabel || "Any Gender"}
                    </span>
                  </div>
                  <div className="hidden h-3 w-px bg-zinc-200 sm:block" />
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                      AGE
                    </span>
                    <span className="font-semibold text-zinc-800">{ageLabel}</span>
                  </div>
                  <div className="hidden h-3 w-px bg-zinc-200 sm:block" />
                  <div className="flex items-center gap-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                      LANG
                    </span>
                    <span className="font-semibold text-zinc-800">
                      {languages || shootingCountry || "-"}
                    </span>
                  </div>
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-zinc-100 pt-3">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-100 bg-emerald-50 text-emerald-600">
                        <span className="text-sm font-extrabold">₹</span>
                      </div>
                      <div>
                        <div className="text-[9px] font-bold uppercase tracking-wider leading-none text-zinc-500">
                          Budget
                        </div>
                        <div className="mt-0.5 text-[11px] font-bold text-zinc-900">
                          {payAmount || "Negotiable"}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full border border-blue-100 bg-blue-50 text-blue-600">
                        <Users className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <div className="text-[9px] font-bold uppercase tracking-wider leading-none text-zinc-500">
                          Openings
                        </div>
                        <div className="mt-0.5 text-[11px] font-bold text-zinc-900">
                          {openings} Open
                        </div>
                      </div>
                    </div>
                  </div>

                  <span className="group inline-flex items-center gap-1 text-sm font-semibold text-zinc-700 transition-colors hover:text-blue-600">
                    View Details
                    <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
              </div>
            </div>

            <div className="w-full shrink-0 border-t border-zinc-100 pt-4 xl:w-[260px] xl:border-l xl:border-t-0 xl:pl-5">
              <div className="mb-3">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Role Snapshot
                </h4>
              </div>

              <div className="space-y-2 pr-1">
                {rightPanelItems.slice(0, 3).map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl border border-zinc-200 bg-white p-3"
                  >
                    <div className="mb-1 text-sm font-bold text-zinc-800">
                      {item.label}
                    </div>
                    <div className="text-[11px] font-medium text-zinc-500">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </Link>
  );
};
