import { ReactNode } from "react";
import { Sidebar } from "@/components/layout/nav/Sidebar";
import { TopbarWithSlots } from "@/components/home/TopbarWithSlots";
import SidebarLayoutWrapper from "@/components/layout/sidebars/SidebarLayoutWrapper";
import { BookingChatDock } from "@/components/booking/BookingChatDock";

export default function RentalLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarLayoutWrapper>
      {/* Unified category-driven Sidebar (rental nav resolved by route) */}
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300" style={{ overflowX: "clip" }}>
        <TopbarWithSlots />
        {children}
      </div>
      {/* Docked chat panels (e.g. "Message about Payment" on invoices). */}
      <BookingChatDock />
    </SidebarLayoutWrapper>
  );
}
