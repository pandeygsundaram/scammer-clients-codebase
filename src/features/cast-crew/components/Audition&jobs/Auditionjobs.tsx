"use client";

import { useCallback, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Alljobs from "./Alljobs";
import MyApplications from "./MyApplications/MyApplications";
import IntrestedInYou from "./IntrestedInYou/IntrestedInYou";
import { AuditionHeader } from "./AuditionHeader";
import { AuditionTabs } from "./AuditionTabs";

export default function Auditionjobs() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [roleCount, setRoleCount] = useState(0);
  const [productionCount, setProductionCount] = useState(0);

  const activeTab = searchParams.get("tab") || "all-jobs";

  const changeTab = (tab: string) => {
    router.push(`/cast-crew/audition-jobs?tab=${tab}`);
  };

  const tabs = [
    { id: "all-jobs", label: "All Jobs" },
    { id: "interested", label: "Interested in You" },
    { id: "applications", label: "My Applications" },
  ];

  // Finding #1: this was redeclared per render. Alljobs uses it in a
  // useEffect dep list, so every parent render fired the child's
  // effect and thrashed setRoleCount / setProductionCount here, which
  // re-rendered the parent again. useCallback with no deps stabilises
  // it - the setters from useState are already stable.
  const handleTotalCountChange = useCallback(
    ({
      totalRoles,
      totalProjects,
      count,
      mode,
    }: {
      totalRoles?: number;
      totalProjects?: number;
      count?: number;
      mode: "productions" | "roles";
    }) => {
      if (typeof totalRoles === "number") {
        setRoleCount(totalRoles);
      } else if (mode === "roles" && typeof count === "number") {
        setRoleCount(count);
      }

      if (typeof totalProjects === "number") {
        setProductionCount(totalProjects);
      } else if (mode === "productions" && typeof count === "number") {
        setProductionCount(count);
      }
    },
    [],
  );

  return (
    <div className="w-full space-y-6 font-sans text-zinc-900">
      <AuditionHeader
        title="Auditions & Jobs"
        roleCount={roleCount}
        productionCount={productionCount}
      />

      <AuditionTabs 
        tabs={tabs}
        activeTab={activeTab}
        onTabChange={changeTab}
      />

      {activeTab === "all-jobs" && (
        <Alljobs
          totalRoleCount={roleCount}
          totalProductionCount={productionCount}
          onTotalCountChange={handleTotalCountChange}
        />
      )}
      {activeTab === "interested" && <IntrestedInYou />}
      {activeTab === "applications" && <MyApplications />}
    </div>
  );
}
