"use client";

import { format, parseISO } from "date-fns";
import type { StripboardDay } from "@/store/useStripBoardStore";

interface CallSheetSuccessViewProps {
  day: StripboardDay;
  dayIndex: number;
  castCount: number;
  crewCount: number;
  activeGeneralCall: string;
  location: string;
  totalPages: number;
  enabledBlocks: { id: string; name: string }[];
  onClose: () => void;
  onDownloadPDF: () => void;
}

export default function CallSheetSuccessView({
  day,
  dayIndex,
  castCount,
  crewCount,
  activeGeneralCall,
  location,
  totalPages,
  enabledBlocks,
  onClose,
  onDownloadPDF,
}: CallSheetSuccessViewProps) {
  return (
    <div className="fixed inset-0 z-50 flex h-screen">
      <div className="flex-1 bg-black/40 h-full" onClick={onClose} />
      <div className="w-[620px] h-full bg-white flex flex-col shadow-2xl overflow-hidden">
        <div className="bg-[#4F6BF4] flex flex-col items-center justify-center px-8 py-10 flex-shrink-0">
          <div className="w-14 h-14 rounded-full bg-white flex items-center justify-center mb-4 shadow-md">
            <svg className="w-7 h-7 text-[#4F6BF4]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h1 className="text-2xl font-black text-white uppercase tracking-widest">Call Sheet Published</h1>
          <p className="text-sm text-blue-100 mt-1">
            Day {dayIndex} · {format(parseISO(day.date), "MMM d, yyyy")} · {day.scenes.length} scene{day.scenes.length !== 1 ? "s" : ""} scheduled
          </p>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto bg-gray-50">
          <div id="call-sheet-printable" className="p-6 space-y-4">
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <p className="text-xs font-bold text-gray-500 uppercase tracking-widest">Distribution Report</p>
                <span className="text-[10px] font-bold text-green-600 bg-green-50 border border-green-200 px-2 py-0.5 rounded-full uppercase">Success</span>
              </div>
              <div className="grid grid-cols-3 divide-x divide-gray-100 mb-4">
                {[
                  { value: String(castCount + crewCount), label: "Total Sent" },
                  { value: String(crewCount), label: "Crew Members" },
                  { value: String(castCount), label: "Cast & Talent" },
                ].map((s) => (
                  <div key={s.label} className="text-center px-4 first:pl-0 last:pr-0">
                    <p className="text-3xl font-black text-gray-900">{s.value}</p>
                    <p className="text-[10px] font-semibold text-gray-400 uppercase mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-4 pt-3 border-t border-gray-100">
                {[
                  { color: "text-blue-400", label: "App Notifications" },
                  { color: "text-orange-400", label: "Email (PDF Attached)" },
                  { color: "text-purple-400", label: "SMS Alerts" },
                ].map((ch) => (
                  <div key={ch.label} className="flex items-center gap-1.5">
                    <div className={`w-3 h-3 rounded-full ${ch.color.replace("text-", "bg-")} opacity-70`} />
                    <span className="text-xs text-gray-500">{ch.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-4 flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl bg-gray-100 border border-gray-200 flex flex-col items-center justify-center flex-shrink-0">
                <svg className="w-5 h-5 text-gray-400 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <span className="text-[9px] font-bold text-gray-400 uppercase">Preview</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-gray-900 mb-1.5">Day {dayIndex} : {format(parseISO(day.date), "MMM d, yyyy")}</p>
                <div className="flex items-center gap-3 text-xs text-gray-500 mb-2 flex-wrap">
                  <span className="flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>
                    </svg>
                    Call: <span className="font-semibold text-gray-700">{activeGeneralCall}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                    </svg>
                    {location}
                  </span>
                  <span>{day.scenes.length} Scenes · {totalPages > 0 ? `${totalPages.toFixed(1)} Pages` : "—"}</span>
                </div>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {enabledBlocks.map((cs) => (
                    <span key={cs.id} className="text-[9px] font-semibold bg-gray-100 text-gray-500 px-2 py-0.5 rounded uppercase">
                      {cs.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex-shrink-0 bg-white border-t border-gray-100 p-4 space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <button onClick={onDownloadPDF} className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition cursor-pointer">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download PDF Report
            </button>
            <button className="flex items-center justify-center gap-2 border border-gray-200 rounded-xl py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 transition cursor-pointer">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
              Share Report Link
            </button>
          </div>
          <button
            onClick={onClose}
            className="w-full bg-[#4F6BF4] hover:bg-[#3d58e0] text-white font-black uppercase tracking-widest py-4 rounded-xl text-sm transition cursor-pointer flex items-center justify-center gap-2"
          >
            Shooting Days
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>

        <div className="flex-shrink-0 border-t border-gray-200 bg-white px-6 py-4 flex justify-end">
          <button
            onClick={onClose}
            className="text-sm font-semibold text-gray-500 hover:text-gray-700 transition cursor-pointer flex items-center gap-2"
          >
            Return to Dashboard
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
