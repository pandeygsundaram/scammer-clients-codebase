"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import {
  BriefcaseBusiness,
  Building2,
  ChevronRight,
  Clapperboard,
  Clock,
  Eye,
  Film,
  FilmIcon,
} from "lucide-react";
import {
  formatPostedRelative,
  formatRupeeAmount,
} from "@/features/cast-crew/lib/auditionDisplay";

interface RoleCardProps {
  role: any;
  handleShare: (url: string) => void;
  onBookmark?: (roleId: string) => void;
  isBookmarked?: boolean;
}

function normalizeList(value: any): string[] {
  if (!value) return [];

  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") return item;
        return item?.name || item?.label || "";
      })
      .filter(Boolean);
  }

  if (typeof value === "string") return [value];

  return [value?.name || value?.label || String(value)].filter(Boolean);
}

export const RoleCard: React.FC<RoleCardProps> = ({ role }) => {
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
    ? `/cast-crew/audition-jobs/${role.project_setup.id}?role=${role.id}`
    : `/cast-crew/audition-jobs`;

  const postedDate = role?.created_at || role?.audition_start_date || "";
  const postedRelative = formatPostedRelative(postedDate);

  const genderLabel = role?.gender_role?.[0];

  const ageLabel =
    role?.age_from && role?.age_to
      ? `${role.age_from}-${role.age_to}`
      : role?.age_from
        ? `${role.age_from}+`
        : role?.age_to
          ? `Up to ${role.age_to}`
          : "-";

  const payAmount = formatRupeeAmount(role?.payment?.total_amount);
  const description = role?.description || "";
  const posterImage = role?.project_setup?.image;
  const posterAlt = productionTitle || title || "Production poster";

  const filmIndustry = normalizeList(
    role?.film_industry ?? role?.project_setup?.film_industry,
  ).join(", ");

  const languages = normalizeList(
    role?.language ?? role?.project_setup?.language,
  ).join(", ");

  const categories = normalizeList(
    role?.category ?? role?.project_setup?.category,
  ).join(", ");

  return (
    <Link
      href={roleDetailsHref}
      target="_blank"
      rel="noopener noreferrer"
      className="block outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:rounded-[16px]"
      aria-label={`Open role ${title}`}
    >
      <Card className="overflow-hidden rounded-[16px] border border-[#E5E7EB] bg-white shadow-none transition-all duration-200 hover:border-[#D1D5DB] hover:shadow-[0_3px_12px_rgba(15,23,42,0.05)]">
        <div className="flex min-h-[172px] items-stretch px-4 py-4">
          <div className="shrink-0">
            <div className="relative h-[180px] w-[120px] overflow-hidden rounded-[12px] bg-zinc-100">
              {posterImage ? (
                <Image
                  src={posterImage}
                  alt={posterAlt}
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-zinc-300">
                  <Eye className="h-5 w-5" />
                </div>
              )}
            </div>
          </div>

          <div className="ml-4 flex min-w-0 flex-1 flex-col">
            <div className="flex items-center gap-3">
              <h3 className="truncate text-[20px] font-bold leading-[25px] text-[#18181B]">
                {title}
              </h3>

              {role?.role_category && (
                <span className="shrink-0 rounded-full border border-[#E5E7EB] bg-white px-2.5 py-[2px] text-[12px] font-bold uppercase tracking-[0.6px] text-[#52525B]">
                  {typeof role.role_category === "string"
                    ? role.role_category
                    : role.role_category?.name || role.role_category?.label || ""}
                </span>
              )}
            </div>

            {productionTitle && (
              <div className="mt-2.5 flex items-center gap-1.5 text-[15px] font-bold leading-[20px] text-[#27272A]">
                <Clapperboard  className="h-4 w-4 shrink-0 text-[#A1A1AA]" />
                <span className="truncate">{productionTitle}</span>
              </div>
            )}

            {productionName && (
              <div className="mt-2.5 flex items-center gap-1.5 text-[13px] font-[500] leading-[18px] text-[#71717A]">
                <Building2 className="h-4 w-4 shrink-0 text-[#A1A1AA]" />
                <span className="truncate">{productionName}</span>
              </div>
            )}

            <div className="mt-2.5 flex flex-wrap items-center gap-x-2 font-[500] text-[13px] leading-[20px] text-[#52525B]">
              <span>{genderLabel || "Any Gender"}</span>
              <span className="text-[#D4D4D8]">•</span>
              <span>{ageLabel}</span>

              {postedRelative && (
                <>
                  <span className="text-[#D4D4D8]">•</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3 text-[#A1A1AA]" />
                    {postedRelative}
                  </span>
                </>
              )}
            </div>

            {(filmIndustry || languages || categories) && (
              <div className="mt-2.5 flex min-w-0 items-center gap-3 text-[13px] leading-[20px] font-[500] text-[#52525C]">
                {filmIndustry && (
                  <div
                    className="min-w-0 max-w-[30%] truncate"
                    title={filmIndustry}
                  >
                    {filmIndustry}
                  </div>
                )}

                {filmIndustry && languages && (
                  <span className="h-3 w-px shrink-0 bg-[#E5E7EB]" />
                )}

                {languages && (
                  <div
                    className="min-w-0 max-w-[30%] truncate"
                    title={languages}
                  >
                    {languages}
                  </div>
                )}

                {languages && categories && (
                  <span className="h-3 w-px shrink-0 bg-[#E5E7EB]" />
                )}

                {categories && (
                  <div
                    className="min-w-0 max-w-[30%] truncate"
                    title={categories}
                  >
                    {categories}
                  </div>
                )}
              </div>
            )}

            {description && (
              <p className="mt-2.5 line-clamp-2 text-[14px] leading-[22px] text-[#71717A]">
                {description}
              </p>
            )}
          </div>

          <div className="ml-4 flex w-[180px] shrink-0 flex-col items-end justify-center gap-[36px] border-l border-[#E5E7EB] py-2 pr-4">
            <div className="text-right">
              <div className="text-[18px] font-bold leading-[22px] tracking-[-0.45px] text-[#18181B]">
                {payAmount || "-"}{role?.payment?.payment_basis && ` / ${role.payment.payment_basis?.name}`}
              </div>
              <div className="mt-1.5 text-[10px] font-semibold uppercase leading-[15px] tracking-[0.25px] text-[#A1A1AA]">
                Rate / Budget
              </div>
            </div>

            <span className="inline-flex h-[32px] items-center gap-1.5 rounded-full border border-[#E5E7EB] bg-white px-3 text-[12px] font-bold leading-[18px] text-[#52525B] shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
              View Details
              <ChevronRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
};