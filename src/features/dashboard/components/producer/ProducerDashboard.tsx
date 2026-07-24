"use client";

import React from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DashboardError,
  DashboardGreeting,
  DashboardSkeleton,
  useProducerDashboard,
} from "@/features/dashboard";
import { KpiRow } from "./KpiRow";
import { RecentProjectsCard } from "./RecentProjectsCard";
import { BudgetBreakdownCard } from "./BudgetBreakdownCard";
import { TodayScheduleCard } from "./TodayScheduleCard";
import { AuditionPipelineCard } from "./AuditionPipelineCard";
import { BookingsCard } from "./BookingsCard";
import { RecentActivityCard } from "./RecentActivityCard";

/** "Good morning" / "Good afternoon" / "Good evening" by local clock. */
function greetingPrefix(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function ProducerDashboard() {
  const { data, isLoading, isError, refetch } = useProducerDashboard();

  if (isLoading) return <DashboardSkeleton kpiCount={6} />;
  if (isError || !data) return <DashboardError onRetry={() => refetch()} />;

  const greetingName = data.greeting?.name?.trim() || "there";

  return (
    <main className="flex-1 space-y-6 p-6">
      <DashboardGreeting
        title={`${greetingPrefix()}, ${greetingName}`}
        subtitle={data.greeting?.subtitle}
        action={
          <Button asChild className="rounded-lg bg-blue-600 hover:bg-blue-700">
            <Link href="/movies/create">
              <Plus className="mr-1 h-4 w-4" />
              New Project
            </Link>
          </Button>
        }
      />

      <KpiRow kpis={data.kpis} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentProjectsCard
            projects={data.recent_projects ?? []}
            footer={
              <BudgetBreakdownCard
                breakdown={
                  data.budget_breakdown ?? { total_spent: 0, segments: [] }
                }
              />
            }
          />
        </div>

        <div className="space-y-6">
          <TodayScheduleCard
            schedule={data.today_schedule ?? { date: "", events: [] }}
          />
          <AuditionPipelineCard
            pipeline={
              data.audition_pipeline ?? {
                active_calls: 0,
                applications: 0,
                selected: 0,
                shortlisted: 0,
                screen_test: 0,
              }
            }
          />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <BookingsCard bookings={data.bookings ?? []} />
        </div>
        <RecentActivityCard items={data.recent_activity ?? []} />
      </div>
    </main>
  );
}

export default ProducerDashboard;
