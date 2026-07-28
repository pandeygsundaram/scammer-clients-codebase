"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import {
  ChevronRight,
  Clock,
  Eye,
  MapPin,
  Building2,
  Users,
} from "lucide-react";
import {
  getRoleLocationLabel,
  formatPostedRelative,
  formatRupeeAmount,
} from "@/features/cast-crew/lib/auditionDisplay";

interface ProductionCardProps {
  production: any;
  handleShare: (url: string) => void;
}

const normalizeList = (value: any): string[] =>
  (Array.isArray(value) ? value : value ? [value] : [])
    .map((item: any) => item?.name || item)
    .filter(Boolean);

const PRODUCTION_HREF_TARGET = "_blank";
const PRODUCTION_HREF_REL = "noopener noreferrer";

export const ProductionCard: React.FC<ProductionCardProps> = ({
  production,
}) => {
  const roles = Array.isArray(production?.audition_role)
    ? production.audition_role
    : [];
  const title =
    production?.movie?.title ||
    production?.project_name ||
    production?.title ||
    "Untitled Production";
  // Real BE-provided name only. Previously fell back to the literal
  // "Studio Productions" which shipped as fake data whenever a production
  // record was missing its registered_name / brand_name / producer_name.
  const company =
    production?.production_details?.registered_name ||
    production?.production_details?.brand_name ||
    production?.producer_name ||
    "";
  const location = getRoleLocationLabel(production, "No location details");
  const tags = normalizeList(production?.category).slice(0, 4);
  const postedDate = production?.postedDate || production?.created_at || "";
  const postedRelative = formatPostedRelative(postedDate);
  // Drop the "Bollywood, Pan India" / "Hindi, Telugu, Kannada" /
  // "Action, Drama, Comedy" / "Rajkumar Hirani" / "Vidhu Vinod Chopra" /
  // "Shooting" placeholder strings that previously masqueraded as real
  // data when the fields were empty. Any missing field renders as "-"
  // or a section-specific empty state.
  const industry = normalizeList(production?.film_industry).join(", ");
  const genre =
    normalizeList(production?.genre).join(", ") ||
    production?.project_type?.name ||
    production?.project_type ||
    "";
  const language = normalizeList(production?.language).join(", ");
  const status = production?.status || "";
  const director = production?.director_name || production?.director || "";
  const producer = production?.producer_name || "";
  const description =
    production?.fullDescription ||
    production?.description ||
    "";

  const budgetAmount = formatRupeeAmount(
    production?.payment_details?.budget_amount,
  );
  const budgetText = budgetAmount ? `up to ${budgetAmount}` : "Negotiable";

  const productionHref = `/cast-crew/audition-jobs/${production?.id ?? ""}`;
  const posterImage = production?.image;
  const posterAlt = title || "Production poster";
  const hasCompanyOrLocation = !!(company || location);

  return (
    // Stretched-link pattern: the production link is an absolute overlay, so the
    // inner role links are siblings rather than nested anchors (nested <a> is
    // invalid HTML and throws a hydration error). Both still open in a new tab -
    // role links sit above the overlay via z-10.
    <div className="relative">
      <Link
        href={productionHref}
        target={PRODUCTION_HREF_TARGET}
        rel={PRODUCTION_HREF_REL}
        aria-label={`Open production ${title}`}
        className="absolute inset-0 z-1 rounded-[24px] outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      />
      <Card className="overflow-hidden rounded-[24px] border border-zinc-200 bg-white shadow-sm transition-all duration-300 hover:shadow-[0_10px_32px_rgba(0,0,0,0.06)] hover:border-zinc-300">
        <div className="p-5 sm:p-6">
          <div className="flex flex-col items-stretch gap-6 xl:flex-row">
            {/* Left: Poster */}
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
                    // Local placeholder. Removes the Unsplash CDN fallback
                    // that would otherwise show a stock image and require
                    // whitelisting images.unsplash.com in next.config.
                    <div className="flex h-full w-full items-center justify-center text-zinc-300">
                      <Eye className="h-6 w-6" />
                    </div>
                  )}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                    <Eye className="h-6 w-6 text-white" />
                  </div>
                </div>
              </div>

              {/* Middle: Content */}
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div className="w-full space-y-2">
                    <h3 className="truncate pr-2 text-xl font-bold leading-tight text-zinc-900 transition-colors hover:text-blue-600 sm:text-2xl">
                      {title}
                    </h3>

                    {hasCompanyOrLocation && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-500">
                        {company && (
                          <span className="flex items-center gap-1.5 text-[13px] font-semibold text-zinc-700">
                            <Building2 className="h-4 w-4 text-zinc-400" />
                            {company}
                          </span>
                        )}
                        {company && location && <span className="text-zinc-300">•</span>}
                        {location && (
                          <span className="flex items-center gap-1.5 text-zinc-500">
                            <MapPin className="h-4 w-4 text-zinc-400" />
                            {location}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Tags */}
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {tags[0] && (
                        <span className="rounded-full bg-zinc-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-zinc-700">
                          {tags[0]}
                        </span>
                      )}
                      {postedRelative && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[11px] font-medium text-zinc-500">
                          <Clock className="h-3 w-3 text-zinc-400" />
                          {postedRelative}
                        </span>
                      )}
                    </div>

                    {/* Dir / Prod - each half only renders when present */}
                    {(director || producer) && (
                      <div className="text-[12px] pt-1 text-zinc-500">
                        {director && (
                          <>
                            <span className="font-bold text-zinc-500 uppercase tracking-wider">
                              Director:
                            </span>{" "}
                            <span className="font-semibold text-zinc-800">
                              {director}
                            </span>
                          </>
                        )}
                        {director && producer && (
                          <span className="text-zinc-300 mx-1">/</span>
                        )}
                        {producer && (
                          <>
                            <span className="font-bold text-zinc-500 uppercase tracking-wider">
                              Producer:
                            </span>{" "}
                            <span className="font-semibold text-zinc-800">
                              {producer}
                            </span>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {description && (
                  <p className="mt-3 mb-4 line-clamp-2 text-sm leading-relaxed text-zinc-600">
                    {description}
                  </p>
                )}

                {/* Stats Grid - each column hidden when its value is empty */}
                <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs border-t border-b border-zinc-100 py-3">
                  {industry && (
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        IND
                      </span>
                      <span className="font-semibold text-zinc-800">{industry}</span>
                    </div>
                  )}
                  {industry && genre && (
                    <div className="h-3 w-px bg-zinc-200 hidden sm:block" />
                  )}
                  {genre && (
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        GENRE
                      </span>
                      <span className="font-semibold text-zinc-800">{genre}</span>
                    </div>
                  )}
                  {(industry || genre) && language && (
                    <div className="h-3 w-px bg-zinc-200 hidden sm:block" />
                  )}
                  {language && (
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        LANG
                      </span>
                      <span className="font-semibold text-zinc-800">{language}</span>
                    </div>
                  )}
                  {(industry || genre || language) && status && (
                    <div className="h-3 w-px bg-zinc-200 hidden sm:block" />
                  )}
                  {status && (
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                        STATUS
                      </span>
                      <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span className="font-bold text-emerald-600 capitalize">
                          {status}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Row */}
                <div className="mt-auto flex items-center justify-between border-t border-zinc-100 pt-3">
                  <div className="flex items-center gap-4">
                    {/* Budget */}
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 border border-emerald-100">
                        <span className="text-sm font-extrabold">₹</span>
                      </div>
                      <div>
                        <div className="text-[9px] font-bold uppercase tracking-wider text-zinc-500 leading-none">
                          Budget
                        </div>
                        <div className="text-[11px] font-bold text-zinc-900 mt-0.5">
                          {budgetText}
                        </div>
                      </div>
                    </div>
                    {/* Roles */}
                    <div className="flex items-center gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-blue-600 border border-blue-100">
                        <Users className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <div className="text-[9px] font-bold uppercase tracking-wider text-zinc-500 leading-none">
                          Roles
                        </div>
                        <div className="text-[11px] font-bold text-zinc-900 mt-0.5">
                          {roles.length} Open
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

            {/* Right: Roles List */}
            <div className="w-full shrink-0 border-t border-zinc-100 pt-4 xl:w-[260px] xl:border-l xl:border-t-0 xl:pl-5">
              <div className="mb-3">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                  Roles ({roles.length})
                </h4>
              </div>

              <div className="max-h-[220px] space-y-2 overflow-y-auto pr-1 custom-scrollbar">
                {roles.slice(0, 3).map((role: any) => {
                  const roleTitle =
                    role?.title ||
                    role?.role_category?.name ||
                    role?.subdepartment?.name ||
                    role?.type ||
                    "Untitled Role";
                  // NaN-safe rupee formatting; strips currency symbols from
                  // strings like "5,000/day" before parsing.
                  const roleRaw =
                    typeof role?.payment?.total_amount === "string"
                      ? role.payment.total_amount.split("/")[0].replace(/[^\d.]/g, "")
                      : role?.payment?.total_amount;
                  const rolePay = formatRupeeAmount(roleRaw);

                  const gender =
                    role?.gender ||
                    role?.gender_role?.map((g: any) => g?.name || g).join(", ") ||
                    "Any Gender";
                  const ageRange =
                    role?.ageRange ||
                    (role?.age_from && role?.age_to
                      ? `${role.age_from}-${role.age_to} yrs`
                      : "");
                  const metadataStr = [gender, ageRange, role?.type]
                    .filter(Boolean)
                    .join(" - ");
                  const roleHref = `/cast-crew/audition-jobs/${production?.id ?? ""}?role=${role.id}`;

                  return (
                    <Link
                      key={role.id}
                      href={roleHref}
                      target={PRODUCTION_HREF_TARGET}
                      rel={PRODUCTION_HREF_REL}
                      className="relative z-10 block cursor-pointer rounded-xl border border-zinc-200 bg-white p-3 transition-all hover:border-blue-500 hover:shadow-sm group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                    >
                      <div className="mb-1 flex items-start justify-between">
                        <div className="line-clamp-1 text-sm font-bold text-zinc-800 transition-colors group-hover:text-blue-600">
                          {roleTitle}
                        </div>
                        {rolePay && (
                          <span className="ml-1.5 shrink-0 rounded bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600">
                            {rolePay}
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] font-medium text-zinc-500">
                        {metadataStr}
                      </div>
                    </Link>
                  );
                })}

                {roles.length > 3 && (
                  <Link
                    href={productionHref}
                    target={PRODUCTION_HREF_TARGET}
                    rel={PRODUCTION_HREF_REL}
                    className="relative z-10 block w-full rounded-xl border border-dashed border-zinc-200 py-2 text-center text-xs font-semibold text-zinc-500 transition-colors hover:border-blue-500 hover:text-blue-600 hover:bg-zinc-50"
                  >
                    + {roles.length - 3} more roles
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
