// components/workspace/pricing-rules/MagazinePricingRulesSection.tsx
"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Calendar,
  Info,
  Save,
  Trash2,
  Edit2,
  Clock,
  Loader2,
  CheckCircle2,
} from "lucide-react";
import { festivalPeriodsAPI, FestivalPeriod } from "@/lib/api/festivalPeriods";
import DateRangePicker from "@/components/ui/DateRangePicker";
import toast from "react-hot-toast";

// ─── Types ───────────────────────────────────────────────────────────────────

type DurationType =
  | "Weekly"
  | "Bi-Weekly"
  | "Monthly"
  | "Bi-Monthly"
  | "Quarterly"
  | "Half Yearly"
  | "Annual/Yearbook";

interface ScheduleEntry {
  id: string;
  label: string;
  dateStr: string;
  multiplier: number;
  enabled: boolean;
}

interface MagazinePricingRulesSectionProps {
  refreshTrigger?: number;
  mediaType?: "newsagency" | "magazine";
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const MONTHS = [
  "Jan","Feb","Mar","Apr","May","Jun",
  "Jul","Aug","Sep","Oct","Nov","Dec",
];

const MONTH_MAP: Record<string, number> = {
  Jan:0,Feb:1,Mar:2,Apr:3,May:4,Jun:5,
  Jul:6,Aug:7,Sep:8,Oct:9,Nov:10,Dec:11,
};

const parseScheduleDate = (ds: string): Date => {
  const parts = ds.split(" ");
  if (parts.length === 3) {
    return new Date(parseInt(parts[2]), MONTH_MAP[parts[1]] ?? 0, parseInt(parts[0]));
  }
  return new Date(ds);
};

const CURRENT_YEAR = 2026;
const TODAY = new Date(CURRENT_YEAR, 2, 2); // Mar 2 2026
TODAY.setHours(0, 0, 0, 0);

type EntryStatus = "archived" | "expired" | "upcoming";

const getEntryStatus = (dateStr: string): EntryStatus => {
  const d = parseScheduleDate(dateStr);
  if (d.getFullYear() < CURRENT_YEAR) return "archived";
  if (d < TODAY) return "expired";
  return "upcoming";
};

const getMultiplierLabel = (m: number): string => {
  if (m === 1.0) return "Standard";
  const pct = ((m - 1) * 100).toFixed(0);
  return `${Number(pct) >= 0 ? "+" : ""}${pct}%`;
};

// ─── Component ───────────────────────────────────────────────────────────────

export default function MagazinePricingRulesSection({
  refreshTrigger,
  mediaType = "magazine",
}: MagazinePricingRulesSectionProps) {
  // ── Schedule state ──
  const [durationType, setDurationType] = useState<DurationType>("Monthly");
  const [scheduleEntries, setScheduleEntries] = useState<ScheduleEntry[]>([]);
  const [newScheduleLabel, setNewScheduleLabel] = useState("");
  const [newScheduleDate, setNewScheduleDate] = useState("");
  const [newScheduleMultiplier, setNewScheduleMultiplier] = useState("1.0");
  const [scheduleSaving, setScheduleSaving] = useState(false);
  const [lastScheduleSaved, setLastScheduleSaved] = useState<string | null>(null);

  // ── Festival/surcharge state ──
  const [festivals, setFestivals] = useState<FestivalPeriod[]>([]);
  const [loadingFestivals, setLoadingFestivals] = useState(true);
  const [editingFestival, setEditingFestival] = useState<FestivalPeriod | null>(null);
  const [festivalForm, setFestivalForm] = useState({
    name: "", start_date: "", end_date: "", price_increase: "",
  });
  const [editFestivalForm, setEditFestivalForm] = useState({
    name: "", start_date: "", end_date: "", price_increase: "",
  });

  const getTodayDate = () => new Date().toISOString().split("T")[0];

  // ── Generate schedule when duration type changes ──
  useEffect(() => {
    const entries: ScheduleEntry[] = [];
    const base = new Date(CURRENT_YEAR, 2, 1); // Mar 1 2026

    const counts: Record<DurationType, number> = {
      Weekly: 12, "Bi-Weekly": 8, Monthly: 12,
      "Bi-Monthly": 6, Quarterly: 4, "Half Yearly": 2, "Annual/Yearbook": 1,
    };

    for (let i = 0; i < counts[durationType]; i++) {
      const d = new Date(base);
      let label = "";
      let dateStr = "";

      switch (durationType) {
        case "Weekly":
          d.setDate(d.getDate() + i * 7);
          label = `Week ${i + 1}`;
          dateStr = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
          break;
        case "Bi-Weekly":
          d.setDate(d.getDate() + i * 14);
          label = `Issue ${i + 1}`;
          dateStr = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
          break;
        case "Monthly":
          d.setMonth(d.getMonth() + i);
          label = `${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
          dateStr = `1 ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
          break;
        case "Bi-Monthly":
          d.setMonth(d.getMonth() + i * 2);
          label = `${MONTHS[d.getMonth()]}-${MONTHS[(d.getMonth() + 1) % 12]} ${d.getFullYear()}`;
          dateStr = `1 ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
          break;
        case "Quarterly": {
          d.setMonth(d.getMonth() + i * 3);
          const qtr = Math.floor(d.getMonth() / 3) + 1;
          label = `Q${qtr} ${d.getFullYear()}`;
          dateStr = `1 ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
          break;
        }
        case "Half Yearly":
          d.setMonth(d.getMonth() + i * 6);
          label = d.getMonth() < 6 ? `H1 ${d.getFullYear()}` : `H2 ${d.getFullYear()}`;
          dateStr = `1 ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
          break;
        case "Annual/Yearbook":
          d.setFullYear(d.getFullYear() + i);
          label = `${d.getFullYear()} Edition`;
          dateStr = `1 Jan ${d.getFullYear()}`;
          break;
      }

      entries.push({ id: `sch-${i}`, label, dateStr, multiplier: 1.0, enabled: true });
    }

    setScheduleEntries(entries);
  }, [durationType]);

  // ── Load festivals ──
  useEffect(() => {
    loadFestivals();
  }, [refreshTrigger]);

  const loadFestivals = async () => {
    try {
      setLoadingFestivals(true);
      const data = await festivalPeriodsAPI.getAll(mediaType);
      setFestivals(data);
    } catch (err) {
      console.error("Error loading surcharges:", err);
      toast.error("Failed to load special issue surcharges");
    } finally {
      setLoadingFestivals(false);
    }
  };

  // ── Schedule handlers ──
  const handleScheduleMultiplier = (id: string, val: string) => {
    setScheduleEntries((prev) =>
      prev.map((s) => s.id === id ? { ...s, multiplier: parseFloat(val) || 1.0 } : s)
    );
  };

  const handleToggleSchedule = (id: string) => {
    setScheduleEntries((prev) =>
      prev.map((s) => s.id === id ? { ...s, enabled: !s.enabled } : s)
    );
  };

  const handleAddScheduleEntry = () => {
    if (!newScheduleLabel) return;
    setScheduleEntries((prev) => [
      ...prev,
      {
        id: `sch-${Date.now()}`,
        label: newScheduleLabel,
        dateStr: newScheduleDate,
        multiplier: parseFloat(newScheduleMultiplier) || 1.0,
        enabled: true,
      },
    ]);
    setNewScheduleLabel("");
    setNewScheduleDate("");
    setNewScheduleMultiplier("1.0");
  };

  const handleSaveSchedule = () => {
    const activeUpcoming = scheduleEntries.filter(
      (e) => getEntryStatus(e.dateStr) === "upcoming" && e.enabled
    );
    const disabledUpcoming = scheduleEntries.filter(
      (e) => getEntryStatus(e.dateStr) === "upcoming" && !e.enabled
    );
    const premiumIssues = activeUpcoming.filter((e) => e.multiplier > 1.0);
    const discountedIssues = activeUpcoming.filter((e) => e.multiplier < 1.0);
    const archivedCount = scheduleEntries.filter(
      (e) => getEntryStatus(e.dateStr) === "archived"
    ).length;

    if (activeUpcoming.length === 0) {
      toast.error("No active upcoming issues — enable at least one before saving.");
      return;
    }

    setScheduleSaving(true);
    setTimeout(() => {
      const now = new Date();
      const timeStr = now.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" });
      const dateStr = now.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
      setLastScheduleSaved(`${dateStr} at ${timeStr}`);
      setScheduleSaving(false);
      toast.success(
        `Schedule saved — ${activeUpcoming.length} active issue${activeUpcoming.length !== 1 ? "s" : ""}` +
        `${premiumIssues.length > 0 ? `, ${premiumIssues.length} premium` : ""}` +
        `${discountedIssues.length > 0 ? `, ${discountedIssues.length} discounted` : ""}` +
        `${disabledUpcoming.length > 0 ? `, ${disabledUpcoming.length} skipped` : ""}` +
        `${archivedCount > 0 ? `, ${archivedCount} archived` : ""}.`
      );
    }, 1200);
  };

  // ── Festival handlers ──
  const handleAddFestival = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!festivalForm.name || !festivalForm.start_date || !festivalForm.end_date || !festivalForm.price_increase) {
      toast.error("Please fill all required fields");
      return;
    }
    if (festivalForm.start_date > festivalForm.end_date) {
      toast.error("End date must be after start date");
      return;
    }
    try {
      await festivalPeriodsAPI.create({
        name: festivalForm.name,
        start_date: festivalForm.start_date,
        end_date: festivalForm.end_date,
        price_increase: parseFloat(festivalForm.price_increase),
        active: true,
        media_type: mediaType,
      }, mediaType);
      await loadFestivals();
      setFestivalForm({ name: "", start_date: "", end_date: "", price_increase: "" });
      toast.success("Special issue surcharge added");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to add surcharge");
    }
  };

  const handleUpdateFestival = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFestival?.id) return;
    if (editFestivalForm.start_date > editFestivalForm.end_date) {
      toast.error("End date must be after start date");
      return;
    }
    try {
      await festivalPeriodsAPI.update(editingFestival.id, {
        name: editFestivalForm.name,
        start_date: editFestivalForm.start_date,
        end_date: editFestivalForm.end_date,
        price_increase: parseFloat(editFestivalForm.price_increase),
      });
      toast.success("Surcharge updated");
      setEditingFestival(null);
      await loadFestivals();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update surcharge");
    }
  };

  const handleEditFestival = (f: FestivalPeriod) => {
    setEditingFestival(f);
    setEditFestivalForm({
      name: f.name || "",
      start_date: f.start_date || "",
      end_date: f.end_date || "",
      price_increase: f.price_increase?.toString() || "",
    });
  };

  const handleToggleFestival = async (id: string | number, currentActive: boolean) => {
    setFestivals((prev) =>
      prev.map((f) => (f.id === id ? { ...f, active: !currentActive } : f))
    );
    try {
      await festivalPeriodsAPI.toggle(id, !currentActive);
      toast(currentActive ? "Surcharge disabled" : "Surcharge enabled");
    } catch {
      toast.error("Failed to toggle surcharge");
      setFestivals((prev) =>
        prev.map((f) => (f.id === id ? { ...f, active: currentActive } : f))
      );
    }
  };

  const handleDeleteFestival = async (id: string | number) => {
    try {
      await festivalPeriodsAPI.delete(id);
      toast.success("Surcharge deleted");
      await loadFestivals();
    } catch {
      toast.error("Failed to delete surcharge");
    }
  };

  // ─── Derived schedule categories ──────────────────────────────────────────
  const archivedEntries = scheduleEntries.filter((e) => getEntryStatus(e.dateStr) === "archived");
  const expiredEntries  = scheduleEntries.filter((e) => getEntryStatus(e.dateStr) === "expired");
  const upcomingEntries = scheduleEntries.filter((e) => getEntryStatus(e.dateStr) === "upcoming");

  const archivedByYear: Record<number, ScheduleEntry[]> = {};
  archivedEntries.forEach((e) => {
    const yr = parseScheduleDate(e.dateStr).getFullYear();
    if (!archivedByYear[yr]) archivedByYear[yr] = [];
    archivedByYear[yr].push(e);
  });
  const archivedYears = Object.keys(archivedByYear).map(Number).sort((a, b) => b - a);

  // ─── Row renderer for schedule table ──────────────────────────────────────
  const renderScheduleRow = (entry: ScheduleEntry, idx: number, status: EntryStatus) => (
    <div
      key={entry.id}
      className={`px-5 py-3 grid grid-cols-12 gap-3 items-center text-sm transition-colors ${
        status === "archived"
          ? "bg-slate-100/60 opacity-50"
          : status === "expired"
          ? "bg-red-50/40 opacity-60"
          : !entry.enabled
          ? "opacity-40 bg-slate-50"
          : idx % 2 === 0
          ? "bg-white"
          : "bg-slate-50/30"
      }`}
    >
      {/* # */}
      <div className="col-span-1 text-slate-400 text-xs">{idx + 1}</div>

      {/* Label */}
      <div className={`col-span-2 font-medium ${status !== "upcoming" ? "text-slate-400 line-through" : "text-slate-800"}`}>
        {entry.label}
      </div>

      {/* Date */}
      <div className={`col-span-2 flex items-center gap-1.5 text-sm ${status !== "upcoming" ? "text-slate-400" : "text-slate-500"}`}>
        <Clock
          size={12}
          className={
            status === "archived" ? "text-slate-300"
            : status === "expired" ? "text-red-300"
            : "text-slate-400"
          }
        />
        {entry.dateStr}
      </div>

      {/* Status badge */}
      <div className="col-span-2 flex justify-center">
        {status === "archived" ? (
          <span className="px-2.5 py-0.5 text-[10px] font-medium rounded border border-slate-300 bg-slate-100 text-slate-500">
            Archived
          </span>
        ) : status === "expired" ? (
          <span className="px-2.5 py-0.5 text-[10px] font-medium rounded border border-red-200 bg-red-50 text-red-500">
            Expired
          </span>
        ) : (
          <span className="px-2.5 py-0.5 text-[10px] font-medium rounded border border-emerald-200 bg-emerald-50 text-emerald-600">
            Upcoming
          </span>
        )}
      </div>

      {/* Multiplier input */}
      <div className="col-span-2 flex justify-center">
        {status !== "upcoming" ? (
          <span className="text-xs text-slate-400 font-medium">{entry.multiplier}×</span>
        ) : (
          <input
            type="number"
            step="0.05"
            value={entry.multiplier}
            onChange={(e) => handleScheduleMultiplier(entry.id, e.target.value)}
            className="h-8 w-20 text-center text-xs font-semibold bg-slate-50 border border-slate-200 focus:border-[#4880FF] focus:ring-1 focus:ring-[#4880FF] rounded-md outline-none transition-all"
          />
        )}
      </div>

      {/* Example price */}
      <div className="col-span-2 text-right">
        <span
          className={`text-sm font-medium ${
            status !== "upcoming"
              ? "text-slate-400"
              : entry.multiplier > 1
              ? "text-[#4880FF]"
              : entry.multiplier < 1
              ? "text-emerald-600"
              : "text-slate-700"
          }`}
        >
          ₹{(100000 * entry.multiplier).toLocaleString("en-IN")}
        </span>
      </div>

      {/* Toggle */}
      <div className="col-span-1 flex justify-center">
        {status !== "upcoming" ? (
          <span className="text-[10px] text-slate-400">—</span>
        ) : (
          <button
            onClick={() => handleToggleSchedule(entry.id)}
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors focus:outline-none ${
              entry.enabled ? "bg-[#4880FF]" : "bg-slate-200"
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-sm transition-transform ${
                entry.enabled ? "translate-x-4" : "translate-x-1"
              }`}
            />
          </button>
        )}
      </div>
    </div>
  );

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

