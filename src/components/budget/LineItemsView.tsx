"use client";

import React, { useState } from "react";
import { Search, Download, ArrowUpDown, ArrowUp, Plus, Filter, LayoutGrid, Users, Camera, Megaphone, Film, ChevronDown, Briefcase, MoreHorizontal, Layers } from "lucide-react";
import { useBudgetStore } from "@/store/useBudgetStore";
import BudgetViewSwitcher from "./BudgetViewSwitcher";
import BudgetReportOverlay from "./BudgetReportOverlay";
import type { LineItemCategory } from "./budgetTypes";

const CATEGORIES: { key: LineItemCategory; label: string; icon: React.ReactNode }[] = [
  { key: "all", label: "All", icon: <LayoutGrid className="w-4 h-4" /> },
  { key: "cast-crew", label: "Cast & Crew", icon: <Users className="w-4 h-4" /> },
  { key: "rental", label: "Rental", icon: <Camera className="w-4 h-4" /> },
  { key: "marketing", label: "Marketing", icon: <Megaphone className="w-4 h-4" /> },
  { key: "release", label: "Release", icon: <Film className="w-4 h-4" /> },
];

export default function LineItemsView() {
  const { activeListId, lists, lineItems, setView, setActiveList, fetchLineItems } = useBudgetStore();
  const [activeCategory, setActiveCategory] = useState<LineItemCategory>("all");
  const [search, setSearch] = useState("");
  const [showReport, setShowReport] = useState(false);
  const [filterCode, setFilterCode] = useState("all");
  const [filterRole, setFilterRole] = useState("all");
  const [showAddMenu, setShowAddMenu] = useState(false);

  async function handleSelectList(id: string) {
    setActiveList(id);
    await fetchLineItems(id);
  }

  const activeList = lists.find((l) => l.id === activeListId);

  const q = search.toLowerCase().trim();
  const filteredItems = lineItems.filter((item) => {
    const matchCat = activeCategory === "all" || item.department === activeCategory;
    const matchCode = filterCode === "all" || item.categoryCode === filterCode;
    const matchRole = filterRole === "all" || item.role === filterRole;
    const matchSearch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.role.toLowerCase().includes(q) ||
      (item.agency ?? "").toLowerCase().includes(q) ||
      (item.subCategory ?? "").toLowerCase().includes(q) ||
      (item.categoryCode ?? "").toLowerCase().includes(q) ||
      (item.tags ?? []).some((t) => t.toLowerCase().includes(q));
    return matchCat && matchCode && matchRole && matchSearch;
  });

  // Derive pill options from current department-filtered items. Roles
  // additionally narrow down to whichever category code is selected, so
  // the bottom row only surfaces relevant choices.
  const deptItems = lineItems.filter((i) => activeCategory === "all" || i.department === activeCategory);
  const uniqueCodes = Array.from(new Set(deptItems.map((i) => i.categoryCode).filter(Boolean))) as string[];
  const codeFilteredItems = deptItems.filter((i) => filterCode === "all" || i.categoryCode === filterCode);
  const uniqueRoles = Array.from(new Set(codeFilteredItems.map((i) => i.role).filter(Boolean))) as string[];
  // Department context label shown between the "All" pill and the code
  // pills (per design: "CAST & CREW" etc.). Empty when "All" is selected
  // at the category-card level since the label would be ambiguous.
  const activeCategoryLabel =
    activeCategory === "all"
      ? null
      : CATEGORIES.find((c) => c.key === activeCategory)?.label?.toUpperCase() ?? null;

  const totals = {
    all: lineItems.reduce((s, i) => s + i.subtotal, 0),
    "cast-crew": lineItems.filter((i) => i.department === "cast-crew").reduce((s, i) => s + i.subtotal, 0),
    rental: lineItems.filter((i) => i.department === "rental").reduce((s, i) => s + i.subtotal, 0),
    marketing: lineItems.filter((i) => i.department === "marketing").reduce((s, i) => s + i.subtotal, 0),
    release: lineItems.filter((i) => i.department === "release").reduce((s, i) => s + i.subtotal, 0),
  };

  function fmt(n: number) {
    return "₹" + n.toLocaleString("en-IN");
  }

  if (lineItems.length === 0) {
    return (
      <div className="flex flex-col flex-1 min-h-0 bg-[#F5F6FA] items-center justify-center gap-6">
        <img src="/budget-empty-state.svg" alt="empty list" className="w-72 h-72 object-contain" />
        <p className="text-gray-500 text-sm text-center max-w-xs leading-relaxed">
          Your list is waiting! Start adding your favourite cast and crew<br />to bring your project to life.
        </p>
        <button
          onClick={() => setView("cast-crew")}
          className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-10 py-3.5 rounded-full transition cursor-pointer"
        >
          Start adding to your item in list
        </button>
      </div>
    );
  }

  return (
    <>
    <div className="flex flex-col flex-1 min-h-0 bg-[#F5F6FA]">
      <BudgetViewSwitcher activeTab="line-items" onSelectList={handleSelectList} />

      {/* Card 2 — List name + search */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm mx-4 mt-4">
        {/* Sub-header */}
        <div className="flex items-center justify-between px-8 py-5 border-b border-slate-100">
          <div className="flex items-center gap-8">
            <div className="flex flex-col">
              <p className="text-[11px] uppercase font-bold tracking-wide text-blue-600">
                {lists.find((l) => l.id === activeListId)?.name ?? "Budget List"}
              </p>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900">Line Items</h2>
            </div>
            <div className="h-10 w-px bg-slate-200" />
            <div className="flex items-center gap-3 px-5 h-14 w-[520px] bg-slate-100 rounded-xl">
              <Search className="w-5 h-5 text-slate-400 shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                type="text"
                placeholder="Search line items..."
                className="bg-transparent outline-none text-slate-500 placeholder:text-slate-400 w-full text-base"
              />
            </div>
          </div>
          <button
            onClick={() => setShowReport(true)}
            className="flex items-center gap-2 px-5 h-14 bg-white border border-slate-200 rounded-xl shadow-sm text-slate-700 font-semibold hover:bg-slate-50 transition cursor-pointer"
          >
            <Download className="w-4 h-4 text-slate-400" />
            View Full Report
          </button>
        </div>
      </div>

      {/* Category cards — no wrapper card, sit directly on gray bg */}
      <div className="mx-4 mt-4 pl-4 flex items-stretch gap-5">
        {CATEGORIES.map(({ key, label, icon }) => {
          const count = key === "all"
            ? lineItems.length
            : lineItems.filter((i) => i.department === key).length;
          const total = totals[key] ?? 0;
          const active = activeCategory === key;

          return (
            <button
              key={key}
              onClick={() => { setActiveCategory(key); setFilterCode("all"); setFilterRole("all"); }}
              className={`flex flex-col gap-2 p-3.5 rounded-2xl border text-left transition cursor-pointer w-52 shrink-0 bg-white ${
                active
                  ? "border-blue-400 shadow-md"
                  : "border-slate-200 shadow-sm hover:border-blue-300 hover:bg-slate-50"
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-bold tracking-tight text-slate-800">{label}</h3>
                  <p className="text-xs text-slate-400">{count} Items</p>
                </div>
                <div className={`w-8 h-8 rounded-xl flex items-center justify-center shadow-sm ${
                  active ? "bg-blue-500 text-white" : "bg-slate-100 text-slate-400"
                }`}>
                  {icon}
                </div>
              </div>
              <p className="text-base font-bold text-slate-700">{fmt(total)}</p>
            </button>
          );
        })}
      </div>

      {/* Filter card — single card with two stacked rows: category codes
          on top (with department context label), roles on the bottom.
          Pills are rounded-full, blue-filled when active, white otherwise. */}
      {(uniqueCodes.length > 0 || uniqueRoles.length > 0) && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm mx-4 mt-4 px-5 py-4 flex flex-col gap-3">
          {/* FILTER row — only render when there's at least one code to pick. */}
          {uniqueCodes.length > 0 && (
            <div className="flex items-center gap-3 flex-wrap">
              {/* Blue-tinted filter icon. Purely decorative — clicking does
                  not open a filter drawer; the pills are the filter UI. */}
              <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center shrink-0">
                <Filter className="w-4 h-4 text-blue-500" />
              </div>
              <span className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                Filter:
              </span>

              {/* The "All" pill resets the code filter to "all". Always
                  rendered first regardless of what codes are available. */}
              <button
                onClick={() => setFilterCode("all")}
                className={`inline-flex items-center gap-2 h-9 px-4 rounded-full text-sm whitespace-nowrap transition cursor-pointer ${
                  filterCode === "all"
                    ? "bg-blue-600 text-white font-semibold shadow-sm"
                    : "bg-white border border-slate-200 text-slate-600 font-medium hover:bg-slate-50"
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                All
              </button>

              {/* Department context label sits between the All pill and
                  the code pills, mirroring the design's "CAST & CREW"
                  divider. Hidden when no specific department is active. */}
              {activeCategoryLabel && (
                <>
                  <div className="h-5 w-px bg-slate-200 mx-1" />
                  <span className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">
                    {activeCategoryLabel}
                  </span>
                </>
              )}

              {uniqueCodes.map((code) => (
                <button
                  key={code}
                  onClick={() => setFilterCode(code)}
                  className={`inline-flex items-center h-9 px-4 rounded-full text-sm whitespace-nowrap transition cursor-pointer ${
                    filterCode === code
                      ? "bg-blue-600 text-white font-semibold shadow-sm"
                      : "bg-white border border-slate-200 text-slate-600 font-medium hover:bg-slate-50"
                  }`}
                >
                  {code}
                </button>
              ))}
            </div>
          )}

          {/* ROLES row — left-indented to align "ROLES:" with "FILTER:"
              above (icon column width 40px + gap 12px = 52px). */}
          {uniqueRoles.length > 0 && (
            <div className="flex items-center gap-3 flex-wrap pl-[52px]">
              <span className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                Roles:
              </span>
              <button
                onClick={() => setFilterRole("all")}
                className={`inline-flex items-center h-9 px-4 rounded-full text-sm whitespace-nowrap transition cursor-pointer ${
                  filterRole === "all"
                    ? "bg-blue-600 text-white font-semibold shadow-sm"
                    : "bg-white border border-slate-200 text-slate-600 font-medium hover:bg-slate-50"
                }`}
              >
                All
              </button>
              {uniqueRoles.map((role) => (
                <button
                  key={role}
                  onClick={() => setFilterRole(role)}
                  className={`inline-flex items-center h-9 px-4 rounded-full text-sm whitespace-nowrap transition cursor-pointer ${
                    filterRole === role
                      ? "bg-blue-600 text-white font-semibold shadow-sm"
                      : "bg-white border border-slate-200 text-slate-600 font-medium hover:bg-slate-50"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Card 4 — Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm mx-4 mt-4 mb-4 flex flex-col flex-1 min-h-0 overflow-hidden">

        {/* Table header */}
        <div className="grid grid-cols-[40px_2.2fr_1.8fr_1fr_0.8fr_1fr_40px] items-center h-14 px-5 border-b border-slate-200 text-sm font-semibold text-slate-500 shrink-0">
          <input type="checkbox" className="w-4 h-4 rounded border-slate-300 cursor-pointer" />
          <div className="flex items-center gap-2 cursor-pointer">Name / Agency <ArrowUp className="w-4 h-4 text-blue-500" /></div>
          <div className="flex items-center gap-2 cursor-pointer">Role / Service <ArrowUpDown className="w-4 h-4 text-slate-400" /></div>
          <div className="flex items-center gap-2 cursor-pointer">Rate <ArrowUpDown className="w-4 h-4 text-slate-400" /></div>
          <div className="flex items-center gap-2 cursor-pointer">Unit <ArrowUpDown className="w-4 h-4 text-slate-400" /></div>
          <div className="flex items-center gap-2 cursor-pointer">Subtotal <ArrowUpDown className="w-4 h-4 text-slate-400" /></div>
          <div />
        </div>

        {/* Rows */}
        <div className="flex-1 overflow-y-auto">
          {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 gap-4">
              <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center">
                <Search className="w-7 h-7 text-slate-300" />
              </div>
              <p className="text-xl text-slate-400 font-medium">No items found in this category.</p>
              <button className="text-blue-600 font-semibold hover:text-blue-700 transition cursor-pointer">
                Create your first item
              </button>
            </div>
          ) : (
            <div>
              {/* Group by categoryCode */}
              {Object.entries(
                filteredItems.reduce<Record<string, typeof filteredItems>>((acc, item) => {
                  const key = item.categoryCode || "Other";
                  if (!acc[key]) acc[key] = [];
                  acc[key].push(item);
                  return acc;
                }, {})
              ).map(([category, items]) => {
                const groupTotal = items.reduce((s, i) => s + i.subtotal, 0);
                return (
                  <div key={category}>
                    {/* Category header row */}
                    <div className="grid grid-cols-[40px_2.2fr_1.8fr_1fr_0.8fr_1fr_40px] items-center h-16 px-5 border-t border-slate-100 bg-slate-50/50">
                      <div className="col-span-2 flex items-center gap-4">
                        <ChevronDown className="w-5 h-5 text-slate-400" />
                        <div className="w-9 h-9 rounded-xl bg-blue-50 flex items-center justify-center">
                          <Briefcase className="w-4 h-4 text-blue-600" />
                        </div>
                        <div className="flex items-center gap-3">
                          <h3 className="text-2xl font-bold tracking-tight text-slate-900">{category}</h3>
                          <span className="px-3 py-1 rounded-full bg-white border border-slate-200 text-sm font-medium text-slate-500 shadow-sm">
                            {items.length} items
                          </span>
                        </div>
                      </div>
                      <div className="col-start-6 flex items-center justify-end gap-3 border-l border-slate-200 pl-6">
                        <span className="text-[11px] uppercase tracking-widest text-slate-400 font-bold">Total</span>
                        <span className="text-3xl font-bold tracking-tight text-slate-900">
                          {groupTotal >= 100000
                            ? `₹${(groupTotal / 100000).toFixed(2)}L`
                            : `₹${groupTotal.toLocaleString("en-IN")}`}
                        </span>
                      </div>
                    </div>

                    {/* Item rows */}
                    {items.map((item) => (
                      <div
                        key={item.id}
                        className="grid grid-cols-[40px_2.2fr_1.8fr_1fr_0.8fr_1fr_40px] items-center px-5 h-20 border-t border-slate-100 hover:bg-slate-50/60 transition"
                      >
                        <input type="checkbox" className="w-4 h-4 rounded border-slate-300 cursor-pointer" />

                        {/* Name column */}
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-11 h-11 rounded-xl border border-slate-200 overflow-hidden shrink-0 bg-slate-100">
                            {item.imageUrl
                              ? <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                              : <span className="w-full h-full flex items-center justify-center text-sm font-bold text-slate-400">{item.name.charAt(0)}</span>
                            }
                          </div>
                          <div className="flex items-center gap-3 min-w-0">
                            <h4 className="text-lg font-semibold text-slate-900 truncate">{item.name}</h4>
                            {(item.tags?.length ?? 0) > 0 && (
                              <div className="flex items-center gap-2 shrink-0">
                                {item.tags!.slice(0, 2).map((t) => (
                                  <span key={t} className="px-2 py-1 rounded-full bg-orange-50 text-orange-600 text-xs font-medium border border-orange-100">{t}</span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Role / Service column */}
                        <div className="flex flex-col gap-1.5">
                          <p className="text-base font-medium text-slate-600">{item.role}</p>
                          {item.subCategory && (
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-500 text-xs">{item.subCategory}</span>
                            </div>
                          )}
                        </div>

                        {/* Rate */}
                        <div className="text-base font-medium text-slate-600">
                          ₹{item.rate.toLocaleString("en-IN")}
                          <span className="text-sm text-slate-400">/day</span>
                        </div>

                        {/* Unit */}
                        <div className="text-base font-medium text-slate-500">{item.days ?? "—"}</div>

                        {/* Subtotal */}
                        <div className="text-xl font-bold tracking-tight text-slate-900">
                          {item.subtotal >= 100000
                            ? `₹${(item.subtotal / 100000).toFixed(2)}L`
                            : `₹${item.subtotal.toLocaleString("en-IN")}`}
                        </div>

                        {/* Menu */}
                        <button className="flex items-center justify-center cursor-pointer">
                          <MoreHorizontal className="w-5 h-5 text-slate-400" />
                        </button>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Bottom action bar */}
        <div className="border-t border-slate-200 px-8 py-5 shrink-0 relative">
          <button
            onClick={() => setShowAddMenu((v) => !v)}
            className="w-full h-11 border border-dashed border-blue-300 rounded-xl flex items-center justify-center gap-3 text-slate-500 font-medium hover:bg-slate-50 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add New Line Item from Department
          </button>

          {showAddMenu && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden z-20">
              {[
                { label: "Cast & Crew", desc: "Add actors, directors, crew members", view: "cast-crew" as const, icon: <Users className="w-4 h-4 text-blue-500" /> },
                { label: "Rental", desc: "Add equipment, studio, vehicle rentals", view: "rental" as const, icon: <Camera className="w-4 h-4 text-orange-500" /> },
                { label: "Marketing", desc: "Add marketing & distribution expenses", view: "marketing" as const, icon: <Megaphone className="w-4 h-4 text-purple-500" /> },
              ].map(({ label, desc, view, icon }) => (
                <button
                  key={view}
                  onClick={() => { setShowAddMenu(false); setView(view); }}
                  className="w-full flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition cursor-pointer text-left border-b border-slate-100 last:border-0"
                >
                  <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">{icon}</div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{label}</p>
                    <p className="text-xs text-slate-400">{desc}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>

    {showReport && activeListId && (
      <BudgetReportOverlay
        reportType="line-items"
        budgetId={activeListId}
        onClose={() => setShowReport(false)}
      />
    )}
    </>
  );
}
