// app/page.tsx - ALTERNATIVE (Use this as main dashboard)

import { auth } from '@/lib/auth/authConfig';
import { redirect } from 'next/navigation';

import DashboardCards from '@/components/home/dashboardcards';
import MySchedules from '@/components/home/myschedules';
import RecentActivity from '@/components/home/recentactivity';
import RecentProjects from '@/components/home/recentprojects';
import Sidebar from '@/components/home/sidebar';
import Topbar from '@/components/home/topbar';
import ProjectList from "@/components/home/projectlist";

export default async function Dashboard() {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect('/auth/login');
  }

  // ✅ This is now your main authenticated landing page
  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <Sidebar />

      <div className="flex-1 flex flex-col md:ml-64">
        <Topbar name={user.name || 'User'} />

        <DashboardCards name={user.name || 'User'} date={new Date()} />
        
        <main className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col gap-6">
                <RecentProjects />
                <ProjectList />
              </div>
              <MySchedules />
            </div>
          </div>

          <div className="h-full flex flex-col">
            <RecentActivity />
          </div>
        </main>
      </div>
    </div>
  );
}