"use client";

import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
import ProfileSettings from "@/components/workspace/settings/ProfileSettings";
import { getUserInfo } from "@/lib/utils/getUserInfo";
import { userProfileAPI, getInventoryRoutesForServices } from "@/lib/api/userProfile";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";

export default function SettingsPage() {
  const searchParams = useSearchParams();
  const isInitial = searchParams.get("initial") === "true";
  const nextRoute = searchParams.get("next");
  const { data: session, status } = useSession();

  const [userInfo, setUserInfo] = useState({
    name: "User",
    email: "user@cineartery.com",
    role: "Admin",
    accountType: "Agency",
  });

  // Sync NextAuth token → localStorage so ProfileSettings can use it
  // ProfileSettings uses localStorage.getItem('cineartery_auth_token')
  // but our auth is NextAuth JWT — we bridge them here
  useEffect(() => {
    if (status !== "authenticated" || !session) return;
    const token = (session as any).accessToken;
    if (token) {
      localStorage.setItem("cineartery_auth_token", token);
      console.log("✅ Auth token synced from session to localStorage");
    }
  }, [session, status]);

  useEffect(() => {
    const info = getUserInfo();
    setUserInfo(info);
  }, []);

  // Also populate userInfo from session directly so name shows correctly
  useEffect(() => {
    if (status !== "authenticated" || !session?.user) return;
    const user = session.user as any;
    const profile = (session as any).profile;
    setUserInfo({
      name: profile?.full_name || user.name || "User",
      email: profile?.email || user.email || "user@cineartery.com",
      role: user.role || "Agency",
      accountType: user.role || "Agency",
    });
  }, [session, status]);

  const handleProfileComplete = async () => {
    // Priority 1: ?next= param
    if (nextRoute) {
      console.log("✅ settings → ?next=", nextRoute);
      window.location.href = nextRoute;
      return;
    }

    // Priority 2: Fetch real services from API
    try {
      const token =
        (session as any)?.accessToken ||
        localStorage.getItem("cineartery_auth_token");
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

    // Priority 3: Fallback
    console.warn("⚠️ settings → fallback /marketing/newspaper");
    window.location.href = "/marketing/newspaper";
  };

  // Wait for session before rendering so token is synced before ProfileSettings mounts
  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-zinc-900" />
      </div>
    );
  }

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