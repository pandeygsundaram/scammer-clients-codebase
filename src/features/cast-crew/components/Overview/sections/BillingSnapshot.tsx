"use client";

import React from "react";
import Link from "next/link";
import { SectionCard, inrFull } from "@/features/dashboard";

export function BillingSnapshot({
  outstanding,
  overdue,
}: {
  outstanding: number;
  overdue: number;
}) {
  return (
    <SectionCard title="Billing Snapshot">
      <div className="space-y-3">
        <div className="flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50/60 px-4 py-3">
          <span className="text-[13px] font-medium text-amber-700">
            Outstanding
          </span>
          <span className="text-[16px] font-bold text-amber-700">
            {inrFull(outstanding)}
          </span>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-red-200 bg-red-50/60 px-4 py-3">
          <span className="text-[13px] font-medium text-red-600">Overdue</span>
          <span className="text-[16px] font-bold text-red-600">
            {inrFull(overdue)}
          </span>
        </div>
      </div>
      <Link
        href="/cast-crew/billing"
        className="mt-4 inline-flex text-[13px] font-semibold text-blue-600 transition-colors hover:text-blue-700"
      >
        View invoices -&gt;
      </Link>
    </SectionCard>
  );
}
