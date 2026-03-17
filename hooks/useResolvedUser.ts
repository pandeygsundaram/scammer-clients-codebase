"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

type ResolvedUser = {
  name: string;
  email: string;
  role: string;
  loading: boolean;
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
  const DJANGO_BASE_URL = process.env.NEXT_PUBLIC_DJANGO_BASE_URL;

  // Always call Django directly with the Bearer token — this is identical
  // to what ProfileSettings does and is guaranteed to work.
  // The Next.js proxy path (/api/accounts/user-account/) depends on the
  // NextAuth session cookie being forwarded correctly, which can fail in
  // some deployment/browser configurations.
  const res = await fetch(`${DJANGO_BASE_URL}/api/accounts/user-account/`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    cache: "no-store",
  });

  console.log("👤 [useResolvedUser] user-account fetch status:", res.status);

  if (!res.ok) {
    const text = await res.text();
    console.error("👤 [useResolvedUser] user-account fetch failed:", res.status, text);
    throw new Error(`HTTP ${res.status}`);
  }

  const json = await res.json();
  console.log("👤 [useResolvedUser] raw API response:", JSON.stringify(json?.data, null, 2));

  if (!json?.status || !json?.data) {
    throw new Error(json?.message ?? "No data in response");
  }
  return json.data;
}

export function useResolvedUser(): ResolvedUser {
  const { data: session, status } = useSession();

  // Derive immediate fallbacks from session so the bar shows something
  // real while the API call is in flight rather than "User".
  const getSessionValues = () => {
    if (!session) return { name: "User", email: "", role: "Agency" };
    const user = session.user as any;
    const profile = (session as any).profile;
    const rawName = profile?.full_name || user?.name || "";
    const sessionName = !rawName || isPhoneNumber(rawName) ? "" : rawName.trim();
    return {
      name: sessionName || "User",
      email: profile?.email || user?.email || "",
      role: user?.role || "Agency",
    };
  };

  const sessionValues = getSessionValues();

  const [name, setName] = useState(sessionValues.name);
  const [email, setEmail] = useState(sessionValues.email);
  const [role, setRole] = useState(sessionValues.role);
  const [loading, setLoading] = useState(true);

  // Update from session as soon as it's available
  useEffect(() => {
    if (status !== "authenticated" || !session) return;
    const sv = getSessionValues();
    if (loading) {
      setName(sv.name);
      setEmail(sv.email);
      setRole(sv.role);
    }
  }, [session, status]);

  // Fetch enriched data from the account API using the accessToken
  // directly from the session — this is the same token ProfileSettings uses.
  useEffect(() => {
    if (status !== "authenticated" || !session) return;

    const accessToken = (session as any).accessToken;
    if (!accessToken) {
      console.warn("👤 [useResolvedUser] No accessToken in session — cannot fetch user account");
      setLoading(false);
      return;
    }

    let alive = true;

    (async () => {
      try {
        const d = await fetchUserAccount(accessToken);
        if (!alive) return;

        console.log("👤 [useResolvedUser] resolving from:", {
          contact_person: d.contact_person,
          contact_person_email: d.contact_person_email,
          user_full_name: d.user?.full_name,
          user_email: d.user?.email,
          user_mobile: d.user?.mobile,
        });

        // Name resolution:
        // 1. contact_person       — "Raj" in the API response
        // 2. user.full_name       — null in the API response, skip if phone
        // 3. Derived from contact_person_email
        // 4. Derived from user.email
        // 5. Session fallback
        const rawAccountName =
          d.contact_person?.trim() || d.user?.full_name?.trim() || "";

        const resolvedName =
          (rawAccountName && !isPhoneNumber(rawAccountName)
            ? rawAccountName
            : "") ||
          (d.contact_person_email?.trim()
            ? nameFromEmail(d.contact_person_email.trim())
            : "") ||
          (d.user?.email?.trim()
            ? nameFromEmail(d.user.email.trim())
            : "") ||
          sessionValues.name ||
          "User";

        // Email resolution:
        // 1. contact_person_email — "test@gmail.com" in the API response
        // 2. user.email           — null in the API response
        // 3. Session fallback
        const resolvedEmail =
          d.contact_person_email?.trim() ||
          d.user?.email?.trim() ||
          sessionValues.email ||
          "";

        // Role resolution:
        // 1. user.designation
        // 2. user_type
        // 3. Session role
        const resolvedRole =
          d.user?.designation?.trim() ||
          d.user_type ||
          sessionValues.role ||
          "Agency";

        console.log("👤 [useResolvedUser] resolved →", { resolvedName, resolvedEmail, resolvedRole });

        if (alive) {
          setName(resolvedName);
          setEmail(resolvedEmail);
          setRole(resolvedRole);
        }
      } catch (err) {
        console.error("👤 [useResolvedUser] fetch failed, keeping session values:", err);
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [status, (session as any)?.accessToken]);

  return { name, email, role, loading };
}