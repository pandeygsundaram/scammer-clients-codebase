"use client";

import React from "react";
import Link from "next/link";
import {
  CategoryChip,
  SectionCard,
  SectionEmpty,
  StatusPill,
  dateRange,
  inrFull,
  type MarketingOrder,
} from "@/features/dashboard";
import { mediumLabel } from "./mediums";

const HEAD_CLASS =
  "px-3 py-2 text-left text-[11px] font-medium uppercase tracking-wide text-zinc-500 whitespace-nowrap";
const CELL_CLASS = "px-3 py-3 align-middle text-sm text-zinc-700";

/** "Oct 10 - Nov 12 (Front Pg)" - the placement only shows when the BE sends one. */
function runDates(order: MarketingOrder): string {
  const range = dateRange(order.run_start, order.run_end);
  const base = range || "-";
  return order.placement ? `${base} (${order.placement})` : base;
}

function actionLabel(status: MarketingOrder["status"]): string {
  return status === "pending" || status === "draft" ? "Approve" : "View";
}

export function OrdersCard({ orders }: { orders: MarketingOrder[] }) {
  const rows = orders ?? [];

  return (
    <SectionCard
      title="Orders & Bookings"
      action={{ label: "View all", href: "/marketing/orders" }}
    >
      {rows.length === 0 ? (
        <SectionEmpty message="No orders booked yet." />
      ) : (
        // The table scrolls inside this container so the page never scrolls
        // sideways and the ACTION column is never clipped.
        <div className="-mx-1 overflow-x-auto px-1">
          <table className="w-full min-w-[820px] border-collapse">
            <thead>
              <tr className="border-b border-zinc-200/80">
                <th className={HEAD_CLASS}>Order ID</th>
                <th className={HEAD_CLASS}>Client</th>
                <th className={HEAD_CLASS}>Medium</th>
                <th className={HEAD_CLASS}>Run Dates</th>
                <th className={HEAD_CLASS}>Status</th>
                <th className={`${HEAD_CLASS} text-right`}>Amount (Rs)</th>
                <th className={`${HEAD_CLASS} text-right`}>Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-zinc-100 last:border-0"
                >
                  <td className={CELL_CLASS}>
                    <Link
                      href={`/marketing/orders/${order.id}`}
                      className="font-medium whitespace-nowrap text-blue-600 transition-colors hover:text-blue-700"
                    >
                      {order.reference || "-"}
                    </Link>
                  </td>
                  <td className={CELL_CLASS}>
                    <span className="block max-w-[180px] truncate">
                      {order.client || "-"}
                    </span>
                  </td>
                  <td className={CELL_CLASS}>
                    <CategoryChip
                      value={order.medium}
                      label={mediumLabel(order.medium)}
                    />
                  </td>
                  <td className={`${CELL_CLASS} whitespace-nowrap text-zinc-500`}>
                    {runDates(order)}
                  </td>
                  <td className={CELL_CLASS}>
                    <StatusPill status={order.status} />
                  </td>
                  <td
                    className={`${CELL_CLASS} whitespace-nowrap text-right font-medium text-zinc-900`}
                  >
                    {inrFull(order.amount)}
                  </td>
                  <td className={`${CELL_CLASS} text-right`}>
                    <Link
                      href={`/marketing/orders/${order.id}`}
                      className="font-medium whitespace-nowrap text-blue-600 transition-colors hover:text-blue-700"
                    >
                      {actionLabel(order.status)}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </SectionCard>
  );
}
