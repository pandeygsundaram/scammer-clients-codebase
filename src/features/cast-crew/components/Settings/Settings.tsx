"use client";

import { useState } from "react";
import { notFound, useSearchParams } from "next/navigation";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Temporarily hidden settings tabs - kept in code, hidden from the bar, and
// 404 on direct ?tab= access. Remove an id here to re-enable it.
const HIDDEN_SETTINGS_TABS = ["notifications", "team"];
import { Button } from "@/components/ui/button";
import { Save, Loader2 } from "lucide-react";
import { CrewProject } from "./settings/ProjectFilmography";
import { PaymentDetailsTab } from "./settings/PaymentDetailsTab";
import { Notifications } from "./settings/Notifications";
// Billing + Help + My Project reuse the agency (Rental / Marketing) settings
// tabs so the experience is identical across account types.
import BillingTab from "@/components/workspace/settings/tabs/BillingTab";
import HelpTab from "@/components/workspace/settings/tabs/HelpTab";
import MyProjectTab from "@/components/workspace/settings/tabs/MyProjectTab";
import SecurityTab from "@/components/workspace/settings/tabs/SecurityTab";
import { CastProfile } from "./settings/CastProfile";
import { CrewProfile } from "./settings/CrewProfile";
import { ApiUserAccountResponse } from "@/features/cast-crew/types/apiProfile";
import apiClient from "@/lib/api-client";
import { useCastCrewStore } from "@/store/useCastCrewStore";
import { useQuery } from "@tanstack/react-query";
export function Settings() {
  // Direct URL access to a hidden tab (?tab=notifications) returns 404.
  const searchParams = useSearchParams();
  const requestedTab = searchParams.get("tab");
  if (requestedTab && HIDDEN_SETTINGS_TABS.includes(requestedTab)) {
    notFound();
  }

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
      // Backend returns the user type as "CAST" / "CRWE" (uppercase) — the
      // TS annotation on `ApiUserAccountResponse` claims lowercase but
      // doesn't reflect runtime reality, so we normalise here. Default to
      // "cast" for any unrecognised value rather than silently bucketing
      // the user as crew.
      const rawType = String((data as any).user_type ?? "").toLowerCase();
      setProfileType(rawType === "crew" ? "crew" : "cast");
      setProfile(data);
      return data;
    },
    enabled: !initialProfile,
  });

  // Populates `projects` for the profile tabs. The My Project tab now uses the
  // shared MyProjectTab, which fetches its own filmography.
  useQuery({
    queryKey: ["filmography"],
    queryFn: async () => {
      const { data: res } = await apiClient.get<any>("/accounts/filmography/");
      const mapped = res.results.map((item: any) => ({
        id: item.id,
        title: item.project_title,
        role: item.character_name,
        // Capture both UUID and name. BE expects the UUID on POST/PATCH;
        // we use the name only for display / client-side grouping.
        projectType: item.category?.name ?? "",
        projectTypeId: item.category?.id ?? "",
        roleCategory: item.role_category?.name ?? "",
        roleCategoryId: item.role_category?.id ?? "",
        // Crew uses Department; cast uses Category (role_category above).
        department: item.department?.name ?? "",
        departmentId: item.department?.id ?? "",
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
    <div className="space-y-4 w-full py-2 bg-zinc-50/50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-zinc-200 shadow-sm rounded-2xl px-5 py-4">
        <div className="min-w-0">
          <h2 className="text-lg sm:text-xl font-bold text-zinc-900 tracking-tight">
            Settings &amp; Profile
          </h2>
          <p className="text-zinc-500 text-xs sm:text-sm font-medium mt-0.5 leading-snug max-w-2xl">
            Manage your professional profile, payment details, and account
            preferences
          </p>
        </div>

        <Button
          onClick={() => saveConfig.fn?.()}
          disabled={!saveConfig.fn || saveConfig.isLoading}
          className="h-10 px-6 bg-[#2D6BE3] hover:bg-[#245AC4] text-white font-semibold rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 w-full sm:w-auto sm:min-w-[140px]"
        >
          {saveConfig.isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          <span>{saveConfig.isLoading ? "Saving..." : "Save Changes"}</span>
        </Button>
      </div>

      {/* Settings Tabs — tab row sits inside a white card (matches the
          header card); active item uses a blue bottom-line only. */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-6">
        <div className="bg-white border border-zinc-200 shadow-sm rounded-xl px-4 sm:px-6">
          <TabsList className="w-full overflow-x-auto bg-transparent h-auto p-0 flex rounded-none scrollbar-hide">
            {[
              { id: "profile", label: "Profile" },
              { id: "payment", label: "Payment info" },
              { id: "projects", label: "My Project" },
              { id: "billing", label: "Billing" },
              { id: "account-security", label: "Security" },
              // Notifications temporarily hidden - re-enable by restoring this row.
              // { id: "notifications", label: "Notifications" },
              { id: "help", label: "Help & Support" },
            ].map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                // Bottom-line only: a 2px bottom border that turns blue when
                // active. `py-4` gives the row its height inside the card so
                // the underline sits at the card's inner bottom edge.
                className="flex-1 justify-center !rounded-none border-0 !border-b-2 border-transparent bg-transparent px-3 py-4 font-semibold text-xs sm:text-sm text-zinc-500 hover:text-zinc-900 transition-colors shadow-none whitespace-nowrap data-[state=active]:border-[#2D6BE3] data-[state=active]:text-[#2D6BE3] data-[state=active]:bg-transparent data-[state=active]:shadow-none"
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
            {/* Reuse the agency-style list view so My Project is identical
                across account types. The bespoke cast/crew grid tabs
                (CastFilmographyTab / CrewProjectsTab) are kept in the codebase
                but no longer mounted here. */}
            <MyProjectTab variant={profileType} />
          </TabsContent>

          <TabsContent value="payment" className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Cast and Crew share the same payment-details fields, so
                both user types route to the same component. The legacy
                PaymentDetails (2,265 lines) is left in the codebase
                until we confirm nothing else imports it. */}
            <PaymentDetailsTab onRegisterSave={setSaveConfig} />
          </TabsContent>

          {/* Billing reuses the same tab the Rental / Marketing agency
              settings use, so the billing experience is identical. */}
          <TabsContent value="billing" className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <BillingTab />
          </TabsContent>

          <TabsContent value="account-security" className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Reuse the shared Security tab so the experience (contact
                verification, active sessions, deactivate/delete) is identical
                across account types. */}
            <SecurityTab />
          </TabsContent>

          <TabsContent value="notifications" className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <Notifications />
          </TabsContent>

          {/* Help & Support — same component as the agency settings. */}
          <TabsContent value="help" className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
            <HelpTab />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}

