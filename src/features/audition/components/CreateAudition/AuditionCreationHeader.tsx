"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Film, Clapperboard, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FILM_STATUS } from "../ProjectSetup/ProjectSetup";
import { useRouter } from "next/navigation";

function AuditionCreationHeader({ projectData, roles }: any) {
  const router = useRouter();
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
        // Compact View
        <div
          className="flex items-center gap-5 p-4 cursor-pointer group"
          onClick={() => setIsHeaderExpanded(true)}
        >
          <div className="w-14 h-20 bg-slate-100 rounded-lg overflow-hidden flex-shrink-0 border border-slate-200 relative shadow-sm">
            {posterImage ? (
              <img
                src={posterImage}
                alt={filmTitle}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <Film className="w-6 h-6 text-slate-300" />
              </div>
            )}
          </div>

          <div className="flex-1 min-w-0 pl-2">
            <div className="flex flex-col gap-2">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <h2 className="text-xl font-black text-slate-900 leading-tight">
                    {filmTitle}
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {!!projectType && (
                      <div className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F6FA] text-[#4880FF] text-[10px] font-bold uppercase tracking-wide">
                        <Film className="w-3 h-3 mr-1.5 opacity-70" />
                        {projectType}
                      </div>
                    )}
                    {!!filmStatus && (
                      <div className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F6FA] text-[#4880FF] text-[10px] font-bold uppercase tracking-wide">
                        <Clapperboard className="w-3 h-3 mr-1.5 opacity-70" />
                        {getFilmStatusLabel(filmStatus)}
                      </div>
                    )}
                    {industry?.slice(0, 2).map((ind: string, i: number) => (
                      <div
                        key={i}
                        className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F6FA] text-[#4880FF] text-[10px] font-bold uppercase tracking-wide"
                      >
                        <Star className="w-3 h-3 mr-1.5 opacity-70" />
                        {ind}
                      </div>
                    ))}
                    {language && language.length > 0 && (
                      <div className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F6FA] text-[#4880FF] text-[10px] font-bold uppercase tracking-wide">
                        {language[0]}
                        {language.length > 1 && (
                          <span className="ml-1">+{language.length - 1}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="hidden sm:flex flex-col items-center justify-center bg-slate-50 border border-slate-200/60 rounded-xl p-2 min-w-[70px] shadow-sm">
                  <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-0.5">
                    Roles
                  </span>
                  <span className="text-xl font-black text-[#4880FF] leading-none">
                    {roles?.length || 0}
                  </span>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed line-clamp-1 max-w-4xl">
                {projectDescription || "No description provided for this project."}
              </p>
            </div>
          </div>

          <div className="pl-4 border-l border-slate-100 flex items-center text-slate-400 group-hover:text-[#4880FF] transition-colors">
            <ChevronDown className="w-5 h-5" />
          </div>
        </div>
      ) : (
        // Expanded View - Reference Design
        <div className="relative p-6">
          <Button
            variant="ghost"
            size="sm"
            className="absolute top-4 right-4 z-10 h-8 w-8 p-0 rounded-full bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-600"
            onClick={() => setIsHeaderExpanded(false)}
          >
            <ChevronUp className="w-4 h-4" />
          </Button>

          <div className="flex flex-col md:flex-row gap-8">
            {/* Poster - Left Side */}
            <div className="w-full md:w-56 flex-shrink-0">
              <div className="aspect-[4/5] w-full rounded-xl overflow-hidden shadow-sm border border-slate-100 bg-slate-50 relative">
                {posterImage ? (
                  <img
                    src={posterImage}
                    alt={filmTitle}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center">
                    <Film className="w-10 h-10 text-slate-300 mb-2" />
                    <span className="text-xs text-slate-400">No Poster Uploaded</span>
                  </div>
                )}
              </div>
              <div className="mt-4 text-center">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">
                  OFFICIAL POSTER
                </div>
                <Button 
                  onClick={() => router.push("?tab=projectsetup")}
                  className="w-full bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 hover:text-slate-900 font-bold shadow-sm text-xs h-9 uppercase tracking-wide"
                >
                  Edit Project
                </Button>
              </div>
            </div>

            {/* Details - Right Side */}
            <div className="flex-1 min-w-0 pt-1">
              {/* Header */}
              <div className="mb-6">
                <h1 className="text-3xl font-black text-slate-900 tracking-tight mb-2">
                  {filmTitle}
                </h1>
                <div className="flex flex-wrap gap-2">
                  {!!projectType && (
                    <div className="inline-flex items-center px-3 py-1 rounded-md bg-[#F5F6FA] text-[#4880FF] text-xs font-bold uppercase tracking-wide hover:bg-blue-50 transition-colors cursor-default">
                      <Film className="w-3.5 h-3.5 mr-2 opacity-70" />
                      {projectType}
                    </div>
                  )}
                  {!!filmStatus && (
                    <div className="inline-flex items-center px-3 py-1 rounded-md bg-[#F5F6FA] text-[#4880FF] text-xs font-bold uppercase tracking-wide hover:bg-blue-50 transition-colors cursor-default">
                      <Clapperboard className="w-3.5 h-3.5 mr-2 opacity-70" />
                      {getFilmStatusLabel(filmStatus)}
                    </div>
                  )}
                  {industry?.map((item: string, idx: number) => (
                    <div
                      key={idx}
                      className="inline-flex items-center px-3 py-1 rounded-md bg-[#F5F6FA] text-[#4880FF] text-xs font-bold uppercase tracking-wide hover:bg-blue-50 transition-colors cursor-default"
                    >
                      <Star className="w-3.5 h-3.5 mr-2 opacity-70" />
                      {item}
                    </div>
                  ))}
                  {language?.map((item: string, idx: number) => (
                    <div
                      key={idx}
                      className="inline-flex items-center px-3 py-1 rounded-md bg-[#F5F6FA] text-[#4880FF] text-xs font-bold uppercase tracking-wide hover:bg-blue-50 transition-colors cursor-default"
                    >
                      {item}
                    </div>
                  ))}
                </div>
              </div>

              {/* Divider */}
              <div className="h-px bg-slate-100 w-full mb-6"></div>

              {/* Description + Tags */}
              <div className="mb-8">
                <p className="text-sm text-slate-600 leading-relaxed mb-4 max-w-3xl">
                  {projectDescription || "No description provided."}
                </p>

                {/* Key People Row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-4 py-4 bg-slate-50/50 rounded-lg border border-slate-100/50 px-4">
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      Production
                    </div>
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {projectData?.productionHouse || "-"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      Director
                    </div>
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {directorName || "-"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      Producer
                    </div>
                    <div className="text-sm font-bold text-slate-900 truncate">
                      {producerName || "-"}
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      Status
                    </div>
                    <div className="text-sm font-bold text-[#4880FF] truncate">
                      {getFilmStatusLabel(filmStatus)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Bottom Stats Row */}
              <div className="border-t border-slate-100 pt-6 flex items-center gap-10">
                <div>
                  <div className="text-3xl font-black text-slate-900 leading-none mb-1">
                    {roles?.length || 0}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Active Roles
                  </div>
                </div>
                <div className="w-px h-10 bg-slate-200"></div>
                <div>
                  <div className="text-3xl font-black text-slate-900 leading-none mb-1">
                    {projectData?.genre?.length || 0}+
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Genres Defined
                  </div>
                </div>
                <div className="w-px h-10 bg-slate-200"></div>
                <div>
                  <div className="text-3xl font-black text-slate-900 leading-none mb-1">
                    {industry?.[0] || "Film"}
                  </div>
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                    Industry Market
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
