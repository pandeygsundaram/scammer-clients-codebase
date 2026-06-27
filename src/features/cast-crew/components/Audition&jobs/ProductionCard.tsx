"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Briefcase,
  Bookmark,
  ChevronDown,
  ChevronRight,
  Clock,
  Eye,
  MapPin,
  Share2,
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

  return (
    <Card className="overflow-hidden rounded-xl border border-[#E5E7EB] bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="p-4 sm:p-5">
        <div className="flex flex-col items-stretch gap-5 xl:flex-row">
          <div className="flex min-w-0 flex-1 gap-4 sm:gap-5">
            <div className="shrink-0 w-[100px] sm:w-[130px]">
              <div
                className="group relative aspect-[2/3] w-full cursor-pointer overflow-hidden rounded-lg border border-[#E5E7EB] shadow-sm"
                onClick={() => window.open(`/cast-crew/audition-jobs/${production.id}`, "_blank")}
              >
                <Image
                  src={production?.image}
                  alt={title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition-opacity group-hover:opacity-100">
                  <Eye className="h-6 w-6 text-white" />
                </div>
              </div>
            </div>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex items-start justify-between gap-3">
                <div className="w-full space-y-2">
                  <h3
                    className="cursor-pointer truncate pr-2 text-lg font-bold leading-tight text-[#111827] transition-colors hover:text-[#4880FF] sm:text-xl"
                    onClick={() => window.open(`/cast-crew/audition-jobs/${production.id}`, "_blank")}
                  >
                    {title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6B7280]">
                    <span className="flex items-center gap-1.5 text-[13px] font-medium text-[#374151]">
                      <div className="flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden rounded-full border border-gray-200 bg-gradient-to-br from-gray-50 to-gray-100">
                        <Briefcase className="h-2.5 w-2.5 text-gray-400" />
                      </div>
                      {company}
                    </span>
                    <span className="text-gray-300">|</span>
                    <span className="flex items-center gap-1.5 text-gray-500">
                      <MapPin className="h-3.5 w-3.5 text-gray-400" />
                      {location}
                    </span>
                  </div>

                  <div className="mt-1 pt-2 border-t border-dashed border-gray-100 space-y-2">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        <div className="flex h-5 w-5 items-center justify-center rounded bg-purple-50 text-purple-600">
                          <Briefcase className="h-3 w-3" />
                        </div>
                        <span className="text-xs font-bold uppercase tracking-wide text-gray-700">
                          {tags[0] || "Feature Film"}
                        </span>
                      </div>
                      <div className="h-3 w-px bg-gray-300" />
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-gray-400">
                        <Clock className="h-3 w-3" />
                        {postedDate || "yesterday"}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 text-xs">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Dir:
                        </span>
                        <span className="font-semibold text-gray-700">{director}</span>
                      </div>
                      <div className="h-1 w-1 rounded-full bg-gray-300" />
                      <div className="flex items-center gap-1.5">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                          Prod:
                        </span>
                        <span className="font-semibold text-gray-700">{producer}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-transparent text-[#9CA3AF] hover:bg-[#EFF6FF] hover:text-[#4880FF]">
                    <Share2 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 rounded-full bg-transparent text-[#9CA3AF] hover:bg-[#EFF6FF] hover:text-[#4880FF]">
                    <Bookmark className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <p className="mt-3 mb-4 line-clamp-2 text-[14px] leading-relaxed text-[#4B5563]">
                {description}
              </p>

              <div className="mb-3 flex items-center justify-between gap-4 overflow-hidden rounded-lg border border-[#F3F4F6] bg-[#F9FAFB] px-4 py-3">
                <div className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                    Industry:
                  </span>
                  <span className="truncate text-xs font-bold text-[#111827]">
                    {industry}
                  </span>
                </div>
                <div className="h-4 w-px shrink-0 bg-[#E5E7EB]" />
                <div className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                    Genre:
                  </span>
                  <span className="truncate text-xs font-bold text-[#111827]">
                    {genre}
                  </span>
                </div>
                <div className="h-4 w-px shrink-0 bg-[#E5E7EB]" />
                <div className="flex min-w-0 items-center gap-2">
                  <span className="shrink-0 text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                    Lang:
                  </span>
                  <span className="truncate text-xs font-bold text-[#111827]">
                    {language}
                  </span>
                </div>
                <div className="h-4 w-px shrink-0 bg-[#E5E7EB]" />
                <div className="flex shrink-0 items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                    Status:
                  </span>
                  <div className="flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-[#10B981] shadow-[0_0_4px_#10B981]" />
                    <span className="whitespace-nowrap text-xs font-bold text-[#10B981]">
                      {status}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-auto flex items-center justify-start border-t border-dashed border-gray-100 pt-3">
                <Link
                  href={`/cast-crew/audition-jobs/${production.id}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 text-xs font-bold text-gray-900 transition-colors hover:text-[#4880FF]"
                >
                  View Details
                  <ChevronRight className="h-3 w-3 -rotate-90 text-gray-400 transition-all group-hover:translate-x-1 group-hover:text-[#4880FF]" />
                </Link>
              </div>
            </div>
          </div>

          <div className="w-full shrink-0 border-t border-[#E5E7EB] pt-4 xl:w-[260px] xl:border-l xl:border-t-0 xl:pl-5">
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#9CA3AF]">
                Roles ({roles.length})
              </h4>
            </div>

            <div className="max-h-[200px] space-y-2 overflow-y-auto pr-1 custom-scrollbar">
              {roles.slice(0, 3).map((role: any) => (
                <div
                  key={role.id}
                  className="cursor-pointer rounded-lg border border-[#E5E7EB] bg-white p-2.5 transition-all hover:border-[#4880FF] hover:shadow-md group"
                  onClick={() => window.open(`/cast-crew/audition-jobs/${production.id}?role=${role.id}`, "_blank")}
                >
                  <div className="mb-1 flex items-start justify-between">
                    <div className="line-clamp-1 text-sm font-bold text-[#111827] transition-colors group-hover:text-[#4880FF]">
                      {role?.title || role?.role_category?.name || role?.subdepartment?.name || role?.type || "Untitled Role"}
                    </div>
                    {role?.payment?.total_amount && (
                      <span className="ml-1.5 shrink-0 rounded bg-[#ECFDF5] px-1.5 py-0.5 text-[10px] font-bold text-[#059669]">
                        {String(role.payment.total_amount).split("/")[0]}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-1.5 text-xs text-[#6B7280]">
                    <span>{role?.gender || role?.gender_role?.map((g: any) => g?.name || g).join(", ") || "Any"}</span>
                    <span className="h-0.5 w-0.5 rounded-full bg-[#9CA3AF]" />
                    <span>{role?.ageRange || `${role?.age_from || ""}${role?.age_from || role?.age_to ? "-" : ""}${role?.age_to || ""}` || "Any Age"}</span>
                    <span className="h-0.5 w-0.5 rounded-full bg-[#9CA3AF]" />
                    <span>{role?.type || "Role"}</span>
                  </div>
                </div>
              ))}

              {roles.length > 3 && (
                <button
                  className="w-full rounded-md border border-dashed border-[#E5E7EB] py-1.5 text-xs font-medium text-[#6B7280] transition-colors hover:border-[#4880FF] hover:text-[#4880FF]"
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
