"use client";

import React from "react";
import {
  Building2,
  Car,
  MapPin,
  Package,
  Shirt,
  Video,
} from "lucide-react";
import { SectionCard, SectionEmpty } from "../SectionCard";
import { InventoryBars } from "../InventoryBars";
import type { InventoryRow } from "../../types";

/** Category key -> line icon. Unknown keys simply render without an icon. */
const INVENTORY_ICONS: Record<string, React.ElementType> = {
  studios: Building2,
  equipment: Video,
  vehicles: Car,
  locations: MapPin,
  props: Package,
  costumes: Shirt,
};

export function InventoryCard({ rows }: { rows: InventoryRow[] }) {
  return (
    <SectionCard
      title="Inventory Overview"
      action={{ label: "Manage", href: "/rental/inventory-studios" }}
    >
      {rows.length === 0 ? (
        <SectionEmpty message="No inventory added yet." />
      ) : (
        <InventoryBars rows={rows} icons={INVENTORY_ICONS} />
      )}
    </SectionCard>
  );
}
