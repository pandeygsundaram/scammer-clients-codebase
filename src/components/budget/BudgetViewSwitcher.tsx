"use client";

import { GitCompareArrows } from "lucide-react";
import { useBudgetStore } from "@/store/useBudgetStore";
import BudgetVersionDropdown from "./BudgetVersionDropdown";

interface BudgetViewSwitcherProps {
  activeTab: "line-items" | "day-wise";
  onSelectList: (id: string) => void;
}

export default function BudgetViewSwitcher({ activeTab, onSelectList }: BudgetViewSwitcherProps) {
  const { lists, activeListId, setView } = useBudgetStore();

  return (
    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm mx-4 mt-4 px-8 py-5 flex items-center justify-between">

      {/* LEFT */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-3">
          <p className="text-[11px] uppercase tracking-wide text-slate-400 font-semibold">
            Active Budget Version
          </p>
          <div className="h-4 w-px bg-slate-200" />
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-600">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            THE LAST HORIZON
          </div>
        </div>
        <BudgetVersionDropdown
          lists={lists}
          activeListId={activeListId}
          onSelect={onSelectList}
          nameClassName="text-[38px] font-bold tracking-tight text-slate-900 leading-none"
        />
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => activeTab !== "line-items" && setView("line-items")}
            className={`px-4 py-2 text-sm rounded-lg cursor-pointer transition ${
              activeTab === "line-items"
                ? "font-semibold bg-white border border-slate-200 rounded-lg shadow-sm text-slate-900"
                : "font-medium text-slate-500 hover:bg-white/60"
            }`}
          >
            Line Items
          </button>
          <button
            onClick={() => activeTab !== "day-wise" && setView("day-wise")}
            className={`px-4 py-2 text-sm rounded-lg cursor-pointer transition ${
              activeTab === "day-wise"
                ? "font-semibold bg-white border border-slate-200 rounded-lg shadow-sm text-slate-900"
                : "font-medium text-slate-500 hover:bg-white/60"
            }`}
          >
            Day Wise
          </button>
        </div>

        <div className="h-6 w-px bg-slate-200" />

        <button
          onClick={() => setView("compare", activeTab)}
          className="flex items-center gap-2 px-5 py-3 bg-white border border-slate-200 rounded-xl shadow-sm text-slate-700 font-medium hover:bg-slate-50 transition cursor-pointer"
        >
          <GitCompareArrows className="w-4 h-4 text-slate-400" />
          Compare Versions
        </button>
      </div>

    </div>
  );
}
