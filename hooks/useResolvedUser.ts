"use client";

import { useEffect, useState } from "react";
import { userAccountAPI } from "@/lib/api/userAccountAPI";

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

export function useResolvedUser(fallbackName?: string, fallbackEmail?: string): ResolvedUser {
  const [name, setName] = useState(fallbackName || "User");
  const [email, setEmail] = useState(fallbackEmail || "user@cineartery.com");
  const [role, setRole] = useState("Admin");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        const data = await userAccountAPI.getProfile(); // ✅ /api/accounts/user-account/

        if (!alive) return;

        const resolvedName =
          data.contact_person?.trim() ||
          data.user?.full_name?.trim() ||
          (data.user?.email ? nameFromEmail(data.user.email) : "") ||
          (data.contact_person_email ? nameFromEmail(data.contact_person_email) : "") ||
          fallbackName ||
          "User";

        const resolvedEmail =
          data.contact_person_email?.trim() ||
          data.user?.email?.trim() ||
          fallbackEmail ||
          "user@cineartery.com";

        const resolvedRole = data.user?.designation?.trim() || data.user_type || "Admin";

        setName(resolvedName);
        setEmail(resolvedEmail);
        setRole(resolvedRole);
      } catch {
        // keep fallback
      } finally {
        if (alive) setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [fallbackName, fallbackEmail]);

  return { name, email, role, loading };
}