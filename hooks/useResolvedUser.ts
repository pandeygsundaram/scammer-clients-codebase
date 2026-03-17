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
    console.error("👤 [useResolvedUser] fetch failed:", res.status, text);
    throw new Error(`HTTP ${res.status}`);
  }

  const json = await res.json();
  console.log("👤 [useResolvedUser] raw API response:", JSON.stringify(json?.data, null, 2));

  if (!json?.status || !json?.data) {
    throw new Error(json?.message ?? "No data in response");
  }
  return json.data;
}

// fallbackName is optional — used as the initial display value before the
// session and API resolve. Useful when a parent already has a name string
// (e.g. from server props or a prop) to avoid a flash to "User".
export function useResolvedUser(fallbackName?: string): ResolvedUser {
  const { data: session, status } = useSession();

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

  const [name, setName] = useState(sessionValues.name);
  const [email, setEmail] = useState(sessionValues.email);
  const [role, setRole] = useState(sessionValues.role);
  const [loading, setLoading] = useState(true);

  // Sync from session as soon as NextAuth hydrates
  useEffect(() => {
    if (status !== "authenticated" || !session) return;
    const sv = getSessionValues();
    if (loading) {
      setName(sv.name);
      setEmail(sv.email);
      setRole(sv.role);
    }
  }, [session, status]);

  // Fetch enriched data from Django using the accessToken from session —
  // same token ProfileSettings uses, guaranteed to work.
  useEffect(() => {
    if (status !== "authenticated" || !session) return;

    const accessToken = (session as any).accessToken;
    if (!accessToken) {
      console.warn("👤 [useResolvedUser] No accessToken in session");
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

        // Name priority:
        // 1. contact_person       — person managing the account
        // 2. user.full_name       — skip if it looks like a phone number
        // 3. Derived from contact_person_email
        // 4. Derived from user.email
        // 5. fallbackName prop    — passed by parent (e.g. ScriptTopbar, Topbar)
        // 6. "User"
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
          fallbackName ||
          "User";

        const resolvedEmail =
          d.contact_person_email?.trim() ||
          d.user?.email?.trim() ||
          sessionValues.email ||
          "";

        const resolvedRole =
          d.user?.designation?.trim() ||
          d.user_type ||
          sessionValues.role ||
          "Agency";

        console.log("👤 [useResolvedUser] resolved →", {
          resolvedName,
          resolvedEmail,
          resolvedRole,
        });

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