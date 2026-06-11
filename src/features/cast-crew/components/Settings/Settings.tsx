"use client";

import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Save, Loader2, Search, User, Users } from "lucide-react";
import { CrewProject, CrewProjects } from "./settings/ProjectFilmography";
import { CrewProjectsTab } from "./settings/CrewProjectsTab";
import { CastFilmographyTab } from "./settings/CastFilmographyTab";
import { PaymentDetailsTab } from "./settings/PaymentDetailsTab";
import { AccountSecurity } from "./settings/AccountSecurity";
import { Notifications } from "./settings/Notifications";
import { CastProfile } from "./settings/CastProfile";
import { CrewProfile } from "./settings/CrewProfile";
import { ApiUserAccountResponse } from "@/features/cast-crew/types/apiProfile";
import apiClient from "@/lib/api-client";
import { api } from "@/lib/api/client";
import { useCastCrewStore } from "@/store/useCastCrewStore";
import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";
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
  // Search input on the top-right of the header. Visual-only placeholder
  // until we have a settings-search index (no consumer to filter today).
  const [searchQuery, setSearchQuery] = useState("");
  // Tracks the type tile while the PATCH is in flight so the UI feels
  // immediate but we can roll back on failure.
  const [isSwitchingType, setIsSwitchingType] = useState(false);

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

  const { refetch: fetchProjects } = useQuery({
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

  // ── User type switcher ──────────────────────────────────────────────
  // PATCHes /accounts/user-account/ with the new user_type and refetches
  // the profile so the appropriate Cast/Crew sub-form receives the
  // freshly-shaped initialProfile. Optimistically updates the UI; rolls
  // back on failure so the tile selection stays truthful.
  const switchProfileType = async (next: "cast" | "crew") => {
    if (next === profileType || isSwitchingType) return;
    const previous = profileType;
    setProfileType(next);
    setIsSwitchingType(true);
    try {
      const fd = new FormData();
      fd.append("user_type", next);
      await api.uploadPatch("/accounts/user-account/", fd);

      // Pull the fresh server response so the child form hydrates from
      // the correct shape (cast vs crew has different required fields).
      const { data } = await apiClient.get<ApiUserAccountResponse>(
        "/accounts/user-account/",
      );
      setInitialProfile(data);
      setProfile(data);
      toast.success(
        next === "cast"
          ? "Switched to Cast / Actor profile"
          : "Switched to Crew / Technician profile",
      );
    } catch (err: any) {
      setProfileType(previous);
      console.error("user_type switch failed", err);
      toast.error(err?.message || "Couldn't switch profile type. Try again.");
    } finally {
      setIsSwitchingType(false);
    }
  };

  return (
    <div className="space-y-6 w-full py-2 bg-zinc-50/50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-white border border-zinc-200 shadow-sm rounded-2xl p-4 sm:p-6 lg:p-8">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 tracking-tight">
            Settings &amp; Profile
          </h2>
          <p className="text-zinc-500 text-xs sm:text-sm font-medium mt-1 leading-relaxed max-w-2xl">
            Manage your professional profile, payment details, and account
            preferences
          </p>
        </div>

        <div className="flex items-center gap-3 w-full lg:w-auto">
          {/* Search — visual-only placeholder until a settings-search
              index exists. State is wired for when a consumer needs it. */}
          <div className="relative flex-1 lg:flex-none lg:w-72">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search settings..."
              className="w-full h-11 pl-9 pr-3 rounded-full border border-zinc-200 bg-white text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#007FFF]/20 focus:border-[#007FFF]"
            />
          </div>

          <Button
            onClick={() => saveConfig.fn?.()}
            disabled={!saveConfig.fn || saveConfig.isLoading}
            className="h-11 sm:h-12 px-6 bg-[#2D6BE3] hover:bg-[#245AC4] text-white font-semibold rounded-xl shadow-md transition-all active:scale-95 flex items-center justify-center gap-2 min-w-[140px]"
          >
            {saveConfig.isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{saveConfig.isLoading ? "Saving..." : "Save Changes"}</span>
          </Button>
        </div>
      </div>

      {/* Profile Type selector */}
      <Card className="bg-white border border-zinc-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-5">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500 mb-3">
            Profile Type
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => switchProfileType("cast")}
              disabled={isSwitchingType}
              aria-pressed={profileType === "cast"}
              className={cn(
                "flex items-center justify-center gap-2.5 h-14 rounded-xl border transition-all font-semibold text-sm",
                profileType === "cast"
                  ? "bg-[#2D6BE3] border-[#2D6BE3] text-white shadow-sm"
                  : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50",
                isSwitchingType && "opacity-70 cursor-wait",
              )}
            >
              <User className="w-4 h-4" />
              Cast / Actor Profile
            </button>
            <button
              type="button"
              onClick={() => switchProfileType("crew")}
              disabled={isSwitchingType}
              aria-pressed={profileType === "crew"}
              className={cn(
                "flex items-center justify-center gap-2.5 h-14 rounded-xl border transition-all font-semibold text-sm",
                profileType === "crew"
                  ? "bg-[#2D6BE3] border-[#2D6BE3] text-white shadow-sm"
                  : "bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50",
                isSwitchingType && "opacity-70 cursor-wait",
              )}
            >
              <Users className="w-4 h-4" />
              Crew / Technician Profile
            </button>
          </div>
          <p className="text-xs text-zinc-500 mt-3">
            Select your primary role. You can create and maintain both profile
            types separately.
          </p>
        </div>
      </Card>

      {/* Settings Tabs — active tab gets a boxed blue border + tinted
          background per the design (was a bottom-underline before). */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-6">
        <div className="bg-white border border-zinc-200 rounded-xl shadow-sm overflow-hidden">
          <TabsList className="w-full justify-start overflow-x-auto bg-transparent h-auto p-2 flex gap-2 scrollbar-hide">
            {[
              { id: "profile", label: "Professional Profile" },
              {
                id: "projects",
                // Cast users see "Filmography" (matches the credits grid
                // UI), crew users see "Projects" (matches the work
                // experience cards).
                label: profileType === "crew" ? "Projects" : "Filmography",
              },
              { id: "payment", label: "Payment Details" },
              { id: "account-security", label: "Account & Security" },
              { id: "notifications", label: "Notifications" },
            ].map((tab) => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                // Sharp corners + thicker bottom border per the design.
                // `!rounded-none` and `!border-b-[3px]` use the `!`
                // modifier so they beat shadcn's base `rounded-xl`
                // regardless of how twMerge orders the variants.
                className="!rounded-none border border-transparent !border-b-[3px] bg-transparent px-4 py-2.5 font-semibold text-xs sm:text-sm text-zinc-500 hover:text-zinc-900 hover:bg-zinc-50 transition-all shadow-none whitespace-nowrap data-[state=active]:border-[#2D6BE3] data-[state=active]:text-[#2D6BE3] data-[state=active]:bg-white data-[state=active]:shadow-none"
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
            {profileType === "crew" ? (
              <CrewProjectsTab
                projects={projects}
                setProjects={setProjects}
                fetchProjects={fetchProjects}
              />
            ) : (
              <CastFilmographyTab
                projects={projects}
                setProjects={setProjects}
                fetchProjects={fetchProjects}
              />
            )}
          </TabsContent>

          <TabsContent value="payment" className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300">
            {/* Cast and Crew share the same payment-details fields, so
                both user types route to the same component. The legacy
                PaymentDetails (2,265 lines) is left in the codebase
                until we confirm nothing else imports it. */}
            <PaymentDetailsTab onRegisterSave={setSaveConfig} />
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

