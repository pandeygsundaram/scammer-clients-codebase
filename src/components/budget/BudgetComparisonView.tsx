"use client";

import { useState, useEffect } from "react";
import { ArrowLeft, Share2, Printer, ChevronDown, Check, ChevronUp } from "lucide-react";
import { useBudgetStore } from "@/store/useBudgetStore";
import apiClient from "@/lib/api-client";
import { DJANGO_BUDGET_V2 } from "@/lib/apiRoutes";

function fmt(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  return `₹${n.toLocaleString("en-IN")}`;
}

function ListDropdown({
  label, lists, selected, onSelect,
}: {
  label: string;
  lists: { id: string; name: string }[];
  selected: string;
  onSelect: (id: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const selectedName = lists.find((l) => l.id === selected)?.name ?? "Select";
  return (
    <div className="relative">
      <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest mb-1">{label}</p>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-semibold text-gray-800 hover:bg-gray-50 transition cursor-pointer min-w-[140px]"
      >
        <span className="flex-1 text-left truncate">{selectedName}</span>
        <ChevronDown className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-1 bg-white border border-gray-100 rounded-xl shadow-lg z-40 py-1 min-w-[180px]">
            {lists.map((l) => (
              <button
                key={l.id}
                onClick={() => { onSelect(l.id); setOpen(false); }}
                className="w-full flex items-center gap-2 px-3 py-2 hover:bg-gray-50 text-sm text-gray-700 cursor-pointer"
              >
                <span className="flex-1 text-left">{l.name}</span>
                {l.id === selected && <Check className="w-3.5 h-3.5 text-blue-500" />}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ── Line-item compare types ───────────────────────────────────────
interface LineCompareItem {
  name: string;
  role: string;
  values: Record<string, number>;
  stats: { min: number; max: number; spread: number };
}
interface LineCompareCategory {
  category: string;
  totals: Record<string, number>;
  items: LineCompareItem[];
}
interface LineCompareSection {
  section: string;
  totals: Record<string, number>;
  totals_stats: { spread: number };
  categories: LineCompareCategory[];
}
interface LineCompareData {
  budgets: { id: string; name: string; total: number; total_items?: number }[];
  sections: LineCompareSection[];
  grand_totals: Record<string, number>;
  grand_totals_stats: { spread: number };
}

// ── Day-wise compare types ────────────────────────────────────────
interface DayCompareBudgetSlot {
  exists: boolean;
  total_cost: number;
  scenes: string[];
  locations: string[];
  call_sheets: string[];
}
interface DayCompareItem {
  name: string;
  type: string;
  values: Record<string, { quantity: number; rate: number; total: number; exists: boolean }>;
  diffs: Record<string, { amount: number; type: string }>;
}
interface DayCompareDay {
  shoot_date: string;
  day_number: number;
  budgets: Record<string, DayCompareBudgetSlot>;
  diff: { amount: number; percentage: number };
  details: { items: DayCompareItem[] };
}
interface DayCompareData {
  budgets: { id: string; name: string; total: number }[];
  days: DayCompareDay[];
  grand_totals: Record<string, number>;
}

export default function BudgetComparisonView() {
  const { lists, activeListId, compareSource, setView } = useBudgetStore();

  const fallbackId = lists[0]?.id ?? "";
  const [baseId, setBaseId]       = useState(activeListId ?? fallbackId);
  const [compareId, setCompareId] = useState(lists[1]?.id ?? fallbackId);
  const [loading, setLoading]     = useState(false);

  const [lineData, setLineData] = useState<LineCompareData | null>(null);
  const [dayData, setDayData]   = useState<DayCompareData | null>(null);
  const [expandedDays, setExpandedDays] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!baseId || !compareId || baseId === compareId) return;
    setLoading(true);
    setLineData(null);
    setDayData(null);
    const url = compareSource === "day-wise"
      ? DJANGO_BUDGET_V2.compareDayWise(baseId, compareId)
      : DJANGO_BUDGET_V2.compareLineItems(baseId, compareId);
    apiClient.get(url)
      .then((res: any) => {
        const data = res?.data ?? res;
        console.log(`[compare:${compareSource}]`, data);
        if (compareSource === "day-wise") setDayData(data as DayCompareData);
        else setLineData(data as LineCompareData);
      })
      .catch((err: any) => console.error(`[compare:${compareSource}] error`, err))
      .finally(() => setLoading(false));
  }, [baseId, compareId, compareSource]);

  // derive names + totals from API data if available, else fall back to lists
  const apiBase    = (lineData ?? dayData)?.budgets.find((b) => b.id === baseId);
  const apiCompare = (lineData ?? dayData)?.budgets.find((b) => b.id === compareId);
  const baseName    = apiBase?.name    ?? lists.find((l) => l.id === baseId)?.name    ?? "Budget A";
  const compareName = apiCompare?.name ?? lists.find((l) => l.id === compareId)?.name ?? "Budget B";
  const baseTotal    = apiBase?.total    ?? 0;
  const compareTotal = apiCompare?.total ?? 0;
  const spread       = Math.abs(baseTotal - compareTotal);

  function toggleDay(n: number) {
    setExpandedDays((prev) => {
      const next = new Set(prev);
      next.has(n) ? next.delete(n) : next.add(n);
      return next;
    });
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#F5F6FA]">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-6 py-3.5 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setView(compareSource === "day-wise" ? "day-wise" : "line-items")}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-gray-500" />
          </button>
          <div>
            <h1 className="text-base font-bold text-gray-900">Budget Comparison</h1>
            <p className="text-xs text-gray-400">
              {compareSource === "day-wise" ? "Day-Wise Schedule" : "Line Items"} · Analyzing variances between budgets
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition cursor-pointer">
            <Share2 className="w-4 h-4 text-gray-500" />
          </button>
          <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition cursor-pointer">
            <Printer className="w-4 h-4 text-gray-500" />
          </button>
          <div className="flex items-center gap-3 border border-gray-200 rounded-xl px-4 py-2">
            <ListDropdown label="Base Budget"       lists={lists} selected={baseId}    onSelect={setBaseId}    />
            <svg className="w-4 h-4 text-gray-400 flex-shrink-0 mx-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <ListDropdown label="Comparison Target" lists={lists} selected={compareId} onSelect={setCompareId} />
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
        {baseId === compareId && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl px-5 py-4 text-sm text-yellow-700">
            Select two different budgets to compare.
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-20 text-sm text-gray-400">Loading comparison…</div>
        )}

        {!loading && (lineData || dayData) && (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 truncate">{baseName}</p>
                <p className="text-2xl font-black text-gray-900">{fmt(baseTotal)}</p>
                {lineData && (
                  <p className="text-xs text-gray-400 mt-1">{(apiBase as any)?.total_items ?? "—"} items</p>
                )}
              </div>
              <div className="bg-white rounded-xl border border-gray-100 p-5">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2 truncate">{compareName}</p>
                <p className="text-2xl font-black text-gray-900">{fmt(compareTotal)}</p>
                {lineData && (
                  <p className="text-xs text-gray-400 mt-1">{(apiCompare as any)?.total_items ?? "—"} items</p>
                )}
              </div>
              <div className={`rounded-xl border p-5 ${spread > 0 ? "bg-red-50 border-red-100" : "bg-green-50 border-green-100"}`}>
                <p className={`text-[10px] font-bold uppercase tracking-widest mb-2 ${spread > 0 ? "text-red-400" : "text-green-400"}`}>
                  Net Spread
                </p>
                <p className={`text-2xl font-black ${spread > 0 ? "text-red-600" : "text-green-600"}`}>{fmt(spread)}</p>
                <p className={`text-xs mt-1 font-semibold ${spread > 0 ? "text-red-400" : "text-green-500"}`}>
                  {baseTotal > compareTotal ? `${baseName} costs more` : `${compareName} costs more`}
                </p>
              </div>
            </div>

            {/* ── LINE ITEMS mode ── */}
            {compareSource === "line-items" && lineData && lineData.sections.map((section) => (
              <div key={section.section} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                  <h3 className="text-base font-bold text-gray-900">{section.section}</h3>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="text-gray-400">{baseName}: <span className="font-semibold text-gray-700">{fmt(section.totals[baseId] ?? 0)}</span></span>
                    <span className="text-gray-400">{compareName}: <span className="font-semibold text-gray-700">{fmt(section.totals[compareId] ?? 0)}</span></span>
                    <span className={`font-bold ${section.totals_stats.spread > 0 ? "text-red-500" : "text-green-600"}`}>
                      Spread: {fmt(section.totals_stats.spread)}
                    </span>
                  </div>
                </div>
                {section.categories.map((cat) => (
                  <div key={cat.category}>
                    <div className="px-6 py-2 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">{cat.category}</p>
                      <div className="flex gap-6 text-xs text-gray-400">
                        <span>{baseName}: <span className="font-medium text-gray-700">{fmt(cat.totals[baseId] ?? 0)}</span></span>
                        <span>{compareName}: <span className="font-medium text-gray-700">{fmt(cat.totals[compareId] ?? 0)}</span></span>
                      </div>
                    </div>
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-gray-50">
                          <th className="px-6 py-2 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Name</th>
                          <th className="px-6 py-2 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Role</th>
                          <th className="px-6 py-2 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">{baseName}</th>
                          <th className="px-6 py-2 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">{compareName}</th>
                          <th className="px-6 py-2 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">Spread</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-50">
                        {cat.items.map((item, i) => {
                          const bv = item.values[baseId] ?? 0;
                          const cv = item.values[compareId] ?? 0;
                          const sp = item.stats.spread;
                          return (
                            <tr key={i} className="hover:bg-gray-50 transition">
                              <td className="px-6 py-3 font-medium text-gray-800">{item.name}</td>
                              <td className="px-6 py-3 text-gray-400 text-xs">{item.role}</td>
                              <td className="px-6 py-3 text-right text-gray-600">{bv > 0 ? fmt(bv) : <span className="text-gray-300">—</span>}</td>
                              <td className="px-6 py-3 text-right text-gray-600">{cv > 0 ? fmt(cv) : <span className="text-gray-300">—</span>}</td>
                              <td className={`px-6 py-3 text-right font-bold ${sp > 0 ? "text-red-500" : "text-green-600"}`}>
                                {fmt(sp)}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ))}
              </div>
            ))}

            {/* ── DAY-WISE mode ── */}
            {compareSource === "day-wise" && dayData && (
              <div className="space-y-3">
                {dayData.days.map((day) => {
                  const expanded = expandedDays.has(day.day_number);
                  const baseSlot    = day.budgets[baseId];
                  const compareSlot = day.budgets[compareId];
                  const diffAmt     = day.diff.amount;
                  const diffPct     = day.diff.percentage;
                  return (
                    <div key={day.day_number} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
                      {/* Day header row */}
                      <div className="grid grid-cols-[auto_1fr_1fr_1fr_auto] gap-4 px-6 py-4 items-center">
                        <div>
                          <span className="bg-gray-900 text-white text-xs font-bold px-2 py-0.5 rounded">Day {day.day_number}</span>
                          <p className="text-xs text-gray-400 mt-1">{day.shoot_date}</p>
                        </div>

                        {/* Base budget slot */}
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase mb-0.5 truncate">{baseName}</p>
                          {baseSlot?.exists ? (
                            <>
                              <p className="text-sm font-bold text-gray-900">{fmt(baseSlot.total_cost)}</p>
                              {baseSlot.scenes.length > 0 && (
                                <p className="text-xs text-gray-400">{baseSlot.scenes.length} scenes</p>
                              )}
                            </>
                          ) : (
                            <span className="text-xs text-gray-300 italic">Not scheduled</span>
                          )}
                        </div>

                        {/* Compare budget slot */}
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase mb-0.5 truncate">{compareName}</p>
                          {compareSlot?.exists ? (
                            <>
                              <p className="text-sm font-bold text-gray-900">{fmt(compareSlot.total_cost)}</p>
                              {compareSlot.scenes.length > 0 && (
                                <p className="text-xs text-gray-400">{compareSlot.scenes.length} scenes</p>
                              )}
                            </>
                          ) : (
                            <span className="text-xs text-gray-300 italic">Not scheduled</span>
                          )}
                        </div>

                        {/* Diff */}
                        <div>
                          <p className="text-[10px] font-bold text-gray-400 uppercase mb-0.5">Diff</p>
                          <p className={`text-sm font-bold ${diffAmt < 0 ? "text-red-500" : diffAmt > 0 ? "text-green-600" : "text-gray-400"}`}>
                            {diffAmt !== 0 ? (diffAmt > 0 ? "+" : "") + fmt(Math.abs(diffAmt)) : "—"}
                          </p>
                          {diffPct !== 0 && (
                            <p className="text-xs text-gray-400">{diffPct > 0 ? "+" : ""}{diffPct.toFixed(0)}%</p>
                          )}
                        </div>

                        <button
                          onClick={() => toggleDay(day.day_number)}
                          className="p-1.5 rounded-lg hover:bg-gray-100 transition cursor-pointer text-gray-400"
                        >
                          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                        </button>
                      </div>

                      {/* Expanded items */}
                      {expanded && day.details.items.length > 0 && (
                        <div className="border-t border-gray-100 bg-gray-50 px-6 py-4">
                          <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Item Breakdown</p>
                          <table className="w-full text-sm">
                            <thead>
                              <tr className="border-b border-gray-200">
                                <th className="pb-2 text-left text-[10px] font-bold text-gray-400 uppercase">Name</th>
                                <th className="pb-2 text-left text-[10px] font-bold text-gray-400 uppercase">Type</th>
                                <th className="pb-2 text-right text-[10px] font-bold text-gray-400 uppercase">{baseName}</th>
                                <th className="pb-2 text-right text-[10px] font-bold text-gray-400 uppercase">{compareName}</th>
                                <th className="pb-2 text-right text-[10px] font-bold text-gray-400 uppercase">Status</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                              {day.details.items.map((item, i) => {
                                const bv = item.values[baseId];
                                const cv = item.values[compareId];
                                const diffEntry = Object.values(item.diffs)[0];
                                return (
                                  <tr key={i} className="hover:bg-white transition">
                                    <td className="py-2.5 font-medium text-gray-800">{item.name}</td>
                                    <td className="py-2.5 text-xs text-gray-400 capitalize">{item.type}</td>
                                    <td className="py-2.5 text-right text-gray-600">
                                      {bv?.exists ? fmt(bv.total) : <span className="text-gray-300">—</span>}
                                    </td>
                                    <td className="py-2.5 text-right text-gray-600">
                                      {cv?.exists ? fmt(cv.total) : <span className="text-gray-300">—</span>}
                                    </td>
                                    <td className="py-2.5 text-right">
                                      {diffEntry && (
                                        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                                          diffEntry.type === "added"   ? "bg-green-100 text-green-700" :
                                          diffEntry.type === "removed" ? "bg-red-100 text-red-600"    :
                                                                         "bg-yellow-100 text-yellow-700"
                                        }`}>
                                          {diffEntry.type}
                                        </span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                            </tbody>
                          </table>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
