// app/auditions-jobs/[id]/page.tsx
"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { api } from "@/shared/lib/api/client";
import { JobDetailsPage } from "@/components/cast-crew/components/Audition&jobs/JobDetails";
// import { useAppSelector } from "@/shared/store/hooks";

export default function JobDetailsRoute() {
  // const { selectedJob } = useAppSelector((state) => state.castCrew);
  const searchParams = useSearchParams();
  const roleId = searchParams.get("role");
  const [job, setJob] = useState(null);
  const params = useParams<{ jobid: string }>();
  const jobId = params.jobid;

  const fetchJobDetails = async (jobId: string) => {
    try {
      const res: any = await api.getWithParams(
        "/audition-projects/audition-listing/",
        {
          production: jobId,
        },
      );
      console.log("RESRES", res);
      setJob(res);
    } catch (err) {
      console.error("Failed to fetch role details", err);
      return null;
    }
  };

  useEffect(() => {
    fetchJobDetails(jobId);
  }, []);

  return (
    <>
      {job && (
        <JobDetailsPage job={job} jobId={jobId} selectedRoleId={roleId} />
      )}
    </>
  );
}
