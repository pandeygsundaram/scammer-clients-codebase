/**
 * components/workspace/settings/ProfileCompletionBar.tsx
 *
 * Visual indicator for profile_completion_percentage returned by the API.
 * Shown at the top of the settings page so users know what to fill in.
 */

"use client";

import { motion } from "motion/react";
import { CheckCircle2 } from "lucide-react";

interface ProfileCompletionBarProps {
  percentage: number; // 0–100
}

function getLabel(pct: number): { text: string; color: string } {
  if (pct >= 100) return { text: "Profile complete!", color: "text-emerald-600" };
  if (pct >= 75) return { text: "Almost there", color: "text-[#4880FF]" };
  if (pct >= 40) return { text: "Looking good", color: "text-amber-600" };
  return { text: "Just getting started", color: "text-slate-500" };
}

function getBarColor(pct: number): string {
  if (pct >= 100) return "bg-emerald-500";
  if (pct >= 75) return "bg-[#4880FF]";
  if (pct >= 40) return "bg-amber-400";
  return "bg-slate-300";
}

export function ProfileCompletionBar({ percentage }: ProfileCompletionBarProps) {
  const clamped = Math.min(100, Math.max(0, percentage));
  const { text, color } = getLabel(clamped);
  const barColor = getBarColor(clamped);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-sm font-semibold text-slate-700">Profile Completion</p>
          <p className={`text-xs mt-0.5 ${color}`}>{text}</p>
        </div>
        <div className="flex items-center gap-2">
          {clamped === 100 && (
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          )}
          <span className={`text-2xl font-bold ${color}`}>{clamped}%</span>
        </div>
      </div>

      {/* Progress track */}
      <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${barColor}`}
          initial={{ width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: 0.6, ease: "easeOut" }}
        />
      </div>
    </div>
  );
}
