"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo } from "react";

import { AuditionPipeline } from "./components/AuditionPipeline/AuditionPipeline";
import TalentDatabase from "./components/TalentDB/TalentDatabase";
import Collaboration from "./components/Collaboration/Collaboration";
import CreateAudition from "./components/CreateAudition/CreateAudition";
import AuditionDashboard from "./components/Dashboard/AuditionDashboard";
import AllAudition from "./components/AllAudition/AllAudition";
import { ProjectSetup } from "./components/ProjectSetup/ProjectSetup";
import { api } from "@/shared/lib/api/client";
import { useAppSelector } from "@/shared/store/hooks";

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
  const { selectedMovie } = useAppSelector((state) => state.audition);
  const activeTab: AuditionTab = useMemo(() => {
    return (searchParams.get("tab") as AuditionTab) ?? "dashboard";
  }, [searchParams]);

  return (
    <div className="min-h-screen font-semibold bg-indigo-50/10">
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
