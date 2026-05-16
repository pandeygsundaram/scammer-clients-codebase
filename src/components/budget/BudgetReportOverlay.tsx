"use client";

import { useEffect, useState } from "react";
import { X, Printer, Loader2 } from "lucide-react";
import apiClient from "@/lib/api-client";
import { DJANGO_BUDGET_V2 } from "@/lib/apiRoutes";

interface Props {
  reportType: "day-wise" | "line-items";
  budgetId: string;
  onClose: () => void;
}

// ── Day-wise types ──────────────────────────────────────────────────────────
interface DayItem {
  item_name: string;
  role?: string;
  qty?: number;
  rate?: number;
  unit?: string;
  total_amount?: number;
  note?: string;
}

interface DayEntry {
  day_number: number;
  shoot_date: string;
  name: string | null;
  location: string | null;
  scene_count: number;
  production_note: string | null;
  daily_total: number;
  items: DayItem[];
}

interface DayWiseData {
  film_name: string;
  production_house: string;
  director: string | null;
  date_generated: string;
  total_schedule_budget: number;
  total_shoot_days: number;
  total_scenes: number;
  avg_daily_cost: number;
  shoot_date_range: string;
  avg_scenes_per_day: number;
  days: DayEntry[];
}

// ── Line-item types ─────────────────────────────────────────────────────────
interface LineItemEntry {
  item: string;
  role: string;
  department: string;
  category: string;
  rate: number;
  rate_type: string;
  quantity: number;
  total_cost: number;
}

interface LineItemDept {
  department: string;
  item_count: number;
  line_items: LineItemEntry[];
}

interface CostDistEntry {
  department: string;
  items: number;
  total_cost: number;
  percentage_of_budget: number;
}

interface LineItemData {
  title: string;
  generated_on: string;
  budget_info: { budget_name: string; project_name: string };
  summary: { estimated_total_budget: number; total_line_items: number; package_savings: number };
  cost_distribution: CostDistEntry[];
  line_item_breakdown: LineItemDept[];
}

