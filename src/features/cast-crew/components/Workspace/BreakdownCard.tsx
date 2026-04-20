"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Users, Clock, MoreVertical } from "lucide-react";
import React from "react";

interface Breakdown {
  id: number;
  scene: string;
  project: string;
  characters: string[];
  location: string;
  time: string;
  props: string[];
  notes: string;
}

interface BreakdownCardProps {
  breakdown: Breakdown;
}

export const BreakdownCard: React.FC<BreakdownCardProps> = ({ breakdown }) => {
  return (
    <Card
      className="
    border border-zinc-200/80 
    rounded-md 
    bg-white 
    p-5 
    shadow-sm 
    transition-all 
    hover:shadow-md 
    hover:border-zinc-300
  "
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="space-y-0.5">
          <h3
            className="text-zinc-900 text-[16px] font-semibold"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            {breakdown.scene}
          </h3>
          <p
            className="text-zinc-500 text-[12.5px]"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            {breakdown.project}
          </p>
        </div>

        <Button
          variant="ghost"
          className="
        h-8 w-8 p-0 
        rounded-sm 
        hover:bg-zinc-100 
        focus-visible:ring-1
      "
        >
          <MoreVertical className="w-4 h-4 text-zinc-500" />
        </Button>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
        {/* Characters */}
        <div>
          <div
            className="text-zinc-900 mb-2 text-[12.5px] font-medium"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Characters
          </div>

          <div className="flex flex-wrap gap-1.5">
            {breakdown.characters.map((character, index) => (
              <Badge
                key={index}
                variant="outline"
                className="
              rounded-sm 
              border-zinc-200 
              bg-zinc-50 
              text-zinc-600 
              text-[12px]
            "
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                {character}
              </Badge>
            ))}
          </div>
        </div>

        {/* Location & Time */}
        <div>
          <div
            className="text-zinc-900 mb-2 text-[12.5px] font-medium"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Location & Time
          </div>

          <div className="space-y-1.5">
            <div
              className="flex items-center gap-2 text-zinc-500 text-[12.5px]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              <Users className="w-3.5 h-3.5 text-zinc-400" />
              {breakdown.location}
            </div>

            <div
              className="flex items-center gap-2 text-zinc-500 text-[12.5px]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              <Clock className="w-3.5 h-3.5 text-zinc-400" />
              {breakdown.time}
            </div>
          </div>
        </div>
      </div>

      {/* Props */}
      <div className="mb-4">
        <div
          className="text-zinc-900 mb-2 text-[12.5px] font-medium"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Props Required
        </div>

        <div className="flex flex-wrap gap-1.5">
          {breakdown.props.map((prop, index) => (
            <Badge
              key={index}
              className="
            rounded-sm 
            bg-blue-50 
            text-blue-700 
            text-[12px]
            hover:bg-blue-100
          "
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              {prop}
            </Badge>
          ))}
        </div>
      </div>

      {/* Notes */}
      <div className="rounded-sm border border-zinc-200/70 bg-zinc-50 p-3">
        <div
          className="text-zinc-900 mb-1 text-[12.5px] font-medium"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Notes
        </div>
        <p
          className="text-zinc-500 text-[12.5px] leading-relaxed"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          {breakdown.notes}
        </p>
      </div>
    </Card>
  );
};
