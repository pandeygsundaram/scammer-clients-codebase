"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  SectionCard,
  SectionEmpty,
  humanize,
  inrCompact,
  inrFull,
  relativeTime,
  type MarketingDashboard,
} from "@/features/dashboard";

type Invoices = MarketingDashboard["invoices"];

const STATUS_TEXT: Record<string, string> = {
  paid: "text-emerald-600",
  pending: "text-amber-600",
  partial: "text-amber-600",
  overdue: "text-red-600",
};

function Figure({
  label,
  value,
  className,
}: {
  label: string;
  value: string;
  className?: string;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
        {label}
      </p>
      <p className={cn("mt-1 text-lg font-bold text-zinc-900", className)}>
        {value}
      </p>
    </div>
  );
}

export function InvoicesCard({ invoices }: { invoices: Invoices }) {
  const recent = invoices?.recent ?? [];

  return (
    <SectionCard
      title="Invoices & Collections"
      headerRight={
        <Link
          href="/marketing/financials"
          className="rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-blue-700"
        >
          Raise Invoice
        </Link>
      }
    >
      <div className="grid grid-cols-3 gap-4">
        <Figure label="Total Sent (MTD)" value={inrCompact(invoices?.total_sent)} />
        <Figure
          label="Outstanding"
          value={inrCompact(invoices?.outstanding)}
          className="text-amber-600"
        />
        <Figure
          label="Overdue"
          value={inrCompact(invoices?.overdue)}
          className="text-red-600"
        />
      </div>

      <div className="my-4 h-px w-full bg-zinc-100" />

      <p className="text-[11px] font-medium uppercase tracking-wide text-zinc-500">
        Recent Invoices
      </p>

      {recent.length === 0 ? (
        <SectionEmpty message="No invoices raised yet." />
      ) : (
        <div className="mt-3 space-y-3">
          {recent.map((invoice) => (
            <div key={invoice.id} className="flex items-center gap-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-zinc-900">
                  {invoice.number || "-"}
                </p>
                <p className="mt-0.5 truncate text-xs text-zinc-500">
                  {invoice.client || "-"}
                  {invoice.sent_at
                    ? ` - sent ${relativeTime(invoice.sent_at).toLowerCase()}`
                    : ""}
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-sm font-medium text-zinc-900">
                  {inrFull(invoice.amount)}
                </p>
                <p
                  className={cn(
                    "mt-0.5 text-xs font-medium",
                    STATUS_TEXT[invoice.status] ?? "text-zinc-500",
                  )}
                >
                  {humanize(invoice.status)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </SectionCard>
  );
}
