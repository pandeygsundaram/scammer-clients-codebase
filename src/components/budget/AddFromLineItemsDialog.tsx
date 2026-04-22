"use client";

import { useState } from "react";
import { X, Search } from "lucide-react";

interface LineItemEntry {
  id: string;
  name: string;
  agency?: string;
  role: string;
  department: string;
  tags?: string[];
  rate: number;
  days: number;
  subtotal: number;
  totalBudget?: number;
}

const MOCK_ENTRIES: LineItemEntry[] = [
  { id: "1", name: "Dresswala", agency: "Costume", role: "Background Jr. Artists (100)", department: "Costume", rate: 500, days: 9, subtotal: 0, totalBudget: 0 },
  { id: "2", name: "Look Designers", agency: "Costume", role: "Custom Hero Suits", department: "Costume", tags: ["Custom"], rate: 25000, days: 9, subtotal: 0, totalBudget: 0 },
  { id: "3", name: "Heritage Weaves", agency: "Costume", role: "Traditional Silk Sarees", department: "Costume", rate: 15000, days: 9, subtotal: 0, totalBudget: 0 },
  { id: "4", name: "Action Wear", agency: "Costume", role: "Stunt Pads & Vests", department: "Costume", rate: 4500, days: 9, subtotal: 0, totalBudget: 0 },
  { id: "5", name: "Audio One", agency: "Camera", role: "Sennheiser MH 68 Boom", department: "Camera", rate: 31500, days: 9, subtotal: 0, totalBudget: 0 },
  { id: "6", name: "Makuta VFX", agency: "VFX", role: "VFX Studio + Team", department: "Rental", rate: 15000, days: 40, subtotal: 0, totalBudget: 0 },
];

const ALL_CATS = ["All", "Cast & Crew", "Rental", "Market", "Release"];

interface AddFromLineItemsDialogProps {
  open: boolean;
  onClose: () => void;
  onAdd: (items: LineItemEntry[]) => void;
  totalItems?: number;
  projectedTotal?: number;
}

export default function AddFromLineItemsDialog({
  open,
  onClose,
  onAdd,
  totalItems = 51,
  projectedTotal = 91230000,
}: AddFromLineItemsDialogProps) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [activeCat, setActiveCat] = useState("All");
  const [search, setSearch] = useState("");

  if (!open) return null;

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  const filtered = MOCK_ENTRIES.filter((e) => {
    const matchCat = activeCat === "All" || e.department === activeCat;
    const matchSearch =
      !search ||
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.role.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const groups = filtered.reduce<Record<string, LineItemEntry[]>>((acc, item) => {
    const key = item.department;
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-[720px] max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-center justify-between mb-1">
            <h2 className="text-lg font-bold text-gray-900">Daily Expense Breakdown</h2>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer transition">
              <X className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-gray-400">Manage and track daily production expenses across all departments</p>

          <div className="flex items-center justify-between mt-4">
            <div className="flex gap-1">
              {ALL_CATS.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCat(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                    activeCat === cat ? "bg-blue-500 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-3 py-1.5">
                <Search className="w-3 h-3 text-gray-400 flex-shrink-0" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search items..."
                  className="text-xs bg-transparent outline-none text-gray-700 placeholder:text-gray-400 w-32"
                />
              </div>
              <div className="text-right">
                <p className="text-[10px] text-gray-400">TOTAL ITEMS</p>
                <p className="text-sm font-bold text-gray-900">{totalItems}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-gray-400">PROJECTED TOTAL</p>
                <p className="text-sm font-bold text-gray-900">
                  ₹{(projectedTotal / 100000).toFixed(2)}L
                </p>
              </div>
            </div>
          </div>

          {/* Table header */}
          <div className="grid grid-cols-[32px_1fr_1fr_60px_60px_80px_60px_40px] gap-2 mt-4 px-2">
            <div />
            <p className="text-[10px] font-semibold text-gray-400 uppercase">SELECT</p>
            <p className="text-[10px] font-semibold text-gray-400 uppercase">NAME / AGENCY</p>
            <p className="text-[10px] font-semibold text-gray-400 uppercase">ROLE / SERVICE</p>
            <p className="text-[10px] font-semibold text-gray-400 uppercase">DATE</p>
            <p className="text-[10px] font-semibold text-gray-400 uppercase">DAYS</p>
            <p className="text-[10px] font-semibold text-gray-400 uppercase">SUBTOTAL</p>
            <div />
          </div>
        </div>

        {/* List */}
        <div className="flex-1 overflow-y-auto px-6 py-2">
          {Object.entries(groups).map(([dept, items]) => (
            <div key={dept} className="mb-2">
              <p className="text-xs font-semibold text-gray-700 flex items-center gap-1.5 py-2">
                <svg className="w-3.5 h-3.5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
                {dept}
                <span className="text-gray-400 font-normal">{items.length}</span>
              </p>
              {items.map((item) => (
                <div
                  key={item.id}
                  onClick={() => toggle(item.id)}
                  className={`grid grid-cols-[32px_1fr_1fr_60px_60px_80px_60px_40px] gap-2 px-2 py-2.5 rounded-lg cursor-pointer transition items-center ${
                    selected.has(item.id) ? "bg-blue-50" : "hover:bg-gray-50"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={selected.has(item.id)}
                    onChange={() => toggle(item.id)}
                    onClick={(e) => e.stopPropagation()}
                    className="cursor-pointer"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">{item.name}</p>
                    <div className="flex gap-1 mt-0.5">
                      <span className="text-[10px] bg-gray-100 text-gray-500 rounded px-1.5 py-0.5">
                        {item.agency}
                      </span>
                      {item.tags?.map((t) => (
                        <span key={t} className="text-[10px] bg-blue-100 text-blue-600 rounded px-1.5 py-0.5">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 truncate">{item.role}</p>
                  <p className="text-xs text-gray-400">—</p>
                  <p className="text-xs text-gray-600">{item.days} Call Sheet</p>
                  <p className="text-xs text-gray-600">
                    ₹{item.rate.toLocaleString("en-IN")}
                  </p>
                  <p className="text-xs text-gray-400">Total Budget: ₹0</p>
                  <button
                    onClick={(e) => { e.stopPropagation(); toggle(item.id); }}
                    className="text-gray-300 hover:text-gray-500 cursor-pointer text-lg leading-none"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-100 px-6 py-4 flex items-center justify-between">
          <p className="text-sm text-gray-500">
            {selected.size} items selected
          </p>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-6 py-2.5 border border-gray-200 rounded-lg text-sm text-gray-700 hover:bg-gray-50 transition cursor-pointer">
              Cancel
            </button>
            <button
              onClick={() => {
                const items = MOCK_ENTRIES.filter((e) => selected.has(e.id));
                onAdd(items);
                onClose();
              }}
              className="px-6 py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg transition cursor-pointer"
            >
              Add to Daily Schedule
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
