"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Save, Loader2 } from "lucide-react";
import { CrewProject, CrewProjects } from "./settings/ProjectFilmography";
import { AccountSecurity } from "./settings/AccountSecurity";
import { Notifications } from "./settings/Notifications";
import { CastProfile } from "./settings/CastProfile";
import { CrewProfile } from "./settings/CrewProfile";
import { PaymentDetails } from "./settings/PaymentDetails";
import { ApiUserAccountResponse } from "@/features/cast-crew/types/apiProfile";
import apiClient from "@/lib/api-client";
import { useCastCrewStore } from "@/store/useCastCrewStore";
import { useQuery } from "@tanstack/react-query";
import { Inter } from "next/font/google";

const inter = Inter({ subsets: ["latin"] });

export function Settings() {
  const [activeTab, setActiveTab] = useState("profile");
  const { profile, setProfile } = useCastCrewStore();
  const [profileType, setProfileType] = useState<"cast" | "crew">("cast");
  const [initialProfile, setInitialProfile] = useState<ApiUserAccountResponse | null>(null);
  const [projects, setProjects] = useState<CrewProject[]>([]);
  const [saveConfig, setSaveConfig] = useState<{
    fn: null | (() => Promise<void> | void);
    isLoading: boolean;
  }>({ fn: null, isLoading: false });

  // Queries
  const { isLoading: isLoadingProfile } = useQuery({
    queryKey: ["user-profile"],
    queryFn: async () => {
      const { data } = await apiClient.get<ApiUserAccountResponse>("/accounts/user-account/");
      setInitialProfile(data);
      setProfileType(data.user_type as "cast" | "crew");
      setProfile(data);
      return data;
    },
    enabled: !initialProfile,
  });

  const { refetch: fetchProjects } = useQuery({
    queryKey: ["filmography"],
    queryFn: async () => {
      const { data: res } = await apiClient.get<any>("/accounts/filmography/");
      const mapped = res.results.map((item: any) => ({
        id: item.id,
        title: item.project_title,
        role: item.character_name,
        projectType: item.category?.name ?? "",
        roleCategory: item.role_category?.name ?? "",
        month: item.month,
        year: String(item.year),
        productionHouse: item.production,
        platform: item.project_link,
        description: item.stats,
        status: typeof item.status === "string" ? item.status : (item.status?.name ?? ""),
        image: item.image,
      }));
      setProjects(mapped);
      return mapped;
    },
  });

  return (
    <div className={`space-y-6 ${inter.className} w-full py-2 bg-zinc-50/50 min-h-screen`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-white border border-zinc-200 shadow-sm rounded-2xl p-6">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 tracking-tight">Settings & Profile</h2>
          <p className="text-zinc-500 text-sm font-medium mt-0.5">
            Manage your professional profile, payment details, and account preferences
          </p>
        </div>
        <Button
          onClick={() => saveConfig.fn?.()}
          disabled={!saveConfig.fn || saveConfig.isLoading}
          className="h-11 bg-[#007FFF] hover:bg-[#0066CC] text-white font-semibold rounded-xl shadow-sm flex items-center gap-2"
        >
          {saveConfig.isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {saveConfig.isLoading ? "Saving..." : "Save Changes"}
        </Button>
      </div>

      {/* Settings Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-6">
        <div className="bg-white border border-zinc-200 rounded-sm shadow-sm mb-4">
          <TabsList className="w-full justify-start overflow-x-auto bg-transparent h-auto space-x-8 scrollbar-hide">
            {[
              { id: "profile", label: "Professional Profile" },
              { id: "projects", label: "Projects" },
              { id: "payment", label: "Payment Details" },
              { id: "account-security", label: "Account & Security" },
              { id: "notifications", label: "Notifications" },
            ].map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#007FFF] data-[state=active]:text-[#007FFF] data-[state=active]:bg-transparent text-zinc-500 hover:text-zinc-900 px-4 py-3 font-medium text-sm transition-all shadow-none"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <div className="min-h-150">
          <TabsContent value="profile" className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {profileType === "cast" ? (
              <CastProfile
                projects={projects}
                initialProfile={initialProfile}
                setInitialProfile={setInitialProfile}
                onRegisterSave={setSaveConfig}
              />
            ) : (
              <CrewProfile
                projects={projects}
                initialProfile={initialProfile}
                setInitialProfile={setInitialProfile}
                onRegisterSave={setSaveConfig}
              />
            )}
          </TabsContent>

          <TabsContent value="projects" className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <CrewProjects projects={projects} setProjects={setProjects} fetchProjects={fetchProjects} />
          </TabsContent>

          <TabsContent value="payment" className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <PaymentDetails onRegisterSave={setSaveConfig} />
          </TabsContent>

          <TabsContent value="account-security" className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <AccountSecurity />
          </TabsContent>

          <TabsContent value="notifications" className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Notifications />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

