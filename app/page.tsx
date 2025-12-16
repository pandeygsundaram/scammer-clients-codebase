'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import DashboardCards from '@/components/home/dashboardcards';
import MySchedules from '@/components/home/myschedules';
import RecentActivity from '@/components/home/recentactivity';
import RecentProjects from '@/components/home/recentprojects';
import Sidebar from '@/components/home/sidebar';
import Topbar from '@/components/home/topbar';
import ProjectList from "@/components/home/projectlist";

export default function Dashboard() {
  const { isAuthenticated, isLoading, isAuthEnabled } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isAuthEnabled) {
      return;
    }

    if (!isLoading && !isAuthenticated) {
      router.push('/auth/login');
    }
  }, [isAuthenticated, isLoading, isAuthEnabled, router]);

  if (isLoading && isAuthEnabled) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isAuthenticated && isAuthEnabled) {
    return null;
  }

 return (
    <div className="min-h-screen bg-gray-50 md:pl-64">
      <Sidebar />
      <div className="flex min-h-screen flex-col">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6">
  <DashboardCards />

  <div className="mt-6 grid grid-cols-1 xl:grid-cols-12 gap-6">
    {/* LEFT */}
    <div className="xl:col-span-4 space-y-6">
      <RecentProjects />
      <ProjectList />
    </div>

    {/* MIDDLE */}
    <div className="xl:col-span-4">
      <MySchedules />
    </div>

    {/* RIGHT */}
    <div className="xl:col-span-4">
      <RecentActivity />
    </div>
  </div>
</main>
      </div>
    </div>
  );
}