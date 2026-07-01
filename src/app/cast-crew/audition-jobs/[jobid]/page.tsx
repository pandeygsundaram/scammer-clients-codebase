// app/auditions-jobs/[id]/page.tsx
"use client";

import { useParams } from "next/navigation";
import {  useEffect, useState , Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { JobDetailsPage } from "@/features/cast-crew/components/Audition&jobs/JobDetails";
import { fetchJobDetails } from "@/hooks/cast-crew/hooks";
import { JobDetailsPageSkeleton } from "@/features/cast-crew/custom-ui/JobDetailsPageSkeleton";

function JobDetailsRoute() {
  const searchParams = useSearchParams();
  const roleId = searchParams.get("role");
  const [job, setJob] = useState(null);
  const params = useParams<{ jobid: string }>();
  const jobId = params.jobid;

  useEffect(() => {
    if (!jobId) return;

    const run = async () => {
      const res: any = await fetchJobDetails(jobId);
      setJob(res.data);
    };

    run();
  }, [jobId]);

  return (
    <>
      {job ? (
        <JobDetailsPage job={job} jobId={jobId} selectedRoleId={roleId} />
      ) : (
        <JobDetailsPageSkeleton />
      )}
    </>
  );
}


export default function SuspenseWrapper(props: any) {
  return (
    <Suspense fallback={null}>
      <JobDetailsRoute {...props} />
    </Suspense>
  );
}
