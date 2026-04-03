// app/(agency)/marketing/social-media/page.tsx

"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import { AgencyTopBar } from "@/components/workspace/layout/AgencyTopBar";
import { EditProfileSheet } from "@/components/workspace/social-media/EditProfileSheet";
import { PackageManagementSection } from "@/components/workspace/social-media/PackageManagementSection";
import { useResolvedUser } from "@/hooks/useResolvedUser";
import {
  getAgencyProfile, AgencyProfile, getAllLanguages, getCities,
  getAvailableSocialMedia, getUserPlatforms, Language, City, SocialMediaType, UserPlatform,
} from "@/lib/api/socialMediaProfile";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Loader2, FileText, Settings, MapPin, Clock, Youtube,
  Instagram, CheckCircle, Globe, BarChart3, Pencil,
} from "lucide-react";

function getPlatformStyle(name: string) {
  const n = (name || "").toLowerCase();
  if (n === "youtube")   return { bg: "bg-red-50",   icon: <Youtube   className="w-4 h-4 text-red-600"   /> };
  if (n === "instagram") return { bg: "bg-pink-50",  icon: <Instagram className="w-4 h-4 text-pink-600"  /> };
  return                        { bg: "bg-slate-50", icon: <Globe     className="w-4 h-4 text-slate-500" /> };
}

