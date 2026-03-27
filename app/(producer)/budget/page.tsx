// app/(producer)/budget/page.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { IoAdd } from "react-icons/io5";
import { MdOutlineFileUpload } from "react-icons/md";
import {
  X, Trash2, ChevronDown, ChevronUp, Plus,
  DollarSign, FileText, BarChart2, Share2,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type BudgetCategory =
  | "Pre-Production"
  | "Production"
  | "Post-Production"
  | "Marketing"
  | "Distribution"
  | "Miscellaneous";

interface BudgetLineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
  unit: string;
  notes: string;
}

interface BudgetSection {
  id: string;
  category: BudgetCategory;
  items: BudgetLineItem[];
  expanded: boolean;
}

interface Budget {
  id: string;
  name: string;
  totalBudget: number;
  currency: string;
  sections: BudgetSection[];
  createdAt: string;
}

// ─── Mock data ────────────────────────────────────────────────────────────────

const CATEGORIES: BudgetCategory[] = [
  "Pre-Production",
  "Production",
  "Post-Production",
  "Marketing",
  "Distribution",
  "Miscellaneous",
];

const CURRENCIES = ["INR ₹", "USD $", "EUR €", "GBP £"];

const UNITS = ["Days", "Hours", "Weeks", "Units", "Flat", "Per Shot", "Per Page"];

const CATEGORY_COLORS: Record<BudgetCategory, string> = {
  "Pre-Production":  "bg-blue-100 text-blue-700",
  "Production":      "bg-purple-100 text-purple-700",
  "Post-Production": "bg-green-100 text-green-700",
  "Marketing":       "bg-orange-100 text-orange-700",
  "Distribution":    "bg-pink-100 text-pink-700",
  "Miscellaneous":   "bg-gray-100 text-gray-600",
};

