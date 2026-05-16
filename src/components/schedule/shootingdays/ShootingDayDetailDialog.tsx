"use client";

import { useState } from "react";
import { Download, Edit2, CheckCircle, Clock, Search } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { format, parseISO } from "date-fns";

interface Scene { num: string; dn: string; ie: string; description: string; pages: string; }
interface CrewMember {
  id: string; name: string; role: string; dept: string;
  via: "phone" | "email" | "sms";
  status: "Confirmed" | "Delivered" | "Pending";
  activity: string;
  initials: string; color: string;
}

interface Props {
  dayNumber: number;
  date: string;
  status: "Completed" | "In Progress" | "Planned";
  location: string;
  locationAddress?: string;
  callSheetType?: string;
  callStart?: string;
  callEnd?: string;
  scenes: Scene[];
  crew: CrewMember[];
  onClose: () => void;
  onUpdateCallSheet: () => void;
}

const STATUS_STYLES = {
  Completed:   { bg: "bg-green-100", text: "text-green-700", dot: "bg-green-500" },
  "In Progress":{ bg: "bg-blue-100",  text: "text-blue-700",  dot: "bg-blue-500" },
  Planned:     { bg: "bg-gray-100",   text: "text-gray-600",  dot: "bg-gray-400" },
};

const VIA_ICON = {
  phone: (
    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
    </svg>
  ),
  email: (
    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
    </svg>
  ),
  sms: (
    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
    </svg>
  ),
};

const CREW_STATUS_STYLES = {
  Confirmed: "bg-green-100 text-green-700",
  Delivered: "bg-blue-100 text-blue-700",
  Pending:   "bg-orange-100 text-orange-600",
};

const ACK_TABS = ["ALL", "CONFIRMED", "PENDING"] as const;
type AckTab = typeof ACK_TABS[number];

