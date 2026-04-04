import Sidebar from "@/components/layout/sidebars/CastCrewSidebar";
import Topbar from "@/components/home/topbar";
import { auth } from "@/lib/auth/authConfig";

export default async function CastCrew({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  const user = session?.user;
  console.log("Cast&Crew Layout User:", user);
  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <Sidebar />
      <div className="flex-1 flex flex-col md:ml-54">
        <Topbar user={user} name={user?.name} />
        <main className="flex-1 p-6 grid grid-cols-1 gap-6">{children}</main>
      </div>
    </div>
  );
}
