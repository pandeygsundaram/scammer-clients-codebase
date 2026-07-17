import { Sidebar } from "@/components/layout/nav/Sidebar";
import { TopbarWithSlots } from "@/components/home/TopbarWithSlots";
import { auth } from "@/lib/auth/authConfig";
import SidebarLayoutWrapper from "@/components/layout/sidebars/SidebarLayoutWrapper";
import { BookingChatDock } from "@/components/booking/BookingChatDock";

export default async function CastCrew({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const user = session?.user;

  return (
    <SidebarLayoutWrapper>
      {/* Unified category-driven Sidebar (cast-crew nav resolved by route) */}
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300">
        <TopbarWithSlots name={user?.name} />
        <main className="flex-1 p-6 grid grid-cols-1 gap-6">{children}</main>
      </div>
      {/* Docked chat panels (e.g. "Message about Payment" on invoices). */}
      <BookingChatDock />
    </SidebarLayoutWrapper>
  );
}
