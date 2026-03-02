// import { Clapperboard, Film, Star } from "lucide-react";
// import React from "react";
// import { Badge } from "../ui/badge";

// function AuditionCreationHeader({ projectData, roles }: any) {
//   return (
//     <div className="bg-linear-to-br from-white via-slate-50/30 to-white rounded-xl shadow-md border border-slate-200/60 overflow-hidden">
//       <div className="grid grid-cols-12 gap-0">
//         {/* LEFT: Film Poster Section */}
//         <div className="col-span-2 bg-linear-to-br from-slate-900 to-slate-800 relative overflow-hidden min-h-[240px]">
//           <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent z-10"></div>

//           {projectData.image ? (
//             <div className="h-full w-full relative">
//               <img
//                 src={projectData?.image}
//                 alt={projectData?.movie?.title}
//                 loading="lazy"
//                 className="w-full h-full object-cover"
//               />
//               <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent z-10"></div>
//             </div>
//           ) : (
//             <div className="h-full w-full flex flex-col items-center justify-center p-4 relative z-20">
//               <div className="w-14 h-14 bg-linear-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mb-3 shadow-xl">
//                 <Film className="w-7 h-7 text-white" />
//               </div>
//               <div className="text-center">
//                 <div className="text-white/90 font-medium text-[11px] mb-0.5">
//                   Poster
//                 </div>
//                 <div className="text-white/50 text-[10px]">No image</div>
//               </div>
//             </div>
//           )}

//           {/* Roles Counter Badge - Overlay on Poster */}
//           <div className="absolute bottom-3 left-3 right-3 z-20">
//             <div className="bg-white/95 backdrop-blur-md rounded-lg p-2.5 shadow-xl border border-white/20">
//               <div className="text-center">
//                 <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-0.5">
//                   Roles
//                 </div>
//                 <div className="text-xl font-bold bg-linear-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
//                   {roles.length}
//                 </div>
//               </div>
//             </div>
//           </div>
//         </div>

//         {/* RIGHT: Project Details Section */}
//         <div className="col-span-10 p-5">
//           {/* Title & Primary Info */}
//           <div>
//             <div className="mb-3">
//               <h1 className="text-xl font-bold text-slate-900 mb-2 leading-tight">
//                 {projectData?.project_name || projectData?.movie?.title}
//               </h1>

//               {/* Metadata Pills */}
//               <div className="flex flex-wrap gap-1.5 mb-3">
//                 <Badge className="bg-linear-to-r from-blue-500 to-blue-600 text-white border-0 px-2 py-0.5 text-[10px] font-semibold">
//                   <Film className="w-2.5 h-2.5 mr-1" />
//                   {projectData?.project_type?.name}
//                 </Badge>
//                 <Badge className="bg-linear-to-r from-purple-500 to-purple-600 text-white border-0 px-2 py-0.5 text-[10px] font-semibold">
//                   <Clapperboard className="w-2.5 h-2.5 mr-1" />
//                   {projectData?.status}
//                 </Badge>
//                 {projectData.category?.map((industry: any) => (
//                   <Badge
//                     key={industry.id}
//                     className="bg-linear-to-r from-emerald-500 to-emerald-600 text-white border-0 px-2 py-0.5 text-[10px] font-semibold"
//                   >
//                     <Star className="w-2.5 h-2.5 mr-1" />
//                     {industry.name}
//                   </Badge>
//                 ))}
//                 {projectData.language?.map((lang: any) => (
//                   <Badge
//                     key={lang.id}
//                     className="bg-linear-to-r from-amber-500 to-amber-600 text-white border-0 px-2 py-0.5 text-[10px] font-semibold"
//                   >
//                     {lang.name}
//                   </Badge>
//                 ))}
//               </div>
//             </div>

//             {/* Description */}
//             <p className="text-[13px] text-slate-600 leading-relaxed mb-3">
//               {projectData.description?.substring(0, 180)}
//               {projectData.description &&
//                 projectData.description.length > 180 &&
//                 "..."}
//             </p>

