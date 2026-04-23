"use client";

import { useState } from "react";
import { ArrowLeft, Share2, Printer, ChevronDown, Check } from "lucide-react";
import { useBudgetStore } from "@/store/useBudgetStore";

const MOCK_SECTIONS = [
  {
    category: "Cast & Crew",
    baseTotal: 3120500,
    compareTotal: 1760280,
    items: [
      { name: "Alice Walker",  base: 112500,    compare: 63000   },
      { name: "John Doe",      base: 60000,     compare: 33600   },
      { name: "Jane Smith",    base: 60000,     compare: 33600   },
      { name: "Bob Jones",     base: 42000,     compare: 23520   },
      { name: "Sarah Lee",     base: 18000,     compare: 10080   },
    ],
  },
  {
    category: "Rental",
    baseTotal: 15870000,
    compareTotal: 8903964,
    items: [
      { name: "Prime Focus Tech",  base: 15750000, compare: 8819964 },
      { name: "FutureWorks Media", base: 120000,   compare: 84000   },
    ],
  },
  {
    category: "Marketing",
    baseTotal: 4800000,
    compareTotal: 2350000,
    items: [
      { name: "Digital Campaign", base: 4000000, compare: 2000000 },
      { name: "Print & OOH",      base: 800000,  compare: 350000  },
    ],
  },
];

function fmt(n: number) {
  return "₹" + n.toLocaleString("en-IN");
}

function variance(base: number, compare: number) {
  const diff = base - compare;
  return { label: (diff > 0 ? "+" : "") + fmt(diff), positive: diff > 0 };
}

function ListDropdown({
  label,
  lists,
  selected,
  onSelect,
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
        <span className="flex-1 text-left">{selectedName}</span>
        <ChevronDown className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-1 bg-white border border-gray-100 rounded-xl shadow-lg z-40 py-1 min-w-[160px]">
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

export default function BudgetComparisonView() {
  const { lists, activeListId, setView } = useBudgetStore();

  const fallbackId = lists[0]?.id ?? "";
  const [baseId, setBaseId]       = useState(activeListId ?? fallbackId);
  const [compareId, setCompareId] = useState(lists[1]?.id ?? fallbackId);

  const baseName    = lists.find((l) => l.id === baseId)?.name    ?? "Standard Budget";
  const compareName = lists.find((l) => l.id === compareId)?.name ?? "Low Budget Option";

  const totalBase    = MOCK_SECTIONS.reduce((a, s) => a + s.baseTotal, 0);
  const totalCompare = MOCK_SECTIONS.reduce((a, s) => a + s.compareTotal, 0);
  const netVariance  = totalBase - totalCompare;
  const pct          = Math.round((netVariance / totalBase) * 100);

  return (
    <div className="flex flex-col flex-1 min-h-0 bg-[#F5F6FA]">
      {/* Top bar */}
      <div className="bg-white border-b border-gray-100 px-6 py-3.5 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setView("line-items")}
            className="p-1.5 rounded-lg hover:bg-gray-100 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-gray-500" />
          </button>
          <div>
            <h1 className="text-base font-bold text-gray-900">Budget Comparison</h1>
            <p className="text-xs text-gray-400">Analyzing variances between Scenarios</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition cursor-pointer">
            <Share2 className="w-4 h-4 text-gray-500" />
          </button>
          <button className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition cursor-pointer">
            <Printer className="w-4 h-4 text-gray-500" />
          </button>

          <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-4 py-2">
            <ListDropdown label="Base Budget"       lists={lists} selected={baseId}    onSelect={setBaseId}    />
            <svg className="w-4 h-4 text-gray-400 flex-shrink-0 mx-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
            <ListDropdown label="Comparison Target" lists={lists} selected={compareId} onSelect={setCompareId} />
          </div>
        </div>
      </div>

      {/* Scrollable body */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4">
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">{baseName}</p>
            <p className="text-2xl font-black text-gray-900">{fmt(totalBase)}</p>
            <p className="text-xs text-gray-400 mt-1">91 Line Items</p>
          </div>
          <div className="bg-white rounded-xl border border-gray-100 p-5">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-2">{compareName}</p>
            <p className="text-2xl font-black text-gray-900">{fmt(totalCompare)}</p>
            <p className="text-xs text-gray-400 mt-1">91 Line Items</p>
          </div>
          <div className="bg-red-50 rounded-xl border border-red-100 p-5">
            <p className="text-[10px] font-bold text-red-400 uppercase tracking-widest mb-2">Net Variance</p>
            <div className="flex items-end gap-2">
              <p className="text-2xl font-black text-red-600">+{fmt(netVariance)}</p>
              <span className="text-sm font-bold text-red-500 mb-0.5">↗ {pct}%</span>
            </div>
            <p className="text-xs text-red-400 mt-1 font-semibold">Over Budget</p>
          </div>
        </div>

        {/* Category sections */}
        {MOCK_SECTIONS.map((section) => {
          const cv = variance(section.baseTotal, section.compareTotal);
          return (
            <div key={section.category} className="bg-white rounded-xl border border-gray-100 overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
                <h3 className="text-base font-bold text-gray-900">{section.category}</h3>
                <span className={`text-sm font-bold ${cv.positive ? "text-red-500" : "text-green-600"}`}>{cv.label}</span>
              </div>
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-100">
                    <th className="px-6 py-3 text-left text-[10px] font-bold text-gray-400 uppercase tracking-widest">Line Item</th>
                    <th className="px-6 py-3 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">{baseName}</th>
                    <th className="px-6 py-3 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">{compareName}</th>
                    <th className="px-6 py-3 text-right text-[10px] font-bold text-gray-400 uppercase tracking-widest">Variance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {section.items.map((item) => {
                    const v = variance(item.base, item.compare);
                    return (
                      <tr key={item.name} className="hover:bg-gray-50 transition">
                        <td className="px-6 py-3.5 font-medium text-gray-800">{item.name}</td>
                        <td className="px-6 py-3.5 text-right text-gray-600">{fmt(item.base)}</td>
                        <td className="px-6 py-3.5 text-right text-gray-600">{fmt(item.compare)}</td>
                        <td className={`px-6 py-3.5 text-right font-bold ${v.positive ? "text-red-500" : "text-green-600"}`}>{v.label}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          );
        })}
      </div>
    </div>
  );
}
