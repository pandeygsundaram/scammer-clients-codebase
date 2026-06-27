"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { formatDistanceToNow } from "date-fns";
import { Card } from "@/components/ui/card";
import {
  ChevronRight,
  Clock,
  Eye,
  MapPin,
  Building2,
  Users,
} from "lucide-react";

interface ProductionCardProps {
  production: any;
  handleShare: (url: string) => void;
}

const normalizeList = (value: any) =>
  (Array.isArray(value) ? value : value ? [value] : [])
    .map((item: any) => item?.name || item)
    .filter(Boolean);

export const ProductionCard: React.FC<ProductionCardProps> = ({
  production,
  handleShare,
}) => {
  const roles = Array.isArray(production?.audition_role) ? production.audition_role : [];
  const title =
    production?.movie?.title || production?.project_name || production?.title || "Untitled Production";
  const company =
    production?.production_details?.registered_name ||
    production?.production_details?.brand_name ||
    production?.producer_name ||
    "Studio Productions";
  const location = (() => {
    const isUuid = (val: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
    const getCityName = (val: any) => {
      if (!val) return "";
      if (typeof val === "object") return val.name || "";
      if (typeof val === "string" && !isUuid(val)) return val;
      return "";
    };

    const shootCity = getCityName(production?.city_shooting) || getCityName(production?.shooting_city);
    const shootAddr = production?.shooting_address || "";
    const shootLoc = shootCity || shootAddr;

    const auditCity = getCityName(production?.city_audition) || getCityName(production?.audition_city);
    const auditAddr = production?.audition_address || "";
    const auditLoc = auditCity || auditAddr;

    const cleanShoot = String(shootLoc).trim();
    const cleanAudit = String(auditLoc).trim();

    if (cleanShoot && cleanAudit) {
      if (cleanShoot.toLowerCase() === cleanAudit.toLowerCase()) {
        return cleanShoot;
      }
      return `${cleanShoot} (Audition: ${cleanAudit})`;
    }
    return cleanShoot || cleanAudit || "No location details";
  })();
  const tags = normalizeList(production?.category).slice(0, 4);
  const postedDate = production?.postedDate || production?.created_at || "";
  const industry = normalizeList(production?.film_industry).join(", ") || "Bollywood, Pan India";
  const genre = normalizeList(production?.genre).join(", ") || production?.project_type?.name || production?.project_type || "Action, Drama, Comedy";
  const language = normalizeList(production?.language).join(", ") || "Hindi, Telugu, Kannada";
  const status = production?.status || "Shooting";
  const director = production?.director_name || production?.director || "Rajkumar Hirani";
  const producer = production?.producer_name || "Vidhu Vinod Chopra";
  const description =
    production?.fullDescription ||
    production?.description ||
    "Seeking talented actors for a featured production.";

  const postedRelative = (() => {
    if (!postedDate) return "Recently Posted";
    try {
      const date = new Date(postedDate);
      if (isNaN(date.getTime())) return "Recently Posted";

      const now = new Date();
      const diffTime = Math.abs(now.getTime() - date.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays > 7) {
        return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      }
      return formatDistanceToNow(date, { addSuffix: true });
    } catch {
      return "Recently Posted";
    }
  })();

  const budgetText = production?.payment_details?.budget_amount
    ? `up to ₹${Number(production.payment_details.budget_amount).toLocaleString('en-IN')}`
    : "Paid / Negotiable";

  return (
    <Card className="overflow-hidden rounded-[24px] border border-zinc-200 bg-white shadow-sm transition-all duration-300 hover:shadow-[0_10px_32px_rgba(0,0,0,0.06)] hover:border-zinc-300">
      <div className="p-5 sm:p-6">
        <div className="flex flex-col items-stretch gap-6 xl:flex-row">
          {/* Left: Poster */}
          <div className="flex min-w-0 flex-1 gap-5">
            <div className="shrink-0 w-[120px] sm:w-[150px]">
              <div
                className="group relative aspect-[2/3] w-full cursor-pointer overflow-hidden rounded-[20px] border border-zinc-100 shadow-sm"
                onClick={() => window.open(`/cast-crew/audition-jobs/${production.id}`, "_blank")}
              >
                <Image
                  src={production?.image || "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=300"}
                  alt={title}
                  fill
                  sizes="(max-width: 640px) 120px, 150px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                  <Eye className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>

            {/* Middle: Content */}
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="w-full space-y-2">
                  <h3
                    className="cursor-pointer truncate pr-2 text-xl font-bold leading-tight text-zinc-900 transition-colors hover:text-blue-600 sm:text-2xl"
                    onClick={() => window.open(`/cast-crew/audition-jobs/${production.id}`, "_blank")}
                  >
                    {title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-zinc-500">
                    <span className="flex items-center gap-1.5 text-[13px] font-semibold text-zinc-700">
                      <Building2 className="h-4 w-4 text-zinc-400" />
                      {company}
                    </span>
                    <span className="text-zinc-300">•</span>
                    <span className="flex items-center gap-1.5 text-zinc-500">
                      <MapPin className="h-4 w-4 text-zinc-400" />
                      {location}
                    </span>
                  </div>

                  {/* Tags */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="rounded-full bg-zinc-100 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-zinc-700">
                      {tags[0] || "DUBBING"}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-[11px] font-medium text-zinc-500">
                      <Clock className="h-3 w-3 text-zinc-400" />
                      {postedRelative}
                    </span>
                  </div>

                  {/* Dir / Prod */}
                  <div className="text-[12px] pt-1 text-zinc-500">
                    <span className="font-bold text-zinc-400 uppercase tracking-wider">Director:</span>{" "}
                    <span className="font-semibold text-zinc-800">{director}</span>{" "}
                    <span className="text-zinc-300 mx-1">/</span>{" "}
                    <span className="font-bold text-zinc-400 uppercase tracking-wider">Producer:</span>{" "}
                    <span className="font-semibold text-zinc-800">{producer}</span>
                  </div>
                </div>
              </div>

              <p className="mt-3 mb-4 line-clamp-2 text-sm leading-relaxed text-zinc-600">
                {description}
              </p>

              {/* Stats Grid */}
              <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs border-t border-b border-zinc-100 py-3">
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">IND</span>
                  <span className="font-semibold text-zinc-800">{industry}</span>
                </div>
                <div className="h-3 w-px bg-zinc-200 hidden sm:block" />
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">GENRE</span>
                  <span className="font-semibold text-zinc-800">{genre}</span>
                </div>
                <div className="h-3 w-px bg-zinc-200 hidden sm:block" />
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">LANG</span>
                  <span className="font-semibold text-zinc-800">{language}</span>
                </div>
                <div className="h-3 w-px bg-zinc-200 hidden sm:block" />
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">STATUS</span>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    <span className="font-bold text-emerald-600 capitalize">{status}</span>
                  </div>
                </div>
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
                      <div className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 leading-none">Budget</div>
                      <div className="text-[11px] font-bold text-zinc-900 mt-0.5">{budgetText}</div>
                    </div>
                  </div>
                  {/* Roles */}
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 text-blue-600 border border-blue-100">
                      <Users className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <div className="text-[9px] font-bold uppercase tracking-wider text-zinc-400 leading-none">Roles</div>
                      <div className="text-[11px] font-bold text-zinc-900 mt-0.5">{roles.length} Open</div>
                    </div>
                  </div>
                </div>

                <Link
                  href={`/cast-crew/audition-jobs/${production.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-1 text-sm font-semibold text-zinc-700 transition-colors hover:text-blue-600"
                >
                  View Details
                  <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right: Roles List */}
          <div className="w-full shrink-0 border-t border-zinc-100 pt-4 xl:w-[260px] xl:border-l xl:border-t-0 xl:pl-5">
            <div className="mb-3">
              <h4 className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Roles ({roles.length})
              </h4>
            </div>

            <div className="max-h-[220px] space-y-2 overflow-y-auto pr-1 custom-scrollbar">
              {roles.slice(0, 3).map((role: any) => {
                const roleTitle = role?.title || role?.role_category?.name || role?.subdepartment?.name || role?.type || "Untitled Role";
                const rolePay = role?.payment?.total_amount
                  ? `₹${Number(String(role.payment.total_amount).split("/")[0].replace(/[^\d]/g, '')).toLocaleString('en-IN')}`
                  : "Negotiable";

                const metadataStr = [
                  role?.gender || role?.gender_role?.map((g: any) => g?.name || g).join(", ") || "Any Gender",
                  role?.ageRange || `${role?.age_from || "0"}-${role?.age_to || "100"}` + " yrs",
                  role?.type || "Role"
                ].filter(Boolean).join(" • ");

                return (
                  <div
                    key={role.id}
                    className="cursor-pointer rounded-xl border border-zinc-200 bg-white p-3 transition-all hover:border-blue-500 hover:shadow-sm group"
                    onClick={() => window.open(`/cast-crew/audition-jobs/${production.id}?role=${role.id}`, "_blank")}
                  >
                    <div className="mb-1 flex items-start justify-between">
                      <div className="line-clamp-1 text-sm font-bold text-zinc-800 transition-colors group-hover:text-blue-600">
                        {roleTitle}
                      </div>
                      {role?.payment?.total_amount && (
                        <span className="ml-1.5 shrink-0 rounded bg-emerald-50 border border-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600">
                          {rolePay}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-medium text-zinc-400">
                      {metadataStr}
                    </div>
                  </div>
                );
              })}

              {roles.length > 3 && (
                <button
                  className="w-full rounded-xl border border-dashed border-zinc-200 py-2 text-xs font-semibold text-zinc-500 transition-colors hover:border-blue-500 hover:text-blue-600 hover:bg-zinc-50"
                  onClick={() => window.open(`/cast-crew/audition-jobs/${production.id}`, "_blank")}
                >
                  + {roles.length - 3} more roles
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
};
