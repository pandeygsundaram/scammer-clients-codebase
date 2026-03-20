"use client";

import React, { useState, useEffect } from "react";
// import { DashboardLayout } from "@/components/DashboardLayout";
// import { OverviewView } from "@/components/views/OverviewView";
// import { InventoryView } from "@/components/views/InventoryView";
// import { SettingsView } from "@/components/views/SettingsView";
import { StudiosView } from "../../../components/rental/StudiosView";
// import { OrdersBookingView } from "@/components/views/OrdersBookingView";
import { Toaster } from "@/components/ui/sonner";
import { DashboardLayout } from "../../../components/rental/DashboardLayout";

export default function App() {
  const [activePage, setActivePage] = useState(() => {
    try {
      return sessionStorage.getItem("app_activePage") || "overview";
    } catch {
      return "overview";
    }
  });

  useEffect(() => {
    try {
      sessionStorage.setItem("app_activePage", activePage);
    } catch {}
  }, [activePage]);

  const renderContent = () => {
    // if (activePage === "overview") {
    //   return <OverviewView />;
    // }

    // if (activePage === "orders") {
    //   return <OrdersBookingView />;
    // }

    if (activePage === "inventory-studios") {
      return <StudiosView />;
    }

    if (activePage.startsWith("inventory")) {
      // Extract category from ID (e.g., "inventory-newspaper" -> "newspaper")
      // If exactly "inventory", default to "newspaper"
      const category =
        activePage === "inventory"
          ? "newspaper"
          : activePage.replace("inventory-", "");
      //   return <InventoryView category={category} />;
      // }

      // if (activePage === "settings") {
      //   return <SettingsView />;
    }

    // Default Fallback
    return (
      <div className="flex items-center justify-center h-[50vh] flex-col gap-4 text-center">
        <h2 className="text-2xl font-bold text-zinc-300">Work in Progress</h2>
        <p className="text-zinc-400">
          The {activePage} page is under construction.
        </p>
      </div>
    );
  };

  return (
    <DashboardLayout activePage={activePage} setActivePage={setActivePage}>
      {renderContent()}
      <Toaster position="bottom-right" richColors />
    </DashboardLayout>
  );
}
