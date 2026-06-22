"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Film, Clapperboard } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FILM_STATUS } from "../ProjectSetup/ProjectSetup";

function AuditionCreationHeader({ projectData, roles }: any) {
  const [isHeaderExpanded, setIsHeaderExpanded] = useState(false);

  const filmTitle =
    projectData?.project_name || projectData?.movie?.title || "—";
  const posterImage = projectData?.image || null;

  const projectType = projectData?.project_type?.name || "—";
  const filmStatus = projectData?.status || "";
  const getFilmStatusLabel = (statusId?: string) => {
    return FILM_STATUS.find((s) => s.id === statusId)?.name || statusId || "—";
  };

  const industry =
    projectData?.category?.map((i: any) => i.name).filter(Boolean) || [];

  const language =
    projectData?.language?.map((l: any) => l.name).filter(Boolean) || [];

  const producerName = projectData?.producer_name || "";
  const directorName = projectData?.director_name || "";

  const projectDescription = projectData?.description || "";

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden transition-all duration-300 hover:shadow-md">
      {!isHeaderExpanded ? (
        /* -------------------- COMPACT VIEW -------------------- */
        <div
          className="flex items-center gap-5 p-4 cursor-pointer group"
          onClick={() => setIsHeaderExpanded(true)}
        >
          <div className="flex-1 min-w-0 pl-2">
            <div className="flex flex-col gap-2">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2">
                  <h2 className="text-xl font-medium text-slate-900 leading-tight truncate">
                    {filmTitle}
                  </h2>

                  <div className="flex flex-wrap gap-2">
                    {!!projectType && (
                      <div className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F6FA] text-[#0F172B] text-[10px] font-semibold uppercase tracking-wide">
                        <Film className="w-3 h-3 mr-1.5 opacity-70" />
                        {projectType}
                      </div>
                    )}

                    {!!filmStatus && (
                      <div className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F6FA] text-[#0F172B] text-[10px] font-semibold uppercase tracking-wide">
                        <Clapperboard className="w-3 h-3 mr-1.5 opacity-70" />
                        {getFilmStatusLabel(filmStatus)}
                      </div>
                    )}

                    {industry.slice(0, 2).map((ind: string, i: number) => (
                      <div
                        key={i}
                        className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F6FA] text-[#0F172B] text-[10px] font-semibold uppercase tracking-wide"
                      >
                        {ind}
                      </div>
                    ))}

                    {language.length > 0 && (
                      <div className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F6FA] text-[#0F172B] text-[10px] font-semibold uppercase tracking-wide">
                        {language[0]}
                        {language.length > 1 && (
                          <span className="ml-1">+{language.length - 1}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className=" top-3 right-3 z-10 flex items-center gap-2">
                  <div className="flex flex-col items-center justify-center bg-slate-50 border border-slate-200/60 rounded-lg px-4 py-2 mr-1">
                    <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                      Roles
                    </span>
                    <span className="text-xl mt-1 font-medium text-slate-900 leading-none">
                      {roles?.length || 0}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pl-4 border-l border-slate-100 flex items-center text-slate-400 group-hover:text-[#4880FF] transition-colors">
            <ChevronDown className="w-5 h-5" />
          </div>
        </div>
      ) : (
        /* -------------------- EXPANDED VIEW -------------------- */
        <div className="relative p-5 pb-4">
          <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
            <div className="flex flex-col items-center justify-center bg-slate-50 border border-slate-200/60 rounded-lg px-4 py-2 mr-1">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Roles
              </span>
              <span className="text-xl mt-1 font-medium text-slate-900 leading-none">
                {roles?.length || 0}
              </span>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="rounded-full bg-white hover:bg-slate-50 text-slate-400 hover:text-slate-600"
              onClick={() => setIsHeaderExpanded(false)}
            >
              <ChevronUp className="w-5 h-5" />
            </Button>
          </div>

          <div className="flex flex-col md:flex-row gap-5">
            {/* Poster */}
            <div className="w-full md:w-36 flex-shrink-0">
              <div className="aspect-[3/4] w-full rounded-xl overflow-hidden border border-slate-200 bg-slate-50 relative">
                {posterImage ? (
                  <img
                    src={posterImage}
                    alt={filmTitle}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                    <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center mb-2 border border-slate-200">
                      <Film className="w-5 h-5 text-slate-300" />
                    </div>
                    <span className="text-[11px] text-slate-400">
                      No Poster
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Details */}
            <div className="flex-1 min-w-0">
              <div className="mb-2">
                <div className="text-xs mt-1 font-semibold text-slate-400 uppercase tracking-wider">
                  Project Overview
                </div>

                <h1 className="text-2xl font-semibold text-slate-900 tracking-tight leading-tight mb-2">
                  {filmTitle}
                </h1>

                <div className="flex flex-wrap gap-1.5 text-xs">
                  {industry.map((item: string, idx: number) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 font-semibold border border-slate-200/60"
                    >
                      {item}
                    </span>
                  ))}
                  {language.map((item: string, idx: number) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 font-semibold border border-slate-200/60"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-sm leading-relaxed mb-3 max-w-2xl line-clamp-2 text-[#0f172b]">
                {projectDescription || "No description provided."}
              </p>

              <div className="grid grid-cols-4 gap-x-4 mb-0">
                <div className="py-1.5">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                    Project
                  </div>
                  <div className="text-sm font-semibold text-slate-800 truncate">
                    {projectType}
                  </div>
                </div>

                {producerName && (
                  <div className="py-1.5">
                    <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                      Producer
                    </div>
                    <div className="text-sm font-semibold text-slate-800 truncate">
                      {producerName}
                    </div>
                  </div>
                )}

                {directorName && (
                  <div className="py-1.5">
                    <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                      Director
                    </div>
                    <div className="text-sm font-semibold text-slate-800 truncate">
                      {directorName}
                    </div>
                  </div>
                )}

                <div className="py-1.5">
                  <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-0.5">
                    Status
                  </div>
                  <div className="text-sm font-semibold text-slate-800 truncate">
                    {getFilmStatusLabel(filmStatus)}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AuditionCreationHeader;
