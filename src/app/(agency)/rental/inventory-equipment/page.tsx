"use client";

import { EquipmentsView } from "@/features/rental/equipment/components/EquipmentsView";

export default function InventoryEquipmentPage() {
  return (
    <main className="flex-1 overflow-y-auto bg-gray-50 dark:bg-gray-950">
      <div className="p-4 md:p-6">
        <EquipmentsView />
      </div>
    </main>
  );
}