//             {/* Production Details Grid */}
//             <div className="grid grid-cols-3 gap-3 mb-3">
//               {projectData.productionHouse && (
//                 <div className="bg-slate-50/80 rounded-lg p-2.5 border border-slate-200/60">
//                   <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-0.5">
//                     Production
//                   </div>
//                   <div className="text-[12px] font-semibold text-slate-900 truncate">
//                     {projectData.productionHouse}
//                   </div>
//                 </div>
//               )}
//               {projectData.directorName && (
//                 <div className="bg-slate-50/80 rounded-lg p-2.5 border border-slate-200/60">
//                   <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-0.5">
//                     Director
//                   </div>
//                   <div className="text-[12px] font-semibold text-slate-900 truncate">
//                     {projectData.directorName}
//                   </div>
//                 </div>
//               )}
//               {projectData.producerName && (
//                 <div className="bg-slate-50/80 rounded-lg p-2.5 border border-slate-200/60">
//                   <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-0.5">
//                     Producer
//                   </div>
//                   <div className="text-[12px] font-semibold text-slate-900 truncate">
//                     {projectData.producerName}
//                   </div>
//                 </div>
//               )}
//             </div>

//             {/* Genres Row */}
//             {projectData.genre && projectData.genre.length > 0 && (
//               <div className="pt-3 border-t border-slate-200/60">
//                 <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-2">
//                   Genres
//                 </div>
//                 <div className="flex flex-wrap gap-1.5">
//                   {projectData.genre
//                     .slice(0, 6)
//                     .map((genre: any, idx: number) => (
//                       <span
//                         key={idx}
//                         className="px-2 py-1 bg-white border border-slate-200 rounded-md text-[11px] font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 transition-colors"
//                       >
//                         {genre}
//                       </span>
//                     ))}
//                   {projectData.genre.length > 6 && (
//                     <span className="px-2 py-1 bg-slate-100 border border-slate-200 rounded-md text-[11px] font-medium text-slate-500">
//                       +{projectData.genre.length - 6}
//                     </span>
//                   )}
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// export default AuditionCreationHeader;

"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Film, Clapperboard } from "lucide-react";
import { Button } from "../ui/button";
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

  const producerName = projectData?.producerName || "";
  const directorName = projectData?.directorName || "";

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
                <div className="space-y-1.5">
                  <h2 className="text-xl font-black text-slate-900 leading-tight truncate">
                    {filmTitle}
                  </h2>

                  <div className="flex flex-wrap gap-2">
                    {!!projectType && (
                      <div className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F6FA] text-[#0F172B] text-[10px] font-bold uppercase tracking-wide">
                        <Film className="w-3 h-3 mr-1.5 opacity-70" />
                        {projectType}
                      </div>
                    )}

                    {!!filmStatus && (
                      <div className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F6FA] text-[#0F172B] text-[10px] font-bold uppercase tracking-wide">
                        <Clapperboard className="w-3 h-3 mr-1.5 opacity-70" />
                        {getFilmStatusLabel(filmStatus)}
                      </div>
                    )}

                    {industry.slice(0, 2).map((ind: string, i: number) => (
                      <div
                        key={i}
                        className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F6FA] text-[#0F172B] text-[10px] font-bold uppercase tracking-wide"
                      >
                        {ind}
                      </div>
                    ))}

                    {language.length > 0 && (
                      <div className="inline-flex items-center px-2 py-0.5 rounded-md bg-[#F5F6FA] text-[#0F172B] text-[10px] font-bold uppercase tracking-wide">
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
              <span className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">
                Roles
              </span>
              <span className="text-xl font-black text-slate-900 leading-none">
                {roles?.length || 0}
              </span>
            </div>

            <Button
              variant="ghost"
              size="sm"
              className="h-7 w-7 p-0 rounded-full bg-white hover:bg-slate-50 text-slate-400 hover:text-slate-600 shadow-sm border border-slate-200"
              onClick={() => setIsHeaderExpanded(false)}
            >
              <ChevronUp className="w-3.5 h-3.5" />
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
                <div className="text-[8px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
                  Project Overview
                </div>

                <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-tight mb-2">
                  {filmTitle}
                </h1>

                <div className="flex flex-wrap gap-1.5">
                  {industry.map((item: string, idx: number) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 font-semibold border border-slate-200/60 text-[10px]"
                    >
                      {item}
                    </span>
                  ))}
                  {language.map((item: string, idx: number) => (
                    <span
                      key={idx}
                      className="inline-flex items-center px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold border border-slate-200/60"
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
