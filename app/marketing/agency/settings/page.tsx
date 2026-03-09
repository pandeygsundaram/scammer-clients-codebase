// app/workspace/settings/page.tsx
//
// FIX: handleProfileComplete now calls userProfileAPI to get the user's
// actual services, then routes to the first inventory workspace.
// This replaces the stale sessionStorage approach which defaulted to /workspace.

"use client";

import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
import ProfileSettings from "@/components/workspace/settings/ProfileSettings";
import { getUserInfo } from "@/lib/utils/getUserInfo";
import { userProfileAPI, getInventoryRoutesForServices } from "@/lib/api/userProfile";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";

export default function SettingsPage() {
  const searchParams = useSearchParams();
  const isInitial   = searchParams.get("initial") === "true";
  const nextRoute   = searchParams.get("next");

  const [userInfo, setUserInfo] = useState({
    name: "User",
    email: "user@cineartery.com",
    role: "Admin",
    accountType: "Agency",
  });

  useEffect(() => {
    const info = getUserInfo();
    setUserInfo(info);
  }, []);

  const handleProfileComplete = async () => {
    // ── Priority 1: ?next= param (guard redirected user here) ──────────
    if (nextRoute) {
      console.log("✅ settings → ?next=", nextRoute);
      window.location.href = nextRoute;
      return;
    }

    // ── Priority 2: Fetch real services from API ────────────────────────
    // Same source of truth the sidebar uses — avoids stale sessionStorage.
    try {
      const token = localStorage.getItem("cineartery_auth_token");
      if (token) {
        const response = await userProfileAPI.getProfile(token);
        const services = response?.data?.account_service;
        if (services?.length) {
          const routes = getInventoryRoutesForServices(services);
          if (routes.length > 0) {
            console.log("✅ settings → service route:", routes[0].href);
            window.location.href = routes[0].href;
            return;
          }
        }
      }
    } catch (err) {
      console.error("Could not fetch services for redirect:", err);
    }

    // ── Priority 3: Hardcoded fallback (should never reach here) ───────
    console.warn("⚠️ settings → fallback /marketing/agency/newspaper");
    window.location.href = "/marketing/agency/newspaper";
  };

  return (
    <>
      <AgencyTopBar
        userName={userInfo.name}
        userEmail={userInfo.email}
        userRole={userInfo.role}
        accountType={userInfo.accountType}
      />
      <main className="flex-1 overflow-y-auto pt-16 bg-gray-50 dark:bg-gray-950">
        <div className="p-4 md:p-6">
          <ProfileSettings
            isInitialSetup={isInitial}
            onComplete={handleProfileComplete}
          />
        </div>
      </main>
    </>
  );
}