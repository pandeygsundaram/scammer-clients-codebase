import React from "react";
import { Button } from "../../../../ui/button";
import { Card } from "../../../../ui/card";
import { Camera, CheckCircle, Plus, Star, Upload } from "lucide-react";
import Image from "next/image";

export default function ProfilePhotoCard({
  profileMode,
  setProfileMode,
}: {
  profileMode: string;
  setProfileMode: any;
}) {
  return (
    <Card className="rounded-[32px] border border-zinc-200 shadow-sm sticky top-6 bg-white overflow-hidden relative">
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
          backgroundSize: "20px 20px",
        }}
      ></div>

      <div className="relative z-10 min-h-[420px] flex flex-col justify-center">
        {profileMode === "onboarding" && (
          <div className="p-6 flex flex-col items-center animate-in fade-in zoom-in duration-300">
            <div
              className="relative mb-6 group cursor-pointer"
              onClick={() => setProfileMode("upload")}
            >
              <div className="w-28 h-28 rounded-full border-2 border-dashed border-zinc-300 bg-zinc-50 flex flex-col items-center justify-center hover:border-[#007FFF] hover:bg-blue-50/30 transition-all group-hover:scale-105 duration-300">
                <Camera className="w-8 h-8 text-zinc-300 mb-1 group-hover:text-[#007FFF] transition-colors" />
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide group-hover:text-[#007FFF] transition-colors">
                  Upload
                </span>
              </div>
              <div className="absolute -bottom-1 -right-1 p-1.5 bg-[#007FFF] rounded-full border-[3px] border-white shadow-sm">
                <Plus className="w-3.5 h-3.5 text-white" />
              </div>
            </div>

            <div className="flex flex-col items-center gap-2 mb-6 text-center">
              <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
                Welcome, Alex!
              </h2>
              <p className="text-sm text-zinc-500 font-medium leading-relaxed max-w-[220px]">
                Complete your profile to increase your visibility to casting
                directors.
              </p>
            </div>

            <div className="w-full bg-blue-50/60 rounded-xl border border-blue-100 p-4 mb-6 relative overflow-hidden">
              <div className="relative z-10 flex items-start gap-3">
                <div className="shrink-0 mt-0.5">
                  <Star className="w-4 h-4 text-[#007FFF] fill-current" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#007FFF] mb-0.5">
                    Pro Tip
                  </h4>
                  <p className="text-xs text-zinc-600 leading-relaxed font-medium">
                    Profiles with a headshot and demo reel get{" "}
                    <span className="text-zinc-900 font-bold">
                      5x more views
                    </span>
                    .
                  </p>
                </div>
              </div>
            </div>

            <Button
              onClick={() => setProfileMode("upload")}
              className="w-full h-11 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-semibold shadow-md rounded-xl transition-all hover:shadow-lg hover:-translate-y-0.5"
            >
              Complete Profile Setup
            </Button>

            <button
              onClick={() => setProfileMode("view")}
              className="mt-4 text-xs text-zinc-400 font-semibold hover:text-zinc-600 transition-colors"
            >
              I'll do this later
            </button>
          </div>
        )}

        {profileMode === "upload" && (
          <div className="p-6 flex flex-col items-center animate-in slide-in-from-right duration-300">
            <div className="w-full aspect-square max-w-[200px] rounded-full border-2 border-dashed border-[#007FFF] bg-blue-50/30 flex flex-col items-center justify-center mb-6 relative cursor-pointer hover:bg-blue-50 transition-colors group">
              <Upload className="w-10 h-10 text-[#007FFF] mb-2 group-hover:scale-110 transition-transform" />
              <span className="text-xs font-bold text-[#007FFF]">
                Click to upload
              </span>
              <span className="text-[10px] text-zinc-400 mt-1">
                JPG, PNG up to 5MB
              </span>
            </div>
            <h3 className="text-lg font-bold text-zinc-900 mb-2">
              Upload Headshot
            </h3>
            <p className="text-sm text-zinc-500 text-center mb-8 max-w-[240px]">
              A professional headshot is your first impression. Make it count!
            </p>
            <div className="flex flex-col gap-3 w-full">
              <Button
                onClick={() => setProfileMode("view")}
                className="w-full h-11 bg-[#007FFF] hover:bg-[#0066CC] text-white font-semibold rounded-xl shadow-sm"
              >
                Save & Continue
              </Button>
              <Button
                variant="ghost"
                onClick={() => setProfileMode("onboarding")}
                className="w-full text-zinc-500 hover:text-zinc-900"
              >
                Back
              </Button>
            </div>
          </div>
        )}

        {profileMode === "view" && (
          <div className="p-6 flex flex-col items-center animate-in fade-in duration-500">
            <div className="relative mb-4">
              <div className="w-28 h-28 rounded-full border-[3px] border-white shadow-lg overflow-hidden ring-1 ring-zinc-100">
                <Image
                  src={"#"}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="flex items-center gap-1.5 mb-1">
              <h2 className="text-lg font-bold text-zinc-900">Alex Morgan</h2>
              <CheckCircle className="w-4 h-4 text-white fill-[#007FFF]" />
            </div>

            <p className="text-xs text-zinc-500 font-medium mb-3">
              Director of Photography
            </p>

            <div className="inline-block bg-zinc-100 text-zinc-600 text-[10px] font-bold px-2.5 py-1 rounded-md mb-6">
              PRO MEMBER
            </div>

            <div className="w-full bg-zinc-50/80 rounded-xl border border-zinc-100/80 p-4 grid grid-cols-3 gap-4 mb-6">
              <div className="flex flex-col items-center">
                <span className="text-lg font-bold text-zinc-900 tabular-nums tracking-tight">
                  24
                </span>
                <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mt-0.5">
                  Projects
                </span>
              </div>
              <div className="flex flex-col items-center border-l border-zinc-200/50">
                <span className="text-lg font-bold text-zinc-900 tabular-nums tracking-tight">
                  4.9
                </span>
                <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mt-0.5">
                  Rating
                </span>
              </div>
              <div className="flex flex-col items-center border-l border-zinc-200/50">
                <span className="text-lg font-bold text-zinc-900 tabular-nums tracking-tight">
                  12y
                </span>
                <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mt-0.5">
                  Exp
                </span>
              </div>
            </div>

            <Button
              variant="outline"
              className="w-full h-10 bg-white hover:bg-zinc-50 text-zinc-700 border-zinc-200 text-sm font-medium shadow-sm rounded-lg transition-colors hover:border-zinc-300"
            >
              View Public Profile
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}
