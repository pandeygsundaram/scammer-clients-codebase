// app/workspace/settings/page.tsx

"use client";

import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
import ProfileSettings from "@/components/workspace/settings/ProfileSettings";
import { getUserInfo } from "@/lib/utils/getUserInfo";
import { getWorkspaceRouteForService } from "@/lib/api/accountServices";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";

export default function SettingsPage() {
  const searchParams = useSearchParams();
  const isInitial = searchParams.get("initial") === "true";

  // ✅ Read ?next= param at the page level so handleProfileComplete can use it.
  // ProfileSettings also reads it internally, but since settings/page.tsx owns
  // the onComplete callback and calls window.location.href itself, we need it
  // here too — otherwise ?next= is ignored and the user always goes to /workspace.
  const nextRoute = searchParams.get("next");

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

  const handleProfileComplete = () => {
    // ── Priority 1: ?next= param ──────────────────────────────────────────
    // When a workspace redirected here (e.g. transit-media, hoardings) because
    // profile settings were incomplete, they pass ?next=/workspace/transit-media.
    // Always honour that over the onboarding service routing below.
    if (nextRoute) {
      console.log("✅ Profile settings complete → redirecting to ?next=", nextRoute);
      window.location.href = nextRoute;
      return;
    }

    // ── Priority 2: Onboarding service-based routing ──────────────────────
    // Only used when coming from the onboarding flow (?initial=true) without
    // a ?next= param — i.e. first-time setup from the marketing services page.
    let targetRoute = "/workspace"; // default = newspaper workspace

    try {
      const servicesStr = sessionStorage.getItem("selectedMarketingServices");
      if (servicesStr) {
        const services = JSON.parse(servicesStr);
        if (Array.isArray(services) && services.length > 0) {
          const primaryService = services[0];
          const route = getWorkspaceRouteForService(
            primaryService.name || "",
            primaryService.tags || []
          );
          console.log(
            `🗺️ Settings complete → Service "${primaryService.name}" → route: ${route}`
          );
          targetRoute = route;
        }
      }
    } catch (err) {
      console.error("Error reading selected services:", err);
    }

    console.log("✅ Profile settings complete → redirecting to:", targetRoute);
    window.location.href = targetRoute;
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