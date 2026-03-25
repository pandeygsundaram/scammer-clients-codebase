"use client";

import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

type ResolvedUser = {
  name: string;
  email: string;
  role: string;
  isLoading: boolean;
};

const nameFromEmail = (email: string): string =>
  email
    .split("@")[0]
    .replace(/[._-]/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();

const isPhoneNumber = (val: string) =>
  /^\d{8,}$/.test((val ?? "").replace(/\s/g, ""));

async function fetchUserAccount(accessToken: string): Promise<any> {
  const response: any = await apiClient.get("/accounts/user-account/", {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
  return response?.data || response;
}

export function useResolvedUser(fallbackName?: string): ResolvedUser {
  const { data: session, status } = useSession();
  const accessToken = (session as any)?.accessToken;

  const { data, isLoading } = useQuery({
    queryKey: ["user-account", accessToken],
    queryFn: () => fetchUserAccount(accessToken),
    enabled: !!accessToken && status === "authenticated",
    staleTime: 5 * 60 * 1000, // 5 minutes cache
  });

  const getSessionValues = () => {
    if (!session) {
      return {
        name: fallbackName || "User",
        email: "",
        role: "Agency",
      };
    }
    const user = session.user as any;
    const profile = (session as any).profile;
    const rawName = profile?.full_name || user?.name || "";
    const sessionName = !rawName || isPhoneNumber(rawName) ? "" : rawName.trim();
    return {
      name: sessionName || fallbackName || "User",
      email: profile?.email || user?.email || "",
      role: user?.role || "Agency",
    };
  };

  const sessionValues = getSessionValues();

  // If we have API data, resolve enriched values
  if (data) {
    const rawAccountName = data.contact_person?.trim() || data.user?.full_name?.trim() || "";
    const resolvedName =
      (rawAccountName && !isPhoneNumber(rawAccountName) ? rawAccountName : "") ||
      (data.contact_person_email?.trim() ? nameFromEmail(data.contact_person_email.trim()) : "") ||
      (data.user?.email?.trim() ? nameFromEmail(data.user.email.trim()) : "") ||
      fallbackName ||
      "User";

    return {
      name: resolvedName,
      email: data.contact_person_email?.trim() || data.user?.email?.trim() || sessionValues.email || "",
      role: data.user?.designation?.trim() || data.user_type || sessionValues.role || "Agency",
      isLoading: false,
    };
  }

  return {
    ...sessionValues,
    isLoading: status === "loading" || (status === "authenticated" && isLoading),
  };
}