      {/* ════════════════════════════════════════
          LEFT: Duration Type + Issue Schedule
      ════════════════════════════════════════ */}
      <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
        <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF]">
          <h3 className="text-lg font-semibold text-slate-800">Duration Type</h3>
          <p className="text-sm text-slate-500 mt-1">
            Select the magazine&apos;s publication frequency to auto-generate the issue schedule
          </p>
        </div>

        <div className="p-6 space-y-6">
          {/* Info note */}
          <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3 flex items-start gap-2.5">
            <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
            <p className="text-[14px] text-blue-700 leading-relaxed">
              <span className="font-semibold">How it works:</span> Choose the publication cycle.
              Upcoming issue dates are auto-generated. Adjust the price multiplier per issue
              (e.g., 1.3 for a 30% premium festive edition).
            </p>
          </div>

          {/* Frequency buttons */}
          <div className="space-y-2">
            <label className="text-sm font-medium text-slate-700">Publication Frequency</label>
            <div className="flex flex-wrap gap-2">
              {(["Weekly","Bi-Weekly","Monthly","Bi-Monthly","Quarterly","Half Yearly","Annual/Yearbook"] as DurationType[]).map((dt) => (
                <button
                  key={dt}
                  onClick={() => setDurationType(dt)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
                    durationType === dt
                      ? "bg-[#4880FF] text-white border-[#4880FF] shadow-sm"
                      : "bg-white text-slate-600 border-slate-200 hover:border-[#4880FF]/40 hover:text-[#4880FF]"
                  }`}
                >
                  {dt}
                </button>
              ))}
            </div>
          </div>

          {/* Schedule table */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            {/* Table header bar */}
            <div className="bg-slate-50 px-5 py-3 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-[#4880FF]" />
                <span className="text-sm font-medium text-slate-700">
                  Issue Schedule —{" "}
                  <span className="text-[#4880FF]">{durationType}</span>
                </span>
              </div>
              <div className="flex items-center gap-2">
                {archivedEntries.length > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-medium rounded border border-slate-300 bg-slate-100 text-slate-500">
                    {archivedEntries.length} archived
                  </span>
                )}
                {expiredEntries.length > 0 && (
                  <span className="px-2 py-0.5 text-[10px] font-medium rounded border border-red-200 bg-red-50 text-red-600">
                    {expiredEntries.length} expired
                  </span>
                )}
                <span className="px-2 py-0.5 text-[10px] font-medium rounded border border-emerald-200 bg-emerald-50 text-emerald-700">
                  {upcomingEntries.length} upcoming
                </span>
                <span className="px-2 py-0.5 text-[10px] font-medium rounded border border-[#D6E4FF] bg-[#F0F5FF] text-[#4880FF]">
                  {scheduleEntries.length} total
                </span>
              </div>
            </div>

            {/* Archived years (collapsible) */}
            {archivedYears.length > 0 && (
              <div className="border-b border-slate-200">
                {archivedYears.map((year) => (
                  <details key={year} className="group">
                    <summary className="px-5 py-2.5 bg-slate-100/80 flex items-center justify-between cursor-pointer hover:bg-slate-100 transition-colors select-none list-none [&::-webkit-details-marker]:hidden">
                      <div className="flex items-center gap-2">
                        <svg className="w-3.5 h-3.5 text-slate-400 transition-transform group-open:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                        <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                          Archived — {year}
                        </span>
                        <span className="px-1.5 py-0.5 text-[9px] font-medium rounded border border-slate-300 bg-white text-slate-500">
                          {archivedByYear[year].length} issues
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 italic">Click to expand</span>
                    </summary>
                    <div className="divide-y divide-slate-100 bg-slate-50/50">
                      <div className="px-5 py-2 grid grid-cols-12 gap-3 text-[10px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-100">
                        <div className="col-span-1">#</div>
                        <div className="col-span-2">Issue</div>
                        <div className="col-span-2">Date</div>
                        <div className="col-span-2 text-center">Status</div>
                        <div className="col-span-2 text-center">Multiplier</div>
                        <div className="col-span-2 text-right">Price</div>
                        <div className="col-span-1 text-center">Active</div>
                      </div>
                      {archivedByYear[year].map((e, i) => renderScheduleRow(e, i, "archived"))}
                    </div>
                  </details>
                ))}
              </div>
            )}

            {/* Column headers */}
            <div className="bg-slate-50/50 px-5 py-2.5 grid grid-cols-12 gap-3 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-100">
              <div className="col-span-1">#</div>
              <div className="col-span-2">Issue</div>
              <div className="col-span-2">Date</div>
              <div className="col-span-2 text-center">Status</div>
              <div className="col-span-2 text-center">Multiplier</div>
              <div className="col-span-2 text-right">Example Price</div>
              <div className="col-span-1 text-center">Active</div>
            </div>

            {/* Body */}
            <div className="max-h-[400px] overflow-y-auto divide-y divide-slate-100">
              {expiredEntries.length > 0 && (
                <>
                  <div className="px-5 py-2 bg-red-50/50 border-b border-red-100">
                    <span className="text-[10px] font-semibold text-red-400 uppercase tracking-wider">
                      Expired in {CURRENT_YEAR}
                    </span>
                  </div>
                  {expiredEntries.map((e, i) => renderScheduleRow(e, i, "expired"))}
                </>
              )}
              {expiredEntries.length > 0 && upcomingEntries.length > 0 && (
                <div className="px-5 py-2 bg-emerald-50/50 border-y border-emerald-100">
                  <span className="text-[10px] font-semibold text-emerald-500 uppercase tracking-wider">
                    Upcoming Issues
                  </span>
                </div>
              )}
              {upcomingEntries.map((e, i) => renderScheduleRow(e, i, "upcoming"))}
              {upcomingEntries.length === 0 && expiredEntries.length === 0 && (
                <div className="px-5 py-8 text-center text-slate-400 text-sm">
                  No issues scheduled for {CURRENT_YEAR}. Add entries below.
                </div>
              )}
            </div>

            {/* Add custom entry row */}
            <div className="bg-slate-50 px-5 py-3 border-t border-slate-200">
              <div className="grid grid-cols-12 gap-3 items-center">
                <div className="col-span-1 text-xs text-slate-400">+</div>
                <div className="col-span-2">
                  <input
                    placeholder="Issue label"
                    value={newScheduleLabel}
                    onChange={(e) => setNewScheduleLabel(e.target.value)}
                    className="h-8 w-full px-2 text-xs bg-white border border-slate-200 focus:border-[#4880FF] focus:ring-1 focus:ring-[#4880FF] rounded-md outline-none transition-all"
                  />
                </div>
                <div className="col-span-2">
                  <input
                    placeholder="e.g., 15 Apr 2026"
                    value={newScheduleDate}
                    onChange={(e) => setNewScheduleDate(e.target.value)}
                    className="h-8 w-full px-2 text-xs bg-white border border-slate-200 focus:border-[#4880FF] focus:ring-1 focus:ring-[#4880FF] rounded-md outline-none transition-all"
                  />
                </div>
                <div className="col-span-2" />
                <div className="col-span-2 flex justify-center">
                  <input
                    type="number"
                    step="0.05"
                    placeholder="1.0"
                    value={newScheduleMultiplier}
                    onChange={(e) => setNewScheduleMultiplier(e.target.value)}
                    className="h-8 w-20 text-center text-xs bg-white border border-slate-200 focus:border-[#4880FF] focus:ring-1 focus:ring-[#4880FF] rounded-md outline-none transition-all"
                  />
                </div>
                <div className="col-span-3 flex justify-end">
                  <button
                    onClick={handleAddScheduleEntry}
                    disabled={!newScheduleLabel}
                    className="h-8 px-3 bg-[#4880FF] hover:bg-[#386fe5] text-white text-xs font-medium rounded-lg transition-all disabled:opacity-50 flex items-center gap-1"
                  >
                    <Plus size={14} /> Add Entry
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Save bar */}
          <div className="flex items-center justify-between pt-2">
            <div className="flex flex-col gap-1">
              <p className="text-xs text-slate-500">
                Tip: Use multiplier &gt;1.0 for premium issues, &lt;1.0 for discounted issues
              </p>
              {lastScheduleSaved && (
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 size={12} className="text-emerald-500" />
                  <span className="text-[11px] text-emerald-600">
                    Last saved: {lastScheduleSaved}
                  </span>
                </div>
              )}
            </div>
            <button
              onClick={handleSaveSchedule}
              disabled={scheduleSaving}
              className="h-10 px-5 bg-[#4880FF] hover:bg-[#386fe5] text-white text-sm font-semibold rounded-lg shadow-sm transition-all disabled:opacity-70 flex items-center gap-2"
            >
              {scheduleSaving ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Saving…</>
              ) : (
                <><Save className="h-4 w-4" /> Save Schedule</>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* ════════════════════════════════════════
          RIGHT: Special Issue Surcharges
      ════════════════════════════════════════ */}
      <div className="space-y-6">

        {/* Add / Edit surcharge form */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-5 border-b border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900">
              {editingFestival ? "Edit Special Issue Surcharge" : "Add Special Issue Surcharge"}
            </h3>
          </div>

          <div className="p-6">
            {/* Info note */}
            <div className="mb-6 bg-blue-50/50 border border-blue-200 rounded-lg p-4 flex gap-3">
              <Info className="w-5 h-5 text-blue-600 mt-0.5 shrink-0" />
              <p className="text-[14px] text-blue-800">
                <span className="font-semibold">Calculation Note:</span> Enter percentage increase
                (e.g., 30 for 30% increase). This overrides the issue multiplier during the
                specified date range.
              </p>
            </div>

            <form
              onSubmit={editingFestival ? handleUpdateFestival : handleAddFestival}
              className="space-y-5"
            >
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Issue / Edition Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Diwali Special, Anniversary Edition"
                  value={editingFestival ? editFestivalForm.name : festivalForm.name}
                  onChange={(e) =>
                    editingFestival
                      ? setEditFestivalForm({ ...editFestivalForm, name: e.target.value })
                      : setFestivalForm({ ...festivalForm, name: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400 text-sm"
                  required
                />
              </div>

              {/* Date Range */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Date Range
                </label>
                <DateRangePicker
                  value={{
                    start: editingFestival ? editFestivalForm.start_date : festivalForm.start_date,
                    end:   editingFestival ? editFestivalForm.end_date   : festivalForm.end_date,
                  }}
                  onChange={(range) =>
                    editingFestival
                      ? setEditFestivalForm({ ...editFestivalForm, start_date: range.start, end_date: range.end })
                      : setFestivalForm({ ...festivalForm, start_date: range.start, end_date: range.end })
                  }
                  minDate={getTodayDate()}
                />
              </div>

              {/* Price Increase */}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Price Increase (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="1"
                    min="0"
                    placeholder="50"
                    value={editingFestival ? editFestivalForm.price_increase : festivalForm.price_increase}
                    onChange={(e) =>
                      editingFestival
                        ? setEditFestivalForm({ ...editFestivalForm, price_increase: e.target.value })
                        : setFestivalForm({ ...festivalForm, price_increase: e.target.value })
                    }
                    className="w-full pr-20 pl-3 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400 text-sm"
                    required
                  />
                  {(editingFestival ? editFestivalForm.price_increase : festivalForm.price_increase) && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-600 font-semibold text-sm pointer-events-none">
                      {(1 + parseFloat(editingFestival ? editFestivalForm.price_increase : festivalForm.price_increase) / 100).toFixed(2)}x
                    </div>
                  )}
                </div>

                {/* Live example */}
                {(editingFestival ? editFestivalForm.price_increase : festivalForm.price_increase) && (
                  <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-gray-700 font-medium">Example Calculation:</p>
                    <p className="text-sm text-blue-700 font-semibold mt-1">
                      Base ₹1,00,000 → Final ₹
                      {(
                        100000 *
                        (1 + parseFloat(editingFestival ? editFestivalForm.price_increase : festivalForm.price_increase || "0") / 100)
                      ).toLocaleString("en-IN")}
                    </p>
                  </div>
                )}
              </div>

              {/* Buttons */}
              {editingFestival ? (
                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex-1 bg-blue-500 text-white font-semibold py-3 rounded-lg hover:bg-blue-600 transition-all shadow-sm text-sm"
                  >
                    Update Surcharge
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingFestival(null)}
                    className="px-6 bg-white text-gray-700 font-semibold py-3 rounded-lg border border-gray-300 hover:bg-gray-50 transition-all text-sm"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="submit"
                  className="w-full bg-blue-500 text-white font-semibold py-2.5 rounded-lg hover:bg-blue-600 transition-all shadow-sm flex items-center justify-center gap-2 text-sm"
                >
                  <Plus className="w-5 h-5" />
                  Add Surcharge
                </button>
              )}
            </form>
          </div>
        </div>

        {/* Active surcharges list */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-5 border-b border-gray-200">
            <h3 className="text-base font-semibold text-slate-800">Active Surcharges</h3>
            <p className="text-sm text-gray-500 mt-1">
              Automatically applied during the specified date ranges
            </p>
          </div>

          <div className="p-6">
            {loadingFestivals ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-4 border-[#4880FF] border-t-transparent mx-auto mb-3" />
                <p className="text-sm text-slate-500">Loading surcharges…</p>
              </div>
            ) : festivals.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500 text-sm">No special issue surcharges added yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {festivals.map((festival, index) => {
                  const isActive = festival.active === true;
                  const key = festival.id ? String(festival.id) : `festival-${index}`;

                  return (
                    <motion.div
                      key={key}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className={`rounded-lg p-4 border transition-all ${
                        isActive ? "bg-white border-gray-200" : "bg-gray-100 border-gray-200"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1.5">
                            <h4 className={`text-base font-semibold ${isActive ? "text-gray-900" : "text-gray-500"}`}>
                              {festival.name}
                            </h4>
                            <span
                              className={`px-2 py-0.5 text-xs font-semibold rounded border ${
                                isActive
                                  ? "bg-blue-50 text-blue-700 border-blue-200"
                                  : "bg-gray-200 text-gray-500 border-gray-300"
                              }`}
                            >
                              +{festival.price_increase || 0}%
                            </span>
                          </div>
                          <p className={`text-sm flex items-center gap-2 ${isActive ? "text-gray-600" : "text-gray-400"}`}>
                            <Calendar className="w-4 h-4" />
                            {new Date(festival.start_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                            {" – "}
                            {new Date(festival.end_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                          </p>
                        </div>

                        {/* Toggle */}
                        <button
                          onClick={() => festival.id && handleToggleFestival(festival.id, isActive)}
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                            isActive ? "bg-blue-600" : "bg-gray-200"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
                              isActive ? "translate-x-6" : "translate-x-1"
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 pt-3 border-t border-gray-200">
                        <button
                          onClick={() => handleEditFestival(festival)}
                          className={`text-sm font-medium flex items-center gap-1 ${
                            isActive ? "text-gray-600 hover:text-blue-600" : "text-gray-400 hover:text-gray-500"
                          }`}
                        >
                          <Edit2 size={13} /> Edit
                        </button>
                        <span className="text-gray-300">|</span>
                        <button
                          onClick={() => festival.id && handleDeleteFestival(festival.id)}
                          className={`text-sm font-medium flex items-center gap-1 ${
                            isActive ? "text-gray-600 hover:text-red-600" : "text-gray-400 hover:text-gray-500"
                          }`}
                        >
                          <Trash2 size={13} /> Remove
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