function fmt(n: number) {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)}L`;
  return `₹${n.toLocaleString("en-IN")}`;
}

// ── Sub-components ──────────────────────────────────────────────────────────

function DayWiseReport({ data }: { data: DayWiseData }) {
  return (
    <div className="space-y-5">
      {/* Film meta */}
      <div className="grid grid-cols-4 gap-4 text-sm">
        {[
          { label: "Film Name",        value: data.film_name || "—"                    },
          { label: "Production House", value: data.production_house || "—"             },
          { label: "Director",         value: data.director || "—"                     },
          { label: "Date Generated",   value: data.date_generated                      },
        ].map((f) => (
          <div key={f.label}>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">{f.label}</p>
            <p className="text-sm font-semibold text-gray-900">{f.value}</p>
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          { label: "Total Schedule Budget", value: fmt(data.total_schedule_budget), sub: "Includes Labour & Equipment" },
          { label: "Total Shoot Days",       value: `${data.total_shoot_days} Days`,  sub: data.shoot_date_range       },
          { label: "Total Scenes",           value: String(data.total_scenes),        sub: `Avg ${data.avg_scenes_per_day} scenes / day` },
          { label: "Avg Daily Cost",         value: fmt(data.avg_daily_cost),         sub: "Per Shoot Day"             },
        ].map((s) => (
          <div key={s.label} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{s.label}</p>
            <p className="text-xl font-black text-gray-900">{s.value}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Daily Expense Breakdown */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <h3 className="text-sm font-bold text-gray-700">Daily Expense Breakdown</h3>
        </div>

        <div className="space-y-4">
          {data.days.map((d) => (
            <div key={d.day_number} className="border border-gray-100 rounded-xl overflow-hidden">
              {/* Day header */}
              <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-100">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-black text-gray-900">Day {d.day_number}</span>
                  <span className="text-xs text-gray-500">{d.shoot_date}</span>
                  {d.location && <span className="text-[10px] text-gray-400">· {d.location}</span>}
                  <span className="text-[10px] text-gray-400">· {d.scene_count} Scenes</span>
                  {d.production_note && (
                    <span className="text-[10px] text-gray-400 italic">· {d.production_note}</span>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-[10px] text-gray-400 uppercase">Daily Total</p>
                  <p className="text-sm font-black text-gray-900">{fmt(d.daily_total)}</p>
                </div>
              </div>

              {/* Items table */}
              {d.items.length > 0 ? (
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-gray-100">
                      {["Item", "Role", "Qty", "Rate", "Unit", "Total", "Note"].map((h) => (
                        <th key={h} className="px-3 py-2 text-left font-bold text-gray-400 uppercase text-[9px] tracking-wide">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-50">
                    {d.items.map((item, i) => (
                      <tr key={i} className="hover:bg-gray-50">
                        <td className="px-3 py-2.5 font-semibold text-gray-800">{item.item_name}</td>
                        <td className="px-3 py-2.5 text-gray-600">{item.role || "—"}</td>
                        <td className="px-3 py-2.5 text-gray-600">{item.qty ?? "—"}</td>
                        <td className="px-3 py-2.5 text-gray-600">{item.rate != null ? fmt(item.rate) : "—"}</td>
                        <td className="px-3 py-2.5 text-gray-600">{item.unit || "—"}</td>
                        <td className="px-3 py-2.5 font-bold text-gray-900">{item.total_amount != null ? fmt(item.total_amount) : "—"}</td>
                        <td className="px-3 py-2.5 text-gray-400 italic text-[10px]">{item.note || ""}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="px-4 py-3 text-xs text-gray-400 italic">No items added for this day.</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function LineItemReport({ data }: { data: LineItemData }) {
  return (
    <div className="space-y-5">
      {/* Meta */}
      <div className="grid grid-cols-4 gap-4">
        {[
          { label: "Report",        value: data.title              },
          { label: "Budget",        value: data.budget_info.budget_name },
          { label: "Project",       value: data.budget_info.project_name },
          { label: "Generated On",  value: data.generated_on       },
        ].map((f) => (
          <div key={f.label}>
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">{f.label}</p>
            <p className="text-sm font-semibold text-gray-900">{f.value}</p>
          </div>
        ))}
      </div>

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: "Estimated Total Budget", value: fmt(data.summary.estimated_total_budget), sub: "Across all departments" },
          { label: "Total Line Items",        value: String(data.summary.total_line_items),   sub: "Items in this budget"  },
          { label: "Package Savings",         value: fmt(data.summary.package_savings),       sub: "Discounts applied"     },
        ].map((s) => (
          <div key={s.label} className="bg-gray-50 rounded-xl p-4 border border-gray-100">
            <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">{s.label}</p>
            <p className="text-xl font-black text-gray-900">{s.value}</p>
            <p className="text-[10px] text-gray-400 mt-0.5">{s.sub}</p>
          </div>
        ))}
      </div>

      {/* Cost distribution */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z" />
          </svg>
          <h3 className="text-sm font-bold text-gray-700">Cost Distribution by Department</h3>
        </div>
        <div className="space-y-2">
          {data.cost_distribution.map((dept) => (
            <div key={dept.department} className="flex items-center gap-3">
              <p className="text-xs text-gray-700 w-36 shrink-0 truncate">{dept.department}</p>
              <div className="flex-1 bg-gray-100 rounded-full h-2 overflow-hidden">
                <div
                  className="h-2 bg-blue-500 rounded-full"
                  style={{ width: `${dept.percentage_of_budget}%` }}
                />
              </div>
              <p className="text-xs font-semibold text-gray-900 w-20 text-right">{fmt(dept.total_cost)}</p>
              <p className="text-[10px] text-gray-400 w-10 text-right">{dept.percentage_of_budget}%</p>
              <p className="text-[10px] text-gray-400 w-12 text-right">{dept.items} item{dept.items !== 1 ? "s" : ""}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Line item breakdown by department */}
      <div>
        <div className="flex items-center gap-2 mb-3">
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
          </svg>
          <h3 className="text-sm font-bold text-gray-700">Line Item Breakdown</h3>
        </div>

        <div className="space-y-4">
          {data.line_item_breakdown.map((dept) => (
            <div key={dept.department} className="border border-gray-100 rounded-xl overflow-hidden">
              {/* Dept header */}
              <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-gray-900">{dept.department}</span>
                  <span className="text-[10px] bg-blue-100 text-blue-600 font-semibold px-1.5 py-0.5 rounded">
                    {dept.item_count} item{dept.item_count !== 1 ? "s" : ""}
                  </span>
                </div>
                <p className="text-sm font-black text-gray-900">
                  {fmt(dept.line_items.reduce((s, i) => s + i.total_cost, 0))}
                </p>
              </div>

              {/* Items table */}
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-gray-100">
                    {["Item / Artist", "Role", "Category", "Rate", "Rate Type", "Qty", "Total"].map((h) => (
                      <th key={h} className="px-3 py-2 text-left font-bold text-gray-400 uppercase text-[9px] tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-50">
                  {dept.line_items.map((li, i) => (
                    <tr key={i} className="hover:bg-gray-50">
                      <td className="px-3 py-2.5 font-semibold text-gray-800">{li.item}</td>
                      <td className="px-3 py-2.5 text-gray-600 max-w-[140px] truncate">{li.role}</td>
                      <td className="px-3 py-2.5 text-gray-500">{li.category}</td>
                      <td className="px-3 py-2.5 text-gray-600">{fmt(li.rate)}</td>
                      <td className="px-3 py-2.5 text-gray-500">{li.rate_type}</td>
                      <td className="px-3 py-2.5 text-gray-600">{li.quantity}</td>
                      <td className="px-3 py-2.5 font-bold text-gray-900">{fmt(li.total_cost)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Main overlay ────────────────────────────────────────────────────────────

export default function BudgetReportOverlay({ reportType, budgetId, onClose }: Props) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dayWiseData, setDayWiseData] = useState<DayWiseData | null>(null);
  const [lineItemData, setLineItemData] = useState<LineItemData | null>(null);

  function handleExportPDF() {
    const content = document.getElementById("budget-report-body");
    if (!content) return;
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;
    win.document.write(`
      <html><head><title>${reportType === "day-wise" ? "Day Wise Budget Report" : "Line Item Budget Report"}</title>
      <style>
        body { font-family: sans-serif; padding: 24px; color: #111; }
        table { width: 100%; border-collapse: collapse; font-size: 12px; }
        th, td { padding: 6px 10px; border-bottom: 1px solid #eee; text-align: left; }
        th { font-weight: 700; font-size: 10px; text-transform: uppercase; color: #888; }
        .stat-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 12px; margin: 16px 0; }
        .stat-card { background: #f9fafb; padding: 14px; border-radius: 10px; border: 1px solid #e5e7eb; }
        .stat-label { font-size: 10px; text-transform: uppercase; color: #9ca3af; font-weight: 700; }
        .stat-val { font-size: 20px; font-weight: 900; margin: 4px 0; }
        .day-header { background: #f9fafb; padding: 10px 14px; display: flex; justify-content: space-between; font-size: 12px; font-weight: 700; }
        .section { border: 1px solid #e5e7eb; border-radius: 10px; overflow: hidden; margin-bottom: 16px; }
      </style></head><body>
      ${content.innerHTML}
      </body></html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => { win.print(); }, 400);
  }

  useEffect(() => {
    async function fetchReport() {
      try {
        const url =
          reportType === "day-wise"
            ? DJANGO_BUDGET_V2.report(budgetId)
            : DJANGO_BUDGET_V2.lineItemReport(budgetId);
        const res = await apiClient.get(url) as { status: boolean; data: unknown };
        if (reportType === "day-wise") {
          setDayWiseData((res as { status: boolean; data: DayWiseData }).data);
        } else {
          setLineItemData((res as { status: boolean; data: LineItemData }).data);
        }
      } catch (err) {
        console.error(`[BudgetReport][${reportType}] error:`, err);
        setError("Failed to load report.");
      } finally {
        setLoading(false);
      }
    }
    fetchReport();
  }, [reportType, budgetId]);

  const title = reportType === "day-wise" ? "Day Wise Budget Report" : "Line Item Budget Report";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-[90vw] max-w-6xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">{title}</h2>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-xs font-bold text-gray-900">CineArtery</p>
              <p className="text-[10px] text-gray-400 uppercase tracking-wide">Production Management Tool</p>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition cursor-pointer ml-1">
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div id="budget-report-body" className="flex-1 overflow-y-auto px-6 py-5">
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin" />
              <p className="text-sm text-gray-500">Fetching report…</p>
            </div>
          )}
          {!loading && error && (
            <div className="flex flex-col items-center justify-center py-20">
              <p className="text-sm text-red-500">{error}</p>
            </div>
          )}
          {!loading && !error && reportType === "day-wise" && dayWiseData && (
            <DayWiseReport data={dayWiseData} />
          )}
          {!loading && !error && reportType === "line-items" && lineItemData && (
            <LineItemReport data={lineItemData} />
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 shrink-0 bg-white">
          <button
            onClick={handleExportPDF}
            disabled={loading || !!error}
            className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition cursor-pointer disabled:opacity-40"
          >
            <Printer className="w-4 h-4" />
            Print Report
          </button>
          <button
            onClick={handleExportPDF}
            disabled={loading || !!error}
            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-sm font-semibold transition cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Export PDF
          </button>
        </div>
      </div>
    </div>
  );
}
