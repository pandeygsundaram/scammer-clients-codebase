import { Clapperboard, Film, Star } from "lucide-react";
import React from "react";
import { Badge } from "../ui/badge";

function AuditionCreationHeader({ projectData, roles }: any) {
  return (
    <div className="bg-linear-to-br from-white via-slate-50/30 to-white rounded-xl shadow-md border border-slate-200/60 overflow-hidden">
      <div className="grid grid-cols-12 gap-0">
        {/* LEFT: Film Poster Section */}
        <div className="col-span-2 bg-linear-to-br from-slate-900 to-slate-800 relative overflow-hidden min-h-[240px]">
          <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent z-10"></div>

          {projectData.image ? (
            <div className="h-full w-full relative">
              <img
                src={projectData?.image}
                alt={projectData?.movie?.title}
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-transparent z-10"></div>
            </div>
          ) : (
            <div className="h-full w-full flex flex-col items-center justify-center p-4 relative z-20">
              <div className="w-14 h-14 bg-linear-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center mb-3 shadow-xl">
                <Film className="w-7 h-7 text-white" />
              </div>
              <div className="text-center">
                <div className="text-white/90 font-medium text-[11px] mb-0.5">
                  Poster
                </div>
                <div className="text-white/50 text-[10px]">No image</div>
              </div>
            </div>
          )}

          {/* Roles Counter Badge - Overlay on Poster */}
          <div className="absolute bottom-3 left-3 right-3 z-20">
            <div className="bg-white/95 backdrop-blur-md rounded-lg p-2.5 shadow-xl border border-white/20">
              <div className="text-center">
                <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-0.5">
                  Roles
                </div>
                <div className="text-xl font-bold bg-linear-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {roles.length}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: Project Details Section */}
        <div className="col-span-10 p-5">
          {/* Title & Primary Info */}
          <div>
            <div className="mb-3">
              <h1 className="text-xl font-bold text-slate-900 mb-2 leading-tight">
                {projectData?.project_name || projectData?.movie?.title}
              </h1>

              {/* Metadata Pills */}
              <div className="flex flex-wrap gap-1.5 mb-3">
                <Badge className="bg-linear-to-r from-blue-500 to-blue-600 text-white border-0 px-2 py-0.5 text-[10px] font-semibold">
                  <Film className="w-2.5 h-2.5 mr-1" />
                  {projectData?.project_type?.name}
                </Badge>
                <Badge className="bg-linear-to-r from-purple-500 to-purple-600 text-white border-0 px-2 py-0.5 text-[10px] font-semibold">
                  <Clapperboard className="w-2.5 h-2.5 mr-1" />
                  {projectData?.status}
                </Badge>
                {projectData.category?.map((industry: any) => (
                  <Badge
                    key={industry.id}
                    className="bg-linear-to-r from-emerald-500 to-emerald-600 text-white border-0 px-2 py-0.5 text-[10px] font-semibold"
                  >
                    <Star className="w-2.5 h-2.5 mr-1" />
                    {industry.name}
                  </Badge>
                ))}
                {projectData.language?.map((lang: any) => (
                  <Badge
                    key={lang.id}
                    className="bg-linear-to-r from-amber-500 to-amber-600 text-white border-0 px-2 py-0.5 text-[10px] font-semibold"
                  >
                    {lang.name}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Description */}
            <p className="text-[13px] text-slate-600 leading-relaxed mb-3">
              {projectData.description?.substring(0, 180)}
              {projectData.description &&
                projectData.description.length > 180 &&
                "..."}
            </p>

            {/* Production Details Grid */}
            <div className="grid grid-cols-3 gap-3 mb-3">
              {projectData.productionHouse && (
                <div className="bg-slate-50/80 rounded-lg p-2.5 border border-slate-200/60">
                  <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-0.5">
                    Production
                  </div>
                  <div className="text-[12px] font-semibold text-slate-900 truncate">
                    {projectData.productionHouse}
                  </div>
                </div>
              )}
              {projectData.directorName && (
                <div className="bg-slate-50/80 rounded-lg p-2.5 border border-slate-200/60">
                  <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-0.5">
                    Director
                  </div>
                  <div className="text-[12px] font-semibold text-slate-900 truncate">
                    {projectData.directorName}
                  </div>
                </div>
              )}
              {projectData.producerName && (
                <div className="bg-slate-50/80 rounded-lg p-2.5 border border-slate-200/60">
                  <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-0.5">
                    Producer
                  </div>
                  <div className="text-[12px] font-semibold text-slate-900 truncate">
                    {projectData.producerName}
                  </div>
                </div>
              )}
            </div>

            {/* Genres Row */}
            {projectData.genre && projectData.genre.length > 0 && (
              <div className="pt-3 border-t border-slate-200/60">
                <div className="text-[10px] font-semibold text-slate-500 uppercase tracking-wide mb-2">
                  Genres
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {projectData.genre
                    .slice(0, 6)
                    .map((genre: any, idx: number) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-white border border-slate-200 rounded-md text-[11px] font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50 transition-colors"
                      >
                        {genre}
                      </span>
                    ))}
                  {projectData.genre.length > 6 && (
                    <span className="px-2 py-1 bg-slate-100 border border-slate-200 rounded-md text-[11px] font-medium text-slate-500">
                      +{projectData.genre.length - 6}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuditionCreationHeader;
