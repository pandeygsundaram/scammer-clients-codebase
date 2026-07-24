"use client";

import React from "react";
import {
  DashboardError,
  DashboardGreeting,
  DashboardSkeleton,
  useCastCrewDashboard,
} from "@/features/dashboard";
import { KpiRow } from "./sections/KpiRow";
import { ProductionWorkspace } from "./sections/ProductionWorkspace";
import { RecentApplicationsCard } from "./sections/RecentApplicationsCard";
import { RecommendedCard } from "./sections/RecommendedCard";
import { TodayScheduleCard } from "./sections/TodayScheduleCard";
import { ProfileStrengthCard } from "./sections/ProfileStrengthCard";
import { PerformanceInsights } from "./sections/PerformanceInsights";
import { BillingSnapshot } from "./sections/BillingSnapshot";

export default function Overview() {
  const { data, isLoading, isError, refetch } = useCastCrewDashboard();

  if (isLoading) return <DashboardSkeleton kpiCount={4} />;
  if (isError || !data) return <DashboardError onRetry={() => refetch()} />;

  const greetingName = data.greeting?.name?.trim() || "there";
  const profile = data.profile_strength ?? {
    percent: 0,
    label: "",
    subtitle: "",
    items: [],
  };
  const billing = data.billing ?? { outstanding: 0, overdue: 0 };

  return (
    <main className="flex-1 space-y-6 p-6">
      {/* Greeting sits in its own card to match the KPI cards below it. */}
      <div className="rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <DashboardGreeting
          title={`Namaste, ${greetingName}!`}
          subtitle={data.greeting?.subtitle}
        />
      </div>

      <KpiRow kpis={data.kpis} />

      <ProductionWorkspace projects={data.production_workspace ?? []} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <RecentApplicationsCard
            applications={data.recent_applications ?? []}
          />
          <RecommendedCard recommended={data.recommended ?? []} />
        </div>

        <div className="space-y-6">
          <TodayScheduleCard events={data.today_schedule?.events ?? []} />
          <ProfileStrengthCard
            percent={profile.percent}
            label={profile.label}
            subtitle={profile.subtitle}
            items={profile.items ?? []}
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PerformanceInsights performance={data.performance} />
        </div>
        <BillingSnapshot
          outstanding={billing.outstanding}
          overdue={billing.overdue}
        />
      </div>
    </main>
  );
}
