"use client";

import { useState, useEffect } from "react";
import { Search, Download, RefreshCw, Plus, Pencil, ChevronDown, ChevronUp, Trash2, MapPin, Clapperboard, FileText, Clock3 } from "lucide-react";
import { useBudgetStore } from "@/store/useBudgetStore";
import { useAuditionStore } from "@/store/useAuditionStore";
import BudgetViewSwitcher from "./BudgetViewSwitcher";
import AddShootingDayDialog from "./AddShootingDayDialog";
import AddFromLineItemsDialog from "./AddFromLineItemsDialog";
import BudgetReportOverlay from "./BudgetReportOverlay";

function fmt(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(0)}L`;
  return `₹${n.toLocaleString("en-IN")}`;
}

export default function DayWiseView() {
  const {
    activeListId, lists, shootingDays, dayItems,
    fetchShootingDays, fetchDayItems,
    addCustomItemToDay, removeDayItem,
    setView, setActiveList,
  } = useBudgetStore();
  const { selectedMovie } = useAuditionStore();
  const [showReport, setShowReport] = useState(false);
  const [search, setSearch] = useState("");
  const [expandedDayId, setExpandedDayId] = useState<string | null>(null);
  const [addDayOpen, setAddDayOpen] = useState(false);
  const [addFromListDayId, setAddFromListDayId] = useState<string | null>(null);
  const [quickAddDayId, setQuickAddDayId] = useState<string | null>(null);
  const [quickAdd, setQuickAdd] = useState({ name: "", type: "", qty: 1, rate: "", unit: "per_day", note: "" });
  const [quickAdding, setQuickAdding] = useState(false);

  useEffect(() => {
    if (activeListId) fetchShootingDays(activeListId);
  }, [activeListId]);

  function handleExpand(dayId: string) {
    const next = expandedDayId === dayId ? null : dayId;
    setExpandedDayId(next);
    if (next) fetchDayItems(next);
  }

  async function handleQuickAdd(dayId: string) {
    if (!quickAdd.name.trim()) return;
    setQuickAdding(true);
    await addCustomItemToDay(dayId, {
      item_name: quickAdd.name,
      type: quickAdd.type || "custom",
      qunatity: quickAdd.qty,
      rate: quickAdd.rate || "0",
      unit: quickAdd.unit,
      note: quickAdd.note,
    });
    setQuickAdding(false);
    setQuickAddDayId(null);
    setQuickAdd({ name: "", type: "", qty: 1, rate: "", unit: "per_day", note: "" });
  }

  const days = shootingDays;

  function getDayCost(day: typeof days[0]) {
    const fromItems = (dayItems[day.id] ?? []).reduce((s, i) => s + parseFloat(i.item_details.total_amount ?? "0"), 0);
    return fromItems > 0 ? fromItems : day.totalCost;
  }

  const totalCost = days.reduce((s, d) => s + getDayCost(d), 0);
  const avgCost = days.length ? Math.round(totalCost / days.length) : 0;

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#F5F6FA]">
      <BudgetViewSwitcher
        activeTab="day-wise"
        onSelectList={(id) => { setActiveList(id); fetchShootingDays(id); }}
      />

      {/* Card 2 — List name + search (matches Line Items layout) */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm mx-4 mt-3">
        <div className="flex items-center justify-between px-8 py-5">
          <div className="flex items-center gap-8">
            <div className="flex flex-col">
              <p className="text-[11px] uppercase font-bold tracking-wide text-blue-600">
                {lists.find((l) => l.id === activeListId)?.name ?? "Budget List"}
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">Day Wise</h2>
            </div>
            <div className="h-10 w-px bg-slate-200" />
            <div className="flex items-center gap-3 px-5 h-14 w-[520px] bg-slate-100 rounded-xl">
              <Search className="w-5 h-5 text-slate-400 shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search days..."
                className="bg-transparent outline-none text-slate-500 placeholder:text-slate-400 w-full text-base"
              />
            </div>
          </div>
          <button
            onClick={() => setShowReport(true)}
            className="flex items-center gap-2 px-5 h-14 bg-white border border-slate-200 rounded-xl shadow-sm text-slate-700 font-semibold hover:bg-slate-50 transition cursor-pointer"
          >
            <Download className="w-4 h-4 text-slate-400" />
            View Report
          </button>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-3 gap-4 mx-4 mt-3">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-5 py-4 flex flex-col justify-center">
          <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500">Total Shoot Days</p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 mt-0.5">
            {days.length > 0 ? `${days.length} Days` : "0 Days"}
          </h2>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-5 py-4 flex flex-col justify-center">
          <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500">Avg Daily Cost</p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 mt-0.5">{days.length ? fmt(avgCost) : "₹ 0"}</h2>
          <p className="text-sm text-slate-400 font-medium mt-0.5">Per Day</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-5 py-4 flex flex-col justify-center">
          <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500">Total Production Cost</p>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 mt-0.5">{days.length ? fmt(totalCost) : "₹ 0"}</h2>
          <p className="text-sm text-slate-400 font-medium mt-0.5">Includes Labor &amp; Equipment</p>
        </div>
      </div>

      {/* Day cards — sit directly on gray bg */}
      <div className="flex-1 overflow-y-auto">
        {days.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
              <Search className="w-5 h-5 text-slate-300" />
            </div>
            <p className="text-slate-400 text-sm">No shooting days added yet.</p>
            <button onClick={() => setAddDayOpen(true)} className="text-blue-500 text-sm font-medium hover:underline cursor-pointer">
              Add your first day
            </button>
          </div>
        ) : (
          <div className="px-4 py-4 flex flex-col gap-5">

              {/* Shooting Schedule header card */}
              <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-5 py-4 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold tracking-tight text-slate-900">Shooting Schedule</h2>
                  <p className="text-sm text-slate-400 font-medium mt-0.5">Manage your daily shoot plan, locations, and resource requirements.</p>
                </div>
                <div className="flex items-center gap-3 px-4 h-11 w-[280px] bg-slate-50 border border-slate-200 rounded-xl">
                  <Search className="w-4 h-4 text-slate-400" />
                  <input placeholder="Search days, locations..." className="bg-transparent outline-none text-slate-500 placeholder:text-slate-400 w-full text-sm" />
                </div>
              </div>

              {days.map((day) => {
                const expanded = expandedDayId === day.id;

                return (
                  <div key={day.id} className="flex flex-col gap-0">
                    {/* Schedule card */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm px-5 py-4">
                      <div className="grid grid-cols-[0.7fr_1fr_1.3fr] gap-5">

                        {/* Left panel */}
                        <div className="pr-5 border-r border-slate-100">
                          <div className="flex items-center gap-2">
                            <div className="h-8 px-3 rounded-lg bg-slate-900 text-white text-xs font-bold flex items-center justify-center shadow-sm">
                              Day {day.dayNo}
                            </div>
                            <p className="text-sm font-medium text-slate-500">{day.shootDate}</p>
                            <div className="flex items-center gap-1.5 ml-auto">
                              <button className="text-slate-400 hover:text-slate-600 transition cursor-pointer"><Pencil className="w-3.5 h-3.5" /></button>
                              <button className="text-slate-400 hover:text-red-500 transition cursor-pointer"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                          </div>
                          <h1 className="text-2xl font-bold tracking-tight text-slate-900 mt-3">{fmt(getDayCost(day))}</h1>
                          <div className="mt-3 border border-slate-200 rounded-xl p-3 flex items-center justify-between bg-slate-50/50">
                            <div className="flex items-center gap-2">
                              <Clock3 className="w-3.5 h-3.5 text-blue-500" />
                              <span className="text-xs uppercase tracking-wide font-bold text-slate-500">Call Sheet</span>
                            </div>
                            <button className="h-7 px-2.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-semibold hover:bg-blue-100 transition cursor-pointer">+ Add</button>
                          </div>
                        </div>

                        {/* Center panel — Locations */}
                        <div className="pr-5 border-r border-slate-100">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500">Locations</p>
                            </div>
                            <button className="h-7 px-2.5 rounded-lg bg-blue-50 text-blue-600 text-xs font-semibold hover:bg-blue-100 transition cursor-pointer">+ Add</button>
                          </div>
                          <div className="mt-3">
                            <h3 className="text-lg font-bold tracking-tight text-slate-900">{day.locationName || "—"}</h3>
                            {day.isUnitMove && (
                              <span className="text-[10px] bg-orange-100 text-orange-600 font-semibold px-2 py-0.5 rounded-full mt-1.5 inline-block">UNIT MOVE</span>
                            )}
                            <div className="h-px bg-slate-200 mt-3" />
                          </div>
                        </div>

                        {/* Right panel — Scenes + Note */}
                        <div className="flex flex-col gap-4">
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="flex items-center gap-1.5">
                                <Clapperboard className="w-3.5 h-3.5 text-slate-400" />
                                <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500">Scenes</p>
                              </div>
                              <div className="flex items-center gap-2 mt-2.5 flex-wrap">
                                {day.sceneIds.length > 0
                                  ? day.sceneIds.slice(0, 4).map((id, i) => (
                                    <div key={i} className="w-9 h-9 rounded-lg border border-slate-200 bg-white flex items-center justify-center text-base font-bold text-slate-800 shadow-sm">
                                      {i + 1}
                                    </div>
                                  ))
                                  : <span className="text-xs text-slate-400">No scenes</span>
                                }
                              </div>
                            </div>
                            <button
                              onClick={() => handleExpand(day.id)}
                              className="h-9 px-4 rounded-xl border border-slate-200 bg-white shadow-sm text-slate-700 text-xs font-semibold flex items-center gap-1.5 hover:bg-slate-50 transition cursor-pointer"
                            >
                              View Details <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${expanded ? "rotate-180" : ""}`} />
                            </button>
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5 mb-2">
                              <FileText className="w-3.5 h-3.5 text-slate-400" />
                              <p className="text-[10px] uppercase tracking-widest font-bold text-slate-500">Production Note</p>
                            </div>
                            <textarea
                              placeholder="Add note..."
                              defaultValue={day.productionNote}
                              className="w-full h-[80px] rounded-xl border border-slate-200 bg-slate-50/40 px-3 py-3 outline-none resize-none text-sm text-slate-600 placeholder:text-slate-400"
                            />
                          </div>
                        </div>

                      </div>{/* end grid */}

                    {/* Expanded detail — extends same white card */}
                    {expanded && (
                      <div className="border-t border-slate-100 px-5 py-4">
                        <p className="text-[11px] uppercase tracking-widest font-bold text-slate-500 mb-4">
                          Daily Expense Breakdown
                        </p>

                        {/* Items table header */}
                        <div className="grid grid-cols-[1fr_1fr_100px_80px_32px] gap-3 mb-2">
                          {["Item", "Role / Type", "Rate/Day", "Total", ""].map((h) => (
                            <p key={h} className="text-[10px] font-semibold text-gray-400 uppercase">{h}</p>
                          ))}
                        </div>

                        {(dayItems[day.id] ?? []).length === 0 ? (
                          <p className="text-xs text-gray-400 py-2">No items added yet.</p>
                        ) : (
                          (dayItems[day.id] ?? []).map((item) => (
                            <div
                              key={item.id}
                              className="grid grid-cols-[1fr_1fr_100px_80px_32px] gap-3 py-2 border-b border-gray-100 last:border-0 items-center"
                            >
                              <div className="flex items-center gap-2">
                                {item.item_details.image && (
                                  <img src={item.item_details.image} className="w-6 h-6 rounded object-cover" />
                                )}
                                <p className="text-xs font-medium text-gray-800 truncate">{item.item_details.name || "—"}</p>
                              </div>
                              <p className="text-xs text-gray-500 truncate">{item.item_details.role || item.category}</p>
                              <p className="text-xs text-gray-600">
                                {item.item_details.price_per_day != null
                                  ? `₹${Number(item.item_details.price_per_day).toLocaleString("en-IN")}`
                                  : "—"}
                              </p>
                              <p className="text-xs font-semibold text-gray-900">
                                ₹{parseFloat(item.item_details.total_amount ?? "0").toLocaleString("en-IN")}
                              </p>
                              <button
                                onClick={() => removeDayItem(day.id, item.id)}
                                className="text-gray-200 hover:text-red-400 cursor-pointer transition"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))
                        )}

                        <div className="flex justify-end mt-2 text-xs font-semibold text-gray-700">
                          Daily Total: ₹{(dayItems[day.id] ?? [])
                            .reduce((s, i) => s + parseFloat(i.item_details.total_amount ?? "0"), 0)
                            .toLocaleString("en-IN")}
                        </div>

                        {/* Manage resources */}
                        <div className="mt-4">
                          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                            Manage Resources
                          </p>
                          <div className="flex gap-3">
                            <button
                              onClick={() => setAddFromListDayId(day.id)}
                              className="flex-1 flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-3 text-sm text-gray-600 hover:bg-white hover:border-blue-300 transition cursor-pointer"
                            >
                              ℹ From Line Items
                            </button>
                            <button
                              onClick={() => setQuickAddDayId(day.id)}
                              className="flex-1 flex items-center justify-center gap-2 border-2 border-dashed border-blue-300 rounded-xl py-3 text-sm text-blue-500 hover:bg-blue-50 transition cursor-pointer"
                            >
                              + Quick Add Item
                            </button>
                          </div>

                          {/* Quick add form */}
                          {quickAddDayId === day.id && (
                            <div className="mt-3 bg-white rounded-xl border border-gray-200 p-4">
                              <div className="grid grid-cols-2 gap-3 mb-3">
                                <div>
                                  <label className="block text-[10px] text-gray-400 mb-1 uppercase">Name</label>
                                  <input
                                    value={quickAdd.name}
                                    onChange={(e) => setQuickAdd((p) => ({ ...p, name: e.target.value }))}
                                    placeholder="Item Name"
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 transition"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] text-gray-400 mb-1 uppercase">Type</label>
                                  <input
                                    value={quickAdd.type}
                                    onChange={(e) => setQuickAdd((p) => ({ ...p, type: e.target.value }))}
                                    placeholder="e.g. Equipment"
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 transition"
                                  />
                                </div>
                              </div>
                              <div className="grid grid-cols-4 gap-3 mb-3">
                                <div>
                                  <label className="block text-[10px] text-gray-400 mb-1 uppercase">Qty</label>
                                  <input
                                    type="number"
                                    value={quickAdd.qty}
                                    onChange={(e) => setQuickAdd((p) => ({ ...p, qty: Number(e.target.value) }))}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 transition"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] text-gray-400 mb-1 uppercase">Rate</label>
                                  <input
                                    value={quickAdd.rate}
                                    onChange={(e) => setQuickAdd((p) => ({ ...p, rate: e.target.value }))}
                                    placeholder="0"
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 transition"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] text-gray-400 mb-1 uppercase">Unit</label>
                                  <input
                                    value={quickAdd.unit}
                                    onChange={(e) => setQuickAdd((p) => ({ ...p, unit: e.target.value }))}
                                    className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 transition"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] text-gray-400 mb-1 uppercase">Total Amt</label>
                                  <input
                                    value={`₹${(parseFloat(quickAdd.rate || "0") * quickAdd.qty).toLocaleString("en-IN")}`}
                                    readOnly
                                    className="w-full border border-gray-100 rounded-lg px-3 py-2 text-sm bg-gray-50 text-gray-400"
                                  />
                                </div>
                              </div>
                              <div className="mb-3">
                                <label className="block text-[10px] text-gray-400 mb-1 uppercase">Note</label>
                                <input
                                  value={quickAdd.note}
                                  onChange={(e) => setQuickAdd((p) => ({ ...p, note: e.target.value }))}
                                  placeholder="Optional..."
                                  className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm outline-none focus:border-blue-400 transition"
                                />
                              </div>
                              <div className="flex gap-2 justify-end">
                                <button
                                  onClick={() => setQuickAddDayId(null)}
                                  className="px-4 py-2 border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition cursor-pointer"
                                >
                                  Cancel
                                </button>
                                <button
                                  onClick={() => handleQuickAdd(day.id)}
                                  disabled={quickAdding || !quickAdd.name.trim()}
                                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition cursor-pointer flex items-center gap-2"
                                >
                                  <Plus className="w-3.5 h-3.5" /> {quickAdding ? "Adding…" : "Add"}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
                );

              })}

          {/* Sync footer */}
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm mx-0 mb-2">
            <button
              onClick={() => setAddDayOpen(true)}
              className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-500 transition cursor-pointer w-full justify-center py-3"
            >
              <RefreshCw className="w-4 h-4" />
              Sync Schedule Days from Board
            </button>
          </div>

          </div>
        )}
      </div>

      <AddShootingDayDialog
        open={addDayOpen}
        onClose={() => setAddDayOpen(false)}
        nextDayNo={days.length + 1}
        movieId={selectedMovie?.id ?? ""}
      />

      <AddFromLineItemsDialog
        open={!!addFromListDayId}
        dayId={addFromListDayId ?? ""}
        onClose={() => setAddFromListDayId(null)}
      />

      {showReport && activeListId && (
        <BudgetReportOverlay
          reportType="day-wise"
          budgetId={activeListId}
          onClose={() => setShowReport(false)}
        />
      )}
    </div>
  );
}
