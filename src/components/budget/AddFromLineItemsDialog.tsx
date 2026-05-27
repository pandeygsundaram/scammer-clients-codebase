"use client";

import { useState, useEffect } from "react";
import { X, Search, Filter, ChevronRight, ChevronDown } from "lucide-react";
import { useBudgetStore } from "@/store/useBudgetStore";
import { LineItem } from "@/components/budget/budgetTypes";

const ALL_CATS = ["All", "Cast & Crew", "Rental", "Marketing", "Release"];

const CAT_MAP: Record<string, string> = {
  "Cast & Crew": "cast-crew",
  Rental: "rental",
  Marketing: "marketing",
  Release: "release",
};

interface AddFromLineItemsDialogProps {
  open: boolean;
  onClose: () => void;
  dayId: string;
}

export default function AddFromLineItemsDialog({ open, onClose, dayId }: AddFromLineItemsDialogProps) {
  const { lineItems, addItemsToDay } = useBudgetStore();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [activeCat, setActiveCat] = useState("All");
  const [search, setSearch] = useState("");
  const [adding, setAdding] = useState(false);
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => new Set(["all"]));

  const computedTotal = lineItems.reduce((s, e) => s + e.subtotal, 0);

  const filtered = lineItems.filter((e) => {
    const deptMatch = CAT_MAP[activeCat] ?? activeCat.toLowerCase().replace(" & ", "-").replace(" ", "-");
    const matchCat = activeCat === "All" || e.department === deptMatch;
    const matchSearch = !search || e.name.toLowerCase().includes(search.toLowerCase()) || e.role.toLowerCase().includes(search.toLowerCase()) || (e.agency ?? "").toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const groups = filtered.reduce<Record<string, LineItem[]>>((acc, item) => {
    const key = item.categoryCode || item.subCategory || item.department;
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  // Auto-expand all groups when dialog opens or filter changes
  useEffect(() => {
    if (open) setExpandedGroups(new Set(Object.keys(groups)));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, activeCat, search]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  function toggleGroup(dept: string) {
    setExpandedGroups((prev) => {
      const next = new Set(prev);
      next.has(dept) ? next.delete(dept) : next.add(dept);
      return next;
    });
  }

  if (!open) return null;

  async function handleAdd() {
    setAdding(true);
    const items = lineItems
      .filter((e) => selected.has(e.id))
      .map((e) => ({ category: e.categoryCode, object_id: e.id }));
    await addItemsToDay(dayId, items);
    setAdding(false);
    setSelected(new Set());
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      {/* Backdrop */}
      <div className="flex-1 bg-black/30 backdrop-blur-[2px]" onClick={onClose} />

      {/* Right drawer */}
      <div className="w-[min(1280px,92vw)] bg-white border-l border-slate-200 shadow-2xl overflow-hidden flex flex-col h-full">

        {/* Header */}
        <div className="px-7 py-6 border-b border-slate-200 flex items-start justify-between">
          <div>
            <h2 className="text-[32px] font-bold tracking-tight text-slate-900">Daily Expense Breakdown</h2>
            <p className="text-base text-slate-400 font-medium mt-1">Manage and track daily production expenses across all departments.</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 cursor-pointer transition mt-1">
            <X className="w-5 h-5 text-slate-500" />
          </button>
        </div>

        {/* Filter bar */}
        <div className="px-7 h-16 border-b border-slate-200 flex items-center justify-between gap-6">
          <div className="flex items-center gap-3 flex-1">
            <button className="w-10 h-10 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-center cursor-pointer">
              <Filter className="w-4 h-4 text-slate-500" />
            </button>
            <div className="flex items-center gap-2">
              {ALL_CATS.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setActiveCat(cat);
                    setExpandedGroups(new Set(Object.keys(groups)));
                  }}
                  className={`h-10 px-5 rounded-xl text-sm font-medium transition cursor-pointer ${
                    activeCat === cat ? "bg-slate-900 text-white shadow-sm font-semibold" : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="ml-4 flex items-center gap-3 px-4 h-11 w-[300px] bg-slate-50 border border-slate-200 rounded-xl">
              <Search className="w-4 h-4 text-slate-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search items..."
                className="bg-transparent outline-none text-sm text-slate-500 placeholder:text-slate-400 w-full"
              />
            </div>
          </div>

          <div className="flex items-center">
            <div className="px-8 border-l border-slate-200">
              <p className="text-[11px] uppercase tracking-widest font-bold text-slate-400">Total Entries</p>
              <h4 className="text-xl font-bold text-slate-900 mt-1">{lineItems.length}</h4>
            </div>
            <div className="px-8 border-l border-slate-200">
              <p className="text-[11px] uppercase tracking-widest font-bold text-slate-400">Projected Total</p>
              <h4 className="text-xl font-bold text-slate-900 mt-1">
                {computedTotal >= 10000000
                  ? `₹${(computedTotal / 10000000).toFixed(2)}Cr`
                  : computedTotal >= 100000
                  ? `₹${(computedTotal / 100000).toFixed(2)}L`
                  : `₹${computedTotal.toLocaleString("en-IN")}`}
              </h4>
            </div>
          </div>
        </div>

        {/* Table header */}
        <div className="grid grid-cols-[60px_240px_1fr_120px_120px_140px] h-14 items-center px-7 border-b border-slate-200 bg-slate-50/50 text-[11px] uppercase tracking-widest font-bold text-slate-400">
          <div>Select</div>
          <div>Name / Agency</div>
          <div>Role / Service</div>
          <div>Rate</div>
          <div>Days</div>
          <div>Subtotal</div>
        </div>

        {/* Groups */}
        <div className="p-4 space-y-4 flex-1 overflow-y-auto">
          {Object.entries(groups).map(([dept, items]) => {
            const expanded = expandedGroups.has(dept);
            const groupTotal = items.reduce((s, i) => s + i.subtotal, 0);
            return (
              <div key={dept} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                {/* Group header */}
                <div
                  onClick={() => toggleGroup(dept)}
                  className={`h-16 px-5 flex items-center justify-between cursor-pointer ${expanded ? "border-b border-slate-100 bg-slate-50/40" : ""}`}
                >
                  <div className="flex items-center gap-4">
                    {expanded
                      ? <ChevronDown className="w-4 h-4 text-slate-400" />
                      : <ChevronRight className="w-4 h-4 text-slate-400" />}
                    <h3 className="text-2xl font-bold tracking-tight text-slate-900">{dept}</h3>
                    <span className="w-6 h-6 rounded-full bg-slate-100 text-xs font-semibold text-slate-500 flex items-center justify-center">{items.length}</span>
                  </div>
                  <div className="flex items-center gap-5">
                    <div className="text-right">
                      <p className="text-[11px] uppercase font-bold tracking-wide text-slate-400">Group Total</p>
                      <h4 className="text-2xl font-bold text-slate-900">
                        {groupTotal >= 100000 ? `₹${(groupTotal / 100000).toFixed(2)}L` : `₹${groupTotal.toLocaleString("en-IN")}`}
                      </h4>
                    </div>
                    <input type="checkbox" className="w-5 h-5 rounded border-slate-300 cursor-pointer" onClick={(e) => e.stopPropagation()} />
                  </div>
                </div>

                {/* Items */}
                {expanded && items.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => toggle(item.id)}
                    className={`grid grid-cols-[60px_240px_1fr_120px_120px_140px] items-center px-5 py-5 border-b border-slate-100 last:border-0 cursor-pointer transition ${
                      selected.has(item.id) ? "bg-blue-50/50" : "hover:bg-slate-50/40"
                    }`}
                  >
                    <input type="checkbox" checked={selected.has(item.id)} onChange={() => toggle(item.id)} onClick={(e) => e.stopPropagation()} className="w-5 h-5 rounded border-slate-300 cursor-pointer" />

                    <div>
                      <h4 className="text-lg font-bold text-slate-900">{item.name}</h4>
                      <p className="text-sm text-slate-400 mt-1">{item.agency || item.categoryCode}</p>
                    </div>

                    <div className="text-base text-slate-600 truncate">{item.role}</div>

                    <div>
                      <h4 className="text-lg font-bold text-slate-900">₹{item.rate.toLocaleString("en-IN")}</h4>
                      <p className="text-sm text-slate-400">per day</p>
                    </div>

                    <div>
                      <div className="h-9 px-4 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-600 inline-flex items-center">
                        {item.days} days
                      </div>
                    </div>

                    <div className="text-right">
                      <h4 className="text-xl font-bold text-slate-900">
                        {item.subtotal >= 100000
                          ? `₹${(item.subtotal / 100000).toFixed(2)}L`
                          : `₹${item.subtotal.toLocaleString("en-IN")}`}
                      </h4>
                    </div>
                  </div>
                ))}
              </div>
            );
          })}

          {Object.keys(groups).length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 gap-3">
              <Search className="w-8 h-8 text-slate-300" />
              <p className="text-slate-400 text-sm">No items found</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="h-20 px-7 border-t border-slate-200 bg-white flex items-center justify-between">
          <p className="text-lg font-medium text-slate-600">{selected.size} items selected</p>
          <div className="flex items-center gap-4">
            <button onClick={onClose} className="h-12 px-8 rounded-2xl border border-slate-200 bg-white text-slate-700 text-base font-medium hover:bg-slate-50 transition cursor-pointer">
              Cancel
            </button>
            <button
              disabled={adding || selected.size === 0}
              onClick={handleAdd}
              className="h-12 px-8 rounded-2xl bg-violet-400 hover:bg-violet-500 disabled:opacity-50 text-white text-base font-semibold shadow-sm transition cursor-pointer"
            >
              {adding ? "Adding…" : "Add to Daily Schedule"}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
