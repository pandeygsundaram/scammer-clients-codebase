"use client";

import React from "react";
import { motion } from "motion/react";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

interface OnboardingTopNavProps {
  step: number;
  totalSteps: number;
  onBack: () => void;
  logoSrc: string;
  progress: number;
}

export const OnboardingTopNav = ({
  step,
  totalSteps,
  onBack,
  logoSrc,
  progress,
}: OnboardingTopNavProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-zinc-100"
    >
      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 md:px-12 h-14 sm:h-16 flex items-center relative">
        {step > 1 && (
          <div className="flex-1">
            <button
              onClick={onBack}
              className="group flex items-center gap-2 sm:gap-4 focus:outline-none min-h-[44px]"
            >
              <div className="flex items-center gap-1.5 sm:gap-2.5">
                <ArrowLeft className="w-4 h-4 text-zinc-950 group-hover:-translate-x-1.5 transition-transform duration-300" />
                <span className="text-[11px] sm:text-[12px] font-black uppercase tracking-[0.1em] text-zinc-950 leading-none">
                  Back
                </span>
              </div>
              <div className="w-[1px] h-6 sm:h-8 bg-zinc-200 group-hover:bg-zinc-950 transition-colors duration-300 hidden md:block" />
            </button>
          </div>
        )}
        {step === 1 && <div className="flex-1" />}

        <div className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-none">
          <img src={logoSrc} alt="CineArtery" className="h-8 sm:h-10 w-auto" />
        </div>

        <div className="flex-1 flex justify-end items-center">
          <div className="flex items-center gap-3 sm:gap-5">
            <div className="flex md:hidden items-center gap-1.5">
              <span className="text-[10px] font-black text-zinc-950 uppercase tracking-[0.1em]">
                0{step}
              </span>
              <span className="text-[10px] font-bold text-zinc-200 uppercase tracking-[0.1em]">
                /0{totalSteps}
              </span>
            </div>
            <div className="hidden md:flex flex-col items-end leading-none">
              <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-[0.4em] mb-1">
                Onboarding_Progress
              </span>
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-black text-zinc-950 uppercase tracking-[0.1em]">
                  Step 0{step}
                </span>
                <span className="text-[10px] font-bold text-zinc-200 uppercase tracking-[0.1em]">
                  / 0{totalSteps}
                </span>
              </div>
            </div>
            <div className="w-[1px] h-6 sm:h-8 bg-zinc-200 hidden sm:block" />
            <div className="hidden sm:flex items-center gap-2.5 cursor-default">
              <div className="relative flex items-center justify-center w-1.5 h-1.5">
                <div className="absolute inset-0 rounded-full bg-emerald-500/40 animate-ping" />
                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
              </div>
              <span className="text-[9px] font-mono font-bold text-zinc-400 uppercase tracking-[0.4em]">
                LIVE
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="h-[2px] sm:h-[3px] bg-zinc-100">
        <motion.div
          className="h-full bg-zinc-900 rounded-r-full"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        />
      </div>
    </motion.div>
  );
};
