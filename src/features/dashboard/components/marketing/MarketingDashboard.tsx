"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus } from "lucide-react";
import {
  DashboardError,
  DashboardGreeting,
  DashboardSkeleton,
  useMarketingDashboard,
  type DashboardPeriod,
} from "@/features/dashboard";
import { KpiRow } from "./KpiRow";
import { BillingsCard } from "./BillingsCard";
import { OrdersCard } from "./OrdersCard";
import { InventoryByMediumCard } from "./InventoryByMediumCard";
import { UpcomingReleasesCard } from "./UpcomingReleasesCard";
import { InvoicesCard } from "./InvoicesCard";
import { CampaignTrackingCard } from "./CampaignTrackingCard";

/**
 * Marketing agency overview - one request paints the whole screen
 * (GET /api/dashboard/marketing/, see docs/dashboard-api.md section 3).
 */
export function MarketingDashboard() {
  const [period, setPeriod] = useState<DashboardPeriod>("monthly");
  const { data, isPending, isError, isFetching, refetch } =
    useMarketingDashboard(period);

  if (isPending) return <DashboardSkeleton kpiCount={4} />;

  if (isError || !data) {
    return <DashboardError onRetry={() => void refetch()} />;
  }

  return (
    <div className="space-y-6 p-6">
      <DashboardGreeting
        title={`Welcome back, ${data.greeting?.name ?? "there"}`}
        subtitle={data.greeting?.subtitle}
        dotted
        action={
          <Link
            href="/marketing/orders/new"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            New Order
          </Link>
        }
      />

      <KpiRow kpis={data.kpis} />

      <BillingsCard
        points={data.revenue_series?.points ?? []}
        period={period}
        onPeriodChange={setPeriod}
        isFetching={isFetching}
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <OrdersCard orders={data.orders ?? []} />
        </div>
        <div className="min-w-0 space-y-6">
          <InventoryByMediumCard rows={data.inventory_by_medium ?? []} />
          <UpcomingReleasesCard releases={data.upcoming_releases ?? []} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="min-w-0">
          <InvoicesCard
            invoices={
              data.invoices ?? {
                total_sent: 0,
                outstanding: 0,
                overdue: 0,
                recent: [],
              }
            }
          />
        </div>
        <div className="min-w-0">
          <CampaignTrackingCard campaigns={data.campaigns ?? []} />
        </div>
      </div>
    </div>
  );
}
