// app/settings/page.tsx

"use client";

import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
import ProfileSettings from "@/components/workspace/settings/ProfileSettings";
import { getUserInfo } from "@/lib/utils/getUserInfo";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation"
export default function SettingsPage() {
  const [userInfo, setUserInfo] = useState({
    name: 'User',
    email: 'user@cineartery.com',
    role: 'Admin',
    accountType: 'Agency',
  });

  useEffect(() => {
    const info = getUserInfo();
    setUserInfo(info);
  }, []);
const handleProfileComplete = () => {
  window.location.href = "/workspace/newspaper";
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
            isInitialSetup={useSearchParams().get('initial') === 'true'}
  onComplete={handleProfileComplete}
          />
        </div>
      </main>
    </>
  );
}