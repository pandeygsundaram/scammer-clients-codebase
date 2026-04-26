"use client";

import { useState } from "react";
import { Search, Download, RefreshCw, Plus, Pencil, ChevronDown, ChevronUp, Trash2 } from "lucide-react";
import { useBudgetStore } from "@/store/useBudgetStore";
import type { ShootingDay } from "./budgetTypes";
import BudgetVersionDropdown from "./BudgetVersionDropdown";
import AddShootingDayDialog from "./AddShootingDayDialog";
import AddFromLineItemsDialog from "./AddFromLineItemsDialog";
import BudgetReportOverlay from "./BudgetReportOverlay";

const MOCK_DAYS: ShootingDay[] = [
  {
    id: "d1",
    listId: "",
    dayNo: 1,
    shootDate: "Sun, 15 Feb",
    locationName: "Hero Apartment",
    sceneNumbers: [1, 4],
    callSheetAdded: false,
    productionNote: "",
    totalCost: 4750000,
    resources: [
      { id: "r1", shootingRequirement: "Catering", role: "Lunch/Tea", qty: 45, rate: 300, unit: "unit", totalAmt: 13500, note: "" },
      { id: "r2", shootingRequirement: "Generator", role: "Silent Gen", qty: 1, rate: 6500, unit: "unit", totalAmt: 6500, note: "" },
      { id: "r3", shootingRequirement: "Unit Base", role: "Parking", qty: 1, rate: 5000, unit: "unit", totalAmt: 5000, note: "" },
    ],
  },
  {
    id: "d2",
    listId: "",
    dayNo: 2,
    shootDate: "Mon, 16 Feb",
    locationName: "Mumbai Streets",
    sceneNumbers: [2, 5],
    callSheetAdded: false,
    productionNote: "",
    totalCost: 8000000,
    resources: [],
    isUnitMove: true,
  },
  {
    id: "d3",
    listId: "",
    dayNo: 3,
    shootDate: "Tue, 17 Feb",
    locationName: "Old Warehouse",
    sceneNumbers: [3],
    callSheetAdded: false,
    productionNote: "",
    totalCost: 6700000,
    resources: [],
  },
];

