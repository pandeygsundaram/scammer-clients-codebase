"use client";

import { useState } from "react";
import { Search, Download, ArrowUpDown, Plus, Filter } from "lucide-react";
import { useBudgetStore } from "@/store/useBudgetStore";
import BudgetVersionDropdown from "./BudgetVersionDropdown";
import BudgetReportOverlay from "./BudgetReportOverlay";
import type { LineItemCategory } from "./budgetTypes";

const CATEGORIES: { key: LineItemCategory; label: string; icon: string }[] = [
  { key: "all", label: "All", icon: "🗂️" },
  { key: "cast-crew", label: "Cast & Crew", icon: "👤" },
  { key: "rental", label: "Rental", icon: "📷" },
  { key: "marketing", label: "Marketing", icon: "📢" },
  { key: "release", label: "Release", icon: "🎬" },
];

const MOCK_LINE_ITEMS = [
  {
    id: "1",
    name: "1 Stop Cine",
    agency: "Canon 5/5 VF Lenses",
    role: "Shooting Equipment",
    subCategory: "Rental",
    tags: [],
    rate: 45000,
    days: 40,
    subtotal: 1800000,
    department: "rental" as const,
  },
  {
    id: "2",
    name: "Aircam India",
    agency: "Heavy Lift Drone Team",
    role: "Shooting Equipment",
    subCategory: "Rental",
    tags: [],
    rate: 99000,
    days: 4,
    subtotal: 396000,
    department: "rental" as const,
  },
  {
    id: "3",
    name: "Anand Cine Services",
    agency: "Full Camera Rig / Alexa Mini LF",
    role: "Shooting Equipment",
    subCategory: "Rental",
    tags: ["Mg", "Bundle"],
    rate: 75000,
    days: 40,
    subtotal: 1800000,
    department: "rental" as const,
  },
  {
    id: "4",
    name: "Darshan Thoogudeepa",
    agency: "",
    role: "Cast (Actor)",
    subCategory: "",
    tags: [],
    rate: 5000000,
    days: 20,
    subtotal: 50000000,
    department: "cast-crew" as const,
  },
  {
    id: "5",
    name: "Zilul Design Agency",
    agency: "",
    role: "Marketing – Newspaper",
    subCategory: "Marketing",
    tags: [],
    rate: 145000,
    days: 5,
    subtotal: 725000,
    department: "marketing" as const,
  },
];

