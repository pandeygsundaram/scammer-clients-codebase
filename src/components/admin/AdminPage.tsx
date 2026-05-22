"use client";

import React from "react";
import DashboardCards from "@/components/home/dashboardcards";
import MySchedules from "@/components/home/myschedules";
import RecentActivity from "@/components/home/recentactivity";
import RecentProjects from "@/components/home/recentprojects";
import ProjectList from "@/components/home/projectlist";
import { useUserStore } from "@/store/useUserStore";
import { DefaultTopbarRegistrar } from "@/components/home/DefaultTopbarRegistrar";

export default function AdminPage({ user }: { user: any }) {
  const setInitialProfile = useUserStore((s) => s.setInitialProfile);

  React.useEffect(() => {
    if (user) {
      setInitialProfile({
        name: user?.name ?? "User",
        email: user?.email ?? undefined,
        role: "Admin",
      });
    }
  }, [user, setInitialProfile]);

  return (
    <>
      <DefaultTopbarRegistrar />

      <DashboardCards name={user?.name ?? "User"} />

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
    </>
  );
}
