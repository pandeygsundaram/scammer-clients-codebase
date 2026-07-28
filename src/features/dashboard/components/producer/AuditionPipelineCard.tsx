"use client";

import React from "react";
import { Megaphone, Users } from "lucide-react";
import {
  SectionCard,
  ratioPercent,
  type ProducerDashboard,
} from "@/features/dashboard";

type Pipeline = ProducerDashboard["audition_pipeline"];

function Tile({
  icon: Icon,
  label,
  value,
  tint,
  iconTint,
}: {
  icon: React.ElementType;
  label: string;
  value: number;
  tint: string;
  iconTint: string;
}) {
  return (
    <div className={`rounded-xl p-3 ${tint}`}>
      <span
        className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${iconTint}`}
      >
        <Icon className="h-4 w-4" />
      </span>
      <p className="text-xl font-bold text-zinc-900">{value}</p>
      <p className="text-xs text-zinc-500">{label}</p>
    </div>
  );
}

export function AuditionPipelineCard({ pipeline }: { pipeline: Pipeline }) {
  const applications = Number(pipeline?.applications) || 0;
  const selected = Number(pipeline?.selected) || 0;
  const shortlisted = Number(pipeline?.shortlisted) || 0;
  const screenTest = Number(pipeline?.screen_test) || 0;

  const selectedPct = ratioPercent(selected, applications);
  const shortlistedPct = ratioPercent(shortlisted, applications);
  const screenTestPct = ratioPercent(screenTest, applications);

  return (
    <SectionCard
      title="Audition Pipeline"
      action={{ label: "View all", href: "/audition" }}
    >
      <div className="grid grid-cols-2 gap-3">
        <Tile
          icon={Megaphone}
          label="Active Calls"
          value={Number(pipeline?.active_calls) || 0}
          tint="bg-blue-50/70"
          iconTint="bg-blue-100 text-blue-600"
        />
        <Tile
          icon={Users}
          label="Applications"
          value={applications}
          tint="bg-violet-50/70"
          iconTint="bg-violet-100 text-violet-600"
        />
      </div>

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-600">
            Selection Progress
          </span>
          <span className="text-xs text-zinc-500">
            {selected} / {applications} Candidates
          </span>
        </div>

        <div className="flex h-2 w-full overflow-hidden rounded-full bg-zinc-100">
          <div
            className="h-full bg-blue-600 transition-all"
            style={{ width: `${selectedPct}%` }}
          />
          <div
            className="h-full bg-blue-300 transition-all"
            style={{ width: `${shortlistedPct}%` }}
          />
          <div
            className="h-full bg-violet-300 transition-all"
            style={{ width: `${screenTestPct}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-zinc-500">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-blue-300" />
            Shortlisted {shortlisted}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-violet-300" />
            Screen Test {screenTest}
          </span>
        </div>
      </div>
    </SectionCard>
  );
}