export default function ShootingDayDetailDialog({
  dayNumber, date, status, location, locationAddress, callSheetType, callStart, callEnd, scenes, crew, onClose, onUpdateCallSheet,
}: Props) {
  const [ackTab, setAckTab] = useState<AckTab>("ALL");
  const st = STATUS_STYLES[status];
  const dateLabel = format(parseISO(date), "MMMM d, yyyy");
  const confirmed = crew.filter((c) => c.status === "Confirmed").length;
  const pending   = crew.filter((c) => c.status === "Pending").length;
  const filteredCrew = crew.filter((m) => {
    if (ackTab === "CONFIRMED") return m.status === "Confirmed";
    if (ackTab === "PENDING")   return m.status === "Pending";
    return true;
  });

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="!w-[90vw] !max-w-7xl p-0 rounded-2xl overflow-hidden max-h-[90vh] flex flex-col gap-0">
        {/* Header */}
        <div className="px-8 pt-7 pb-5 border-b border-gray-100">
          <div className="flex items-start justify-between">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <h2 className="text-2xl font-bold text-gray-900">Shooting Day {dayNumber}</h2>
                <Badge className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full uppercase border-0 ${st.bg} ${st.text}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`} />
                  {status}
                </Badge>
              </div>
              <p className="text-sm text-gray-500">
                <span className="font-semibold text-gray-700">{dateLabel}</span>
                {callSheetType && <><span className="mx-2">·</span>{callSheetType}</>}
                {(callStart || callEnd) && <><span className="mx-2">·</span>{callStart} - {callEnd}</>}
              </p>
            </div>
          </div>
        </div>

        <div id="shooting-day-detail-body" className="overflow-y-auto flex-1 px-8 py-6 space-y-6">
          {/* Location + Weather */}
          <div className="flex items-start justify-between gap-6 p-5 border border-gray-100 rounded-2xl bg-gray-50">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0">
                <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                </svg>
              </div>
              <div>
                <p className="text-base font-bold text-gray-900">{location || "Location not set"}</p>
                {locationAddress && <p className="text-sm text-gray-400 uppercase tracking-wide mt-0.5">{locationAddress}</p>}
              </div>
            </div>
            <div className="flex items-center gap-6 flex-shrink-0">
              <div className="text-center">
                <p className="text-[10px] font-semibold text-gray-400 uppercase">Weather</p>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-lg">☀️</span>
                  <span className="text-sm font-bold text-gray-800">32°C</span>
                </div>
              </div>
              <div className="text-center">
                <p className="text-[10px] font-semibold text-gray-400 uppercase">Sunrise</p>
                <p className="text-sm font-bold text-gray-800 mt-1">06:42</p>
              </div>
            </div>
          </div>

          {/* Scene Breakdown */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h7" />
              </svg>
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Scene Breakdown</p>
            </div>
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {["SCENE","D/N","INT/EXT","DESCRIPTION","PAGES"].map((h) => (
                      <th key={h} className="px-4 py-2.5 text-left text-[10px] font-bold text-gray-400 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {scenes.map((s, i) => (
                    <tr key={i}>
                      <td className="px-4 py-3 font-bold text-blue-500">{s.num}</td>
                      <td className="px-4 py-3 text-gray-600">{s.dn}</td>
                      <td className="px-4 py-3 text-gray-600">{s.ie}</td>
                      <td className="px-4 py-3 font-semibold text-gray-800">{s.description}</td>
                      <td className="px-4 py-3 text-gray-600">{s.pages}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Cast & Crew Acknowledgements */}
          <div>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-gray-900">Cast & Crew Acknowledgements</h3>
                <p className="text-xs text-gray-400 mt-0.5">Auto-tracking delivery via App, SMS, and Email</p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="border border-gray-200 rounded-lg px-3 py-1.5 font-semibold text-gray-600">
                  TOTAL <span className="text-gray-900 font-black ml-1">{crew.length}</span>
                </span>
                <span className="border border-green-200 bg-green-50 rounded-lg px-3 py-1.5 font-semibold text-green-700">
                  CONFIRMED <span className="font-black ml-1">{confirmed}</span>
                </span>
                <span className="border border-orange-200 bg-orange-50 rounded-lg px-3 py-1.5 font-semibold text-orange-600">
                  PENDING <span className="font-black ml-1">{pending}</span>
                </span>
              </div>
            </div>

            {/* Tabs + search */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex gap-1 bg-gray-100 rounded-lg p-0.5">
                {ACK_TABS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setAckTab(t)}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-md transition cursor-pointer ${
                      ackTab === t ? "bg-gray-900 text-white shadow-sm" : "text-gray-500 hover:bg-white"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-1.5">
                <Search className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                <Input type="text" placeholder="Search team..." className="text-xs bg-transparent border-none shadow-none h-auto p-0 w-28 rounded-none text-gray-600 placeholder:text-gray-400" />
              </div>
            </div>

            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-gray-50">
                  <tr>
                    {["RECIPIENT","VIA","STATUS","ACTIVITY","ACTION"].map((h) => (
                      <th key={h} className="px-4 py-2.5 text-left text-[10px] font-bold text-gray-400 uppercase tracking-wide">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {filteredCrew.map((m) => (
                    <tr key={m.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0"
                            style={{ background: m.color }}
                          >
                            {m.initials}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-800">{m.name}</p>
                            <p className="text-xs text-gray-400">{m.dept}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">{VIA_ICON[m.via]}</td>
                      <td className="px-4 py-3">
                        <span className={`text-xs font-bold px-2.5 py-1 rounded-full uppercase ${CREW_STATUS_STYLES[m.status]}`}>
                          {m.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">{m.activity}</td>
                      <td className="px-4 py-3">
                        <button className="text-xs font-bold text-blue-500 hover:text-blue-700 cursor-pointer uppercase tracking-wide">
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-8 py-4 border-t border-gray-100">
          <Button onClick={onClose} variant="ghost">Cancel</Button>
          <div className="flex items-center gap-3">
            <Button onClick={onUpdateCallSheet} variant="outline" className="rounded-xl px-5 h-10">
              <Edit2 className="w-4 h-4" />
              Edit in Stripboard
            </Button>
            <Button
              className="bg-gray-900 hover:bg-gray-800 rounded-xl px-5 h-10"
              onClick={() => {
                const content = document.getElementById("shooting-day-detail-body");
                if (!content) return;
                const win = window.open("", "_blank", "width=900,height=700");
                if (!win) return;
                win.document.write(`<html><head><title>Call Sheet – Day ${dayNumber}</title><style>body{font-family:sans-serif;padding:24px;color:#111;font-size:13px;}table{width:100%;border-collapse:collapse;}th,td{padding:6px 10px;border-bottom:1px solid #eee;text-align:left;}th{font-size:10px;text-transform:uppercase;color:#666;font-weight:700;}</style></head><body>${content.innerHTML}</body></html>`);
                win.document.close();
                win.focus();
                setTimeout(() => { win.print(); }, 400);
              }}
            >
              <Download className="w-4 h-4" />
              Download Call Sheet
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