function fmt(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(0)}L`;
  return `₹${n.toLocaleString("en-IN")}`;
}

export default function DayWiseView() {
  const { activeListId, setView } = useBudgetStore();
  const [showReport, setShowReport] = useState(false);
  const [activeVersion, setActiveVersion] = useState("Standard Budget");
  const [search, setSearch] = useState("");
  const [expandedDayId, setExpandedDayId] = useState<string | null>("d1");
  const [addDayOpen, setAddDayOpen] = useState(false);
  const [addFromListOpen, setAddFromListOpen] = useState(false);
  const [days, setDays] = useState<ShootingDay[]>(MOCK_DAYS);
  const [quickAddDayId, setQuickAddDayId] = useState<string | null>(null);
  const [quickAdd, setQuickAdd] = useState({ name: "", role: "", qty: 1, rate: 0, unit: "", totalAmt: 0, note: "" });

  const totalCost = days.reduce((s, d) => s + d.totalCost, 0);
  const avgCost = days.length ? Math.round(totalCost / days.length) : 0;

  function handleAddDay(day: Omit<ShootingDay, "id">) {
    const id = `d${Date.now()}`;
    setDays((prev) => [...prev, { ...day, id }]);
  }

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#F5F6FA]">
      {/* Active budget version header */}
      <div className="bg-white rounded-xl border border-gray-100 mx-4 mt-4 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div>
            <p className="text-xs text-gray-400 font-medium uppercase tracking-wide mb-0.5">
              Active Budget Version
            </p>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500" />
              <span className="text-xs font-semibold text-gray-700 uppercase tracking-wide">
                THE LAST HORIZON
              </span>
            </div>
          </div>
          <BudgetVersionDropdown activeVersion={activeVersion} onSelect={setActiveVersion} />
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setView("line-items")}
            className="px-4 py-1.5 rounded-lg text-sm font-medium text-gray-500 hover:bg-gray-100 transition cursor-pointer"
          >
            Line Items
          </button>
          <button className="px-4 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer bg-blue-50 text-blue-600">
            Day Wise
          </button>
          <div className="w-px h-5 bg-gray-200 mx-1" />
          <button
            onClick={() => setView("compare")}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition cursor-pointer"
          >
            <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
            </svg>
            Compare Versions
          </button>
        </div>
      </div>

      {/* Main card */}
      <div className="bg-white rounded-xl border border-gray-100 mx-4 my-4 flex flex-col flex-1 min-h-0 overflow-hidden">
        {/* Sub-header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-0.5">
              {activeVersion}
            </p>
            <h3 className="text-lg font-bold text-gray-900">Day Wise</h3>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 w-48">
              <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search days..."
                className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-full"
              />
            </div>
            <button
              onClick={() => setShowReport(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              View Report
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-0 border-b border-gray-100">
          <div className="px-6 py-4 border-r border-gray-100">
            <p className="text-xs text-gray-400 uppercase tracking-wide">Total Shoot Days</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">
              {days.length > 0 ? `${days.length} Days` : "0 Days"}
            </p>
            {days.length > 0 && (
              <p className="text-xs text-gray-400 mt-0.5">Feb 15 – Feb 17, 2026</p>
            )}
          </div>
          <div className="px-6 py-4 border-r border-gray-100">
            <p className="text-xs text-gray-400 uppercase tracking-wide">Avg Daily Cost</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{days.length ? fmt(avgCost) : "₹0"}</p>
            <p className="text-xs text-gray-400 mt-0.5">Per Day</p>
          </div>
          <div className="px-6 py-4">
            <p className="text-xs text-gray-400 uppercase tracking-wide">Total Production Cost</p>
            <p className="text-2xl font-bold text-gray-900 mt-1">{days.length ? fmt(totalCost) : "₹0"}</p>
            <p className="text-xs text-gray-400 mt-0.5">Includes Labor &amp; Equipment</p>
          </div>
        </div>

        {/* Shooting Schedule section header */}
        {days.length > 0 && (
          <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100">
            <div>
              <h4 className="text-sm font-bold text-gray-900">Shooting Schedule</h4>
              <p className="text-xs text-gray-400">Manage your daily shoot plan, locations, and resource requirements.</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5">
                <Search className="w-3 h-3 text-gray-400 flex-shrink-0" />
                <input
                  placeholder="Search days, locations..."
                  className="text-xs bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-36"
                />
              </div>
            </div>
          </div>
        )}

        {/* Day cards */}
        <div className="flex-1 overflow-y-auto">
          {days.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                <Search className="w-5 h-5 text-gray-300" />
              </div>
              <p className="text-gray-500 text-sm">No items found in this Day wise Budget.</p>
              <button className="text-blue-500 text-sm font-medium hover:underline cursor-pointer">
                Create your first Day wise
              </button>
            </div>
          ) : (
            <div className="px-6 py-4 space-y-4">
              {days.map((day) => {
                const expanded = expandedDayId === day.id;
                const dailyTotal = day.resources.reduce((s, r) => s + r.totalAmt, 0);

                return (
                  <div key={day.id} className="border border-gray-100 rounded-xl overflow-hidden">
                    {/* Day header */}
                    <div className="grid grid-cols-[auto_1fr_1fr_auto] gap-6 px-5 py-4 bg-white items-start">
                      {/* Left: day info */}
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="bg-gray-900 text-white text-xs font-bold px-2 py-0.5 rounded">
                            Day {day.dayNo}
                          </span>
                          <span className="text-xs text-gray-500">{day.shootDate}</span>
                          <button className="text-gray-300 hover:text-gray-500 cursor-pointer">
                            <Pencil className="w-3 h-3" />
                          </button>
                          <button className="text-gray-300 hover:text-gray-500 cursor-pointer">
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        <p className="text-xl font-bold text-gray-900">{fmt(day.totalCost)}</p>
                        <div className="flex items-center gap-2 mt-1.5">
                          <span className="text-xs text-gray-400">📋 CALL SHEET</span>
                          <button className="text-xs text-blue-500 hover:text-blue-600 cursor-pointer font-medium">+ Add</button>
                        </div>
                      </div>

                      {/* Locations */}
                      <div>
                        <div className="flex items-center gap-1 mb-1">
                          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">📍 Locations</span>
                          <button className="text-xs text-blue-500 hover:text-blue-600 cursor-pointer ml-2">+ Add</button>
                        </div>
                        <p className="text-sm font-medium text-gray-700">{day.locationName}</p>
                        {day.isUnitMove && (
                          <span className="text-[10px] bg-orange-100 text-orange-600 font-semibold px-1.5 py-0.5 rounded mt-1 inline-block">
                            UNIT MOVE
                          </span>
                        )}
                      </div>

                      {/* Scenes + note */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">📽 Scenes</span>
                          <button
                            onClick={() => setExpandedDayId(expanded ? null : day.id)}
                            className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-700 cursor-pointer"
                          >
                            View Details {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                        </div>
                        <div className="flex gap-2">
                          {day.sceneNumbers.map((n) => (
                            <span key={n} className="text-sm font-bold text-gray-900">{n}</span>
                          ))}
                        </div>
                        <div className="mt-2">
                          <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">📝 Production Note</span>
                          <input
                            placeholder="Add note..."
                            defaultValue={day.productionNote}
                            className="block w-full text-xs text-gray-600 mt-1 border border-gray-100 rounded-lg px-2 py-1.5 outline-none focus:border-blue-300 bg-gray-50"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Expanded detail */}
                    {expanded && (
                      <div className="border-t border-gray-100 bg-gray-50 px-5 py-4">
                        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                          Daily Expense Breakdown
                        </p>

                        {/* Resource table header */}
                        <div className="grid grid-cols-[1fr_1fr_60px_80px_60px_80px_1fr_32px] gap-3 mb-2">
                          {["Shooting Requirement", "Role", "Qty", "Rate", "Unit", "Total Amt", "Note", ""].map((h) => (
                            <p key={h} className="text-[10px] font-semibold text-gray-400 uppercase">{h}</p>
                          ))}
                        </div>

                        {day.resources.map((r) => (
                          <div
                            key={r.id}
                            className="grid grid-cols-[1fr_1fr_60px_80px_60px_80px_1fr_32px] gap-3 py-2 border-b border-gray-100 last:border-0 items-center"
                          >
                            <p className="text-xs font-medium text-gray-800">{r.shootingRequirement}</p>
                            <p className="text-xs text-gray-600">{r.role}</p>
                            <div className="flex items-center gap-1">
                              <button className="text-gray-400 hover:text-gray-600 cursor-pointer text-xs">−</button>
                              <span className="text-xs font-semibold text-gray-800 w-5 text-center">{r.qty}</span>
                              <button className="text-gray-400 hover:text-gray-600 cursor-pointer text-xs">+</button>
                            </div>
                            <p className="text-xs text-gray-600">₹{r.rate.toLocaleString("en-IN")}</p>
                            <p className="text-xs text-gray-400">{r.unit}</p>
                            <p className="text-xs font-semibold text-gray-900">₹{r.totalAmt.toLocaleString("en-IN")}</p>
                            <input
                              placeholder="Add note..."
                              defaultValue={r.note}
                              className="text-[10px] text-gray-400 bg-transparent outline-none border-b border-gray-200 focus:border-blue-300 py-0.5"
                            />
                            <button className="text-gray-200 hover:text-red-400 cursor-pointer transition">
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}

                        <div className="flex justify-end mt-2 text-xs font-semibold text-gray-700">
                          Daily Total: ₹{dailyTotal.toLocaleString("en-IN")}
                        </div>

                        {/* Manage resources */}
                        <div className="mt-4">
                          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                            Manage Resources
                          </p>
                          <div className="flex gap-3">
                            <button
                              onClick={() => setAddFromListOpen(true)}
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
                                  <label className="block text-[10px] text-gray-400 mb-1 uppercase">Role</label>
                                  <input
                                    value={quickAdd.role}
                                    onChange={(e) => setQuickAdd((p) => ({ ...p, role: e.target.value }))}
                                    placeholder="Role / Dept"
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
                                    type="number"
                                    value={quickAdd.rate}
                                    onChange={(e) => setQuickAdd((p) => ({ ...p, rate: Number(e.target.value) }))}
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
                                    value={`₹${quickAdd.rate * quickAdd.qty || 0}`}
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
                                  onClick={() => {
                                    setQuickAddDayId(null);
                                    setQuickAdd({ name: "", role: "", qty: 1, rate: 0, unit: "", totalAmt: 0, note: "" });
                                  }}
                                  className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg transition cursor-pointer flex items-center gap-2"
                                >
                                  <Plus className="w-3.5 h-3.5" /> Add
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Sync footer */}
        <div className="border-t border-dashed border-gray-200 px-6 py-3">
          <button
            onClick={() => setAddDayOpen(true)}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-500 transition cursor-pointer w-full justify-center py-1"
          >
            <RefreshCw className="w-4 h-4" />
            Sync Schedule Days from Board
          </button>
        </div>
      </div>

      <AddShootingDayDialog
        open={addDayOpen}
        onClose={() => setAddDayOpen(false)}
        onCreateDay={handleAddDay}
        nextDayNo={days.length + 1}
        listId={activeListId ?? ""}
      />

      <AddFromLineItemsDialog
        open={addFromListOpen}
        onClose={() => setAddFromListOpen(false)}
        onAdd={() => {}}
      />

      {showReport && <BudgetReportOverlay onClose={() => setShowReport(false)} />}
    </div>
  );
}
