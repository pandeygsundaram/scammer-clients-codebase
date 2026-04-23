"use client";

import { X, Printer } from "lucide-react";

interface Props {
  onClose: () => void;
}

const DAYS = [
  {
    day: 1,
    date: "Sunday, 15 February 2026",
    location: "1 Hero Apartment",
    scenes: 2,
    dailyTotal: "₹4,75,000",
    rows: [
      { requirement: "Base Production Cost", role: "Fixed Crew & Logistics", qty: "1",       rate: "₹4,50,000", unit: "Fixed",    total: "₹4,50,000", note: "Screenplay only Fixed cost" },
      { requirement: "Variable Scene Cost",  role: "Art / Props / Sfx",     qty: "2 Scenes", rate: "—",          unit: "Variable", total: "₹25,000",   note: "Aggregated from scenes"    },
      { requirement: "Catering",             role: "Lunch/Tea",              qty: "45",       rate: "₹300",       unit: "Day",      total: "₹13,500",   note: ""                          },
      { requirement: "Generator",            role: "Silent Gen",             qty: "1",        rate: "₹6,500",     unit: "Day",      total: "₹6,500",    note: ""                          },
    ],
  },
  {
    day: 2,
    date: "Monday, 16 February 2026",
    location: "2 Office Building",
    scenes: 2,
    dailyTotal: "₹3,85,000",
    rows: [
      { requirement: "Base Production Cost", role: "Fixed Crew & Logistics", qty: "1",       rate: "₹3,50,000", unit: "Fixed",    total: "₹3,50,000", note: "Screenplay only Fixed cost" },
      { requirement: "Variable Scene Cost",  role: "Art / Props / Sfx",     qty: "2 Scenes", rate: "—",          unit: "Variable", total: "₹22,000",   note: "Aggregated from scenes"    },
      { requirement: "Catering",             role: "Lunch/Tea",              qty: "45",       rate: "₹300",       unit: "Day",      total: "₹13,500",   note: ""                          },
    ],
  },
];

export default function BudgetReportOverlay({ onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-[700px] max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-start justify-between px-6 py-5 border-b border-gray-100 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900">Production Schedule & Budget Report</h2>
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

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Film meta */}
          <div className="grid grid-cols-4 gap-4 text-sm">
            {[
              { label: "Film Name",        value: "The Last Horizon", sub: "v2.1" },
              { label: "Production House", value: "Horizon Studios",  sub: null  },
              { label: "Director",         value: "Sarah Jenkins",    sub: null  },
              { label: "Date Generated",   value: "19 Mar 2026",      sub: null  },
            ].map((f) => (
              <div key={f.label}>
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-0.5">{f.label}</p>
                <p className="text-sm font-semibold text-gray-900">
                  {f.value} {f.sub && <span className="text-xs text-gray-400 font-normal">{f.sub}</span>}
                </p>
              </div>
            ))}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-4 gap-3">
            {[
              { label: "Total Schedule Budget", value: "₹19,45,000",  sub: "Includes Labour & Equipment" },
              { label: "Total Shoot Days",       value: "3 Days",      sub: "Feb 15 – Feb 17"             },
              { label: "Total Scenes",           value: "5",           sub: "Avg 1.7 scenes / day"        },
              { label: "Avg Daily Cost",         value: "₹6,48,333",   sub: "$ Per Shoot Day"             },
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
              {DAYS.map((d) => (
                <div key={d.day} className="border border-gray-100 rounded-xl overflow-hidden">
                  {/* Day header */}
                  <div className="flex items-center justify-between px-4 py-3 bg-gray-50 border-b border-gray-100">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-black text-gray-900">Day {d.day}</span>
                      <span className="text-xs text-gray-500">{d.date}</span>
                      <span className="text-[10px] text-gray-400">· {d.location}</span>
                      <span className="text-[10px] text-gray-400">· {d.scenes} Scenes</span>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-gray-400 uppercase">Daily Total</p>
                      <p className="text-sm font-black text-gray-900">{d.dailyTotal}</p>
                    </div>
                  </div>
                  {/* Table */}
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-gray-100">
                        {["Shooting Requirement","Role","Qty","Rate","Unit","Total Amt","Note"].map((h) => (
                          <th key={h} className="px-3 py-2 text-left font-bold text-gray-400 uppercase text-[9px] tracking-wide">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {d.rows.map((r, i) => (
                        <tr key={i} className="hover:bg-gray-50">
                          <td className="px-3 py-2.5 font-semibold text-gray-800">{r.requirement}</td>
                          <td className="px-3 py-2.5 text-gray-600">{r.role}</td>
                          <td className="px-3 py-2.5 text-gray-600">{r.qty}</td>
                          <td className="px-3 py-2.5 text-gray-600">{r.rate}</td>
                          <td className="px-3 py-2.5 text-gray-600">{r.unit}</td>
                          <td className="px-3 py-2.5 font-bold text-gray-900">{r.total}</td>
                          <td className="px-3 py-2.5 text-gray-400 italic text-[10px]">{r.note}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-100 flex-shrink-0 bg-white">
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg border border-gray-200 text-sm text-gray-600 hover:bg-gray-50 transition cursor-pointer">
            <Printer className="w-4 h-4" />
            Print Report
          </button>
          <button className="flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition cursor-pointer">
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
