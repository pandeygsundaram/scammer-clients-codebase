"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRentalDashboard } from "../../api/queries";
import {
  DashboardError,
  DashboardGreeting,
  DashboardSkeleton,
} from "../DashboardStates";
import type { DashboardPeriod } from "../../types";
import { KpiRow } from "./KpiRow";
import { RevenueCard } from "./RevenueCard";
import { RecentOrdersCard } from "./RecentOrdersCard";
import { InventoryCard } from "./InventoryCard";
import { UpcomingAgendaCard } from "./UpcomingAgendaCard";
import { InvoicesCard } from "./InvoicesCard";
import { DisputesCard } from "./DisputesCard";

/**
 * Rental agency overview - one request paints the screen
 * (see docs/dashboard-api.md section 2). The period toggle only changes the
 * revenue series; the query keeps the previous payload rendered while the
 * next one loads, so the chart never flashes back to a skeleton.
 */
export function RentalDashboard() {
  const [period, setPeriod] = useState<DashboardPeriod>("monthly");
  const { data, isPending, isError, isFetching, refetch } =
    useRentalDashboard(period);

  if (isPending) return <DashboardSkeleton kpiCount={4} />;

  if (isError || !data) {
    return (
      <DashboardError
        onRetry={() => {
          void refetch();
        }}
      />
    );
  }

  const greeting = data.greeting;

  return (
    <div className="space-y-6 p-4 md:p-6">
      <DashboardGreeting
        title={`Welcome back, ${greeting?.name ?? "there"}`}
        subtitle={greeting?.subtitle}
        dotted
        action={
          <Button asChild className="bg-blue-600 hover:bg-blue-700">
            <Link href="/rental/orders">
              <Plus className="h-4 w-4" />
              New Booking
            </Link>
          </Button>
        }
      />

      <KpiRow kpis={data.kpis} />

      <RevenueCard
        series={data.revenue_series}
        period={period}
        onPeriodChange={setPeriod}
        isFetching={isFetching}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <RecentOrdersCard orders={data.recent_orders ?? []} />
        </div>
        <div className="space-y-6">
          <InventoryCard rows={data.inventory_overview ?? []} />
          <UpcomingAgendaCard items={data.upcoming_agenda ?? []} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <InvoicesCard invoices={data.invoices} />
        <DisputesCard disputes={data.disputes} />
      </div>
    </div>
  );
}
