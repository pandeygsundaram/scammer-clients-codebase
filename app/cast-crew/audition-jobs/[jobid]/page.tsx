// app/auditions-jobs/[id]/page.tsx
"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/shared/lib/api/client";
import { JobDetailsPage } from "@/components/cast-crew/components/Audition&jobs/JobDetails";
import { useAppSelector } from "@/shared/store/hooks";

export default function JobDetailsRoute() {
  const { selectedJob } = useAppSelector((state) => state.castCrew);
  const searchParams = useSearchParams();
  const roleId = searchParams.get("role");
  console.log("ROLE IDs", roleId);

  return <JobDetailsPage job={selectedJob} selectedRoleId={roleId} />;
}
