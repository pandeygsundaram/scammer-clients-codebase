"use client";

import react from "react";
import DashboardCards from "@/components/home/dashboardcards";
import MySchedules from "@/components/home/myschedules";
import RecentActivity from "@/components/home/recentactivity";
import RecentProjects from "@/components/home/recentprojects";
import Sidebar from "@/components/home/sidebar";
import Topbar from "@/components/home/topbar";
import { redirect } from "next/navigation";
import ProjectList from "@/components/home/projectlist";
import { ActionButton } from "@/shared/components/ActionButton";

export default function AdminPage({ user }: { user: any }) {
  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <Sidebar />

      <div className="flex-1 flex flex-col md:ml-[216px]">
        <Topbar name={user.name!} />
        <ActionButton
          className="rounded-none font-bold"
          label={"Cast & Crew"}
          onClick={() => redirect("/cast&crew")}
        />
        <DashboardCards name={user.name!} date={new Date()} />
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
