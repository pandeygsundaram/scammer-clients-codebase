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
import { useAuditionStore } from "@/store/useAuditionStore";
import AuditionWelcomeScreen from "./components/Dashboard/AuditionWelcomeScreen";
import { useRouter } from "next/navigation";

const poppins = Poppins({ subsets: ["latin"], weight: ["600"] });

type AuditionTab =
  | "dashboard"
  | "create"
  | "projectsetup"
  | "all"
  | "pipeline"
  | "talent"
  | "collaboration";

export interface User {
  id: string;
  role: string;
}

type AuditionsPageProps = {
  user: User;
};

export default function AuditionsPage({ user }: AuditionsPageProps) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { selectedAuditionId, selectedMovie } = useAuditionStore();

  const activeTab: AuditionTab = useMemo(() => {
    try {
      if (!searchParams) return "projectsetup";
      const tab = searchParams.get("tab");
      return (tab as AuditionTab) || "projectsetup";
    } catch (e) {
      return "projectsetup";
    }
  }, [searchParams]);

  const showWelcome = useMemo(() => {
    return activeTab === "dashboard" && (!selectedMovie || !selectedMovie.is_completed);
  }, [activeTab, selectedMovie]);

  return (
    <div
      className={`min-h-screen ${poppins.className} font-semibold bg-indigo-50/10`}
    >
      <div className="">
        {showWelcome && (
          <div className="w-full mx-auto p-6">
            <AuditionWelcomeScreen
              onPostJob={() => router?.push?.("?tab=projectsetup")}
              onFindTalent={() => router?.push?.("?tab=talent")}
            />
          </div>
        )}
        {activeTab === "dashboard" && !showWelcome && <div className="p-6"><AuditionDashboard /></div>}
        {activeTab === "create" && <div className="p-6"><CreateAudition /></div>}
        {activeTab === "all" && <div className="p-6"><AllAudition /></div>}
        {activeTab === "projectsetup" && <div className="p-6"><ProjectSetup /></div>}
        {activeTab === "pipeline" && (
          <div className="p-6">
            <AuditionPipeline selectedAuditionId={selectedAuditionId} />
          </div>
        )}
        {activeTab === "talent" && <TalentDatabase />}
        {activeTab === "collaboration" && <div className="p-6"><Collaboration /></div>}
      </div>
    </div>
  );
}

