"use client";

import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

type ResolvedUser = {
  name: string;
  email: string;
  role: string;
  image: string;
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

async function fetchUserProfile(accessToken: string): Promise<any> {
  return apiClient.get("/api/accounts/user-profile/", {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
}

/**
 * The user-profile response (after apiClient unwraps to response.data) is:
 *   { status, message, data: { user: { ...account, user: { user_type,
 *     full_name, email, designation, ... } } } }
 * The authoritative person record is data.user.user.
 */
function getProfileUser(payload: any): any {
  return payload?.data?.user?.user ?? null;
}

export function useResolvedUser(fallbackName?: string): ResolvedUser {
  const { data: session, status } = useSession();
  const accessToken = (session as any)?.accessToken;
  const authed = !!accessToken && status === "authenticated";

  const profileQ = useQuery({
    queryKey: ["user-profile", accessToken],
    queryFn: () => fetchUserProfile(accessToken),
    enabled: authed,
    staleTime: 5 * 60 * 1000,
  });

  const profileUser = getProfileUser(profileQ.data);
  const sessionProfile = (session as any)?.profile;

  // Loading until the authoritative profile resolves — the caller shows a
  // placeholder instead of flickering through session → profile values.
  const isLoading =
    status === "loading" || (authed && profileQ.isLoading);

  // ── Name ──────────────────────────────────────────────────────────────
  const profileName = profileUser?.full_name?.trim() || "";
  const sessionName = (() => {
    const raw = sessionProfile?.full_name || (session?.user as any)?.name || "";
    return !raw || isPhoneNumber(raw) ? "" : raw.trim();
  })();
  const profileEmail = profileUser?.email?.trim() || "";
  const name =
    (profileName && !isPhoneNumber(profileName) ? profileName : "") ||
    sessionName ||
    (profileEmail ? nameFromEmail(profileEmail) : "") ||
    fallbackName ||
    "User";

  // ── Email ─────────────────────────────────────────────────────────────
  const email =
    profileEmail ||
    sessionProfile?.email ||
    (session?.user as any)?.email ||
    "";

  // ── Role = authoritative user_type (never `designation`) ───────────────
  const role =
    profileUser?.user_type?.trim() ||
    sessionProfile?.user_type?.trim?.() ||
    (session?.user as any)?.role ||
    "User";

  // ── Avatar (optional — falls back to a generic icon when absent) ───────
  const image =
    profileUser?.image?.trim?.() ||
    profileUser?.profile_image?.trim?.() ||
    sessionProfile?.image?.trim?.() ||
    (session?.user as any)?.image ||
    "";

  return { name, email, role, image, isLoading };
}
