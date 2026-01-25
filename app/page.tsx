// app/page.tsx - ALTERNATIVE (Use this as main dashboard)

import AdminPage from "@/Admin/AdminPage";
import CastCrew from "@/features/castCrew/CastCrew";
import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";

// import DashboardCards from "@/components/home/dashboardcards";
// import MySchedules from "@/components/home/myschedules";
// import RecentActivity from "@/components/home/recentactivity";
// import RecentProjects from "@/components/home/recentprojects";
// import Sidebar from "@/components/home/sidebar";
// import Topbar from "@/components/home/topbar";
// import ProjectList from "@/components/home/projectlist";

export default async function Dashboard() {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect("/auth/login");
  }
  //  else if (user.role === "ADMIN") {
  redirect("/cast&crew");
  // }

  // ✅ This is now your main authenticated landing page
  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <AdminPage user={user} />
    </div>
  );
}
