"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Alljobs from "./Alljobs";
import MyApplications from "./MyApplications/MyApplications";
import IntrestedInYou from "./IntrestedInYou/IntrestedInYou";
import { AuditionHeader } from "./AuditionHeader";
import { AuditionTabs } from "./AuditionTabs";

export default function Auditionjobs() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeTab = searchParams.get("tab") || "all-jobs";

  const changeTab = (tab: string) => {
    router.push(`/cast-crew/audition-jobs?tab=${tab}`);
  };

  const tabs = [
    { id: "all-jobs", label: "All Jobs" },
    { id: "interested", label: "Interested in You" },
    { id: "applications", label: "My Applications" },
  ];

  return (
    <div className="w-full mx-auto space-y-4 font-sans text-zinc-900">
      {activeTab !== "all-jobs" && (
        <AuditionHeader
          title="Auditions & Jobs"
          roleCount={10}
          productionCount={5}
        />
      )}

      <AuditionTabs 
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={changeTab}
      />

      {activeTab === "all-jobs" && <Alljobs />}
      {activeTab === "interested" && <IntrestedInYou />}
      {activeTab === "applications" && <MyApplications />}
    </div>
  );
}

