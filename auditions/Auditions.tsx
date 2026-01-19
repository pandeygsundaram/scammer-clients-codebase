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

type AuditionTab =
  | "dashboard"
  | "create"
  | "projectsetup"
  | "all"
  | "pipeline"
  | "talent"
  | "collaboration";

export default function AuditionsPage(user: any) {
  const searchParams = useSearchParams();
  console.log("USER IS: ", user);

  const activeTab: AuditionTab = useMemo(() => {
    return (searchParams.get("tab") as AuditionTab) ?? "dashboard";
  }, [searchParams]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6">
        {/* Dashboard */}
        {activeTab === "dashboard" && <AuditionDashboard />}

        {/* Create Audition */}
        {activeTab === "create" && <CreateAudition />}

        {/* All Auditions */}
        {activeTab === "all" && <AllAudition />}

        {/* Project Setup */}
        {activeTab === "projectsetup" && <ProjectSetup />}

        {/* Pipeline */}
        {activeTab === "pipeline" && <AuditionPipeline />}

        {/* Talent DB */}
        {activeTab === "talent" && <TalentDatabase />}

        {/* Collaboration */}
        {activeTab === "collaboration" && <Collaboration />}
      </div>
    </div>
  );
}
