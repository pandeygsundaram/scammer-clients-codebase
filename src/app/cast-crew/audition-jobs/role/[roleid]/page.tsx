"use client";

import { Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { RoleDetailsPage } from "@/features/cast-crew/components/Audition&jobs/RoleDetailsPage";

function RoleDetailsRoute() {
  const params = useParams<{ roleid: string }>();
  const searchParams = useSearchParams();
  const roleId = params.roleid;
  const jobId = searchParams.get("job");

  return <RoleDetailsPage roleId={roleId} jobId={jobId} />;
}

export default function RoleDetailsPageRoute() {
  return (
    <Suspense fallback={null}>
      <RoleDetailsRoute />
    </Suspense>
  );
}