export default function LineItemsView() {
  const { activeListId, lists, setView } = useBudgetStore();
  const [activeCategory, setActiveCategory] = useState<LineItemCategory>("all");
  const [search, setSearch] = useState("");
  const [activeVersion, setActiveVersion] = useState("Standard Budget");
  const [showReport, setShowReport] = useState(false);

  const activeList = lists.find((l) => l.id === activeListId);

  const filteredItems = MOCK_LINE_ITEMS.filter((item) => {
    const matchCat = activeCategory === "all" || item.department === activeCategory;
    const matchSearch =
      !search ||
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.role.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const totals = {
    all: MOCK_LINE_ITEMS.reduce((s, i) => s + i.subtotal, 0),
    "cast-crew": MOCK_LINE_ITEMS.filter((i) => i.department === "cast-crew").reduce(
      (s, i) => s + i.subtotal,
      0
    ),
    rental: MOCK_LINE_ITEMS.filter((i) => i.department === "rental").reduce(
      (s, i) => s + i.subtotal,
      0
    ),
    marketing: MOCK_LINE_ITEMS.filter((i) => i.department === "marketing").reduce(
      (s, i) => s + i.subtotal,
      0
    ),
    release: 0,
  };

  function fmt(n: number) {
    return "₹" + (n / 100).toLocaleString("en-IN");
  }

  return (
    <>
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
          <BudgetVersionDropdown
            activeVersion={activeVersion}
            onSelect={setActiveVersion}
          />
        </div>

        <div className="flex items-center gap-2">
          <button className="px-4 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer bg-blue-50 text-blue-600">
            Line Items
          </button>
          <button
            onClick={() => setView("day-wise")}
            className="px-4 py-1.5 rounded-lg text-sm font-medium transition cursor-pointer text-gray-500 hover:bg-gray-100"
          >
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

      {/* Main content card */}
      <div className="bg-white rounded-xl border border-gray-100 mx-4 my-4 flex flex-col flex-1 min-h-0 overflow-hidden">
        {/* Sub-header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div>
            <p className="text-xs text-gray-400 font-semibold uppercase tracking-wide mb-0.5">
              {activeVersion}
            </p>
            <h3 className="text-lg font-bold text-gray-900">Line Items</h3>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 w-56">
              <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                type="text"
                placeholder="Search line items..."
                className="text-sm bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-full"
              />
            </div>
            <button
              onClick={() => setShowReport(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              View Full Report
            </button>
          </div>
        </div>

        {/* Category tabs */}
        <div className="flex gap-3 px-6 py-3 border-b border-gray-100 overflow-x-auto">
          {CATEGORIES.map(({ key, label }) => {
            const count = key === "all"
              ? MOCK_LINE_ITEMS.length
              : MOCK_LINE_ITEMS.filter((i) => i.department === key).length;
            const total = totals[key] ?? 0;
            const active = activeCategory === key;

            return (
              <button
                key={key}
                onClick={() => setActiveCategory(key)}
                className={`flex flex-col gap-0.5 min-w-[120px] px-4 py-3 rounded-xl border transition cursor-pointer text-left ${
                  active
                    ? "bg-blue-500 border-blue-500 text-white"
                    : "bg-white border-gray-200 text-gray-700 hover:border-blue-200 hover:bg-blue-50"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold">{label}</span>
                  <span className={`text-xs ${active ? "text-blue-100" : "text-gray-400"}`}>
                    {count} Items
                  </span>
                </div>
                <span className={`text-sm font-bold ${active ? "text-white" : "text-gray-900"}`}>
                  {fmt(total)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Table */}
        <div className="flex-1 overflow-y-auto">
          {/* Table header */}
          <div className="grid grid-cols-[32px_1fr_1fr_120px_80px_120px] gap-4 px-6 py-3 bg-gray-50 border-b border-gray-100">
            <input type="checkbox" className="mt-0.5 cursor-pointer" />
            <button className="flex items-center gap-1 text-xs font-semibold text-gray-500 text-left cursor-pointer hover:text-gray-700">
              Name / Agency <ArrowUpDown className="w-3 h-3" />
            </button>
            <button className="flex items-center gap-1 text-xs font-semibold text-gray-500 cursor-pointer hover:text-gray-700">
              Role / Service <ArrowUpDown className="w-3 h-3" />
            </button>
            <button className="flex items-center gap-1 text-xs font-semibold text-gray-500 cursor-pointer hover:text-gray-700">
              Rate <ArrowUpDown className="w-3 h-3" />
            </button>
            <button className="flex items-center gap-1 text-xs font-semibold text-gray-500 cursor-pointer hover:text-gray-700">
              Days <ArrowUpDown className="w-3 h-3" />
            </button>
            <button className="flex items-center gap-1 text-xs font-semibold text-gray-500 cursor-pointer hover:text-gray-700">
              Subtotal <ArrowUpDown className="w-3 h-3" />
            </button>
          </div>

          {filteredItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center">
                <Search className="w-5 h-5 text-gray-300" />
              </div>
              <p className="text-gray-500 text-sm">No items found in this category.</p>
              <button className="text-blue-500 text-sm font-medium hover:underline cursor-pointer">
                Create your first item
              </button>
            </div>
          ) : (
            <div>
              {filteredItems.map((item) => (
                <div
                  key={item.id}
                  className="grid grid-cols-[32px_1fr_1fr_120px_80px_120px] gap-4 px-6 py-3.5 border-b border-gray-50 hover:bg-gray-50 transition items-center"
                >
                  <input type="checkbox" className="cursor-pointer" />
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-gray-200 flex items-center justify-center flex-shrink-0 overflow-hidden">
                      <span className="text-xs text-gray-500 font-bold">
                        {item.name.charAt(0)}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-gray-900 truncate">{item.name}</p>
                      {item.agency && (
                        <p className="text-xs text-gray-400 truncate">{item.agency}</p>
                      )}
                      {item.tags.length > 0 && (
                        <div className="flex gap-1 mt-0.5">
                          {item.tags.map((t) => (
                            <span
                              key={t}
                              className="text-[10px] bg-orange-100 text-orange-600 rounded px-1.5 py-0.5 font-medium"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-sm text-gray-700">{item.role}</p>
                    {item.subCategory && (
                      <p className="text-xs text-gray-400">{item.subCategory}</p>
                    )}
                  </div>
                  <p className="text-sm text-gray-700">₹{item.rate.toLocaleString("en-IN")}</p>
                  <p className="text-sm text-gray-700">{item.days}</p>
                  <p className="text-sm font-semibold text-gray-900">
                    ₹{(item.subtotal / 100000).toFixed(2)}L
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add line item footer */}
        <div className="border-t border-dashed border-gray-200 px-6 py-3">
          <button className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-500 transition cursor-pointer w-full justify-center py-1">
            <Plus className="w-4 h-4" />
            Add New Line Item form Department
          </button>
        </div>
      </div>
    </div>

    {showReport && <BudgetReportOverlay onClose={() => setShowReport(false)} />}
    </>
  );
}
