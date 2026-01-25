import { Card } from "../../ui/card";
import { Switch } from "../../ui/switch";
import { Label } from "../../ui/label";
import { Checkbox } from "../../ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Separator } from "../../ui/seperator";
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
    <div className="max-w-3xl space-y-6">
      {/* Notification Types */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <h3
          className="text-[#111827] mb-4"
          style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
        >
          Notification Preferences
        </h3>
        <div className="space-y-6">
          {notificationTypes.map((notification, index) => {
            const Icon = notification.icon;
            return (
              <div key={index}>
                <div className="flex items-start justify-between">
                  <div className="flex gap-3">
                    <Icon className="w-5 h-5 text-[#2563EB] mt-1" />
                    <div className="flex-1">
                      <h4
                        className="text-[#111827] mb-1"
                        style={{
                          fontFamily: "Poppins, sans-serif",
                          fontWeight: 500,
                        }}
                      >
                        {notification.title}
                      </h4>
                      <p
                        className="text-sm text-[#6B7280]"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                      >
                        {notification.description}
                      </p>
                    </div>
                  </div>
                  <Switch defaultChecked={notification.enabled} />
                </div>
                {index < notificationTypes.length - 1 && (
                  <Separator className="mt-6 bg-[#E5E7EB]" />
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Notification Methods */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <h3
          className="text-[#111827] mb-4"
          style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
        >
          Notification Methods
        </h3>
        <p
          className="text-sm text-[#6B7280] mb-4"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Choose how you want to receive notifications
        </p>
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <Checkbox id="email" defaultChecked />
            <Label
              htmlFor="email"
              className="text-[#111827] cursor-pointer flex items-center gap-2"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              <Mail className="w-4 h-4 text-[#6B7280]" />
              Email Notifications
            </Label>
          </div>

          <div className="flex items-center space-x-3">
            <Checkbox id="push" defaultChecked />
            <Label
              htmlFor="push"
              className="text-[#111827] cursor-pointer flex items-center gap-2"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              <Bell className="w-4 h-4 text-[#6B7280]" />
              Push Notifications
            </Label>
          </div>

          <div className="flex items-center space-x-3">
            <Checkbox id="sms" />
            <Label
              htmlFor="sms"
              className="text-[#111827] cursor-pointer flex items-center gap-2"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              <MessageSquare className="w-4 h-4 text-[#6B7280]" />
              SMS Notifications
            </Label>
          </div>
        </div>
      </Card>

      {/* Notification Frequency */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <h3
          className="text-[#111827] mb-4"
          style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
        >
          Notification Frequency
        </h3>
        <div className="space-y-2">
          <Label
            htmlFor="frequency"
            className="text-[#111827]"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Email Digest Frequency
          </Label>
          <Select defaultValue="daily">
            <SelectTrigger
              id="frequency"
              className="rounded-md border-[#E5E7EB]"
            >
              <SelectValue placeholder="Select frequency" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="realtime">
                Real-time (as they happen)
              </SelectItem>
              <SelectItem value="daily">Daily Digest</SelectItem>
              <SelectItem value="weekly">Weekly Digest</SelectItem>
              <SelectItem value="off">Off</SelectItem>
            </SelectContent>
          </Select>
          <p
            className="text-sm text-[#6B7280] mt-2"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Receive a summary of notifications at your preferred interval
          </p>
        </div>
      </Card>

      {/* Marketing Communications */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <h3
          className="text-[#111827] mb-4"
          style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
        >
          Marketing Communications
        </h3>
        <div className="space-y-4">
          <div className="flex items-start space-x-3">
            <Checkbox id="newsletter" defaultChecked />
            <div className="flex-1">
              <Label
                htmlFor="newsletter"
                className="text-[#111827] cursor-pointer block mb-1"
                style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
              >
                Newsletter & Updates
              </Label>
              <p
                className="text-sm text-[#6B7280]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Receive industry news, tips, and platform updates
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-3">
            <Checkbox id="promotions" />
            <div className="flex-1">
              <Label
                htmlFor="promotions"
                className="text-[#111827] cursor-pointer block mb-1"
                style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
              >
                Promotional Offers
              </Label>
              <p
                className="text-sm text-[#6B7280]"
                style={{ fontFamily: "Poppins, sans-serif" }}
              >
                Get notified about special offers and discounts
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
