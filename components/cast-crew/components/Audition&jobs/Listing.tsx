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
import { useToast } from "@/hooks/use-toast";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import Image from "next/image";
import { getLocation } from "@/components/cast-crew/lib/hooks/hooks";
import Link from "next/link";
import { useRouter } from "next/navigation";

type ProductionJobsProps = {
  viewMode?: "productions" | "roles";
  filteredProductions?: any[];
};

export default function Listing({
  viewMode,
  filteredProductions,
}: ProductionJobsProps) {
  const { toast } = useToast();

  const handleShare = async (url: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);

        toast({
          title: "Link copied",
          description: "You can now share this casting call.",
        });
        return;
      }
    } catch (err) {
      console.error("Copy failed", err);
      toast({
        variant: "destructive",
        title: "Copy failed",
        description: "Could not copy the link. Please try manually.",
      });
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {filteredProductions?.map((role: any) => {
        console.log("FOR img", role);
        return (
          <Card
            key={role.id}
            className="group p-2 md:p-2 border border-zinc-200/60 rounded-2xl hover:border-blue-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.04)] transition-all duration-300 cursor-pointer bg-white flex flex-col md:flex-row md:gap-4 items-stretch"
            onClick={() => {
              const productionData = {
                ...role.project_setup,
                audition_role: filteredProductions.filter(
                  (r) => r.project_setup.id === role.project_setup.id,
                ),
              };
            }}
          >
            {/* Poster Image */}
            <div className="w-32 shrink-0 rounded-lg overflow-hidden relative transition-all">
              <Image
                src={role.project_setup?.image}
                alt={role.project_setup?.project_name || "Project Poster"}
                fill
                className="w-full h-full object-cover transition-transform duration-700 group-hover/poster:scale-105"
              />
              {/* <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors" /> */}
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
                    className="h-8 w-8 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-900 rounded-full"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleShare(
                        `${window.location.origin}/cast-crew/audition-jobs/${role.project_setup.id}?role=${role.id}`,
                      );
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
              <Link
                href={`/cast-crew/audition-jobs/${role.project_setup.id}?role=${role.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group cursor-pointer relative h-8 px-3 text-[rgb(66,66,77)] bg-transparent hover:text-zinc-900 text-xs font-bold transition-colors flex items-center gap-1.5 text-[14px]"
              >
                View Details
                <span className="pointer-events-none absolute left-0 -bottom-0.5 h-0.5 w-0 bg-zinc-900 transition-all duration-300 ease-out group-hover:w-full" />
                <ChevronRight className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
