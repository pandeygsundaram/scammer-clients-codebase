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
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-6">
          <DashboardCards />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
            <div className="lg:col-span-2">
              <RecentProjects />
              <ProjectList />
            </div>
            <div className="space-y-6">
              <MySchedules />
              <RecentActivity />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}