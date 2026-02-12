"use client";

import { Skeleton } from "@/components/ui/skeleton";

export function JobDetailsPageSkeleton() {
  return (
    <div className="fixed inset-0 bg-white z-50 overflow-y-auto text-zinc-900">
      {/* Header */}
      <div className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-zinc-200 z-40">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex gap-3">
            <Skeleton className="h-9 w-28 rounded-full" />
            <Skeleton className="h-9 w-24 rounded-full" />
          </div>
          <Skeleton className="h-4 w-36 hidden sm:block" />
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col md:flex-row gap-8">
          {/* Poster */}
          <div className="w-full md:w-60 shrink-0">
            <Skeleton className="aspect-[2/3] rounded-xl" />
            <Skeleton className="h-11 w-full rounded-full mt-4 md:hidden" />
          </div>

          {/* Details */}
          <div className="flex-1 space-y-4">
            {/* Title */}
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-4 w-1/2" />

            {/* Meta */}
            <div className="flex gap-6 py-3 border-y border-zinc-100">
              <Skeleton className="h-10 w-28" />
              <Skeleton className="h-10 w-28" />
              <Skeleton className="h-10 w-28" />
              <Skeleton className="h-10 w-28" />
            </div>

            {/* Synopsis */}
            <div className="p-4 border border-zinc-100 rounded-xl space-y-2">
              <Skeleton className="h-4 w-40" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-3/4" />
            </div>

            {/* Metadata Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-zinc-100">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-2">
                  <Skeleton className="h-3 w-24" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Roles Header */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 border border-zinc-200 rounded-2xl bg-white shadow-sm flex justify-between">
        <Skeleton className="h-7 w-64" />
        <div className="hidden md:flex gap-2">
          <Skeleton className="h-9 w-24 rounded-full" />
          <Skeleton className="h-9 w-24 rounded-full" />
        </div>
      </div>

      {/* Roles List */}
      <div className="space-y-4 max-w-5xl mx-auto px-4 sm:px-6 py-10">
        {[...Array(3)].map((_, i) => (
          <div
            key={i}
            className="rounded-3xl border border-zinc-200 bg-white p-6 space-y-4"
          >
            <div className="flex justify-between items-center">
              <div className="space-y-2">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-32" />
              </div>
              <Skeleton className="h-10 w-32 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
