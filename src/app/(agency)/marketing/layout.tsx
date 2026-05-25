import { ReactNode } from "react";
import { Sidebar } from "@/components/layout/nav/Sidebar";
import { TopbarWithSlots } from "@/components/home/TopbarWithSlots";
import SidebarLayoutWrapper from "@/components/layout/sidebars/SidebarLayoutWrapper";

export default function MarketLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarLayoutWrapper>
      {/* Unified category-driven Sidebar (marketing nav resolved by route) */}
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden transition-all duration-300">
        <TopbarWithSlots />
        {children}
      </div>
    </SidebarLayoutWrapper>
  );
}
