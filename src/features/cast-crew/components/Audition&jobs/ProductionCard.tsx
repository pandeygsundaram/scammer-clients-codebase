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
    <div className="relative">
      <Link
        href={productionHref}
        target={PRODUCTION_HREF_TARGET}
        rel={PRODUCTION_HREF_REL}
        aria-label={`Open production ${title}`}
        className="absolute inset-0 z-[1] rounded-[24px] outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      />

      <Card className="overflow-hidden rounded-[24px] border border-[#D9DDE5] bg-white shadow-[0_1px_4px_rgba(15,23,42,0.08)] transition-all duration-200 hover:shadow-[0_4px_16px_rgba(15,23,42,0.10)]">
        <div className="flex min-h-[311px]">
          <div className="flex min-w-0 flex-1 gap-5 px-5 py-5">
            <div className="shrink-0">
              <div className="group relative h-[210px] w-[140px] overflow-hidden rounded-[16px] border border-zinc-200 bg-zinc-50 p-[1px]">
                <div className="relative h-full w-full overflow-hidden rounded-[15px]">
                  {posterImage ? (
                    <Image
                      src={posterImage}
                      alt={posterAlt}
                      fill
                      sizes="140px"
                      className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-zinc-300">
                      <Eye className="h-6 w-6" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex min-w-0 flex-1 flex-col">
              <div className="min-w-0">
                <h3 className="truncate text-[24px] font-bold leading-[24px] tracking-[-0.6px] text-[#18181B]">
                  {title}
                </h3>

                {(company || location) && (
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] leading-[16px] text-[#71717A]">
                    {company && (
                      <span className="inline-flex bg-[#FAFAFA] rounded-full border border-[#F4F4F5] text-[14px] leading-[18px] py-[2px] px-2 items-center gap-1.5 font-bold text-[#3F3F46]">
                        <Building2 className="h-3 w-3 text-[#A1A1AA]" />
                        {company}
                      </span>
                    )}

                    {company && location && (
                      <span className="text-[#D4D4D8]">•</span>
                    )}

                    {location && (
                      <span className="inline-flex font-[500] text-[14px] leading-[18px] items-center gap-1.5">
                        <MapPin className="h-3 w-3 text-[#A1A1AA]" />
                        {location}
                      </span>
                    )}
                  </div>
                )}

                <div className="mt-2 flex flex-wrap items-center gap-2">
                  {tags[0] && (
                    <span className="rounded-full border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 text-[12px] font-bold uppercase tracking-[0.6px] text-[#3F3F46]">
                      {tags[0]}
                    </span>
                  )}

                  {postedRelative && (
                    <span className="inline-flex items-center border-l border-[#71717B] pl-2 gap-1.5 text-[12px] leading-[18px] font-medium text-[#71717B]">
                      <Clock className="h-3 w-3 text-[#71717B]" />
                      {postedRelative}
                    </span>
                  )}
                </div>

                {(director || producer) && (
                  <div className="mt-[6px] text-[9px] leading-[13.5px] text-[#9F9FA9]">
                    {director && (
                      <>
                        <span className="font-bold uppercase tracking-[0.45px] text-[#9F9FA9]">
                          Dir:
                        </span>{" "}
                        <span className="font-medium text-[12px] text-[#0E0E0E]">
                          {director}
                        </span>
                      </>
                    )}

                    {director && producer && (
                      <span className="mx-2 text-[#9F9FA9]">/</span>
                    )}

                    {producer && (
                      <>
                        <span className="font-bold uppercase tracking-[0.45px] text-[#9F9FA9]">
                          Prod:
                        </span>{" "}
                        <span className="font-medium text-[#18181B] text-[12px]">
                          {producer}
                        </span>
                      </>
                    )}
                  </div>
                )}

                {description && (
                  <p className="mt-1.5 max-w-[690px] line-clamp-2 text-[14px] leading-[19px] text-[#52525C]">
                    {description}
                  </p>
                )}
              </div>

              <div className="mt-1.5 flex min-h-[38px] flex-wrap items-center border-y border-[#F0F1F4] py-2.5 text-[12px]">
                {industry && (
                  <div className="flex items-center gap-1.5 pr-5">
                    <span className="font-bold text-[10px] leading-[15px] uppercase tracking-[0.5px] text-[#A1A1AA]">IND</span>
                    <span className="font-bold leading-[15px] text-[#3F3F46]">{industry}</span>
                  </div>
                )}

                {genre && (
                  <div className="flex items-center gap-1.5 border-l border-[#ECEEF2] px-5 first:border-l-0 first:pl-0">
                    <span className="font-bold uppercase text-[10px] leading-[15px] tracking-[0.45px] text-[#A1A1AA]">GENRE</span>
                    <span className="font-bold leading-[15px] text-[#3F3F46]">{genre}</span>
                  </div>
                )}

                {language && (
                  <div className="flex items-center gap-1.5 border-l border-[#ECEEF2] px-5 first:border-l-0 first:pl-0">
                    <span className="font-bold uppercase text-[10px] leading-[15px] tracking-[0.45px] text-[#A1A1AA]">LANG</span>
                    <span className="font-bold leading-[15px] text-[#3F3F46]">{language}</span>
                  </div>
                )}

                {status && (
                  <div className="flex items-center gap-1.5 border-l border-[#ECEEF2] pl-5 first:border-l-0 first:pl-0">
                    <span className="font-bold uppercase text-[10px] leading-[15px] tracking-[0.45px] text-[#A1A1AA]">STATUS</span>
                    <span className="inline-flex items-center gap-1.5 font-bold capitalize text-[#10B981]">
                      <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                      {status}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-1.5 flex items-center justify-between pt-2">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#ECFDF5] border border-[#D0FAE580] text-[#10B981]">
                      <span className="text-[14px] font-bold text-[#009966]">₹</span>
                    </div>
                    <div >
                      <div className="text-[10px] font-bold uppercase tracking-[0.55px] text-[#9F9FA9]">Budget</div>
                      <div className="text-[12px] font-bold leading-[12px] text-[#18181B]">{budgetText}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#EFF6FF] text-[#2563EB]">
                      <Users className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <div className="text-[10px] font-bold uppercase tracking-[0.55px] text-[#9F9FA9]">Roles</div>
                      <div className="text-[12px] font-bold leading-[12px] text-[#18181B]">{roles.length} Open</div>
                    </div>
                  </div>
                </div>

                <span className="inline-flex items-center gap-1 text-[14px] leading-[14px] font-bold text-[#3F3F46]">
                  View Details
                  <ChevronRight className="h-4 w-4" />
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 w-[255px] shrink-0 border-l border-[#ECEEF2] bg-white px-4 py-4">
            <div className="mb-3 text-[11px] font-bold uppercase tracking-[0.7px] leading-[16px] text-[#A1A1AA]">
              Roles ({roles.length})
            </div>

            <div className="space-y-2.5">
              {roles.slice(0, 3).map((role: any) => {
                const roleTitle =
                  role?.title ||
                  role?.role_category?.name ||
                  role?.subdepartment?.name ||
                  role?.type ||
                  "Untitled Role";

                const roleRaw =
                  typeof role?.payment?.total_amount === "string"
                    ? role.payment.total_amount.split("/")[0].replace(/[^\d.]/g, "")
                    : role?.payment?.total_amount;

                const rolePay = formatRupeeAmount(roleRaw);

                const gender =
                  role?.gender ||
                  role?.gender_role
                    ?.map((g: any) => g?.name || g)
                    .filter(Boolean)
                    .join(", ") ||
                  "Any Gender";

                const ageRange =
                  role?.ageRange ||
                  (role?.age_from && role?.age_to
                    ? `${role.age_from}-${role.age_to}`
                    : "");

                const metadataStr = [gender, ageRange, role?.type]
                  .filter(Boolean)
                  .join(" • ");

                const roleHref = `/cast-crew/audition-jobs/${production?.id ?? ""}?role=${role.id}`;

                return (
                  <Link
                    key={role.id}
                    href={roleHref}
                    target={PRODUCTION_HREF_TARGET}
                    rel={PRODUCTION_HREF_REL}
                    className="block rounded-[16px] border border-[#E4E4E7] bg-white px-3 py-3 transition-colors hover:border-[#BFDBFE] hover:bg-[#FAFCFF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[14px] font-bold leading-[17px] text-[#27272A]">
                          {roleTitle}
                        </div>
                      </div>

                      {rolePay && (
                        <span className="shrink-0 rounded-[10px] bg-[#ECFDF5] leading-[15px] px-1.5 py-0.5 text-[10px] font-bold text-[#059669]">
                          {rolePay}
                        </span>
                      )}
                    </div>

                    {metadataStr && (
                      <div className="mt-1 truncate text-[12px] font-[500] leading-[18px] text-[#71717A]">
                        {metadataStr}
                      </div>
                    )}
                  </Link>
                );
              })}

              {roles.length === 0 && (
                <div className="rounded-[16px] border border-dashed border-[#E4E4E7] px-3 py-4 text-center text-[12px] font-medium text-[#A1A1AA]">
                  No open roles
                </div>
              )}

              {roles.length > 3 && (
                <Link
                  href={productionHref}
                  target={PRODUCTION_HREF_TARGET}
                  rel={PRODUCTION_HREF_REL}
                  className="block rounded-[12px] border border-dashed border-[#E4E4E7] py-2 text-center text-[10px] font-semibold text-[#71717A] transition-colors hover:border-blue-300 hover:text-blue-600"
                >
                  + {roles.length - 3} more roles
                </Link>
              )}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};