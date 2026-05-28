"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export default function GridCard({
  talents,
  setSelectedTalent,
  isLoading,
}: {
  talents: any[];
  setSelectedTalent: any;
  isLoading: boolean;
}) {
  return (
    // <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
    //   {talents.map((talent) => {
    //     const name = talent.screen_name || "Unnamed";
    //     const photo =
    //       talent.image || "https://via.placeholder.com/400x400?text=No+Image";

    //     const type =
    //       talent.user_type === "cast"
    //         ? "Cast"
    //         : talent.user_type === "crew"
    //           ? "Crew"
    //           : "Talent";

    //     const experience = talent.cast_experiences?.total_experience
    //       ? `${talent.cast_experiences.total_experience} yrs`
    //       : "Experience N/A";

    //     const languages = talent.skills?.language_skill?.length
    //       ? talent.skills.language_skill.map((l: any) => l.name).join(", ")
    //       : "N/A";

    //     const location =
    //       [talent.city, talent.pincode].filter(Boolean).join(", ") ||
    //       "Location N/A";

    //     const department = talent.user_type === "cast" ? "Cast" : "Crew";

    //     return (
    //       <Card
    //         key={talent.id}
    //         className={`group overflow-hidden hover:shadow-lg transition-all duration-300 border cursor-pointer `}
    //         onClick={() => setSelectedTalent(talent)}
    //       >
    //         {/* Image - Clean, No Overlays */}
    //         <div className="relative w-full h-64 bg-zinc-100 overflow-hidden">
    //           <img
    //             src={photo}
    //             alt={name}
    //             className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
    //           />
    //         </div>

    //         <CardContent className="p-3">
    //           {/* Row 1: Name + Status */}
    //           <div className="flex items-start justify-between gap-2 mb-1">
    //             <div className="flex-1 min-w-0">
    //               <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
    //                 <h3 className="font-semibold text-lg text-zinc-900 leading-tight">
    //                   {name}
    //                 </h3>
    //                 <Badge
    //                   variant={type === "Cast" ? "default" : "secondary"}
    //                   className={`text-[10px] px-2 py-0.5 flex-shrink-0 ${
    //                     type === "Cast"
    //                       ? "bg-blue-100 text-blue-700 border-blue-200"
    //                       : "bg-purple-100 text-purple-700 border-purple-200"
    //                   }`}
    //                 >
    //                   {type}
    //                 </Badge>
    //               </div>
    //             </div>
    //           </div>

    //           {/* Row 2: Department · Experience · Languages */}
    //           <p className="text-xs text-zinc-600 truncate mb-1.5">
    //             {department} · {experience} · {languages}
    //           </p>

    //           {/* Row 3: Location */}
    //           <div className="flex items-center gap-1.5 mb-2.5">
    //             <MapPin className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
    //             <span className="text-xs text-zinc-600 truncate">
    //               {location}
    //             </span>
    //           </div>

    //           {/* Row 4: Action Buttons */}
    //           <div className="flex gap-2">
    //             <Button
    //               variant="outline"
    //               size="sm"
    //               className="flex-1 text-xs h-9 border-zinc-300 hover:bg-zinc-50"
    //               onClick={(e) => {
    //                 e.stopPropagation();
    //                 toast.success(`${name} added to budget`);
    //               }}
    //             >
    //               Add Budget
    //             </Button>
    //             <Button
    //               size="sm"
    //               className="flex-1 text-xs h-9 bg-[#007FFF] hover:bg-[#0066CC]"
    //               onClick={(e) => {
    //                 e.stopPropagation();
    //                 setSelectedTalent(talent);
    //               }}
    //             >
    //               View Profile
    //             </Button>
    //           </div>
    //         </CardContent>
    //       </Card>
    //     );
    //   })}
    // </div>

    <div className="grid grid-cols-1 font-medium md:grid-cols-2 lg:grid-cols-4 gap-4">
      {isLoading ? (
        // Shimmer Loading Skeletons
        Array.from({ length: 8 }).map((_, i) => (
          <Card key={`skeleton-${i}`} className="overflow-hidden border animate-pulse">
            <div className="w-full h-64 bg-zinc-200" />
            <CardContent className="p-3 space-y-3">
              <div className="h-6 bg-zinc-200 rounded w-3/4" />
              <div className="h-4 bg-zinc-100 rounded w-1/2" />
              <div className="h-4 bg-zinc-100 rounded w-full" />
              <div className="flex gap-2">
                <div className="h-9 bg-zinc-200 rounded flex-1" />
                <div className="h-9 bg-zinc-200 rounded flex-1" />
              </div>
            </CardContent>
          </Card>
        ))
      ) : (
        talents.map((talent: any) => {
          const name = talent.screen_name?.trim() || "Unnamed";
          const photo =
            talent.image || "https://via.placeholder.com/400x400?text=No+Image";
          const type =
            talent.user_type === "cast"
              ? "Cast"
              : talent.user_type === "crew"
                ? "Crew"
                : "Talent";
          const experience = talent.cast_experiences?.total_experience
            ? `${talent.cast_experiences.total_experience} yrs`
            : "Experience N/A";
          const languages =
            talent.skills?.language_skill?.length > 0
              ? talent.skills.language_skill.map((l: any) => l.name).join(", ")
              : "Languages N/A";
          const location =
            [talent.city, talent.pincode].filter(Boolean).join(", ") ||
            "Location N/A";
          const department = talent?.user?.department;

          return (
            <Card
              key={talent.id}
              className="group overflow-hidden gap-0 hover:shadow-lg transition-all duration-300 border cursor-pointer"
              onClick={() => setSelectedTalent(talent)}
            >
              {/* Image */}
              <div className="relative w-full h-64 bg-zinc-100 overflow-hidden group">
                <img
                  src={photo}
                  alt={name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  loading="lazy"
                />

                <Badge
                  variant="secondary"
                  className={`absolute top-2.5 right-2.5 z-50 text-[12px] px-2 py-0.5 shadow-sm backdrop-blur-sm ${
                    type === "Cast"
                      ? "bg-blue-100/90 text-blue-700 border-blue-200"
                      : "bg-purple-100/90 text-purple-700 border-purple-200"
                  }`}
                >
                  {type}
                </Badge>
              </div>

              <CardContent className="p-3">
                {/* Row 1: Name + Type */}
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                      <h3 className="font-medium text-lg text-zinc-900 leading-tight truncate">
                        {name}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* Row 2 */}
                <p className="text-xs text-zinc-600 truncate mb-1.5">
                  {department} · {experience} · {languages}
                </p>

                {/* Row 3 */}
                <div className="flex items-center gap-1.5 mb-2.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-400 flex-shrink-0" />
                  <span className="text-xs text-zinc-600 truncate">
                    {location}
                  </span>
                </div>

                {/* Row 4: Actions */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs h-9 border-zinc-300 hover:bg-zinc-50"
                    onClick={(e) => {
                      e.stopPropagation();
                      toast.success(`${name} added to budget`);
                    }}
                  >
                    Add Budget
                  </Button>

                  <Button
                    size="sm"
                    className="flex-1 text-xs h-9 bg-[#007FFF] hover:bg-[#0066CC]"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedTalent(talent);
                    }}
                  >
                    View Profile
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })
      )}
    </div>
  );
}
