"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SectionCard, SectionEmpty } from "../SectionCard";
import { StatusPill } from "../StatusPill";
import { inrCompact, inrFull, shortDate } from "../../lib/format";
import type { RentalDashboard } from "../../types";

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

export function InvoicesCard({
  invoices,
}: {
  invoices: RentalDashboard["invoices"];
}) {
  const recent = invoices?.recent ?? [];

  return (
    <SectionCard
      title="Invoices"
      headerRight={
        <Button size="sm" asChild className="bg-blue-600 hover:bg-blue-700">
          <Link href="/rental/billing">Raise Invoice</Link>
        </Button>
      }
    >
      <div className="grid grid-cols-3 gap-3">
        <Figure
          label="Total Generated (MTD)"
          value={inrCompact(invoices?.total_generated_mtd)}
        />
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

      <div className="my-4 h-px bg-zinc-100" />

      {recent.length === 0 ? (
        <SectionEmpty message="No invoices raised yet." />
      ) : (
        <div className="divide-y divide-zinc-100">
          {recent.map((invoice) => {
            const overdue = invoice.status === "overdue";
            const due = shortDate(invoice.due_date);

            return (
              <div
                key={invoice.id}
                className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-zinc-900">
                    {invoice.number}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-zinc-500">
                    {invoice.client}
                    {due ? (
                      <span
                        className={cn(
                          "ml-1",
                          overdue ? "font-medium text-red-600" : "text-zinc-400",
                        )}
                      >
                        {`- Due ${due}`}
                      </span>
                    ) : null}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span className="text-sm font-medium whitespace-nowrap text-zinc-900">
                    {inrFull(invoice.amount)}
                  </span>
                  <StatusPill status={invoice.status} />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </SectionCard>
  );
}
