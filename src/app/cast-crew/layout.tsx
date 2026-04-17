import Sidebar from "@/components/layout/sidebars/CastCrewSidebar";
import Topbar from "@/components/home/topbar";
import { auth } from "@/lib/auth/authConfig";
import SidebarLayoutWrapper from "@/components/layout/sidebars/SidebarLayoutWrapper";

export default async function CastCrew({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const user = session?.user;
  
  return (
    <SidebarLayoutWrapper>
      <Sidebar />
      <div className="flex-1 flex flex-col transition-all duration-300">
        <Topbar user={user} name={user?.name} />
        <main className="flex-1 p-6 grid grid-cols-1 gap-6">{children}</main>
      </div>
    </SidebarLayoutWrapper>
  );
}
