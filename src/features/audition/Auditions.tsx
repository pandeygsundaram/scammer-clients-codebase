"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { AuditionPipeline } from "./components/AuditionPipeline/AuditionPipeline";
import TalentDatabase from "./components/TalentDB/TalentDatabase";
import Collaboration from "./components/Collaboration/Collaboration";
import CreateAudition from "./components/CreateAudition/CreateAudition";
import AllAudition from "./components/AllAudition/AllAudition";
import { ProjectSetup } from "./components/ProjectSetup/ProjectSetup";
import AuditionWelcomeScreen from "./components/Dashboard/AuditionWelcomeScreen";
import { useAuditionStore } from "@/store/useAuditionStore";
import { isProjectSetupComplete } from "@/hooks/useProjectSetupComplete";

type AuditionTab =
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

  // Derived from the actual setup fields - the API's `is_completed` is
  // hardcoded to true server-side, so it can't gate this.
  const setupComplete = isProjectSetupComplete(selectedMovie);
  const tab = searchParams?.get("tab") || null;

  // Until project setup is complete the audition surface is gated behind the
  // welcome screen (the tab strip is hidden too - see ScriptTopbarTabs). The
  // welcome screen's primary action routes into Project Setup, which is the
  // only other page reachable in this state.
  if (!setupComplete) {
    return (
      <div className="h-full font-semibold bg-indigo-50/10">
        {tab === "projectsetup" ? (
          <div className="p-6">
            <ProjectSetup />
          </div>
        ) : (
          <div className="w-full mx-auto p-6 h-full">
            <AuditionWelcomeScreen
              onPostJob={() => router?.push?.("?tab=projectsetup")}
            />
          </div>
        )}
      </div>
    );
  }

  // Setup complete: default landing is All Auditions - never the old stats
  // dashboard, which is retired (any lingering ?tab=dashboard maps to All).
  const activeTab: AuditionTab =
    !tab || tab === "dashboard" ? "all" : (tab as AuditionTab);

  return (
    <div className="h-full font-semibold bg-indigo-50/10">
      <div className="h-full">
        {activeTab === "create" && <div className="p-6"><CreateAudition /></div>}
        {activeTab === "all" && <div className="p-6"><AllAudition /></div>}
        {activeTab === "projectsetup" && <div className="p-6"><ProjectSetup /></div>}
        {activeTab === "pipeline" && (
          <div className="px-[32px] py-[40px]  h-full">
            <AuditionPipeline selectedAuditionId={selectedAuditionId} />
          </div>
        )}
        {activeTab === "talent" && <TalentDatabase />}
        {activeTab === "collaboration" && <div className="p-6"><Collaboration /></div>}
      </div>
    </div>
  );
}
