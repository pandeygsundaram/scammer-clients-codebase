"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle } from "lucide-react";

/** Skeleton matching the KPI row + two-column body every dashboard shares. */
export function DashboardSkeleton({ kpiCount = 4 }: { kpiCount?: number }) {
  return (
    <div className="space-y-6 p-6" aria-busy="true" aria-live="polite">
      <div className="space-y-2">
        <Skeleton className="h-7 w-64" />
        <Skeleton className="h-4 w-80" />
      </div>

      <div
        className="grid gap-4"
        style={{
          gridTemplateColumns: `repeat(auto-fit, minmax(180px, 1fr))`,
        }}
      >
        {Array.from({ length: kpiCount }).map((_, index) => (
          <Skeleton key={index} className="h-[110px] rounded-xl" />
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-[360px] rounded-xl lg:col-span-2" />
        <Skeleton className="h-[360px] rounded-xl" />
      </div>
    </div>
  );
}

export function DashboardError({
  onRetry,
  message = "We could not load your dashboard.",
}: {
  onRetry?: () => void;
  message?: string;
}) {
  return (
    <div className="p-6">
      <Card className="rounded-xl border-red-200 bg-red-50/50">
        <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
          <AlertTriangle className="h-8 w-8 text-red-500" />
          <div>
            <p className="font-medium text-zinc-900">{message}</p>
            <p className="mt-1 text-sm text-zinc-500">
              Check your connection and try again.
            </p>
          </div>
          {onRetry ? (
            <Button onClick={onRetry} variant="outline" className="mt-1">
              Retry
            </Button>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}

/** Greeting row shared by all three dashboards. */
export function DashboardGreeting({
  title,
  subtitle,
  action,
  dotted = false,
}: {
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
  /** Renders the amber status dot the agency screens show before the subtitle. */
  dotted?: boolean;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">{title}</h1>
        {subtitle ? (
          <p className="mt-1 flex items-center gap-2 text-sm text-zinc-500">
            {dotted ? (
              <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
            ) : null}
            {subtitle}
          </p>
        ) : null}
      </div>
      {action}
    </div>
  );
}
