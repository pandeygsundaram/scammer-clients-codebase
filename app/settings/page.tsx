import { auth } from '@/lib/auth/authConfig';
import { redirect } from 'next/navigation';

import DashboardCards from '@/components/home/dashboardcards';
import MySchedules from '@/components/home/myschedules';
import RecentActivity from '@/components/home/recentactivity';
import RecentProjects from '@/components/home/recentprojects';
import Sidebar from '@/components/home/sidebar';
import Topbar from '@/components/home/topbar';
import ProjectList from "@/components/home/projectlist";
import SettingsForm from '@/components/settings/SettingsForm';


export default async function SettingsPage() {
  const session = await auth();
  const user = session?.user;

  if (!user) {
    redirect('/auth/login');
  }


  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <Sidebar active='Settings' />

      <div className="flex-1 flex flex-col md:ml-64">
         <Topbar name={user.name!} />
      

        
        <main className="flex-1 p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          <SettingsForm user={user} />
        </main>
      </div>
    </div>
  );



}