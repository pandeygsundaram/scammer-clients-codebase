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

  /**
   * After profile settings saved → redirect to the correct workspace
   * based on the service the user selected during onboarding.
   *
   * Flow:
   *   Onboarding stores selectedMarketingServices in sessionStorage
   *   → Settings page reads it here
   *   → Routes to correct workspace:
   *       Newspaper service  → /workspace  (newspaper workspace)
   *       Hoarding service   → /workspace/hoardings  (hoarding workspace)
   *       Default            → /workspace
   */
  const handleProfileComplete = () => {
    let targetRoute = "/workspace"; // default = newspaper workspace

    try {
      // 1. Check selected services from onboarding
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

    console.log("✅ Profile settings complete, redirecting to:", targetRoute);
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