"use client";

import React from "react";
import { Card } from "../../ui/card";
import {
  MapPin,
  Clock,
  Briefcase,
  Share2,
  Bookmark,
  Users,
  ChevronRight,
  Clapperboard,
  Building2,
} from "lucide-react";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import Image from "next/image";
import { getLocation } from "@/components/cast-crew/lib/hooks/hooks";
import Link from "next/link";
import { useRouter } from "next/navigation";

type ProductionJobsProps = {
  viewMode?: "productions" | "roles";
  filteredProductions?: any[];
  setSelectedJob: (job: any) => void;
  // setSelectedRoleFromProduction: (roleId: string) => void;
  setShowJobDetails: (value: boolean) => void;
};

export default function ProductionJobs({
  viewMode,
  filteredProductions,
  setSelectedJob,
  // setSelectedRoleFromProduction,
  setShowJobDetails,
}: ProductionJobsProps) {
  const router = useRouter();

  return (
    <div className="space-y-4 font-['Inter']">
      {viewMode === "productions" ? (
        filteredProductions?.map((production) => (
          <React.Fragment key={production.id}>
            {production.no_of_roles > 0 && (
              <Card
                key={production.id}
                className="group gap-0 relative flex h-full flex-row items-stretch border border-zinc-200 rounded-xl shadow-sm hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:border-zinc-300 transition-all duration-300 bg-white overflow-hidden"
              >
                {/* EDGE-TO-EDGE POSTER */}
                <div className="transition-transform duration-700 flex p-3 w-[15%] min-h-max ">
                  <Image
                    alt={production.title || "POSTER"}
                    src={production.image}
                    fill
                    className="rounded-lg"
                  />
                </div>

                {/* CONTENT (PADDING LIVES HERE) */}
                <div className="flex pl-2 py-4 pt-5 xl:flex-row items-stretch flex-1">
                  {/* Left: Project Info & Poster */}
                  <div className="flex-1 flex gap-5 pr-4">
                    {/* Main Info Content */}
                    <div className="flex-1 flex flex-col min-w-0">
                      {/* Header Section */}
                      <div className="mb-2">
                        <div className="flex justify-between items-start gap-3">
                          <div className="space-y-0.5">
                            <h3
                              className="font-bold text-zinc-900 leading-none tracking-tight cursor-pointer group-hover:text-blue-500 transition-colors text-[24px] mt-0 mr-0 mb-2.5 ml-0"
                              onClick={() => {
                                setSelectedJob(production);
                                // setShowJobDetails(true);
                              }}
                            >
                              {production?.movie?.title}
                            </h3>
                            <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium">
                              <div className="flex items-center gap-1.5 bg-zinc-50 px-2 py-0.5 rounded-full border border-zinc-100">
                                <Briefcase className="w-3 h-3 text-zinc-400" />
                                <span className="text-zinc-700 text-[14px] font-bold">
                                  {production.production_house.name || "Studio"}
                                </span>
                              </div>
                              <span className="text-zinc-300">•</span>
                              <div className="flex items-center gap-1.5">
                                <MapPin className="w-3 h-3 text-zinc-400" />
                                <span className="text-[14px]">
                                  {getLocation(production)}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-full"
                            >
                              <Share2 className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-full"
                            >
                              <Bookmark className="w-4 h-4" />
                            </Button>
                          </div>
                        </div>
                      </div>

                      {/* Metadata Badges */}
                      <div className="flex flex-col items-start gap-1 text-sm text-zinc-500 mb-2.5">
                        <div className="flex items-center gap-2 mb-2 mt-1">
                          {production.category?.map((category: any) => (
                            <Badge
                              key={category.id}
                              variant="outline"
                              className="bg-white text-zinc-900 border-zinc-200 uppercase tracking-wider font-bold rounded px-2 py-0.5 text-[10px]"
                            >
                              {category.name}
                            </Badge>
                          ))}
                          <span className="text-zinc-300">|</span>
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3 h-3" />
                            <span className="text-[12px]">
                              {production.postedDate
                                ? production.postedDate
                                : "2 days ago"}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 text-[12px] font-medium text-zinc-500">
                          <span className="text-zinc-400 uppercase tracking-wider font-bold text-md">
                            Dir:
                          </span>
                          <span className="text-[rgb(14,14,14)] font-bold">
                            {production.director}
                          </span>
                          <span className="text-zinc-300 mx-1">/</span>
                          <span className="text-zinc-400 uppercase tracking-wider font-bold text-md">
                            Prod:
                          </span>
                          <span className="text-zinc-900 font-bold">
                            {production.producer}
                          </span>
                        </div>
                      </div>

                      {/* Description */}
                      <p className="text-zinc-600 text-[14px] leading-snug mb-3 line-clamp-2 font-[Inter]">
                        {production.description ||
                          'Seeking talented actors for "Rangoli," a family drama web series for leading OTT platform. Story revolves around three generations of women living in a traditional household in Hyderabad.'}
                      </p>

                      <div className="flex w-full items-center justify-around mt-auto border-t py-3 border-y border-zinc-100 pt-3">
                        <div className="flex flex-col items-center">
                          <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-0 flex items-center gap-1.5">
                            Film Industry
                            {/* <Clapperboard className="w-3 h-3" /> */}
                          </h4>
                          <p className="flex items-center text-[14px] font-bold text-zinc-900 truncate">
                            {production.industry || "Sandalwood"}
                          </p>
                        </div>
                        <div className="w-px h-6 bg-zinc-100"></div>
                        <div className="flex flex-col items-center">
                          <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-0 flex items-center gap-1.5">
                            Language
                            {/* <Mic className="w-3 h-3" /> */}
                          </h4>
                          {production.language.map(
                            (lang: any, index: number) => (
                              <p
                                key={index}
                                className="flex items-center text-[14px] font-bold text-zinc-900 leading-tight"
                              >
                                {lang.name}
                              </p>
                            ),
                          )}
                        </div>
                        <div className="w-px h-6 bg-zinc-100"></div>
                        <div className="flex flex-col items-center">
                          <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-0 flex items-center gap-1.5">
                            Genre
                            {/* <Film className="w-3 h-3" /> */}
                          </h4>
                          <p className="flex items-center text-[14px] font-bold text-zinc-900 leading-tight">
                            {production.project_type?.name}
                          </p>
                        </div>
                        <div className="w-px h-6 bg-zinc-100"></div>
                        <div className="flex flex-col items-center">
                          <h4 className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                            {/* <CheckCircle className="w-3 h-3" /> */}
                            Status
                          </h4>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-700">
                            {production.status || "Shooting"}
                          </span>
                        </div>
                      </div>

                      {/* Footer Actions */}
                      <div className="mt-auto flex items-center justify-between pt-4">
                        <div className="flex items-center gap-4">
                          {/* Budget */}
                          <div className="flex items-center gap-2">
                            <div className="bg-blue-50 p-1.5 rounded-lg border border-emerald-100/50">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="w-3.5 h-3.5 text-blue-500"
                              >
                                <path d="M6 3h12" />
                                <path d="M6 8h12" />
                                <path d="m6 13 8.5 8" />
                                <path d="M6 13h3" />
                                <path d="M9 13c6.667 0 6.667-10 0-10" />
                              </svg>
                            </div>
                            <div className="space-y-0.5">
                              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider leading-none">
                                Budget
                              </p>
                              <p className="text-xs font-bold text-zinc-900 leading-none">
                                {/* {(() => {
                                  if (
                                    production.roles &&
                                    production.roles.length > 1
                                  ) {
                                    const rates = production.roles
                                      .map((r: any) => {
                                        const match =
                                          r.rate.match(/[₹]?\s*([\d,]+)/);
                                        return match
                                          ? parseInt(
                                              match[1].replace(/,/g, ""),
                                              10,
                                            )
                                          : 0;
                                      })
                                      .filter((n: number) => n > 0);

                                    if (rates.length > 0) {
                                      const min = Math.min(...rates);
                                      const max = Math.max(...rates);
                                      if (min !== max) {
                                        return `₹${min.toLocaleString("en-IN")} - ₹${max.toLocaleString("en-IN")}`;
                                      }
                                    }
                                  }
                                  return production.payRange || "0";
                                })()} */}
                                {Number(
                                  production?.audition_role[0]?.project_setup
                                    ?.pay_range?.min,
                                )}{" "}
                                -{" "}
                                {Number(
                                  production?.audition_role[0]?.project_setup
                                    ?.pay_range?.max,
                                )}
                              </p>
                            </div>
                          </div>

                          {/* Separator */}
                          <div className="w-px h-6 bg-zinc-100" />

                          {/* Roles Count */}
                          <div className="flex items-center gap-2">
                            <div className="bg-blue-50 p-1.5 rounded-lg border border-blue-100/50">
                              <Users className="w-3.5 h-3.5 text-blue-600" />
                            </div>
                            <div className="space-y-0.5">
                              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider leading-none">
                                Roles
                              </p>
                              <p className="text-xs font-bold text-zinc-900 leading-none">
                                {production.no_of_roles || 0} Open
                              </p>
                            </div>
                          </div>
                        </div>

                        <button
                          className="group cursor-pointer relative h-8 px-3 text-[rgb(66,66,77)] bg-transparent hover:text-zinc-900 text-xs font-bold transition-colors flex items-center gap-1.5 text-[14px]"
                          onClick={() => {
                            setSelectedJob(production);
                            router.push(
                              `/cast-crew/audition-jobs/${production.id}`,
                            );
                          }}
                        >
                          View Details
                          <span className="pointer-events-none absolute left-0 -bottom-0.5 h-0.5 w-0 bg-zinc-900 transition-all duration-300 ease-out group-hover:w-full" />
                          <ChevronRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Roles List */}
                  <div className="w-full xl:w-65 shrink-0 bg-white border-t xl:border-t-0 xl:border-l border-zinc-100 px-4 flex flex-col">
                    <div className="mb-3">
                      <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                        Roles ({production?.no_of_roles})
                      </h4>
                    </div>

                    <div className="space-y-2.5 max-h-60 simple-scrollbar flex-1 overflow-y-scroll">
                      {production?.audition_role?.length > 0 &&
                        production.audition_role?.map((role: any) => {
                          return (
                            <div
                              key={role.id}
                              className="bg-white border border-zinc-200 rounded-md p-3 hover:border-zinc-300 hover:shadow-sm transition-all cursor-pointer group/role"
                              onClick={() => {
                                setSelectedJob(production);
                                router.push(
                                  `/cast-crew/audition-jobs/${production.id}?role=${role.id}`,
                                );
                              }}
                            >
                              {/* <div className="flex justify-between items-center gap-2 mb-1.5">
                          <h5 className="font-bold text-zinc-900 text-sm leading-tight group-hover/role:text-blue-500 transition-colors">
                            {role.name}
                          </h5>
                          <span className="bg-blue-50 text-blue-700 border border-emerald-100/50 font-bold text-[10px] px-1.5 py-0.5 rounded-md shrink-0">
                            {role.rate.split("/")[0]}
                          </span>
                        </div> */}

                              <div className="flex justify-between items-start gap-2 relative">
                                <h5 className="font-bold text-zinc-900 text-sm leading-tight group-hover/role:text-blue-500 transition-colors flex-1 pr-2">
                                  {role.subdepartment?.name || role.title}
                                  <div className="text-[12px] mt-1.5 text-zinc-500 font-medium">
                                    {/* {role.gender} • {role.ageRange} •  */}
                                    {role.type}
                                  </div>
                                </h5>
                                <span className="flex flex-col bg-blue-50 text-blue-700 border border-emerald-100/50 font-bold text-[10px] px-1.5 py-0.5 rounded-md shrink-0 self-start sticky top-0">
                                  {role.payment && (
                                    <>
                                      <span className="text-[12px] font-bold">
                                        {role.payment.total_amount || "0"}
                                      </span>
                                      <span className="text-[8px] font-semibold text-zinc-400 uppercase tracking-wide">
                                        Rate / Budget
                                      </span>
                                    </>
                                  )}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </React.Fragment>
        ))
      ) : (
        <div className="flex flex-col gap-3">
          {filteredProductions?.map((role: any) => {
            return (
              <Card
                key={role.id}
                className="group p-2 md:p-2 border border-zinc-200/60 rounded-2xl hover:border-blue-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 cursor-pointer bg-white flex flex-col md:flex-row md:gap-4 items-stretch"
                onClick={() => {
                  // Create a production object from project_setup with audition_role array
                  const productionData = {
                    ...role.project_setup,
                    audition_role: filteredProductions.filter(
                      (r) => r.project_setup.id === role.project_setup.id,
                    ),
                  };
                  setSelectedJob(productionData);
                  // setSelectedRoleFromProduction(role.id);
                  setShowJobDetails(true);
                }}
              >
                {/* Poster Image */}
                <div className="w-full md:w-30 aspect-2/3 shrink-0 rounded-lg overflow-hidden bg-zinc-100 border border-zinc-100 shadow-sm relative group-hover:shadow-md transition-all">
                  <Image
                    src={role.image}
                    alt={role.project_setup?.project_name || "Project Poster"}
                    fill
                    className="w-full h-full object-cover transition-transform duration-700 group-hover/poster:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" />
                </div>

                {/* Middle Content */}
                <div className="flex-1 py-2 flex flex-col justify-center min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center justify-between md:justify-start gap-3 mb-2.5">
                      <h3 className="font-bold text-zinc-900 text-[20px] leading-tight group-hover:text-blue-600 transition-colors truncate">
                        {role.title}
                      </h3>
                      <Badge className="bg-white text-zinc-600 border border-zinc-200 text-[12px] px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider shadow-sm shrink-0 group-hover:border-blue-200 group-hover:text-blue-600 group-hover:bg-blue-50 transition-all duration-300">
                        {role.type}
                      </Badge>
                    </div>
                    <div className="flex gap-1 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-full"
                        onClick={(e) => {
                          e.stopPropagation();
                          // Handle share
                        }}
                      >
                        <Share2 className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 rounded-full"
                        onClick={(e) => {
                          e.stopPropagation();
                          // Handle bookmark
                        }}
                      >
                        <Bookmark className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="mb-3 flex flex-col gap-1.5">
                    <div className="flex items-center gap-2 text-zinc-900 font-bold text-[15px] leading-snug truncate">
                      <Clapperboard className="w-4 h-4 text-zinc-400 shrink-0" />
                      {role.project_setup?.project_name}
                    </div>
                    <div className="flex items-center gap-2 text-[13px] font-medium text-zinc-500 leading-snug truncate">
                      <Building2 className="w-4 h-4 text-zinc-400 shrink-0" />
                      {role.project_setup?.production_house?.name ||
                        "Production Company"}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    {role.subdepartment && (
                      <>
                        <span className="text-[13px] font-medium text-zinc-600 whitespace-nowrap">
                          {role.subdepartment.name}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-zinc-300 shrink-0" />
                      </>
                    )}
                    <span className="text-[13px] font-medium text-zinc-600 whitespace-nowrap">
                      {role.num_of_opening} Opening
                      {role.num_of_opening !== 1 ? "s" : ""}
                    </span>
                    {role.shooting_city && (
                      <>
                        <span className="w-1 h-1 rounded-full bg-zinc-300 shrink-0" />
                        <span className="text-[13px] font-medium text-zinc-600 whitespace-nowrap">
                          {role.shooting_city}
                        </span>
                      </>
                    )}
                  </div>

                  <p className="text-[14px] text-zinc-500 line-clamp-2 leading-relaxed">
                    {role.description || "No description available"}
                  </p>
                </div>

                {/* Right Action Section */}
                <div className="flex p-2 pt-5 flex-col items-end justify-between gap-4 border-t md:border-t-0 border-zinc-100 md:pt-0 pl-0 md:pl-10 md:border-l md:border-zinc-100 md:w-[20%] shrink-0 md:pr-0h-[120px] md:h-auto">
                  {/* Price/Budget - Top Right */}
                  <div className="flex flex-col items-end mb-auto">
                    {role.payment && (
                      <>
                        <span className="text-[18px] font-bold text-zinc-900 leading-tight tracking-tight">
                          {role.payment.total_amount || "Negotiable"}
                        </span>
                        <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wide mt-1.5">
                          Rate / Budget
                        </span>
                      </>
                    )}
                  </div>

                  {/* View Details Button - Bottom Right */}
                  <Button
                    onClick={() => {
                      router.push(
                        `/cast-crew/audition-jobs/${role.project_setup.id}?role=${role.id}`,
                      );
                    }}
                    className="h-8 px-5 cursor-pointer bg-white hover:bg-blue-50 border border-zinc-200 hover:border-blue-200 text-zinc-600 hover:text-blue-600 font-bold text-[12px] rounded-full shadow-sm transition-all flex items-center justify-center self-end mt-auto"
                  >
                    View Details
                    <ChevronRight className="w-3 h-3" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
