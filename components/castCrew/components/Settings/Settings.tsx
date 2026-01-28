import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Search, Save, User, Users } from "lucide-react";
import { CastProfileEnhanced } from "./settings/CastProfileEnhanced";
import { CrewProfileEnhanced } from "./settings/CrewProfileEnhanced";
import { CastCredits } from "./settings/CastCredits";
import { CrewProjects } from "./settings/CrewProjects";
import { AccountSecurity } from "./settings/AccountSecurity";
import { Notifications } from "./settings/Notifications";
import { PaymentDetailsEnhanced } from "./settings/PaymentDetailsEnhanced";
import { Privacy } from "./settings/Privacy";
import { Preferences } from "./settings/Preferences";

export function Settings() {
  const [activeTab, setActiveTab] = useState("profile");
  const [profileType, setProfileType] = useState<"cast" | "crew">("crew");

  return (
    <div className="space-y-8 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 bg-zinc-50/50 min-h-screen">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 bg-white border border-zinc-200 shadow-sm rounded-2xl p-6">
        <div>
          <h2 className="text-2xl font-bold text-zinc-900 tracking-tight">
            Settings & Profile
          </h2>
          <p className="text-zinc-500 text-sm font-medium mt-0.5">
            Manage your professional profile, payment details, and account
            preferences
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-[#007FFF] transition-colors pointer-events-none" />
            <input
              type="text"
              placeholder="Search settings..."
              className="h-10 w-[240px] pl-9 pr-4 bg-white border border-zinc-200 rounded-xl text-sm shadow-sm outline-none transition-all placeholder:text-zinc-400 hover:border-zinc-300 focus:border-[#007FFF] focus:ring-4 focus:ring-[#007FFF]/10 text-zinc-700"
            />
          </div>
          <Button className="bg-[#007FFF] hover:bg-[#0066CC] text-white rounded-xl px-6 h-10 font-semibold shadow-sm hover:shadow transition-all duration-200">
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      {/* Profile Type Selector */}
      {/* <Card className="border border-zinc-200 rounded-2xl shadow-sm bg-white overflow-hidden">
        <div className="p-6 sm:p-8">
          <h3 className="text-zinc-900 font-semibold text-xs uppercase tracking-widest mb-4">
            Profile Type
          </h3>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => setProfileType("cast")}
              className={`flex-1 flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-semibold text-sm transition-all border ${
                profileType === "cast"
                  ? "bg-[#007FFF] text-white border-[#007FFF] shadow-md ring-4 ring-[#007FFF]/10"
                  : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50"
              }`}
            >
              <User className="w-5 h-5" />
              Cast / Actor Profile
            </button>
            <button
              onClick={() => setProfileType("crew")}
              className={`flex-1 flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-semibold text-sm transition-all border ${
                profileType === "crew"
                  ? "bg-[#007FFF] text-white border-[#007FFF] shadow-md ring-4 ring-[#007FFF]/10"
                  : "bg-white text-zinc-600 border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50"
              }`}
            >
              <Users className="w-5 h-5" />
              Crew / Technician Profile
            </button>
          </div>
          <p className="text-zinc-500 text-sm mt-4">
            Select your primary role. You can create and maintain both profile
            types separately.
          </p>
        </div>
      </Card> */}

      {/* Settings Tabs */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="w-full space-y-8"
      >
        {/* Tabs Navigation */}
        <div className="bg-white border border-zinc-200 rounded-lg shadow-sm mb-6">
          <TabsList className="w-full justify-start overflow-x-auto bg-transparent px-6 py-1 h-auto space-x-8 scrollbar-hide">
            {[
              { id: "profile", label: "Professional Profile" },
              {
                id: "projects",
                label: profileType === "cast" ? "Filmography" : "Projects",
              },
              { id: "payment", label: "Payment Details" },
              { id: "account-security", label: "Account & Security" },
              { id: "notifications", label: "Notifications" },
              { id: "privacy", label: "Privacy" },
              { id: "preferences", label: "Preferences" },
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

        {/* Tab Content */}
        <div className="min-h-125">
          <TabsContent
            value="profile"
            className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            {profileType === "cast" ? (
              <CastProfileEnhanced />
            ) : (
              <CrewProfileEnhanced />
            )}
          </TabsContent>

          <TabsContent
            value="projects"
            className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            {profileType === "cast" ? <CastCredits /> : <CrewProjects />}
          </TabsContent>

          <TabsContent
            value="payment"
            className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            <PaymentDetailsEnhanced />
          </TabsContent>

          <TabsContent
            value="account-security"
            className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            <AccountSecurity />
          </TabsContent>

          <TabsContent
            value="notifications"
            className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            <Notifications />
          </TabsContent>

          <TabsContent
            value="privacy"
            className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            <Privacy />
          </TabsContent>

          <TabsContent
            value="preferences"
            className="mt-0 animate-in fade-in slide-in-from-bottom-2 duration-300"
          >
            <Preferences />
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