const features = [
  {
    id: "b1",
    icon: DollarSign,
    title: "Plan & Estimate",
    desc: "Set line-item budgets across every phase of your production.",
  },
  {
    id: "b2",
    icon: BarChart2,
    title: "Track Spending",
    desc: "Compare actuals vs estimates in real time.",
  },
  {
    id: "b3",
    icon: FileText,
    title: "Detailed Reports",
    desc: "Export budget reports as PDF or spreadsheet.",
  },
  {
    id: "b4",
    icon: Share2,
    title: "Share & Approve",
    desc: "Share with producers and get sign-off from stakeholders.",
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function makeLine(): BudgetLineItem {
  return { id: uid(), description: "", quantity: 1, rate: 0, unit: "Days", notes: "" };
}

function makeSection(category: BudgetCategory): BudgetSection {
  return { id: uid(), category, items: [makeLine()], expanded: true };
}

function lineTotal(item: BudgetLineItem) {
  return item.quantity * item.rate;
}

function sectionTotal(section: BudgetSection) {
  return section.items.reduce((s, i) => s + lineTotal(i), 0);
}

function formatCurrency(value: number, currency: string) {
  const symbol = currency.includes("₹") ? "₹" : currency.includes("$") ? "$" : currency.includes("€") ? "€" : "£";
  return `${symbol}${value.toLocaleString("en-IN")}`;
}

// ─── Line Item Row ────────────────────────────────────────────────────────────

function LineItemRow({
  item,
  currency,
  onChange,
  onDelete,
}: {
  item: BudgetLineItem;
  currency: string;
  onChange: (updated: BudgetLineItem) => void;
  onDelete: () => void;
}) {
  const inputCls =
    "w-full px-2 py-1.5 text-sm rounded-lg border border-gray-200 bg-gray-50 focus:outline-none focus:border-blue-400 focus:bg-white transition-colors";

  return (
    <div className="grid grid-cols-[2fr_80px_110px_100px_1.5fr_36px] gap-2 items-center py-2 border-b border-gray-50 last:border-0">
      <input
        value={item.description}
        onChange={e => onChange({ ...item, description: e.target.value })}
        placeholder="Line item description"
        className={inputCls}
      />
      <input
        type="number"
        min={0}
        value={item.quantity}
        onChange={e => onChange({ ...item, quantity: Number(e.target.value) })}
        className={inputCls + " text-center"}
      />
      <div className="flex items-center gap-1">
        <input
          type="number"
          min={0}
          value={item.rate}
          onChange={e => onChange({ ...item, rate: Number(e.target.value) })}
          className={inputCls}
          placeholder="0"
        />
      </div>
      <select
        value={item.unit}
        onChange={e => onChange({ ...item, unit: e.target.value })}
        className={inputCls}
      >
        {UNITS.map(u => <option key={u}>{u}</option>)}
      </select>
      <input
        value={item.notes}
        onChange={e => onChange({ ...item, notes: e.target.value })}
        placeholder="Notes (optional)"
        className={inputCls}
      />
      <button
        onClick={onDelete}
        className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}

// ─── Budget Section ───────────────────────────────────────────────────────────

function BudgetSectionCard({
  section,
  currency,
  onChange,
  onDelete,
}: {
  section: BudgetSection;
  currency: string;
  onChange: (updated: BudgetSection) => void;
  onDelete: () => void;
}) {
  const total = sectionTotal(section);

  const updateItem = (id: string, updated: BudgetLineItem) =>
    onChange({ ...section, items: section.items.map(i => i.id === id ? updated : i) });

  const deleteItem = (id: string) =>
    onChange({ ...section, items: section.items.filter(i => i.id !== id) });

  const addItem = () =>
    onChange({ ...section, items: [...section.items, makeLine()] });

  return (
    <div className="bg-white rounded-xl border border-gray-200 overflow-hidden mb-4 shadow-sm">
      {/* Section header */}
      <div
        className="flex items-center justify-between px-5 py-3 bg-gray-50 cursor-pointer select-none"
        onClick={() => onChange({ ...section, expanded: !section.expanded })}
      >
        <div className="flex items-center gap-3">
          <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${CATEGORY_COLORS[section.category]}`}>
            {section.category}
          </span>
          <span className="text-xs text-gray-400">{section.items.length} item{section.items.length !== 1 ? "s" : ""}</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm font-bold text-gray-800">{formatCurrency(total, currency)}</span>
          <button
            onClick={e => { e.stopPropagation(); onDelete(); }}
            className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
          >
            <X className="w-3.5 h-3.5" />
          </button>
          {section.expanded
            ? <ChevronUp className="w-4 h-4 text-gray-400" />
            : <ChevronDown className="w-4 h-4 text-gray-400" />}
        </div>
      </div>

      {/* Line items */}
      {section.expanded && (
        <div className="px-5 pt-1 pb-4">
          {/* Column headers */}
          <div className="grid grid-cols-[2fr_80px_110px_100px_1.5fr_36px] gap-2 py-2 mb-1">
            {["Description", "Qty", "Rate", "Unit", "Notes", ""].map((h, i) => (
              <span key={i} className="text-[10px] uppercase tracking-wider font-semibold text-gray-400">{h}</span>
            ))}
          </div>

          {section.items.map(item => (
            <LineItemRow
              key={item.id}
              item={item}
              currency={currency}
              onChange={updated => updateItem(item.id, updated)}
              onDelete={() => deleteItem(item.id)}
            />
          ))}

          <button
            onClick={addItem}
            className="mt-3 flex items-center gap-1.5 text-xs text-blue-500 hover:text-blue-700 font-medium transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            Add line item
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function BudgetPage({ movieId }: { movieId: string }) {
  // useEffect(() => {
  //   sessionStorage.setItem("producerBudgetAccessEnabled", "true");
  // }, []);

  // ── Modal: create new budget ───────────────────────────────────────────────
  const [modalOpen, setModalOpen]       = useState(false);
  const [budgetName, setBudgetName]     = useState("");
  const [totalBudget, setTotalBudget]   = useState("");
  const [currency, setCurrency]         = useState("INR ₹");

  // ── Import panel ───────────────────────────────────────────────────────────
  const [importMounted,  setImportMounted]  = useState(false);
  const [importVisible,  setImportVisible]  = useState(false);
  const [selectedFiles,  setSelectedFiles]  = useState<File[]>([]);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // ── Budget builder (after creation) ───────────────────────────────────────
  const [activeBudget,  setActiveBudget]  = useState<Budget | null>(null);
  const [sections,      setSections]      = useState<BudgetSection[]>([]);
  const [addCatOpen,    setAddCatOpen]    = useState(false);

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleCreateBudget = () => {
    if (!budgetName.trim()) return;
    const budget: Budget = {
      id:          uid(),
      name:        budgetName.trim(),
      totalBudget: Number(totalBudget) || 0,
      currency,
      sections:    [],
      createdAt:   new Date().toISOString(),
    };
    setActiveBudget(budget);
    setSections([makeSection("Pre-Production")]);
    setBudgetName("");
    setTotalBudget("");
    setModalOpen(false);
  };

  const handleAddCategory = (cat: BudgetCategory) => {
    setSections(prev => [...prev, makeSection(cat)]);
    setAddCatOpen(false);
  };

  const updateSection = (id: string, updated: BudgetSection) =>
    setSections(prev => prev.map(s => s.id === id ? updated : s));

  const deleteSection = (id: string) =>
    setSections(prev => prev.filter(s => s.id !== id));

  const grandTotal  = sections.reduce((s, sec) => s + sectionTotal(sec), 0);
  const overBudget  = activeBudget && activeBudget.totalBudget > 0 && grandTotal > activeBudget.totalBudget;
  const usedPercent = activeBudget && activeBudget.totalBudget > 0
    ? Math.min(100, Math.round((grandTotal / activeBudget.totalBudget) * 100))
    : 0;

  // ── If budget is active, show the builder ─────────────────────────────────

  if (activeBudget) {
    return (
      <div className="p-8 min-h-[60vh]">
        <div className="bg-white rounded-2xl shadow-md min-h-[60vh] overflow-hidden">

          {/* Top bar */}
          <div className="flex items-center justify-between px-8 py-5 border-b border-gray-100">
            <div className="flex items-center gap-4">
              <div className="bg-indigo-50 rounded-full p-2.5">
                <DollarSign className="w-5 h-5 text-blue-500" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{activeBudget.name}</h2>
                <p className="text-xs text-gray-400">{activeBudget.currency} · Created {new Date(activeBudget.createdAt).toLocaleDateString()}</p>
              </div>
            </div>

            {/* Budget progress */}
            {activeBudget.totalBudget > 0 && (
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-[10px] uppercase tracking-wide text-gray-400 mb-0.5">Total Allocated</p>
                  <p className="text-sm font-bold text-gray-800">{formatCurrency(grandTotal, activeBudget.currency)}</p>
                  <p className="text-[10px] text-gray-400">of {formatCurrency(activeBudget.totalBudget, activeBudget.currency)}</p>
                </div>
                <div className="w-28">
                  <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                    <span>{usedPercent}% used</span>
                    {overBudget && <span className="text-red-500 font-semibold">Over budget</span>}
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div
                      className={`h-2 rounded-full transition-all ${overBudget ? "bg-red-500" : usedPercent > 80 ? "bg-orange-400" : "bg-blue-500"}`}
                      style={{ width: `${usedPercent}%` }}
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2">
              <button className="px-4 py-2 border border-gray-200 text-sm font-medium rounded-xl text-gray-600 hover:bg-gray-50 transition-colors">
                Export PDF
              </button>
              <button className="px-4 py-2 bg-blue-500 text-white text-sm font-medium rounded-xl hover:bg-blue-600 transition-colors">
                Save Budget
              </button>
            </div>
          </div>

          {/* Summary chips */}
          <div className="flex items-center gap-3 px-8 py-4 border-b border-gray-100 bg-gray-50/50">
            {sections.map(sec => (
              <div key={sec.id} className="flex items-center gap-1.5 bg-white border border-gray-200 rounded-full px-3 py-1.5 shadow-sm">
                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${CATEGORY_COLORS[sec.category]}`}>
                  {sec.category.split("-")[0]}
                </span>
                <span className="text-xs font-bold text-gray-700">{formatCurrency(sectionTotal(sec), activeBudget.currency)}</span>
              </div>
            ))}
            <div className="ml-auto flex items-center gap-1.5 bg-blue-50 border border-blue-200 rounded-full px-4 py-1.5">
              <span className="text-xs font-semibold text-blue-500">Grand Total</span>
              <span className="text-sm font-bold text-blue-700">{formatCurrency(grandTotal, activeBudget.currency)}</span>
            </div>
          </div>

          {/* Sections */}
          <div className="p-8">
            {sections.length === 0 && (
              <div className="text-center py-16 text-gray-400">
                <DollarSign className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="text-sm">No categories yet. Add one below to start budgeting.</p>
              </div>
            )}

            {sections.map(sec => (
              <BudgetSectionCard
                key={sec.id}
                section={sec}
                currency={activeBudget.currency}
                onChange={updated => updateSection(sec.id, updated)}
                onDelete={() => deleteSection(sec.id)}
              />
            ))}

            {/* Add category */}
            <div className="relative inline-block">
              <button
                onClick={() => setAddCatOpen(p => !p)}
                className="flex items-center gap-2 px-4 py-2 border-2 border-dashed border-blue-200 rounded-xl text-blue-500 hover:border-blue-400 hover:bg-blue-50 text-sm font-medium transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add category
              </button>
              {addCatOpen && (
                <div className="absolute top-full mt-2 left-0 bg-white border border-gray-200 rounded-xl shadow-lg z-10 py-1.5 min-w-[200px]">
                  {CATEGORIES.filter(c => !sections.find(s => s.category === c)).map(cat => (
                    <button
                      key={cat}
                      onClick={() => handleAddCategory(cat)}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors flex items-center gap-2"
                    >
                      <span className={`w-2 h-2 rounded-full inline-block ${CATEGORY_COLORS[cat].split(" ")[0].replace("bg-", "bg-").replace("100", "400")}`} />
                      {cat}
                    </button>
                  ))}
                  {CATEGORIES.every(c => sections.find(s => s.category === c)) && (
                    <p className="px-4 py-2 text-xs text-gray-400">All categories added</p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Click away to close add-category dropdown */}
        {addCatOpen && (
          <div className="fixed inset-0 z-[5]" onClick={() => setAddCatOpen(false)} />
        )}
      </div>
    );
  }

  // ── Landing / intro view (same pattern as ScriptIntro) ────────────────────

  return (
    <div className="p-8 min-h-[60vh]">
      <div className="bg-white rounded-2xl p-8 shadow-md min-h-[60vh] pt-20">

        {/* Hero row */}
        <div className="flex items-center justify-between gap-6">
          <div className="flex-1">
            <div className="flex gap-4 flex-col items-start">
              <div className="bg-indigo-50 rounded-full p-3">
                <DollarSign className="w-7 h-7 text-blue-500" />
              </div>
              <b className="text-blue-500">Budget Planning</b>
              <div>
                <h3 className="text-xl font-semibold">Build your production budget</h3>
                <p className="text-sm text-gray-600">Plan, track and share budgets across every phase of your film.</p>
              </div>
            </div>

            <div className="flex flex-row gap-3 mt-6">
              {/* Create */}
              <button
                onClick={() => setModalOpen(true)}
                className="mt-6 bg-blue-500 text-white px-4 py-0.5 rounded-xl flex items-center gap-2 hover:bg-blue-400 cursor-pointer transition-all duration-200"
              >
                <span className="font-semibold">Create Budget</span>
                <div className="m-1 bg-[#458df9c5] rounded-xl w-10 h-10 flex items-center justify-center text-lg font-bold">
                  <IoAdd className="text-white" />
                </div>
              </button>

              {/* Import */}
              <button
                onClick={() => {
                  setImportMounted(true);
                  setTimeout(() => setImportVisible(true), 10);
                }}
                className="mt-6 bg-indigo-50 px-4 py-0.5 rounded-xl flex items-center gap-2 hover:bg-indigo-100 cursor-pointer transition-all duration-200"
              >
                <span className="font-semibold text-blue-500">Import Budget</span>
                <div className="m-1 bg-[#e3eeffc5] rounded-xl w-10 h-10 flex items-center justify-center text-lg font-bold">
                  <MdOutlineFileUpload className="text-blue-500 text-xl" />
                </div>
              </button>
            </div>
          </div>

          <div>
            {/* Replace with your own illustration if available */}
            <div className="w-[340px] h-[260px] bg-gradient-to-br from-indigo-50 to-blue-100 rounded-2xl flex items-center justify-center">
              <div className="text-center text-blue-300">
                <BarChart2 className="w-20 h-20 mx-auto mb-3 opacity-40" />
                <p className="text-sm font-medium opacity-50">Budget Overview</p>
              </div>
            </div>
          </div>
        </div>

        {/* Feature grid — same 4-column layout as ScriptIntro */}
        <div className="mt-18 grid grid-cols-4 gap-6">
          {features.map(it => (
            <div key={it.id} className="flex flex-col items-center text-center p-4">
              <div className="bg-indigo-50 rounded-full p-4 mb-3">
                <it.icon className="w-6 h-6 text-blue-500" />
              </div>
              <h4 className="font-semibold">{it.title}</h4>
              <p className="text-sm text-gray-500">{it.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ── Create Budget Modal ─────────────────────────────────────────────── */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => setModalOpen(false)} />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h2 className="text-lg font-semibold flex items-center gap-3">
              <DollarSign className="w-5 h-5 text-blue-500" />
              Name your Budget
            </h2>

            <label className="block text-sm text-gray-700 mt-5">Budget name</label>
            <input
              value={budgetName}
              onChange={e => setBudgetName(e.target.value)}
              placeholder="e.g. Feature Film Budget v1"
              className="mt-2 w-full px-4 py-3 rounded-xl border border-orange-300 placeholder:text-gray-300 outline-none text-sm"
              onKeyDown={e => e.key === "Enter" && handleCreateBudget()}
            />

            <label className="block text-sm text-gray-700 mt-4">Total budget (optional)</label>
            <div className="flex gap-2 mt-2">
              <select
                value={currency}
                onChange={e => setCurrency(e.target.value)}
                className="px-3 py-3 rounded-xl border border-gray-200 text-sm bg-gray-50 focus:outline-none focus:border-blue-400"
              >
                {CURRENCIES.map(c => <option key={c}>{c}</option>)}
              </select>
              <input
                type="number"
                value={totalBudget}
                onChange={e => setTotalBudget(e.target.value)}
                placeholder="0"
                className="flex-1 px-4 py-3 rounded-xl border border-gray-200 placeholder:text-gray-300 outline-none text-sm focus:border-blue-400"
              />
            </div>

            <button
              onClick={handleCreateBudget}
              disabled={!budgetName.trim()}
              className="mt-6 w-full bg-blue-500 text-white py-3 rounded-full hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Create Budget
            </button>
          </div>
        </div>
      )}

      {/* ── Import Sidebar Panel — same slide-in as ScriptIntro ─────────────── */}
      {importMounted && (
        <div className="fixed inset-0 z-50">
          <div
            className={`absolute inset-0 bg-black/30 transition-opacity ${importVisible ? "opacity-100" : "opacity-0"}`}
            onClick={() => {
              setImportVisible(false);
              setTimeout(() => setImportMounted(false), 300);
            }}
          />

          <aside
            className={`absolute right-0 top-16 bottom-0 w-96 bg-white rounded-l-2xl shadow-2xl z-50 transform transition-transform duration-300 flex flex-col ${importVisible ? "translate-x-0" : "translate-x-full"}`}
          >
            {/* Header */}
            <div className="border-b">
              <div className="flex items-center gap-3 bg-blue-500 p-6">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <MdOutlineFileUpload className="text-white text-2xl" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">Import Budget</h3>
                  <p className="text-sm text-white/80">Supported: .csv, .xlsx, .json</p>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 flex-1 overflow-auto">
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv,.xlsx,.json"
                multiple
                onChange={e => {
                  const files = e.target.files;
                  if (!files) return;
                  const arr = Array.from(files).filter(f => {
                    const n = f.name.toLowerCase();
                    return n.endsWith(".csv") || n.endsWith(".xlsx") || n.endsWith(".json");
                  });
                  const merged = [...selectedFiles];
                  for (const f of arr) {
                    if (!merged.find(m => m.name === f.name)) merged.push(f);
                  }
                  setSelectedFiles(merged);
                  e.currentTarget.value = "";
                }}
                className="hidden"
              />

              {/* Drop zone */}
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={e => e.preventDefault()}
                onDrop={e => {
                  e.preventDefault();
                  const arr = Array.from(e.dataTransfer.files).filter(f => {
                    const n = f.name.toLowerCase();
                    return n.endsWith(".csv") || n.endsWith(".xlsx") || n.endsWith(".json");
                  });
                  const merged = [...selectedFiles];
                  for (const f of arr) {
                    if (!merged.find(m => m.name === f.name)) merged.push(f);
                  }
                  setSelectedFiles(merged);
                }}
                className="w-full border-2 border-dashed border-blue-200 rounded-xl p-8 text-center cursor-pointer hover:bg-blue-50 transition-colors mb-5"
              >
                <div className="flex flex-col items-center gap-2">
                  <div className="w-12 h-12 bg-blue-50 rounded-full flex items-center justify-center">
                    <MdOutlineFileUpload className="text-blue-400 text-2xl" />
                  </div>
                  <div className="font-medium text-sm text-blue-600">Click or drag files here</div>
                  <div className="text-xs text-gray-400">Supported: .csv, .xlsx, .json</div>
                </div>
              </div>

              {/* File list */}
              <div className="space-y-2">
                {selectedFiles.length === 0 && (
                  <p className="text-sm text-gray-400">No files selected.</p>
                )}
                {selectedFiles.map((f, idx) => (
                  <div key={`${f.name}-${idx}`} className="flex items-center justify-between bg-gray-50 px-3 py-2.5 rounded-xl border border-gray-100">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 bg-white border border-gray-200 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-[9px] font-bold text-gray-500 uppercase">{f.name.split(".").pop()}</span>
                      </div>
                      <span className="text-sm truncate max-w-[200px]">{f.name}</span>
                    </div>
                    <button
                      onClick={() => setSelectedFiles(prev => prev.filter((_, i) => i !== idx))}
                      className="text-gray-400 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t flex gap-3">
              <button
                onClick={() => {
                  setImportVisible(false);
                  setTimeout(() => { setImportMounted(false); setSelectedFiles([]); }, 300);
                }}
                className="flex-1 px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                disabled={selectedFiles.length === 0}
                onClick={() => {
                  // TODO: parse and import
                  console.log("Importing files:", selectedFiles.map(f => f.name));
                  setImportVisible(false);
                  setTimeout(() => { setImportMounted(false); setSelectedFiles([]); }, 300);
                }}
                className="flex-1 px-4 py-2.5 bg-blue-500 text-white rounded-xl text-sm font-medium hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                Confirm Import
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}