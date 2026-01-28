import { Card } from "../../ui/card";
import { Button } from "../../ui/button";
import { Badge } from "../../ui/badge";
import {
  Link2,
  Instagram,
  Calendar,
  Linkedin,
  Video,
  CheckCircle2,
} from "lucide-react";

export function Integrations() {
  const integrations = [
    {
      name: "IMDb",
      description: "Connect your IMDb profile to showcase your filmography",
      icon: Video,
      connected: true,
      color: "text-[#F5C518]",
      bgColor: "bg-[#FEF3C7]",
    },
    {
      name: "Instagram",
      description: "Sync your Instagram to share content and reach",
      icon: Instagram,
      connected: false,
      color: "text-[#E4405F]",
      bgColor: "bg-[#FCE7F3]",
    },
    {
      name: "Google Calendar",
      description: "Sync your shooting schedule and availability",
      icon: Calendar,
      connected: true,
      color: "text-[#4285F4]",
      bgColor: "bg-[#DBEAFE]",
    },
    {
      name: "LinkedIn",
      description: "Import your professional network and credentials",
      icon: Linkedin,
      connected: false,
      color: "text-[#0A66C2]",
      bgColor: "bg-[#DBEAFE]",
    },
  ];

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h3
          className="text-[#111827] mb-2"
          style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
        >
          Connected Apps & Services
        </h3>
        <p
          className="text-[#6B7280]"
          style={{ fontFamily: "Poppins, sans-serif" }}
        >
          Connect your favorite tools and platforms to enhance your profile
        </p>
      </div>

      {/* Integrations Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {integrations.map((integration, index) => {
          const Icon = integration.icon;
          return (
            <Card
              key={index}
              className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-start gap-4">
                <div
                  className={`w-12 h-12 ${integration.bgColor} rounded-lg flex items-center justify-center flex-shrink-0`}
                >
                  <Icon className={`w-6 h-6 ${integration.color}`} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h4
                      className="text-[#111827]"
                      style={{
                        fontFamily: "Poppins, sans-serif",
                        fontWeight: 600,
                      }}
                    >
                      {integration.name}
                    </h4>
                    {integration.connected && (
                      <Badge
                        className="bg-[#D1FAE5] text-[#059669] hover:bg-[#A7F3D0] flex items-center gap-1"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        Connected
                      </Badge>
                    )}
                  </div>

                  <p
                    className="text-sm text-[#6B7280] mb-4"
                    style={{ fontFamily: "Poppins, sans-serif" }}
                  >
                    {integration.description}
                  </p>

                  {integration.connected ? (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="rounded-lg border-[#E5E7EB]"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                      >
                        Settings
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-[#DC2626] hover:text-[#B91C1C] hover:bg-[#FEE2E2]"
                        style={{ fontFamily: "Poppins, sans-serif" }}
                      >
                        Disconnect
                      </Button>
                    </div>
                  ) : (
                    <Button
                      className="bg-[#2563EB] hover:bg-[#1E40AF] text-white rounded-lg"
                      size="sm"
                      style={{ fontFamily: "Poppins, sans-serif" }}
                    >
                      <Link2 className="w-4 h-4 mr-2" />
                      Connect
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* API Access */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3
              className="text-[#111827] mb-2"
              style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
            >
              API Access
            </h3>
            <p
              className="text-sm text-[#6B7280]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Generate API keys to integrate FilmCrew with your own applications
            </p>
          </div>
          <Button
            variant="outline"
            className="rounded-lg border-[#E5E7EB]"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Generate API Key
          </Button>
        </div>

        <div className="bg-[#F9FAFB] rounded-lg p-4 border border-[#E5E7EB]">
          <p
            className="text-sm text-[#6B7280] mb-2"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            No API keys generated yet
          </p>
          <p
            className="text-xs text-[#6B7280]"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            API keys allow you to access your FilmCrew data programmatically.
            Keep your keys secure and don't share them publicly.
          </p>
        </div>
      </Card>

      {/* Webhooks */}
      <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3
              className="text-[#111827] mb-2"
              style={{ fontFamily: "Poppins, sans-serif", fontWeight: 600 }}
            >
              Webhooks
            </h3>
            <p
              className="text-sm text-[#6B7280]"
              style={{ fontFamily: "Poppins, sans-serif" }}
            >
              Receive real-time notifications when events occur in your account
            </p>
          </div>
          <Button
            variant="outline"
            className="rounded-lg border-[#E5E7EB]"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            Add Webhook
          </Button>
        </div>

        <div className="bg-[#F9FAFB] rounded-lg p-4 border border-[#E5E7EB]">
          <p
            className="text-sm text-[#6B7280]"
            style={{ fontFamily: "Poppins, sans-serif" }}
          >
            No webhooks configured
          </p>
        </div>
      </Card>
    </div>
  );
}
