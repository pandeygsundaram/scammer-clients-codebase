import { Card } from "../../ui/card";
import { Label } from "../../ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Button } from "../../ui/button";
import { Sun, Moon, Globe, Clock, LayoutDashboard } from "lucide-react";

export function Preferences() {
  return (
    <div className="max-w-3xl space-y-6">
      {/* Theme */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <Sun className="w-5 h-5 text-[#2563EB]" />
          <h3
            className="text-[#111827]"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
          >
            Appearance
          </h3>
        </div>

        <div className="space-y-4">
          <div>
            <Label
              className="text-[#111827] mb-3 block"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Theme
            </Label>
            <div className="grid grid-cols-3 gap-3">
              <button className="flex flex-col items-center gap-2 p-4 border-2 border-[#2563EB] bg-[#EFF6FF] rounded-lg hover:bg-[#DBEAFE] transition-colors">
                <Sun className="w-6 h-6 text-[#2563EB]" />
                <span
                  className="text-sm text-[#111827]"
                  style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
                >
                  Light
                </span>
              </button>

              <button className="flex flex-col items-center gap-2 p-4 border border-[#E5E7EB] rounded-lg hover:bg-[#F9FAFB] transition-colors">
                <Moon className="w-6 h-6 text-[#6B7280]" />
                <span
                  className="text-sm text-[#6B7280]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Dark
                </span>
              </button>

              <button className="flex flex-col items-center gap-2 p-4 border border-[#E5E7EB] rounded-lg hover:bg-[#F9FAFB] transition-colors">
                <div className="w-6 h-6 rounded-full bg-gradient-to-r from-white to-gray-800" />
                <span
                  className="text-sm text-[#6B7280]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Auto
                </span>
              </button>
            </div>
            <p
              className="text-sm text-[#6B7280] mt-3"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Auto mode switches between light and dark based on your system
              settings
            </p>
          </div>
        </div>
      </Card>

      {/* Language */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <Globe className="w-5 h-5 text-[#2563EB]" />
          <h3
            className="text-[#111827]"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
          >
            Language & Region
          </h3>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label
              htmlFor="language"
              className="text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Display Language
            </Label>
            <Select defaultValue="english">
              <SelectTrigger
                id="language"
                className="rounded-md border-[#E5E7EB]"
              >
                <SelectValue placeholder="Select language" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="english">English</SelectItem>
                <SelectItem value="hindi">हिन्दी (Hindi)</SelectItem>
                <SelectItem value="kannada">ಕನ್ನಡ (Kannada)</SelectItem>
                <SelectItem value="tamil">தமிழ் (Tamil)</SelectItem>
                <SelectItem value="telugu">తెలుగు (Telugu)</SelectItem>
                <SelectItem value="marathi">मराठी (Marathi)</SelectItem>
              </SelectContent>
            </Select>
            <p
              className="text-sm text-[#6B7280]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Choose your preferred language for the interface
            </p>
          </div>
        </div>
      </Card>

      {/* Timezone */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <Clock className="w-5 h-5 text-[#2563EB]" />
          <h3
            className="text-[#111827]"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
          >
            Date & Time
          </h3>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label
              htmlFor="timezone"
              className="text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Timezone
            </Label>
            <Select defaultValue="ist">
              <SelectTrigger
                id="timezone"
                className="rounded-md border-[#E5E7EB]"
              >
                <SelectValue placeholder="Select timezone" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ist">
                  (GMT+5:30) India Standard Time - Mumbai, Delhi
                </SelectItem>
                <SelectItem value="pst">
                  (GMT-8:00) Pacific Time - Los Angeles
                </SelectItem>
                <SelectItem value="est">
                  (GMT-5:00) Eastern Time - New York
                </SelectItem>
                <SelectItem value="gmt">
                  (GMT+0:00) Greenwich Mean Time - London
                </SelectItem>
                <SelectItem value="cet">
                  (GMT+1:00) Central European Time - Paris
                </SelectItem>
                <SelectItem value="jst">
                  (GMT+9:00) Japan Standard Time - Tokyo
                </SelectItem>
              </SelectContent>
            </Select>
            <p
              className="text-sm text-[#6B7280]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Used for displaying dates and scheduling events
            </p>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="dateformat"
              className="text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Date Format
            </Label>
            <Select defaultValue="dmy">
              <SelectTrigger
                id="dateformat"
                className="rounded-md border-[#E5E7EB]"
              >
                <SelectValue placeholder="Select format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dmy">DD/MM/YYYY (05/11/2025)</SelectItem>
                <SelectItem value="mdy">MM/DD/YYYY (11/05/2025)</SelectItem>
                <SelectItem value="ymd">YYYY-MM-DD (2025-11-05)</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Default Dashboard Landing */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <LayoutDashboard className="w-5 h-5 text-[#2563EB]" />
          <h3
            className="text-[#111827]"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
          >
            Dashboard Preferences
          </h3>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label
              htmlFor="landing"
              className="text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Default Landing Page
            </Label>
            <Select defaultValue="dashboard">
              <SelectTrigger
                id="landing"
                className="rounded-md border-[#E5E7EB]"
              >
                <SelectValue placeholder="Select default page" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="dashboard">Dashboard Overview</SelectItem>
                <SelectItem value="projects">My Projects</SelectItem>
                <SelectItem value="jobs">Job Listings</SelectItem>
                <SelectItem value="inbox">Messages / Inbox</SelectItem>
                <SelectItem value="connections">Connections</SelectItem>
              </SelectContent>
            </Select>
            <p
              className="text-sm text-[#6B7280]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              The page you'll see first when you log in
            </p>
          </div>

          <div className="space-y-2">
            <Label
              htmlFor="items"
              className="text-[#111827]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Items Per Page
            </Label>
            <Select defaultValue="20">
              <SelectTrigger id="items" className="rounded-md border-[#E5E7EB]">
                <SelectValue placeholder="Select number" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 items</SelectItem>
                <SelectItem value="20">20 items</SelectItem>
                <SelectItem value="50">50 items</SelectItem>
                <SelectItem value="100">100 items</SelectItem>
              </SelectContent>
            </Select>
            <p
              className="text-sm text-[#6B7280]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Number of items to show in lists and tables
            </p>
          </div>
        </div>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          className="bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-lg px-8"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Save Preferences
        </Button>
      </div>
    </div>
  );
}
