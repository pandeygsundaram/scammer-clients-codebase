"use client";

import React from "react";
import {
  InventoryBars,
  SectionCard,
  SectionEmpty,
  type InventoryRow,
} from "@/features/dashboard";
import { MEDIUM_ICON } from "./mediums";

export function InventoryByMediumCard({ rows }: { rows: InventoryRow[] }) {
  const inventory = rows ?? [];

  return (
    <SectionCard title="Inventory by Medium">
      {inventory.length === 0 ? (
        <SectionEmpty message="No media inventory configured yet." />
      ) : (
        <InventoryBars rows={inventory} icons={MEDIUM_ICON} showUnit />
      )}
    </SectionCard>
  );
}