export default function SocialMediaPage() {
  const { data: session, status } = useSession();
  const { name, email, role } = useResolvedUser();

  const [profile, setProfile]                         = useState<AgencyProfile | null>(null);
  const [userPlatforms, setUserPlatforms]             = useState<UserPlatform[]>([]);
  const [languages, setLanguages]                     = useState<Language[]>([]);
  const [cities, setCities]                           = useState<City[]>([]);
  const [availableSocialMedia, setAvailableSocialMedia] = useState<SocialMediaType[]>([]);
  const [isLoading, setIsLoading]                     = useState(true);
  const [isEditOpen, setIsEditOpen]                   = useState(false);

  useEffect(() => {
    if (status !== "authenticated" || !session) return;
    const token = (session as any).accessToken;
    if (token) localStorage.setItem("cineartery_auth_token", token);
  }, [session, status]);

  const loadAll = useCallback(async () => {
    try {
      setIsLoading(true);
      const [prof, plats, langs, citiesData, socialMedia] = await Promise.all([
        getAgencyProfile(), getUserPlatforms(), getAllLanguages(), getCities(), getAvailableSocialMedia(),
      ]);
      setProfile(prof); setUserPlatforms(plats); setLanguages(langs);
      setCities(citiesData); setAvailableSocialMedia(socialMedia);
    } catch (e) { console.error("Failed to load:", e); }
    finally { setIsLoading(false); }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const hasProfile = profile && (profile.description || profile.youtube_category || (profile.platforms?.length ?? 0) > 0);

  if (isLoading) {
    return (
      <>
        <AgencyTopBar userName={name} userEmail={email} userRole={role} accountType={role} />
        <main className="flex-1 overflow-y-auto pt-16 bg-[#F8F9FC]">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="flex flex-col items-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-[#4880FF]" />
              <p className="text-sm text-slate-500 font-medium">Loading workspace...</p>
            </div>
          </div>
        </main>
      </>
    );
  }

  if (!hasProfile) {
    return (
      <div className="flex flex-col min-h-screen">
        <AgencyTopBar userName={name} userEmail={email} userRole={role} accountType={role} />
        <main className="flex-1 overflow-y-auto pt-16 bg-[#F8F9FC]">
          <div className="p-4 md:p-6 max-w-5xl mx-auto space-y-6 pb-12">
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-5 text-center md:text-left">
                <div className="w-16 h-16 shrink-0 rounded-2xl bg-[#EFF1FE] flex items-center justify-center border border-blue-100">
                  <FileText className="w-8 h-8 text-[#4880FF]" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-xl font-bold text-slate-900">Welcome to your Workspace</h2>
                  <p className="text-sm text-slate-500 max-w-xl leading-relaxed">
                    Your digital newsroom is ready. To get started, please set up your publication profile, including circulation metrics and regional settings.
                  </p>
                </div>
              </div>
              <Button onClick={() => setIsEditOpen(true)}
                className="bg-[#4880FF] hover:bg-[#3b6ed6] text-white px-6 py-2.5 h-auto rounded-lg font-semibold shadow-md shadow-blue-500/20 whitespace-nowrap">
                <Settings className="w-4 h-4 mr-2" /> Setup Publication
              </Button>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="bg-white rounded-2xl border border-slate-200/60 shadow-sm min-h-[500px] flex flex-col items-center justify-center p-12 text-center relative">
              <div className="max-w-md mx-auto space-y-6 flex flex-col items-center">
                <div className="w-24 h-24 rounded-full bg-[#EFF1FE] flex items-center justify-center mb-2 border-4 border-white shadow-sm">
                  <FileText className="w-10 h-10 text-[#4880FF]" />
                </div>
                <div className="space-y-3">
                  <h3 className="text-2xl font-bold text-slate-900">Publication Setup Required</h3>
                  <p className="text-slate-500 leading-relaxed">
                    To begin managing your inventory and ads, please configure your publication details first.
                  </p>
                </div>
                <Button onClick={() => setIsEditOpen(true)}
                  className="bg-[#4880FF] hover:bg-[#3b6ed6] text-white px-8 py-6 h-auto rounded-xl font-bold shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-0.5 transition-all text-base mt-4">
                  <Settings className="w-5 h-5 mr-2.5" /> Start Configuration
                </Button>
              </div>
            </motion.div>
          </div>
        </main>
        <EditProfileSheet open={isEditOpen} onClose={() => setIsEditOpen(false)} profile={profile}
          userPlatforms={userPlatforms} languages={languages} cities={cities}
          availableSocialMedia={availableSocialMedia} onSaved={loadAll} />
      </div>
    );
  }

  return (
    <>
      <AgencyTopBar userName={name} userEmail={email} userRole={role} accountType={role} />
      <main className="flex-1 overflow-y-auto pt-16 bg-[#F8F9FC]">
        <div className="p-6 max-w-7xl mx-auto space-y-6 text-slate-900">
          <Tabs defaultValue="packages" className="space-y-8">

            {/* Profile header card */}
            <div className="bg-white rounded-3xl pt-6 px-6 pb-0 shadow-sm border border-slate-100 flex flex-col gap-0">
              <div className="flex flex-col md:flex-row gap-5 items-start">
                {/* Avatar */}
                <div className="relative shrink-0">
                  <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-white shadow-lg bg-gradient-to-br from-[#4880FF] to-[#7b6df0] flex items-center justify-center relative z-10">
                    {profile?.image
                      ? <img src={profile.image} alt={profile.name || ""} className="w-full h-full object-cover" />
                      : <span className="text-4xl font-bold text-white">{profile?.name ? profile.name.charAt(0).toUpperCase() : "?"}</span>}
                  </div>
                  <div className="absolute bottom-1 right-1 bg-blue-500 text-white p-0.5 rounded-full border-[2px] border-white z-20 shadow-sm">
                    <CheckCircle className="w-3.5 h-3.5 fill-white text-[#4880FF]" />
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1 space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <h1 className="text-2xl font-bold text-slate-900 tracking-tight">{profile?.name || "Channel Name"}</h1>
                      <Button variant="outline"
                        className="gap-1.5 text-[#4880FF] border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-sm h-8 px-2.5 text-xs font-semibold"
                        onClick={() => setIsEditOpen(true)}>
                        <Pencil className="w-3 h-3" /> Edit Profile
                      </Button>
                    </div>
                    {(profile?.youtube_category || profile?.meta_role) && (
                      <div className="flex gap-1.5 flex-wrap">
                        {profile?.meta_role && <span className="bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-md font-semibold text-[11px]">{profile.meta_role}</span>}
                        {profile?.youtube_category && <span className="bg-white border border-slate-200 text-slate-700 px-2.5 py-0.5 rounded-md font-semibold text-[11px]">{profile.youtube_category}</span>}
                      </div>
                    )}
                    <p className="text-slate-600 max-w-4xl leading-relaxed text-sm">{profile?.description || "No description provided"}</p>
                  </div>

                  {/* Metadata grid */}
                  <div className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 text-sm pt-0.5">
                    {profile?.response_time && (<>
                      <div className="flex items-center gap-1.5 text-slate-400 font-medium text-xs"><Clock className="w-3.5 h-3.5" />Response</div>
                      <div className="text-slate-900 text-xs">{profile.response_time}</div>
                    </>)}
                    {profile?.meta_role && (<>
                      <div className="flex items-center gap-1.5 text-slate-400 font-medium text-xs"><Instagram className="w-3.5 h-3.5" />Role</div>
                      <div className="text-slate-500 flex gap-2 text-xs">
                        {profile.meta_role.split(",").map((tag, i, arr) => (
                          <span key={tag}>{tag.trim()}{i < arr.length - 1 && <span className="text-slate-300 mx-2">|</span>}</span>
                        ))}
                      </div>
                    </>)}
                    {profile?.youtube_category && (<>
                      <div className="flex items-center gap-1.5 text-slate-400 font-medium text-xs"><Youtube className="w-3.5 h-3.5" />Categories</div>
                      <div className="text-slate-500 flex gap-2 text-xs">
                        {profile.youtube_category.split(",").map((tag, i, arr) => (
                          <span key={tag}>{tag.trim()}{i < arr.length - 1 && <span className="text-slate-300 mx-2">|</span>}</span>
                        ))}
                      </div>
                    </>)}
                    {profile?.language && profile.language.length > 0 && (<>
                      <div className="flex items-center gap-1.5 text-slate-400 font-medium text-xs"><Globe className="w-3.5 h-3.5" />Language</div>
                      <div className="flex gap-1.5 flex-wrap">
                        {profile.language.map((lang) => <span key={lang.id} className="text-slate-500 text-xs font-medium">{lang.name}</span>)}
                      </div>
                    </>)}
                    {profile?.coverage_city && profile.coverage_city.length > 0 && (<>
                      <div className="flex items-center gap-1.5 text-slate-400 font-medium text-xs"><MapPin className="w-3.5 h-3.5" />Coverage</div>
                      <div className="text-slate-500 text-xs">{profile.coverage_city.map((c) => c.name).join(", ")}</div>
                    </>)}
                  </div>
                </div>
              </div>

              <Separator className="mt-2 mb-1" />

              <TabsList className="w-full justify-start h-auto p-0 bg-transparent border-b border-slate-100 gap-8 rounded-none">
                <TabsTrigger value="packages"
                  className="rounded-none border-0 border-b-2 border-transparent px-1 py-2 text-lg font-bold text-slate-500 ring-offset-0 focus-visible:ring-0 data-[state=active]:border-b-[#4880FF] data-[state=active]:text-[#4880FF] data-[state=active]:bg-transparent data-[state=active]:shadow-none hover:text-slate-700 transition-all -mb-[1px]">
                  Services &amp; Packages
                </TabsTrigger>
                <TabsTrigger value="overview"
                  className="rounded-none border-0 border-b-2 border-transparent px-1 py-2 text-lg font-bold text-slate-500 ring-offset-0 focus-visible:ring-0 data-[state=active]:border-b-[#4880FF] data-[state=active]:text-[#4880FF] data-[state=active]:bg-transparent data-[state=active]:shadow-none hover:text-slate-700 transition-all -mb-[1px]">
                  Overview
                </TabsTrigger>
              </TabsList>
            </div>

            {/* Overview tab */}
            <TabsContent value="overview" className="space-y-6 focus-visible:outline-none">
              <div className="flex items-center gap-3 mb-4">
                <BarChart3 className="w-6 h-6 text-slate-400" />
                <h2 className="text-xl font-bold text-slate-900">Platform Performance</h2>
              </div>

              {userPlatforms.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                    <BarChart3 className="w-8 h-8 text-slate-300" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">No platforms yet</h3>
                  <p className="text-slate-500 text-sm mb-4">Add platforms in Edit Profile to showcase your reach.</p>
                  <Button onClick={() => setIsEditOpen(true)} variant="outline" className="gap-2 border-[#4880FF] text-[#4880FF] hover:bg-blue-50">
                    <Pencil className="w-4 h-4" /> Edit Profile to Add Platforms
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {userPlatforms.map((platform) => {
                    const style = getPlatformStyle(platform.socialmedia.name || "");
                    const extraFields = Object.entries(platform.extra_fields || {});
                    return (
                      <Card key={platform.id} className="p-3 border-none shadow-sm bg-white rounded-xl">
                        <div className="flex items-center justify-between border-b border-slate-50 pb-2 mb-2">
                          <div className="flex items-center gap-2">
                            <div className={`p-1.5 rounded-lg ${style.bg}`}>{style.icon}</div>
                            <div className="flex items-baseline gap-1.5">
                              <h3 className="text-sm font-bold text-slate-900">{platform.socialmedia.name}</h3>
                              {platform.profile_link && <p className="text-[10px] text-slate-500 font-medium">{platform.profile_link}</p>}
                            </div>
                          </div>
                          {platform.total_views && (
                            <div className="flex items-center gap-2">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Views</p>
                              <p className="text-sm font-bold text-slate-900">{platform.total_views}</p>
                            </div>
                          )}
                        </div>
                        {extraFields.length > 0 ? (
                          <div className="grid grid-cols-2 gap-2">
                            {extraFields.map(([key, value]) => (
                              <div key={key} className="px-2 py-1.5 bg-slate-50 rounded-lg border border-slate-100 flex items-center justify-between hover:bg-slate-100 transition-colors">
                                <span className="text-[10px] font-medium text-slate-500">{key}</span>
                                <span className="text-xs font-bold text-slate-900">{String(value)}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="h-10 flex items-center justify-center text-slate-400 text-[10px] bg-slate-50 rounded-lg border-2 border-dashed border-slate-200">
                            No stats — edit profile to add
                          </div>
                        )}
                      </Card>
                    );
                  })}
                </div>
              )}
            </TabsContent>

            {/* Packages tab */}
            <TabsContent value="packages" className="mt-2 focus-visible:outline-none">
              <PackageManagementSection />
            </TabsContent>

          </Tabs>
        </div>
      </main>

      <EditProfileSheet open={isEditOpen} onClose={() => setIsEditOpen(false)} profile={profile}
        userPlatforms={userPlatforms} languages={languages} cities={cities}
        availableSocialMedia={availableSocialMedia} onSaved={loadAll} />
    </>
  );
}
