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
    <div className="bg-white rounded-[24px] border border-zinc-200 p-6 shadow-sm mb-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-zinc-900">
              {title}
            </h1>
            {isLive && (
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold uppercase tracking-wider">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
                Live
              </div>
            )}
          </div>
          <p className="text-sm text-zinc-500">
            Browse <span className="font-semibold text-zinc-800">{roleCount} roles</span> across <span className="font-semibold text-zinc-800">{productionCount} productions</span>
          </p>
        </div>
      </div>
    </div>
  );
};
