"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Sun, CloudSun, Moon, Sunrise, Pencil, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import apiClient from "@/lib/api-client";

/** A selectable call sheet - either fetched from BE (`existing`, has `id`) or a
 *  user-created custom one (`is_custom`, sent as a new call sheet). */
export type CallSheetOption = {
  id?: string;
  existing?: boolean;
  is_custom?: boolean;
  label: string;
  time: string;
  from_time: string;
  to_time: string;
  hours?: string;
};

export const DEFAULT_CALL_SHEETS: CallSheetOption[] = [
  { id: "regular", label: "Regular", time: "07AM - 06PM", hours: "11 hrs", from_time: "07:00", to_time: "18:00" },
  { id: "afternoon", label: "Afternoon", time: "02PM - 10PM", hours: "8 hrs", from_time: "14:00", to_time: "22:00" },
  { id: "night", label: "Night", time: "07PM - 02AM", hours: "7 hrs", from_time: "19:00", to_time: "02:00" },
  { id: "early_morning", label: "Early Morning", time: "04AM - 10AM", hours: "6 hrs", from_time: "04:00", to_time: "10:00" },
];

// "07:00" -> "07AM", "18:00" -> "06PM", "10:10" -> "10:10AM".
export const fmtTime = (t?: string) => {
  if (!t) return "";
  const [hStr, mStr] = t.split(":");
  const h = Number(hStr);
  const m = Number(mStr || 0);
  if (Number.isNaN(h)) return t;
  const ampm = h >= 12 ? "PM" : "AM";
  const hh = ((h + 11) % 12) + 1;
  return `${String(hh).padStart(2, "0")}${m ? ":" + String(m).padStart(2, "0") : ""}${ampm}`;
};

// "07:00" -> "07:00 AM", "20:00" -> "08:00 PM".
export const fmtTimeFull = (t?: string) => {
  if (!t) return "";
  const [hStr, mStr] = t.split(":");
  const h = Number(hStr);
  const m = Number(mStr || 0);
  if (Number.isNaN(h)) return t;
  const ampm = h >= 12 ? "PM" : "AM";
  const hh = ((h + 11) % 12) + 1;
  return `${String(hh).padStart(2, "0")}:${String(m).padStart(2, "0")} ${ampm}`;
};

const optionKeywords = (opt: CallSheetOption) => `${opt.id ?? ""} ${opt.label ?? ""}`.toLowerCase();

export const iconForOption = (opt: CallSheetOption) => {
  if (opt.is_custom) return Pencil;
  const k = optionKeywords(opt);
  if (k.includes("afternoon")) return CloudSun;
  if (k.includes("night")) return Moon;
  if (k.includes("early") || k.includes("morning")) return Sunrise;
  return Sun;
};

export const colorForOption = (opt: CallSheetOption) => {
  if (opt.is_custom) return "text-zinc-400";
  const k = optionKeywords(opt);
  if (k.includes("afternoon")) return "text-orange-400";
  if (k.includes("night")) return "text-indigo-500";
  if (k.includes("early") || k.includes("morning")) return "text-teal-500";
  return "text-amber-500";
};

export const optionKey = (opt: CallSheetOption) => opt.id ?? opt.label;

interface CallSheetSelectModalProps {
  isOpen: boolean;
  selected: CallSheetOption | null;
  onSelect: (sheet: CallSheetOption) => void;
  onClose: () => void;
}

/**
 * Dedicated call-sheet picker. Fetches the project's call sheets, supports a
 * custom time range, and returns the chosen sheet through `onSelect` on Confirm.
 * Shared by the talent BookingModal and the marketplace cart edit bar.
 */
