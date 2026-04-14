"use client";

import { InventoryHeaderCard } from "@/components/rental/InventoryHeaderCard";
import { RentalSidebar } from "@/components/workspace/layout/rental/RentalSidebar";
import { useState } from "react";

export default function RentalPage() {
  const [activePage, setActivePage] = useState("inventory-studios");
  return (
    <RentalSidebar activePage={activePage} setActivePage={setActivePage}>
      <div className="!max-w-full">
        <InventoryHeaderCard />
      </div>
    </RentalSidebar>
  );
}
