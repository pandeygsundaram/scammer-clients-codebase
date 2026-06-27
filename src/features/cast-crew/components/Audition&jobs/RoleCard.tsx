"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clapperboard, Building2, Share2, Bookmark, ChevronRight, MapPin, Users } from "lucide-react";

interface RoleCardProps {
  role: any;
  handleShare: (url: string) => void;
  onBookmark?: (roleId: string) => void;
}

export const RoleCard: React.FC<RoleCardProps> = ({
  role,
  handleShare,
  onBookmark,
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
    "Production Company";

  return (
    <Card className="group overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-sm transition-all duration-300 hover:border-zinc-300 hover:shadow-[0_10px_32px_rgba(0,0,0,0.06)]">
      <div className="flex flex-col xl:flex-row">
        <div className="relative min-h-[230px] w-full overflow-hidden bg-zinc-100 xl:w-[250px] xl:shrink-0">
          <Image
            src={role?.project_setup?.image}
            alt={role?.project_setup?.project_name || "Project poster"}
            fill
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-4 p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="truncate text-[22px] font-bold tracking-tight text-zinc-900 transition-colors group-hover:text-blue-600">
                  {title}
                </h3>
                <Badge className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zinc-600">
                  {role?.type || "Role"}
                </Badge>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-zinc-500">
                <span className="inline-flex items-center gap-1.5">
                  <Clapperboard className="h-3.5 w-3.5 text-zinc-400" />
                  {role?.project_setup?.project_name || "Untitled Production"}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5 text-zinc-400" />
                  {productionName}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 opacity-100 transition-opacity lg:opacity-0 lg:group-hover:opacity-100">
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
                onClick={(event) => {
                  event.stopPropagation();
                  handleShare(
                    `${window.location.origin}/cast-crew/audition-jobs/${role?.project_setup?.id}?role=${role?.id}`,
                  );
                }}
              >
                <Share2 className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900"
                onClick={(event) => {
                  event.stopPropagation();
                  if (onBookmark) onBookmark(role?.id);
                }}
              >
                <Bookmark className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-600">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 font-medium" title={(() => {
              const isUuid = (val: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
              const getCityName = (val: any) => {
                if (!val) return "";
                if (typeof val === "object") return val.name || "";
                if (typeof val === "string" && !isUuid(val)) return val;
                return "";
              };

              const shootCity = getCityName(role?.city_shooting) || getCityName(role?.shooting_city);
              const shootAddr = role?.shooting_address || "";
              const shootLoc = shootCity || shootAddr;

              const auditCity = getCityName(role?.city_audition) || getCityName(role?.audition_city);
              const auditAddr = role?.audition_address || "";
              const auditLoc = auditCity || auditAddr;

              const cleanShoot = String(shootLoc).trim();
              const cleanAudit = String(auditLoc).trim();

              if (cleanShoot && cleanAudit) {
                if (cleanShoot.toLowerCase() === cleanAudit.toLowerCase()) {
                  return cleanShoot;
                }
                return `${cleanShoot} (Audition: ${cleanAudit})`;
              }
              return cleanShoot || cleanAudit || "Location not specified";
            })()}>
              <MapPin className="h-3.5 w-3.5 text-zinc-400" />
              {(() => {
                const isUuid = (val: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
                const getCityName = (val: any) => {
                  if (!val) return "";
                  if (typeof val === "object") return val.name || "";
                  if (typeof val === "string" && !isUuid(val)) return val;
                  return "";
                };

                const shootCity = getCityName(role?.city_shooting) || getCityName(role?.shooting_city);
                const shootAddr = role?.shooting_address || "";
                const shootLoc = shootCity || shootAddr;

                const auditCity = getCityName(role?.city_audition) || getCityName(role?.audition_city);
                const auditAddr = role?.audition_address || "";
                const auditLoc = auditCity || auditAddr;

                const cleanShoot = String(shootLoc).trim();
                const cleanAudit = String(auditLoc).trim();

                if (cleanShoot && cleanAudit) {
                  if (cleanShoot.toLowerCase() === cleanAudit.toLowerCase()) {
                    return cleanShoot;
                  }
                  return `${cleanShoot} (Audition: ${cleanAudit})`;
                }
                return cleanShoot || cleanAudit || "Location not specified";
              })()}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 font-medium">
              <Users className="h-3.5 w-3.5 text-zinc-400" />
              {role?.num_of_opening || 0} Opening{Number(role?.num_of_opening) === 1 ? "" : "s"}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-3 py-1.5 font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              {role?.gender_role?.length > 0
                ? role.gender_role.map((gender: any) => gender?.name || gender).join(", ")
                : "Any Gender"}
            </span>
          </div>

          <p className="line-clamp-2 text-sm leading-6 text-zinc-600">
            {role?.description || "No description available"}
          </p>

          <div className="grid gap-3 rounded-2xl border border-zinc-100 bg-zinc-50/80 p-4 sm:grid-cols-2 xl:grid-cols-3">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Role Category
              </span>
              <span className="text-sm font-semibold text-zinc-900">
                {role?.subdepartment?.name || role?.role_category?.name || "N/A"}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Budget
              </span>
              <span className="text-sm font-semibold text-zinc-900">
                {role?.payment?.total_amount || "Negotiable"}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                Project Type
              </span>
              <span className="text-sm font-semibold text-zinc-900">
                {role?.project_setup?.project_type?.name ||
                  role?.project_setup?.project_type ||
                  "N/A"}
              </span>
            </div>
          </div>

          <div className="mt-auto flex items-center justify-end border-t border-zinc-100 pt-4">
            <Link
              href={`/cast-crew/audition-jobs/${role?.project_setup?.id}?role=${role?.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-zinc-900 transition-colors hover:text-blue-600"
            >
              View Details
              <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </div>
    </Card>
  );
};
