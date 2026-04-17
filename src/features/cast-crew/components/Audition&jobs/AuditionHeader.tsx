"use client";

import React from "react";

interface AuditionHeaderProps {
  title: string;
  roleCount: number;
  productionCount: number;
  isLive?: boolean;
}

export const AuditionHeader: React.FC<AuditionHeaderProps> = ({
  title,
  roleCount,
  productionCount,
  isLive = true,
}) => {
  return (
    <div className="flex items-center justify-between bg-white border border-zinc-200 rounded-xl px-8 py-6 shadow-sm">
      <div>
        <h1
          className="text-3xl font-bold text-zinc-900 tracking-tight mb-1"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          {title}
        </h1>
        <div
          className="flex items-center gap-3 mt-2"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          {isLive && (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
              </span>
              Live
            </div>
          )}
          <p className="text-zinc-500 text-[15px] font-medium">
            Browse <span className="text-zinc-900 font-bold">{roleCount} roles</span>{" "}
            across{" "}
            <span className="text-zinc-900 font-bold">{productionCount} productions</span>
          </p>
        </div>
      </div>
    </div>
  );
};
