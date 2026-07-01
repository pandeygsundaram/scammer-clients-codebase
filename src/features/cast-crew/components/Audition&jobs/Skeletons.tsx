import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ProductionCardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4 w-full">
      {Array.from({ length: count }).map((_, i) => (
        <Card
          key={i}
          className="relative flex flex-col overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm xl:flex-row"
        >
          {/* Poster Skeleton */}
          <div className="relative min-h-[260px] w-full overflow-hidden bg-zinc-100 sm:min-h-[280px] xl:w-[168px]">
            <Skeleton className="h-full w-full" />
          </div>

          {/* Content */}
          <div className="flex flex-1 flex-col gap-4 px-4 py-4 sm:px-5">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3">
                <Skeleton className="h-8 w-72 rounded-md" />
                <div className="flex items-center gap-3">
                  <Skeleton className="h-6 w-44 rounded-full" />
                  <Skeleton className="h-4 w-32 rounded-full" />
                </div>
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-8 w-8 rounded-full" />
                <Skeleton className="h-8 w-8 rounded-full" />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-6 w-28 rounded-md" />
              <Skeleton className="h-6 w-32 rounded-md" />
              <Skeleton className="h-6 w-36 rounded-md" />
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Skeleton className="h-4 w-28" />
              <span className="h-1 w-1 rounded-full bg-zinc-300" aria-hidden />
              <Skeleton className="h-4 w-32" />
            </div>

            <Skeleton className="h-12 w-full rounded-md" />

            <div className="grid grid-cols-2 gap-0 border-y border-zinc-100 py-3 sm:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="px-2">
                  <Skeleton className="mx-auto h-3 w-16" />
                  <Skeleton className="mx-auto mt-2 h-4 w-24" />
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between gap-4">
              <div className="flex gap-4">
                <Skeleton className="h-14 w-32 rounded-2xl" />
                <Skeleton className="h-14 w-28 rounded-2xl" />
              </div>
              <Skeleton className="h-5 w-24" />
            </div>
          </div>

          {/* Right Column (Roles) */}
          <div className="flex w-full shrink-0 flex-col border-t border-zinc-100 px-4 py-4 sm:px-5 xl:w-[270px] xl:border-t-0 xl:border-l">
            <Skeleton className="h-4 w-20" />
            <div className="mt-3 flex flex-col gap-3">
              {Array.from({ length: 3 }).map((_, j) => (
                <div
                  key={j}
                  className="rounded-2xl border border-zinc-200 p-3"
                >
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="mt-2 h-3 w-1/2" />
                </div>
              ))}
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}

export function RoleCardSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="flex w-full flex-col gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <Card
          key={i}
          className="p-2 md:p-2 border border-zinc-200/60 rounded-2xl bg-white flex flex-col md:flex-row md:gap-4 items-stretch"
        >
          {/* Poster: fixed 2:3 aspect on desktop matches RoleCard poster
              exactly, so the row height doesn't jump when data lands. */}
          <div className="w-full md:w-44 shrink-0 rounded-lg overflow-hidden relative aspect-[2/3] md:aspect-auto md:h-40">
            <Skeleton className="h-full w-full" />
          </div>

          {/* Middle Content */}
          <div className="flex-1 py-2 flex flex-col justify-center min-w-0">
            {/* Header */}
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-3">
                <Skeleton className="h-5 w-48 rounded-md" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <div className="flex gap-2">
                <Skeleton className="h-8 w-8 rounded-full" />
                <Skeleton className="h-8 w-8 rounded-full" />
              </div>
            </div>

            {/* Project + Studio */}
            <div className="mb-3 space-y-2">
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
            </div>

            {/* Meta: dot separators are plain divs, not <Skeleton>, so
                they don't pulse alongside the surrounding placeholders
                (twelve pulsing dots per screen was distracting). */}
            <div className="flex items-center gap-3 mb-3">
              <Skeleton className="h-4 w-24" />
              <span className="h-1 w-1 rounded-full bg-zinc-300" aria-hidden />
              <Skeleton className="h-4 w-20" />
              <span className="h-1 w-1 rounded-full bg-zinc-300" aria-hidden />
              <Skeleton className="h-4 w-24" />
            </div>

            {/* Description */}
            <div className="space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </div>

          {/* Right Action Section */}
          <div className="flex p-2 pt-5 flex-col items-end justify-between gap-4 border-t md:border-t-0 border-zinc-100 md:pt-0 pl-0 md:pl-10 md:border-l md:border-zinc-100 md:w-[20%] shrink-0">
            {/* Budget */}
            <div className="flex flex-col items-end mb-auto gap-1">
              <Skeleton className="h-6 w-20" />
              <Skeleton className="h-3 w-16" />
            </div>

            {/* CTA */}
            <Skeleton className="h-8 w-28 rounded-md" />
          </div>
        </Card>
      ))}
    </div>
  );
}
