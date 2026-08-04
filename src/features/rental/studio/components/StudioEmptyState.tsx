"use client";

import { Archive, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface StudioEmptyStateProps {
  onAddStudio?: () => void;
  title?: string;
  subtitleLine1?: string;
  subtitleLine2?: string;
}

export const StudioEmptyState = ({
  onAddStudio,
  title = "No Post Production Studio found",
  subtitleLine1 = "Start managing your professional Post production Studio inventory in one place.",
  subtitleLine2 = "Streamline your audio and video studio's workflow.",
}: StudioEmptyStateProps) => {
  return (
    <Card className="rounded-[28px] border border-slate-100 bg-white shadow-[0_2px_20px_rgba(0,0,0,0.03)] overflow-hidden">
      <CardContent className="py-15 md:py-18 px-6 flex flex-col items-center justify-center text-center">
        {/* Concentric Circle Icon Graphic matching Figma */}
        <div className="relative mb-2 flex items-center justify-center">
          {/* Outer white circle with ambient soft shadow & light border */}
          <div className="relative w-36 h-36 md:w-40 md:h-40 rounded-full bg-white flex items-center justify-center shadow-[0_12px_36px_rgba(0,0,0,0.06)] border border-slate-100/90">
            {/* Inner pale blue circle - larger proportion with thin blue-tint border */}
            <div className="w-28 h-28 md:w-32 md:h-32 rounded-full bg-[#EEF4FF] border border-[#DCE7FD] flex items-center justify-center">
              <Archive className="w-10 h-10 md:w-15 md:h-15 text-[#2563EB] stroke-2" />
            </div>

            {/* Rich Burnt-Orange Badge overlay at bottom-right */}
            <div className="absolute -bottom-1 -right-1 md:bottom-0 md:right-0 w-11 h-11 md:w-12 md:h-12 rounded-[18px] bg-[#9A3800] border-[3px] border-white flex items-center justify-center text-white shadow-lg shadow-amber-950/25 rotate-12">
              <SearchX className="w-5 h-5 text-white stroke-[2.5]" />
            </div>
          </div>
        </div>

        {/* Heading */}
        <h3 className="text-2xl md:text-[28px] font-extrabold text-[#0F172A] tracking-tight mt-7">
          {title}
        </h3>

        {/* Subtitle / Description */}
        <div className="text-sm md:text-[16px] text-[#64748B] max-w-[780px] mx-auto leading-relaxed mt-2.5 space-y-0.5 font-normal">
          <p>{subtitleLine1}</p>
          <p>{subtitleLine2}</p>
        </div>

        {/* Action Button */}
        {onAddStudio && (
          <Button
            onClick={onAddStudio}
            className="mt-8 h-12 px-8 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-[15px] shadow-[0_10px_25px_-5px_rgba(37,99,235,0.45)] transition-all cursor-pointer"
          >
            Add New Studio +
          </Button>
        )}
      </CardContent>
    </Card>
  );
};
