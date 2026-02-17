import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function ProductionCardSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4 w-full font-['Inter']">
      {Array.from({ length: count }).map((_, i) => (
        <Card
          key={i}
          className="relative flex  flex-row items-stretch rounded-xl shadow-sm bg-white overflow-hidden"
        >
          {/* Poster Skeleton */}
          <div className="w-44 shrink-0 rounded-lg overflow-hidden relative">
            <Skeleton className="h-full w-full" />
          </div>

          {/* Content */}
          <div className="flex pl-3 py-4 pt-5 xl:flex-row items-stretch flex-1">
            {/* Left Column */}
            <div className="flex-1 flex gap-5 pr-4">
              <div className="flex-1 flex flex-col min-w-0">
                {/* Header */}
                <div className="mb-3 space-y-2">
                  <Skeleton className="h-7 w-2/3 rounded-md" />
                  <div className="flex items-center gap-3">
                    <Skeleton className="h-5 w-32 rounded-full" />
                    <Skeleton className="h-4 w-20 rounded-md" />
                  </div>
                </div>

                {/* Badges */}
                <div className="flex items-center gap-2 mb-3">
                  <Skeleton className="h-5 w-14 rounded-md" />
                  <Skeleton className="h-5 w-12 rounded-md" />
                  <Skeleton className="h-4 w-16 rounded-md" />
                </div>

                {/* Meta */}
                <div className="flex items-center gap-3 mb-3">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-4 w-24" />
                </div>

                {/* Description */}
                <div className="space-y-2 mb-4">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                </div>

                {/* Stats Row */}
                <div className="flex items-center justify-around border-t border-b border-zinc-100 py-3">
                  <div className="flex flex-col items-center gap-2">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="h-6 w-px" />
                  <div className="flex flex-col items-center gap-2">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="h-6 w-px" />
                  <div className="flex flex-col items-center gap-2">
                    <Skeleton className="h-3 w-16" />
                    <Skeleton className="h-4 w-20" />
                  </div>
                  <Skeleton className="h-6 w-px" />
                  <div className="flex flex-col items-center gap-2">
                    <Skeleton className="h-3 w-12" />
                    <Skeleton className="h-5 w-16 rounded-full" />
                  </div>
                </div>

                {/* Footer */}
                <div className="mt-4 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Skeleton className="h-8 w-28 rounded-md" />
                    <Skeleton className="h-8 w-24 rounded-md" />
                  </div>
                  <Skeleton className="h-6 w-24" />
                </div>
              </div>
            </div>

            {/* Right Column (Roles) */}
            <div className="w-full xl:w-65 shrink-0 bg-white border-t xl:border-t-0 xl:border-l border-zinc-100 px-4 flex flex-col">
              <div className="mb-3">
                <Skeleton className="h-4 w-24" />
              </div>

              <div className="space-y-2.5 max-h-60 flex-1 overflow-hidden">
                {Array.from({ length: 3 }).map((_, j) => (
                  <div
                    key={j}
                    className="border border-zinc-200 rounded-md p-3 space-y-2"
                  >
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                ))}
              </div>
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
          {/* Poster */}
          <div className="w-44 shrink-0 rounded-lg overflow-hidden relative">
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

            {/* Meta */}
            <div className="flex items-center gap-3 mb-3">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-1 w-1 rounded-full" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-1 w-1 rounded-full" />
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
