import { Card } from "../../ui/card";
import { Checkbox } from "../../ui/checkbox";
import { Label } from "../../ui/label";
import { Button } from "../../ui/button";
import { Separator } from "../../ui/seperator";
import { Shield, Eye, MessageSquare, Calendar, FileText } from "lucide-react";

export function Privacy() {
  const privacySettings = [
    {
      id: "public-profile",
      label: "Make profile public",
      description: "Your profile will be visible to everyone on the platform",
      checked: true,
    },
    {
      id: "contact-producers",
      label: "Show contact info to producers only",
      description:
        "Only verified producers and casting directors can see your contact details",
      checked: true,
    },
    {
      id: "direct-messages",
      label: "Allow direct messages",
      description: "Let other users send you direct messages",
      checked: true,
    },
    {
      id: "availability-calendar",
      label: "Show availability calendar",
      description: "Display your availability to potential employers",
      checked: false,
    },
    {
      id: "search-indexing",
      label: "Allow search engine indexing",
      description: "Let search engines like Google index your public profile",
      checked: true,
    },
    {
      id: "show-activity",
      label: "Show activity status",
      description: "Let others see when you're online",
      checked: false,
    },
  ];

  return (
    <div className="max-w-3xl space-y-6">
      {/* Profile Privacy */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <Shield className="w-5 h-5 text-[#2563EB]" />
          <h3
            className="text-[#111827]"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
          >
            Profile Privacy
          </h3>
        </div>
        <div className="space-y-5">
          {privacySettings.map((setting, index) => (
            <div key={setting.id}>
              <div className="flex items-start space-x-3">
                <Checkbox
                  id={setting.id}
                  defaultChecked={setting.checked}
                  className="mt-1"
                />
                <div className="flex-1">
                  <Label
                    htmlFor={setting.id}
                    className="text-[#111827] cursor-pointer block mb-1"
                    style={{
                      fontFamily: "Poppins, sans-serif",
                      fontWeight: 500,
                    }}
                  >
                    {setting.label}
                  </Label>
                  <p
                    className="text-sm text-[#6B7280]"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    {setting.description}
                  </p>
                </div>
              </div>
              {index < privacySettings.length - 1 && (
                <Separator className="mt-5 bg-[#E5E7EB]" />
              )}
            </div>
          ))}
        </div>
      </Card>

      {/* Data Visibility */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <Eye className="w-5 h-5 text-[#2563EB]" />
          <h3
            className="text-[#111827]"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
          >
            What Others Can See
          </h3>
        </div>

        <div className="space-y-4">
          <div className="p-4 bg-[#F9FAFB] rounded-lg">
            <div className="flex items-start gap-3">
              <MessageSquare className="w-5 h-5 text-[#6B7280] mt-0.5" />
              <div className="flex-1">
                <h4
                  className="text-[#111827] mb-1"
                  style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
                >
                  Public Information
                </h4>
                <p
                  className="text-sm text-[#6B7280]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Name, stage name, bio, profile photo, role, and public
                  projects
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-[#F9FAFB] rounded-lg">
            <div className="flex items-start gap-3">
              <Calendar className="w-5 h-5 text-[#6B7280] mt-0.5" />
              <div className="flex-1">
                <h4
                  className="text-[#111827] mb-1"
                  style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
                >
                  Limited Access
                </h4>
                <p
                  className="text-sm text-[#6B7280]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Availability, contact information, and resume (visible to
                  verified producers only)
                </p>
              </div>
            </div>
          </div>

          <div className="p-4 bg-[#F9FAFB] rounded-lg">
            <div className="flex items-start gap-3">
              <Shield className="w-5 h-5 text-[#6B7280] mt-0.5" />
              <div className="flex-1">
                <h4
                  className="text-[#111827] mb-1"
                  style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
                >
                  Private Information
                </h4>
                <p
                  className="text-sm text-[#6B7280]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Email, payment details, and private messages (never shared)
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Data & Consent */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <div className="flex items-center gap-3 mb-4">
          <FileText className="w-5 h-5 text-[#2563EB]" />
          <h3
            className="text-[#111827]"
            style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
          >
            Data & Consent
          </h3>
        </div>

        <div className="space-y-4">
          <p
            className="text-sm text-[#6B7280]"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            We respect your privacy and are committed to protecting your
            personal data. We collect and process your information in accordance
            with applicable data protection laws.
          </p>

          <div className="space-y-3 pt-2">
            <div className="flex items-start space-x-3">
              <Checkbox id="analytics" defaultChecked />
              <div className="flex-1">
                <Label
                  htmlFor="analytics"
                  className="text-[#111827] cursor-pointer block mb-1"
                  style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
                >
                  Analytics & Performance
                </Label>
                <p
                  className="text-sm text-[#6B7280]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Help us improve our platform by sharing anonymous usage data
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox id="personalization" defaultChecked />
              <div className="flex-1">
                <Label
                  htmlFor="personalization"
                  className="text-[#111827] cursor-pointer block mb-1"
                  style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
                >
                  Personalized Recommendations
                </Label>
                <p
                  className="text-sm text-[#6B7280]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Receive job and connection recommendations based on your
                  profile
                </p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Checkbox id="third-party" />
              <div className="flex-1">
                <Label
                  htmlFor="third-party"
                  className="text-[#111827] cursor-pointer block mb-1"
                  style={{ fontFamily: "Poppins, sans-serif", fontWeight: 500 }}
                >
                  Third-party Integrations
                </Label>
                <p
                  className="text-sm text-[#6B7280]"
                  style={{ fontFamily: "Poppins, sans-serif" }}
                >
                  Allow connected apps to access your basic profile information
                </p>
              </div>
            </div>
          </div>
        </div>

        <Separator className="my-6 bg-[#E5E7EB]" />

        <div className="space-y-3">
          <Button
            variant="outline"
            className="w-full rounded-lg border-[#E5E7EB] justify-start"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Download My Data
          </Button>
          <Button
            variant="outline"
            className="w-full rounded-lg border-[#E5E7EB] justify-start"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Request Data Deletion
          </Button>
          <p
            className="text-xs text-[#6B7280] pt-2"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Learn more about how we handle your data in our{" "}
            <a href="#" className="text-[#2563EB] hover:underline">
              Privacy Policy
            </a>{" "}
            and{" "}
            <a href="#" className="text-[#2563EB] hover:underline">
              Terms of Service
            </a>
          </p>
        </div>
      </Card>

      {/* Save Button */}
      <div className="flex justify-end">
        <Button
          className="bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-lg px-8"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Save Privacy Settings
        </Button>
      </div>
    </div>
  );
}
