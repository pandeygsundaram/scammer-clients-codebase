"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import RoleDetailsDrawer from "./RoleDetailsDrawer";
import { api } from "@/lib/api/client";

interface RoleDetailsPageProps {
  roleId: string;
  jobId?: string | null;
}

export function RoleDetailsPage({ roleId, jobId }: RoleDetailsPageProps) {
  const router = useRouter();
  const [role, setRole] = useState<any>(null);
  const [job, setJob] = useState<any>(null);
  // Only true on the first fetch. Switching between roles keeps the
  // previous role's content on screen instead of flashing the skeleton
  // for the whole request duration.
  const [isLoading, setIsLoading] = useState(true);

  // AbortController pinned to the current effect run so a late response
  // from a superseded role can't set state on unmount / after a newer
  // click. Same pattern as JobDetails' openDrawerWithRole.
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!roleId) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const load = async () => {
      // Only show the skeleton if we have no role at all. Otherwise the
      // previous role's content stays on screen while the new one loads.
      if (!role) setIsLoading(true);
      try {
        // Fetch role + parent job in parallel so getLocation(job) inside
        // the drawer isn't fed an empty object (drawer previously fell
        // back to "" for location because jobId was only used for back
        // navigation, never for a fetch).
        const jobRequest = jobId
          ? api
              .getWithParams(
                "/audition-projects/audition/",
                { id: jobId },
                { signal: controller.signal },
              )
              .catch(() => null)
          : Promise.resolve(null);

        const [roleRes, jobRes] = await Promise.all([
          api.getWithParams(
            "/audition-projects/audition-role-listing/",
            { role: roleId },
            { signal: controller.signal },
          ),
          jobRequest,
        ]);

        if (controller.signal.aborted) return;

        const roleDetail = Array.isArray(roleRes?.data?.results)
          ? roleRes.data.results[0]
          : Array.isArray(roleRes?.data)
            ? roleRes.data[0]
            : roleRes?.data ?? null;
        const jobDetail = Array.isArray(jobRes?.data?.results)
          ? jobRes.data.results[0]
          : Array.isArray(jobRes?.data)
            ? jobRes.data[0]
            : jobRes?.data ?? null;
        setRole(roleDetail);
        setJob(jobDetail);
      } catch (error: any) {
        if (error?.name === "AbortError" || controller.signal.aborted) return;
        console.error("Failed to fetch role details", error);
        setRole(null);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    };

    load();

    return () => controller.abort();
    // 'role' is only read once inside the closure for the "keep previous
    // content" check; it does not need to trigger a re-fetch.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roleId, jobId]);

  const handleClose = () => {
    if (jobId) {
      router.push(`/cast-crew/audition-jobs/${jobId}`);
      return;
    }
    router.push("/cast-crew/audition-jobs");
  };

  return (
    <RoleDetailsDrawer
      role={role}
      job={job}
      isLoading={isLoading}
      viewMode
      layoutMode="page"
      onClose={handleClose}
    />
  );
}
