

import DashboardCards from '@/components/home/dashboardcards';
import MySchedules from '@/components/home/myschedules';
import RecentActivity from '@/components/home/recentactivity';
import RecentProjects from '@/components/home/recentprojects';
import Sidebar from '@/components/home/sidebar';
import Topbar from '@/components/home/topbar';
import ProjectList from "@/components/home/projectlist";
import { auth } from '@/lib/auth/auth-node';

export default async function Dashboard() {
    const session = await auth();
    const user = session?.user;
  return (
    <div className="min-h-screen bg-gray-50 md:pl-64">
      <Sidebar />
      <div className="flex min-h-screen flex-col">
    <Topbar name={user?.name ?? "User"} />
        <main className="flex-1 overflow-y-auto p-6">
          <DashboardCards name={user?.name ?? "User"} />

          <div className="mt-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
            <div className="xl:col-span-4 space-y-6">
              <RecentProjects />
              <ProjectList />
            </div>

            <div className="xl:col-span-4">
              <MySchedules />
            </div>

            <div className="xl:col-span-4">
              <RecentActivity />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