export default function CallSheetSelectModal({
  isOpen,
  selected,
  onSelect,
  onClose,
}: CallSheetSelectModalProps) {
  const [options, setOptions] = useState<CallSheetOption[]>(DEFAULT_CALL_SHEETS);
  const [draft, setDraft] = useState<CallSheetOption>(selected || DEFAULT_CALL_SHEETS[0]);
  const [customEditing, setCustomEditing] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    setDraft(selected || DEFAULT_CALL_SHEETS[0]);
    setCustomEditing(false);
    let mounted = true;
    (async () => {
      try {
        const res: any = await apiClient.get("/api/call-sheet/");
        const raw = res?.data?.results ?? res?.results ?? res?.data ?? res;
        const list = Array.isArray(raw) ? raw : [];
        if (!mounted || list.length === 0) return;
        const opts: CallSheetOption[] = list.map((cs: any) => ({
          id: cs.id,
          existing: true,
          is_custom: !!cs.is_custom,
          label: cs.name || cs.code || "Call Sheet",
          from_time: cs.from_time || "",
          to_time: cs.to_time || "",
          time: `${fmtTime(cs.from_time)} - ${fmtTime(cs.to_time)}`,
        }));
        setOptions(opts);
        setDraft((prev) => (prev?.is_custom ? prev : selected && opts.some((o) => optionKey(o) === optionKey(selected)) ? selected : opts[0]));
      } catch (err) {
        console.error("Failed to fetch call sheets:", err);
      }
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const applyCustom = () => {
    if (!customName.trim() || !customStart || !customEnd) return;
    setDraft({
      is_custom: true,
      existing: false,
      label: customName.trim(),
      time: `${fmtTime(customStart)} - ${fmtTime(customEnd)}`,
      from_time: customStart,
      to_time: customEnd,
    });
    setCustomEditing(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
      <div className="w-[420px] max-h-[90vh] overflow-y-auto bg-white rounded-2xl shadow-2xl p-5 transform animate-in fade-in zoom-in duration-300">
        {/* Header */}
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-4 h-4 text-[#4880FF]" />
          <h4 className="text-[13px] font-bold uppercase tracking-[0.12em] text-zinc-700">
            Select Production Call Sheet
          </h4>
        </div>

        {/* Call sheets (from BE) + Custom */}
        <div className="space-y-2">
          {options.map((opt) => {
            const isSel = !customEditing && !draft.is_custom && optionKey(draft) === optionKey(opt);
            const Icon = iconForOption(opt);
            return (
              <button
                key={optionKey(opt)}
                onClick={() => {
                  setDraft(opt);
                  setCustomEditing(false);
                }}
                className={cn(
                  "w-full p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all",
                  isSel
                    ? "bg-white border-[#4880FF] shadow-[0_2px_10px_rgba(72,128,255,0.10)]"
                    : "bg-white border-zinc-100 hover:border-zinc-300"
                )}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-zinc-50 flex items-center justify-center">
                    <Icon className={cn("w-5 h-5", colorForOption(opt))} />
                  </div>
                  <div className="text-left">
                    <div className="text-[15px] font-semibold text-zinc-900 leading-tight">{opt.label}</div>
                    <div className="text-[12px] font-medium text-zinc-400">{opt.time}</div>
                  </div>
                </div>
                {isSel && <CheckCircle2 className="w-5 h-5 text-[#4880FF]" strokeWidth={2} />}
              </button>
            );
          })}

          {/* Custom */}
          <button
            onClick={() => setCustomEditing(true)}
            className={cn(
              "w-full p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all",
              customEditing || draft.is_custom
                ? "bg-white border-[#4880FF] shadow-[0_2px_10px_rgba(72,128,255,0.10)]"
                : "bg-white border-zinc-100 hover:border-zinc-300"
            )}
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-zinc-50 flex items-center justify-center">
                <Pencil className="w-5 h-5 text-zinc-400" />
              </div>
              <div className="text-left">
                <div className="text-[15px] font-semibold text-zinc-900 leading-tight">Custom</div>
                <div className="text-[12px] font-medium text-zinc-400">
                  {draft.is_custom && !customEditing ? draft.time : "Pick any time"}
                </div>
              </div>
            </div>
            {draft.is_custom && !customEditing && (
              <CheckCircle2 className="w-5 h-5 text-[#4880FF]" strokeWidth={2} />
            )}
          </button>
        </div>

        {/* Custom call sheet editor */}
        {customEditing && (
          <div className="mt-3 rounded-xl border border-zinc-200 bg-white p-4">
            <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-400 mb-2">
              Custom Call Sheet
            </div>
            <input
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              placeholder="Name (e.g. Split Call Sheet)"
              className="w-full h-10 rounded-lg border border-zinc-200 px-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#4880FF]"
            />
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400 mb-1">Start</div>
                <input
                  type="time"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="w-full h-10 rounded-lg border border-zinc-200 px-3 text-sm text-zinc-900 focus:outline-none focus:border-[#4880FF]"
                />
              </div>
              <div>
                <div className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400 mb-1">End</div>
                <input
                  type="time"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="w-full h-10 rounded-lg border border-zinc-200 px-3 text-sm text-zinc-900 focus:outline-none focus:border-[#4880FF]"
                />
              </div>
            </div>
            <div className="mt-3 flex gap-2">
              <Button
                variant="outline"
                onClick={() => setCustomEditing(false)}
                className="h-10 rounded-lg border-zinc-200 text-zinc-600 font-semibold px-5"
              >
                Back
              </Button>
              <Button
                onClick={applyCustom}
                disabled={!customName.trim() || !customStart || !customEnd}
                className="flex-1 h-10 rounded-lg bg-[#4880FF] hover:bg-[#3D70EF] text-white font-semibold disabled:opacity-50"
              >
                Add
              </Button>
            </div>
          </div>
        )}

        <p className="mt-4 text-center text-[11px] italic text-zinc-400">
          * Call sheet timings apply to the entire roster.
        </p>

        {!customEditing && (
          <div className="flex gap-2 mt-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="h-11 rounded-xl border-zinc-200 text-zinc-600 font-semibold px-6"
            >
              Cancel
            </Button>
            <Button
              onClick={() => onSelect(draft)}
              className="flex-1 h-11 rounded-xl bg-[#4880FF] hover:bg-[#3D70EF] text-white font-semibold text-[15px] shadow-md"
            >
              Confirm
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
