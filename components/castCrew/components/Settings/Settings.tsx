import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { Button } from "../ui/button";
import { Search, Save } from "lucide-react";
import { EditProfile } from "./settings/EditProfile";
import { AccountSecurity } from "./settings/AccountSecurity";
import { Notifications } from "./settings/Notifications";
import { Billing } from "./settings/Billing";
import { Privacy } from "./settings/Privacy";
import { Preferences } from "./settings/Preferences";
import { Integrations } from "./settings/Integrations";
import { Help } from "./settings/Help";

export function Settings() {
  const [activeTab, setActiveTab] = useState("edit-profile");

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2
            className="text-[#111827] mb-2"
            style={{
              fontFamily: "Poppins, sans-serif",
              fontWeight: 600,
              fontSize: "24px",
            }}
          >
            Settings
          </h2>
          <p
            className="text-[#6B7280]"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Manage your account, preferences, and profile visibility
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button className="w-10 h-10 flex items-center justify-center rounded-lg border border-[#E5E7EB] text-[#6B7280] hover:bg-[#F9FAFB] transition-colors">
            <Search className="w-5 h-5" />
          </button>
          <Button
            className="bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-lg px-6"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        </div>
      </div>

      {/* Settings Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        {/* Tabs Navigation */}
        <TabsList className="w-full justify-start bg-transparent border-b border-[#E5E7EB] rounded-none h-auto p-0 mb-8">
          <TabsTrigger
            value="edit-profile"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#2563EB] data-[state=active]:bg-transparent data-[state=active]:text-[#2563EB] text-[#6B7280] pb-3 px-4"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
          >
            Edit Profile
          </TabsTrigger>
          <TabsTrigger
            value="account-security"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#2563EB] data-[state=active]:bg-transparent data-[state=active]:text-[#2563EB] text-[#6B7280] pb-3 px-4"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
          >
            Account & Security
          </TabsTrigger>
          <TabsTrigger
            value="notifications"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#2563EB] data-[state=active]:bg-transparent data-[state=active]:text-[#2563EB] text-[#6B7280] pb-3 px-4"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
          >
            Notifications
          </TabsTrigger>
          <TabsTrigger
            value="billing"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#2563EB] data-[state=active]:bg-transparent data-[state=active]:text-[#2563EB] text-[#6B7280] pb-3 px-4"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
          >
            Billing
          </TabsTrigger>
          <TabsTrigger
            value="privacy"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#2563EB] data-[state=active]:bg-transparent data-[state=active]:text-[#2563EB] text-[#6B7280] pb-3 px-4"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
          >
            Privacy
          </TabsTrigger>
          <TabsTrigger
            value="preferences"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#2563EB] data-[state=active]:bg-transparent data-[state=active]:text-[#2563EB] text-[#6B7280] pb-3 px-4"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
          >
            Preferences
          </TabsTrigger>
          <TabsTrigger
            value="integrations"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#2563EB] data-[state=active]:bg-transparent data-[state=active]:text-[#2563EB] text-[#6B7280] pb-3 px-4"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
          >
            Integrations
          </TabsTrigger>
          <TabsTrigger
            value="help"
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#2563EB] data-[state=active]:bg-transparent data-[state=active]:text-[#2563EB] text-[#6B7280] pb-3 px-4"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
          >
            Help
          </TabsTrigger>
        </TabsList>

        {/* Tab Content */}
        <TabsContent value="edit-profile" className="mt-0">
          <EditProfile />
        </TabsContent>

        <TabsContent value="account-security" className="mt-0">
          <AccountSecurity />
        </TabsContent>

        <TabsContent value="notifications" className="mt-0">
          <Notifications />
        </TabsContent>

        <TabsContent value="billing" className="mt-0">
          <Billing />
        </TabsContent>

        <TabsContent value="privacy" className="mt-0">
          <Privacy />
        </TabsContent>

        <TabsContent value="preferences" className="mt-0">
          <Preferences />
        </TabsContent>

        <TabsContent value="integrations" className="mt-0">
          <Integrations />
        </TabsContent>

        <TabsContent value="help" className="mt-0">
          <Help />
        </TabsContent>
      </Tabs>
    </div>
  );
}
