"use client";

import { useSearchParams } from "next/navigation";
import { useMemo } from "react";

import { AuditionPipeline } from "./components/AuditionPipeline/AuditionPipeline";
import TalentDatabase from "./components/TalentDB/TalentDatabase";
import Collaboration from "./components/Collaboration/Collaboration";
import CreateAudition from "./components/CreateAudition/CreateAudition";
import AuditionDashboard from "./components/Dashboard/AuditionDashboard";
import AllAudition from "./components/AllAudition/AllAudition";
import { ProjectSetup } from "./components/ProjectSetup/ProjectSetup";
import { Poppins } from "next/font/google";
import { useAppSelector } from "@/shared/store/hooks";

type AuditionTab =
  | "dashboard"
  | "create"
  | "projectsetup"
  | "all"
  | "pipeline"
  | "talent"
  | "collaboration";

const poppins = Poppins({ subsets: ["latin"], weight: ["600"] });

export default function AuditionsPage(user: any) {
  const searchParams = useSearchParams();
  const { selectedMovie } = useAppSelector((state) => state.audition);

  const activeTab: AuditionTab = useMemo(() => {
    return (searchParams.get("tab") as AuditionTab) ?? "dashboard";
  }, [searchParams]);

  return (
    <div
      className={`min-h-screen ${poppins.className} font-semibold bg-indigo-50/10`}
    >
      <div className="p-6">
        {activeTab === "dashboard" && <AuditionDashboard />}
        {activeTab === "create" && <CreateAudition />}
        {activeTab === "all" && <AllAudition />}
        {activeTab === "projectsetup" && <ProjectSetup />}
        {activeTab === "pipeline" && <AuditionPipeline />}
        {activeTab === "talent" && <TalentDatabase />}
        {activeTab === "collaboration" && <Collaboration />}
      </div>
    </div>
  );
}
