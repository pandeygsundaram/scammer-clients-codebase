"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  CheckCircle2,
  Film,
  MapPin,
  MessageSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImageWithFallback } from "@/features/budget/rental/components/ImageWithFallback";

export default function ListCard({
  talents,
  setSelectedTalent,
  isLoading,
  onAddBudget,
}: {
  talents: any[];
  setSelectedTalent: any;
  isLoading: boolean;
  onAddBudget?: (talent: any) => void;
}) {
  return (
    <Card>
      <CardContent className="p-0 font-medium">
        <div className="flex flex-col gap-2 animate-in fade-in duration-500 p-3">
          {isLoading ? (
            // Shimmer Loading Skeletons
            Array.from({ length: 6 }).map((_, i) => (
              <Card key={`skeleton-${i}`} className="overflow-hidden border animate-pulse rounded-[14px]">
                <div className="flex items-center gap-3 px-2.5 py-2.5">
                  <div className="w-16 h-16 rounded-md bg-zinc-200 flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-zinc-200 rounded w-1/3" />
                    <div className="h-3 bg-zinc-100 rounded w-1/2" />
                    <div className="h-3 bg-zinc-100 rounded w-1/4" />
                  </div>
                  <div className="flex gap-1.5">
                    <div className="h-7 w-20 bg-zinc-200 rounded" />
                    <div className="h-7 w-20 bg-zinc-200 rounded" />
                  </div>
                </div>
              </Card>
            ))
          ) : (
            talents.map((talent) => {
              const name = talent.screen_name || "Unnamed";
              const photo = talent.image;
              const type =
                talent.user_type === "cast"
                  ? "Cast"
                  : talent.user_type === "crew"
                    ? "Crew"
                    : "Talent";
              const department = talent?.user?.department;
              const experience = talent.cast_experiences?.total_experience
                ? `${talent.cast_experiences.total_experience} yrs`
                : "Experience N/A";
              const languages = talent.skills?.language_skill?.length
                ? talent.skills.language_skill.map((l: any) => l.name).join(", ")
                : "N/A";
              const location =
                [talent.city, talent.pincode].filter(Boolean).join(", ") ||
                "Location N/A";

              return (
                <Card
                  key={talent.id}
                  className={`group overflow-hidden hover:shadow-md transition-all duration-300 border cursor-pointer rounded-[14px]`}
                  onClick={() => setSelectedTalent(talent)}
                >
                  <div className="flex items-center gap-3 px-2.5 py-2.5">
                    {/* Square Image */}
                    <div className="relative w-16 h-16 rounded-md bg-zinc-100 overflow-hidden flex-shrink-0 ring-2 ring-zinc-200/50">
                      <ImageWithFallback
                        src={photo}
                        alt={name}
                        loading="lazy"
                        className="w-full h-full rounded-md object-cover object-center transition-all duration-500 group-hover:scale-110 group-hover:brightness-105"
                      />
                    </div>

                    {/* Left section: Name and details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                        <h3 className="font-semibold text-sm text-zinc-900 leading-tight">
                          {name}
                        </h3>
                        <Badge
                          variant={type === "Cast" ? "default" : "secondary"}
                          className={`text-[9px] px-1.5 py-0 flex-shrink-0 ${
                            type === "Cast"
                              ? "bg-blue-100 text-blue-700 border-blue-200"
                              : "bg-purple-100 text-purple-700 border-purple-200"
                          }`}
                        >
                          {type}
                        </Badge>
                      </div>

                      <div className="flex items-center gap-2 mb-1 text-[12px] text-zinc-600">
                        <div className="flex items-center gap-1">
                          <Film className="w-3 h-3 text-zinc-400 flex-shrink-0" />
                          <span className="truncate">{department}</span>
                        </div>
                        <span className="text-zinc-400">·</span>
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3 text-zinc-400 flex-shrink-0" />
                          <span className="truncate">{experience}</span>
                        </div>
                        <span className="text-zinc-400">·</span>
                        <div className="flex items-center gap-1">
                          <MessageSquare className="w-3 h-3 text-zinc-400 flex-shrink-0" />
                          <span className="truncate">{languages}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-zinc-400 flex-shrink-0" />
                        <span className="text-[12px] text-zinc-600 truncate">
                          {location}
                        </span>
                      </div>
                    </div>

                    {/* Right section: Action buttons */}
                    <div className="flex gap-1.5 flex-shrink-0">
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-[14px] h-7 px-2.5 border-zinc-300 hover:bg-zinc-50"
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddBudget?.(talent);
                        }}
                      >
                        Add Budget
                      </Button>
                      <Button
                        size="sm"
                        className="text-[14px] h-7 px-2.5 bg-[#007FFF] hover:bg-[#0066CC]"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTalent(talent);
                        }}
                      >
                        View Profile
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
