// app/(agency)/marketing/social-media/page.tsx

"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
import { SocialMediaSidebar } from "@/components/workspace/social-media/SocialMediaSidebar";
import { InfluencerProfileHeader } from "@/components/workspace/social-media/InfluencerProfileHeader";
import { PlatformPerformanceGrid } from "@/components/workspace/social-media/PlatformPerformanceGrid";
import { PackageManagementSection } from "@/components/workspace/social-media/PackageManagementSection";
import { EditProfileSheet } from "@/components/workspace/social-media/EditProfileSheet";
import { EmptyProfileState } from "@/components/workspace/social-media/EmptyProfileState";
import { getUserInfo } from "@/lib/utils/getUserInfo";
import {
  getAgencyProfile,
  AgencyProfile,
  getAllLanguages,
  getCities,
  getAvailableSocialMedia,
  getUserPlatforms,
  Language,
  City,
  SocialMediaType,
  UserPlatform,
} from "@/lib/api/socialMediaProfile";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";

export default function SocialMediaPage() {
  const { data: session } = useSession();

  const [profile, setProfile] = useState<AgencyProfile | null>(null);
  const [userPlatforms, setUserPlatforms] = useState<UserPlatform[]>([]);
  const [languages, setLanguages] = useState<Language[]>([]);
  const [cities, setCities] = useState<City[]>([]);
  const [availableSocialMedia, setAvailableSocialMedia] = useState<
    SocialMediaType[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [userInfo, setUserInfo] = useState({
    name: "User",
    email: "",
    role: "",
    accountType: "",
  });

  const loadAll = useCallback(async () => {
    try {
      setIsLoading(true);
      const [prof, plats, langs, citiesData, socialMedia] = await Promise.all([
        getAgencyProfile(),
        getUserPlatforms(),
        getAllLanguages(),
        getCities(),
        getAvailableSocialMedia(),
      ]);
      setProfile(prof);
      setUserPlatforms(plats);
      setLanguages(langs);
      setCities(citiesData);
      setAvailableSocialMedia(socialMedia);
    } catch (e) {
      console.error("Failed to load social media data:", e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
    setUserInfo(getUserInfo());
  }, [loadAll]);

  const hasProfile = profile && (profile.description || profile.youtube_category || profile.platforms?.length > 0);

  if (isLoading) {
    return (
      <>
        <AgencyTopBar
          userName={userInfo.name}
          userEmail={userInfo.email}
          userRole={userInfo.role}
          accountType={userInfo.accountType}
        />
        <main className="flex-1 overflow-y-auto pt-16 bg-[#F8F9FC]">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#4880FF]" />
              <p className="text-sm text-slate-500 font-medium">Loading your workspace...</p>
            </div>
          </div>
        </main>
      </>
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
      <main className="flex-1 overflow-y-auto pt-16 bg-[#F8F9FC]">
        <div className="max-w-7xl mx-auto px-6 py-6 space-y-6">
          {!hasProfile ? (
            <EmptyProfileState onSetup={() => setIsEditOpen(true)} />
          ) : (
            <Tabs defaultValue="packages" className="space-y-0">
              {/* Profile Header Card with Tabs */}
              <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm overflow-hidden">
                <div className="p-6 pb-0">
                  <InfluencerProfileHeader
                    profile={profile!}
                    userPlatforms={userPlatforms}
                    onEdit={() => setIsEditOpen(true)}
                  />
                </div>
                <Separator className="mt-4" />
                <div className="px-6">
                  <TabsList className="w-full justify-start h-auto p-0 bg-transparent gap-8 rounded-none border-0">
                    <TabsTrigger
                      value="packages"
                      className="rounded-none border-0 border-b-2 border-transparent px-1 py-3 text-sm font-bold text-slate-500 ring-offset-0 focus-visible:ring-0 data-[state=active]:border-[#4880FF] data-[state=active]:text-[#4880FF] data-[state=active]:bg-transparent data-[state=active]:shadow-none -mb-[1px]"
                    >
                      Services & Packages
                    </TabsTrigger>
                    <TabsTrigger
                      value="overview"
                      className="rounded-none border-0 border-b-2 border-transparent px-1 py-3 text-sm font-bold text-slate-500 ring-offset-0 focus-visible:ring-0 data-[state=active]:border-[#4880FF] data-[state=active]:text-[#4880FF] data-[state=active]:bg-transparent data-[state=active]:shadow-none -mb-[1px]"
                    >
                      Overview
                    </TabsTrigger>
                  </TabsList>
                </div>
              </div>

              {/* Tab Content */}
              <TabsContent value="packages" className="mt-6 focus-visible:outline-none">
                <PackageManagementSection />
              </TabsContent>

              <TabsContent value="overview" className="mt-6 focus-visible:outline-none space-y-6">
                <PlatformPerformanceGrid
                  userPlatforms={userPlatforms}
                  availableSocialMedia={availableSocialMedia}
                  onRefresh={loadAll}
                />
              </TabsContent>
            </Tabs>
          )}
        </div>
      </main>

      <EditProfileSheet
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        profile={profile}
        userPlatforms={userPlatforms}
        languages={languages}
        cities={cities}
        availableSocialMedia={availableSocialMedia}
        onSaved={loadAll}
      />
    </>
  );
}