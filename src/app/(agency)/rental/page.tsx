"use client";

import { RentalSidebar } from "@/components/workspace/layout/rental/RentalSidebar";
import { useState } from "react";

export default function RentalPage() {
  const [activePage, setActivePage] = useState("inventory-studios");

  return (
    <RentalSidebar activePage={activePage} setActivePage={setActivePage}>
      <div>hi</div>
    </RentalSidebar>
  );
}
