"use client";

import { CalendarDays, Loader2, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { SpecialSurcharge } from "./pricing.types";



export function InfoBox({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 p-4 bg-[#EEF3FF] rounded-xl border border-blue-100">
      <div className="mt-0.5 h-4 w-4 shrink-0 rounded-full bg-[#4880FF] text-white text-[10px] flex items-center justify-center">i</div>
      <div className="text-[12px] text-[#4880FF] leading-relaxed">{children}</div>
    </div>
  );
}

export function SectionHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF]">
      <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
      {subtitle ? <p className="text-sm text-slate-500 mt-1">{subtitle}</p> : null}
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="grid grid-cols-12 gap-3 px-5 py-3 items-center animate-pulse">
      <div className="col-span-3 h-4 rounded bg-slate-100" />
      <div className="col-span-2 h-4 rounded bg-slate-100" />
      <div className="col-span-2 h-4 rounded bg-slate-100" />
      <div className="col-span-2 h-4 rounded bg-slate-100" />
      <div className="col-span-1 h-4 rounded bg-slate-100" />
      <div className="col-span-1 h-4 rounded bg-slate-100" />
      <div className="col-span-1 h-4 rounded bg-slate-100" />
    </div>
  );
}

export function EmptyState({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-100 rounded-xl bg-slate-50/50 p-8">
      <CalendarDays size={28} className="text-slate-300 mb-3" />
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="text-xs text-slate-400 mt-1">{subtitle}</p>
    </div>
  );
}

export function SurchargeListItem({
  surcharge,
  onToggle,
  onDelete,
}: {
  surcharge: SpecialSurcharge;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div
      className={`flex items-center justify-between p-4 rounded-xl border transition-all ${
        surcharge.active ? "bg-white border-slate-200 hover:border-[#D6E4FF]" : "bg-slate-50/50 border-slate-100 opacity-60"
      }`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <Switch checked={surcharge.active} onCheckedChange={() => onToggle(surcharge.id)} className="shrink-0 data-[state=checked]:bg-[#4880FF]" />
        <div className="min-w-0">
          <p className={`text-sm font-medium truncate ${surcharge.active ? "text-slate-900" : "text-slate-400"}`}>{surcharge.label}</p>
          <p className="text-xs text-slate-400 mt-0.5">
            {surcharge.startDate && surcharge.endDate
              ? `${surcharge.startDate} → ${surcharge.endDate}`
              : surcharge.startDate || surcharge.endDate || "No date set"}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0 ml-2">
        <Badge
          variant="outline"
          className={`text-[11px] font-semibold px-2.5 py-0.5 ${
            surcharge.active ? "border-emerald-200 bg-emerald-50 text-emerald-700" : "border-slate-200 text-slate-400"
          }`}
        >
          +{surcharge.percent}%
        </Badge>
        <button onClick={() => onDelete(surcharge.id)} title="Remove" className="p-1 rounded text-slate-400 hover:text-red-500 hover:bg-red-50 transition-colors">
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}

export function ButtonLoader({ label = "Saving…" }: { label?: string }) {
  return <><Loader2 size={13} className="mr-1 animate-spin" /> {label}</>;
}
