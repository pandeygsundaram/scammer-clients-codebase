"use client";

import { useEffect, useState } from "react";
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
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!roleId) return;

    const loadRole = async () => {
      try {
        setIsLoading(true);
        const res = await api.getWithParams(
          "/audition-projects/audition-role-listing/",
          { role: roleId },
        );
        const detail = Array.isArray(res?.data?.results)
          ? res.data.results[0]
          : Array.isArray(res?.data)
            ? res.data[0]
            : res?.data ?? null;
        setRole(detail);
      } catch (error) {
        console.error("Failed to fetch role details", error);
        setRole(null);
      } finally {
        setIsLoading(false);
      }
    };

    loadRole();
  }, [roleId]);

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
      isLoading={isLoading}
      viewMode
      layoutMode="page"
      onClose={handleClose}
    />
  );
}
