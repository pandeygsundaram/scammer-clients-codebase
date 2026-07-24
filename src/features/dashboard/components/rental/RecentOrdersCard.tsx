"use client";

import React from "react";
import { SectionCard, SectionEmpty } from "../SectionCard";
import { CategoryChip, StatusPill } from "../StatusPill";
import { dateRange, inrFull } from "../../lib/format";
import type { RentalOrder } from "../../types";

const HEAD = "px-3 py-2 text-[11px] font-medium uppercase tracking-wide text-zinc-500";

/**
 * Recent orders preview table. Scrolls horizontally inside its own container
 * so narrow viewports never push the page sideways.
 */
export function RecentOrdersCard({ orders }: { orders: RentalOrder[] }) {
  return (
    <SectionCard
      title="Recent Orders & Bookings"
      action={{ label: "View all", href: "/rental/orders" }}
    >
      {orders.length === 0 ? (
        <SectionEmpty message="No orders yet. New bookings will show up here." />
      ) : (
        <div className="-mx-1 overflow-x-auto">
          <table className="w-full min-w-[720px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-zinc-200/80 text-left">
                <th className={HEAD}>ID</th>
                <th className={HEAD}>Production</th>
                <th className={HEAD}>Inventory Item</th>
                <th className={HEAD}>Dates</th>
                <th className={HEAD}>Status</th>
                <th className={`${HEAD} text-right`}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50/70"
                >
                  <td className="px-3 py-3 font-medium whitespace-nowrap text-zinc-900">
                    {order.reference}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-zinc-700">
                    {order.production || "-"}
                  </td>
                  <td className="px-3 py-3">
                    <span className="flex items-center gap-2">
                      {order.category ? (
                        <CategoryChip value={order.category} />
                      ) : null}
                      <span className="truncate text-zinc-700">
                        {order.item}
                      </span>
                    </span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-zinc-500">
                    {dateRange(order.start_date, order.end_date) || "-"}
                  </td>
                  <td className="px-3 py-3">
                    <StatusPill status={order.status} />
                  </td>
                  <td className="px-3 py-3 text-right font-medium whitespace-nowrap text-zinc-900">
                    {inrFull(order.amount)}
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
