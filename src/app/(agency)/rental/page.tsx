"use client";

import { RentalLayout } from "@/components/layout/agency/rental/RentalLayout";
import { redirect } from "next/navigation";
import { useState } from "react";

export default function RentalPage() {
  const [activePage, setActivePage] = useState("inventory-studios");

  return (
    <RentalLayout activePage={activePage} setActivePage={setActivePage}>
      <div>hi</div>
    </RentalLayout>
  );
}
