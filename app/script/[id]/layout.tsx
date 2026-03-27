// app/script/[id]/layout.tsx
"use client";

import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";

interface ScriptMovieLayoutProps {
  children: ReactNode;
}

const BUDGET_ACCESS_SESSION_KEY = "producerBudgetAccessEnabled";

const PROTECTED_SCRIPT_ROUTE_SEGMENTS = [
  "/broadcast-media/",
  "/print-media/",
  "/web-portals",
  "/social-media",
  "/transit-media",
  "/posters",
  "/hoarding",
  "/public-presence",
  "/paid-ads",
];

export default function ScriptMovieLayout({ children }: ScriptMovieLayoutProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [checked, setChecked] = useState(false);
  const [allowed, setAllowed] = useState(false);

  const requiresBudgetEntry = useMemo(() => {
    if (!pathname) return false;
     if (pathname.startsWith("/budget")) return false;
     console.log("Guard checking pathname:", pathname);
    return PROTECTED_SCRIPT_ROUTE_SEGMENTS.some((segment) => pathname.includes(segment));
  }, [pathname]);

  useEffect(() => {
    if (!requiresBudgetEntry) {
      setAllowed(true);
      setChecked(true);
      return;
    }

    const hasBudgetAccess =
      typeof window !== "undefined" &&
      sessionStorage.getItem(BUDGET_ACCESS_SESSION_KEY) === "true";

    if (!hasBudgetAccess) {
      setAllowed(false);
      setChecked(true);
      router.replace("/budget");
      return;
    }

    setAllowed(true);
    setChecked(true);
  }, [requiresBudgetEntry, router]);

  if (!checked) {
    return null;
  }

  if (!allowed && requiresBudgetEntry) {
    return null;
  }

  return <>{children}</>;
}
