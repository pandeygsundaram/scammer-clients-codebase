// components/workspace/social-media/EmptyProfileState.tsx

"use client";

import { FileText, Settings, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

interface EmptyProfileStateProps {
  onSetup: () => void;
}

export function EmptyProfileState({ onSetup }: EmptyProfileStateProps) {
  return (
    <div className="space-y-6 animate-in fade-in zoom-in duration-300">
      {/* Top Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm p-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-5 text-center md:text-left">
          <div className="w-16 h-16 shrink-0 rounded-2xl bg-[#EFF1FE] flex items-center justify-center border border-blue-100">
            <FileText className="w-8 h-8 text-[#4880FF]" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-slate-900">Welcome to your Workspace</h2>
            <p className="text-sm text-slate-500 max-w-xl leading-relaxed">
              Your social media workspace is ready. To get started, please set up your profile
              with your channel details, platform stats, and service offerings.
            </p>
          </div>
        </div>
        <Button
          onClick={onSetup}
          className="bg-[#4880FF] hover:bg-[#3b6ed6] text-white px-6 py-2.5 h-auto rounded-xl font-semibold shadow-md shadow-blue-500/20 whitespace-nowrap"
        >
          <Settings className="w-4 h-4 mr-2" />
          Setup Profile
        </Button>
      </div>

      {/* Main empty area */}
      <div className="bg-white rounded-2xl border border-slate-200/60 shadow-sm min-h-[500px] flex flex-col items-center justify-center p-12 text-center relative">
        <div className="max-w-md mx-auto space-y-6 flex flex-col items-center">
          <div className="w-24 h-24 rounded-full bg-[#EFF1FE] flex items-center justify-center mb-2 border-4 border-white shadow-sm">
            <FileText className="w-10 h-10 text-[#4880FF]" />
          </div>
          <div className="space-y-3">
            <h3 className="text-2xl font-bold text-slate-900">Profile Setup Required</h3>
            <p className="text-slate-500 leading-relaxed">
              To begin managing your packages and showcasing your platform performance,
              please configure your profile first. It only takes a moment.
            </p>
          </div>
          <Button
            onClick={onSetup}
            className="bg-[#4880FF] hover:bg-[#3b6ed6] text-white px-8 py-6 h-auto rounded-xl font-bold shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 hover:-translate-y-0.5 transition-all text-base mt-4"
          >
            <Settings className="w-5 h-5 mr-2.5" />
            Start Configuration
          </Button>
        </div>
        <div className="absolute bottom-6 right-6">
          <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center shadow-lg cursor-help hover:bg-slate-800 transition-colors">
            <HelpCircle className="w-4 h-4" />
          </div>
        </div>
      </div>
    </div>
  );
}
