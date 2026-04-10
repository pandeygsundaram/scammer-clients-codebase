import { Card } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/seperator";
import { Bell, Mail, MessageSquare, CreditCard, Eye } from "lucide-react";

export function Notifications() {
  const notificationTypes = [
    {
      icon: Bell,
      title: "Casting Calls",
      description: "Get notified about new casting opportunities",
      enabled: true,
    },
    {
      icon: MessageSquare,
      title: "Messages / Chat",
      description: "Notifications for new messages and conversations",
      enabled: true,
    },
    {
      icon: CreditCard,
      title: "Payment Updates",
      description: "Receive updates about payments and invoices",
      enabled: true,
    },
    {
      icon: Eye,
      title: "Profile Views / Likes",
      description: "Know when someone views or likes your profile",
      enabled: false,
    },
  ];

  return (
    <div className="w-full space-y-6">
      {/* Notification Methods */}
      <Card className="p-6 rounded-xl border border-zinc-200 shadow-sm bg-white">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h3 className="text-zinc-900 font-bold text-base">
              Notification Channels
            </h3>
            <p className="text-sm text-zinc-500 font-medium mt-0.5">
              Where and how you receive alerts.
            </p>
          </div>
          <span className="bg-zinc-100 text-zinc-600 px-3 py-1 rounded-full text-[10px] font-bold border border-zinc-200 shadow-sm">
            3 CHANNELS ACTIVE
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Email Channel */}
          <div className="border border-zinc-200 rounded-xl p-5 bg-white flex flex-col justify-between hover:border-zinc-300 transition-colors">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full border border-zinc-100 bg-zinc-50 flex items-center justify-center text-[#007FFF]">
                    <Mail className="w-5 h-5" />
                  </div>
                  <span className="font-semibold text-zinc-900 text-sm">
                    Email
                  </span>
                </div>
                <Switch
                  defaultChecked
                  className="data-[state=checked]:bg-[#007FFF]"
                />
              </div>

              <div className="pt-2">
                <Label className="text-xs text-zinc-500 mb-2 block font-medium">
                  Frequency
                </Label>
                <Select defaultValue="daily">
                  <SelectTrigger className="w-full h-9 text-xs border-zinc-200 bg-white focus:ring-[#007FFF]/10 focus:border-[#007FFF]">
                    <SelectValue placeholder="Select frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="daily">Daily Digest (9 AM)</SelectItem>
                    <SelectItem value="instant">Instant</SelectItem>
                    <SelectItem value="weekly">Weekly Summary</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* WhatsApp Channel */}
          <div className="border border-emerald-200 rounded-xl p-5 bg-emerald-50/30 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full border border-emerald-100 bg-white flex items-center justify-center text-emerald-600">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
                      <line x1="12" y1="18" x2="12.01" y2="18" />
                    </svg>
                  </div>
                  <span className="font-semibold text-emerald-900 text-sm">
                    WhatsApp
                  </span>
                </div>
                <Switch
                  defaultChecked
                  className="data-[state=checked]:bg-emerald-600"
                />
              </div>

              <div className="pt-1">
                <p className="text-xs text-emerald-800/80 leading-relaxed font-medium">
                  Urgent campaign alerts & payment reminders sent to{" "}
                  <span className="font-bold text-emerald-900">
                    +91 98*** **210
                  </span>
                  .
                </p>
              </div>
            </div>
          </div>

          {/* In-App Channel */}
          <div className="border border-zinc-200 rounded-xl p-5 bg-white flex flex-col justify-between hover:border-zinc-300 transition-colors">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full border border-zinc-100 bg-zinc-50 flex items-center justify-center text-orange-500">
                    <Bell className="w-5 h-5" />
                  </div>
                  <span className="font-semibold text-zinc-900 text-sm">
                    In-App
                  </span>
                </div>
                <Switch
                  defaultChecked
                  className="data-[state=checked]:bg-[#007FFF]"
                />
              </div>

              <div className="pt-2 flex flex-wrap gap-2">
                <span className="px-2.5 py-1 bg-zinc-100 text-zinc-600 text-xs font-bold rounded-md border border-zinc-200">
                  BANNER
                </span>
                <span className="px-2.5 py-1 bg-zinc-100 text-zinc-600 text-xs font-bold rounded-md border border-zinc-200">
                  SOUND
                </span>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Notification Types */}
      <Card className="p-6 rounded-xl border border-zinc-200 shadow-sm bg-white">
        <h3 className="text-zinc-900 font-bold text-base mb-6">
          Notification Preferences
        </h3>
        <div className="space-y-6">
          {/* Casting & Jobs */}
          <div className="flex items-start justify-between group">
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-[#007FFF]/10 flex items-center justify-center text-[#007FFF] group-hover:bg-[#007FFF] group-hover:text-white transition-colors">
                <Bell className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h4 className="text-zinc-900 font-semibold text-sm mb-0.5">
                  Casting & Job Opportunities
                </h4>
                <p className="text-sm text-zinc-500 font-medium">
                  Audition invites, role matches, and crew job openings tailored
                  to your profile.
                </p>
              </div>
            </div>
            <Switch
              defaultChecked
              className="data-[state=checked]:bg-[#007FFF]"
            />
          </div>
          <Separator className="bg-zinc-100" />

          {/* Production Updates */}
          <div className="flex items-start justify-between group">
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-[#007FFF]/10 flex items-center justify-center text-[#007FFF] group-hover:bg-[#007FFF] group-hover:text-white transition-colors">
                <Mail className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h4 className="text-zinc-900 font-semibold text-sm mb-0.5">
                  Production Updates
                </h4>
                <p className="text-sm text-zinc-500 font-medium">
                  Real-time alerts for call sheets, shoot schedules, and script
                  revisions.
                </p>
              </div>
            </div>
            <Switch
              defaultChecked
              className="data-[state=checked]:bg-[#007FFF]"
            />
          </div>
          <Separator className="bg-zinc-100" />

          {/* Messages */}
          <div className="flex items-start justify-between group">
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-[#007FFF]/10 flex items-center justify-center text-[#007FFF] group-hover:bg-[#007FFF] group-hover:text-white transition-colors">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h4 className="text-zinc-900 font-semibold text-sm mb-0.5">
                  Messages & Network
                </h4>
                <p className="text-sm text-zinc-500 font-medium">
                  Direct Messages Notifications for messages and conversations.
                </p>
              </div>
            </div>
            <Switch
              defaultChecked
              className="data-[state=checked]:bg-[#007FFF]"
            />
          </div>
          <Separator className="bg-zinc-100" />

          {/* Financials */}
          <div className="flex items-start justify-between group">
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-[#007FFF]/10 flex items-center justify-center text-[#007FFF] group-hover:bg-[#007FFF] group-hover:text-white transition-colors">
                <CreditCard className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h4 className="text-zinc-900 font-semibold text-sm mb-0.5">
                  Payments & Financials
                </h4>
                <p className="text-sm text-zinc-500 font-medium">
                  Invoice statuses, payment confirmations, and contract updates.
                </p>
              </div>
            </div>
            <Switch
              defaultChecked
              className="data-[state=checked]:bg-[#007FFF]"
            />
          </div>
          <Separator className="bg-zinc-100" />

          {/* Profile Activity */}
          <div className="flex items-start justify-between group">
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-[#007FFF]/10 flex items-center justify-center text-[#007FFF] group-hover:bg-[#007FFF] group-hover:text-white transition-colors">
                <Eye className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <h4 className="text-zinc-900 font-semibold text-sm mb-0.5">
                  Profile Insights
                </h4>
                <p className="text-sm text-zinc-500 font-medium">
                  Notifications when industry professionals view your profile or
                  shortlist you.
                </p>
              </div>
            </div>
            <Switch
              defaultChecked={false}
              className="data-[state=checked]:bg-[#007FFF]"
            />
          </div>
        </div>
      </Card>

      {/* Marketing Communications */}
      <Card className="p-6 rounded-xl border border-zinc-200 shadow-sm bg-white">
        <h3 className="text-zinc-900 font-bold text-base mb-6">
          Marketing Communications
        </h3>
        <div className="space-y-4">
          <div className="flex items-start space-x-3 p-3 -mx-3 rounded-lg hover:bg-zinc-50 transition-colors cursor-pointer group">
            <Checkbox
              id="newsletter"
              defaultChecked
              className="mt-1 data-[state=checked]:bg-[#007FFF] data-[state=checked]:border-[#007FFF]"
            />
            <div className="flex-1">
              <Label
                htmlFor="newsletter"
                className="text-zinc-900 font-semibold text-sm cursor-pointer block mb-0.5 group-hover:text-[#007FFF] transition-colors"
              >
                Newsletter & Updates
              </Label>
              <p className="text-sm text-zinc-500 font-medium">
                Receive industry news, tips, and platform updates
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3 p-3 -mx-3 rounded-lg hover:bg-zinc-50 transition-colors cursor-pointer group">
            <Checkbox
              id="promotions"
              className="mt-1 data-[state=checked]:bg-[#007FFF] data-[state=checked]:border-[#007FFF]"
            />
            <div className="flex-1">
              <Label
                htmlFor="promotions"
                className="text-zinc-900 font-semibold text-sm cursor-pointer block mb-0.5 group-hover:text-[#007FFF] transition-colors"
              >
                Promotional Offers
              </Label>
              <p className="text-sm text-zinc-500 font-medium">
                Get notified about special offers and discounts
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
