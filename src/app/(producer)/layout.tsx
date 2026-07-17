import { ReactNode } from "react";
import { Sidebar } from "@/components/layout/nav/Sidebar";
import SidebarLayoutWrapper from "@/components/layout/sidebars/SidebarLayoutWrapper";
import { Toaster } from "react-hot-toast";
import { TopbarWithSlots } from "@/components/home/TopbarWithSlots";
import { BookingChatDock } from "@/components/booking/BookingChatDock";
import { ModuleAccessGuard } from "@/features/collaboration/ModuleAccessGuard";

interface ProducerLayoutProps {
  children: ReactNode;
}

export default function ProducerLayout({ children }: ProducerLayoutProps) {
  return (
    <SidebarLayoutWrapper>
      {/* Category-driven Sidebar (single reusable shell, content from registry) */}
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300" style={{ overflowX: "clip" }}>
        {/* Shared Topbar - only renders when a page opts in via useTopbarSlot.
            Unmigrated pages continue rendering their own inline Topbar. */}
        <TopbarWithSlots />
        <ModuleAccessGuard>{children}</ModuleAccessGuard>
      </div>
      {/* Booking chat windows - mounted once so "Message" works on any route. */}
      <BookingChatDock />
      <Toaster position="top-right" />
    </SidebarLayoutWrapper>
  );
}
