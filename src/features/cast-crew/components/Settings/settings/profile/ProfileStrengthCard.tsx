import React from "react";
import { Card } from "@/components/ui/card";
import { CheckCircle } from "lucide-react";

export default function ProfileStrengthCard() {
  const [profileMode, setProfileMode] = React.useState<"view" | "upload">(
    "view",
  );
  return (
    <Card className="p-6 rounded-xl border border-zinc-200 shadow-sm bg-white transition-all duration-500">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-zinc-900 font-bold text-base">Profile Strength</h3>
        <span
          className={`text-[10px] font-bold px-2 py-1 rounded-full border shadow-sm transition-colors duration-500 ${
            profileMode === "view"
              ? "bg-emerald-50 text-emerald-700 border-emerald-100"
              : "bg-zinc-100 text-zinc-600 border-zinc-200"
          }`}
        >
          {profileMode === "view" ? "INTERMEDIATE" : "BEGINNER"}
        </span>
      </div>

      <div className="space-y-6">
        <div>
          <div className="flex justify-between items-end mb-2">
            <span className="text-sm text-zinc-500 font-medium">
              Overall Progress
            </span>
            <span
              className={`text-lg font-bold transition-all duration-1000 ${profileMode === "view" ? "text-[#007FFF]" : "text-zinc-700"}`}
            >
              {profileMode === "view" ? "65%" : "15%"}
            </span>
          </div>
          <div className="w-full bg-zinc-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-[#007FFF] h-full rounded-full shadow-sm transition-all duration-1000 ease-out"
              style={{ width: profileMode === "view" ? "65%" : "15%" }}
            ></div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between py-1">
            <div className="flex items-center gap-2.5">
              <CheckCircle className="w-4 h-4 text-emerald-500 fill-emerald-50" />
              <span className="text-sm text-zinc-500 font-medium">
                Basic Info
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between py-1">
            <div className="flex items-center gap-2.5">
              {profileMode === "view" ? (
                <CheckCircle className="w-4 h-4 text-emerald-500 fill-emerald-50" />
              ) : (
                <div className="w-4 h-4 rounded-full border-2 border-zinc-300 bg-white"></div>
              )}
              <span
                className={`text-sm font-medium ${profileMode === "view" ? "text-zinc-500" : "text-zinc-900"}`}
              >
                Physical Attributes
              </span>
            </div>
          </div>

          <div
            className={`flex items-center justify-between -mx-2 px-2 py-1.5 rounded-lg transition-all duration-300 ${
              profileMode === "upload"
                ? "bg-blue-50/50 ring-1 ring-blue-100 scale-[1.02]"
                : "hover:bg-zinc-50 cursor-pointer group"
            }`}
            onClick={() => setProfileMode("upload")}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`w-4 h-4 rounded-full border-2 bg-white transition-colors ${
                  profileMode === "view"
                    ? "border-amber-400"
                    : "border-[#007FFF] animate-pulse"
                }`}
              ></div>
              <span
                className={`text-sm font-medium transition-colors ${
                  profileMode === "upload"
                    ? "text-[#007FFF] font-bold"
                    : "text-zinc-900 group-hover:text-[#007FFF]"
                }`}
              >
                Headshots
              </span>
            </div>
            <div
              className={`flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full border transition-colors ${
                profileMode === "upload"
                  ? "text-[#007FFF] bg-white border-blue-200 shadow-sm"
                  : "text-amber-600 bg-amber-50 border-amber-100"
              }`}
            >
              {profileMode === "upload" ? "NOW" : "ADD"}
            </div>
          </div>

          <div className="flex items-center justify-between group cursor-pointer hover:bg-zinc-50 -mx-2 px-2 py-1.5 rounded-lg transition-colors">
            <div className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full border-2 border-zinc-300 bg-white group-hover:border-amber-400 transition-colors"></div>
              <span className="text-sm text-zinc-500 font-medium group-hover:text-zinc-900 transition-colors">
                Demo Reel
              </span>
            </div>
            {profileMode === "view" && (
              <div className="flex items-center text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                ADD
              </div>
            )}
          </div>

          <div className="flex items-center justify-between group cursor-pointer hover:bg-zinc-50 -mx-2 px-2 py-1.5 rounded-lg transition-colors">
            <div className="flex items-center gap-2.5">
              <div className="w-4 h-4 rounded-full border-2 border-zinc-300 bg-white group-hover:border-amber-400 transition-colors"></div>
              <span className="text-sm text-zinc-500 font-medium group-hover:text-zinc-900 transition-colors">
                Filmography
              </span>
            </div>
            {profileMode === "view" && (
              <div className="flex items-center text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                ADD
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
