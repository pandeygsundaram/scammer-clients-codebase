"use client";

import { useState } from "react";
import {
  Download, Edit2, Search,
  MapPin, Sun, Sunrise,
  Smartphone, Mail, MessageSquare,
} from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
  weather?: string;
  sunrise?: string;
  scenes: Scene[];
  crew: CrewMember[];
  onClose: () => void;
  onUpdateCallSheet: () => void;
}

const STATUS_STYLES = {
  Completed:    { pill: "bg-[#16A34A]" },
  "In Progress":{ pill: "bg-[#2563EB]" },
  Planned:      { pill: "bg-[#6B7280]" },
};

const VIA_ICON: Record<CrewMember["via"], React.ReactNode> = {
  phone: <Smartphone className="h-4 w-4 text-slate-500" />,
  email: <Mail       className="h-4 w-4 text-slate-500" />,
  sms:   <MessageSquare className="h-4 w-4 text-slate-500" />,
};

const CREW_STATUS_STYLES: Record<CrewMember["status"], string> = {
  Confirmed: "bg-green-50 text-green-700 border border-green-100",
  Pending:   "bg-amber-50 text-amber-700 border border-amber-100",
  Delivered: "bg-slate-100 text-slate-600",
};

const ACK_TABS = ["All", "Confirmed", "Pending"] as const;
type AckTab = typeof ACK_TABS[number];

export default function ShootingDayDetailDialog({
  dayNumber, date, status, location, locationAddress,
  callSheetType, callStart, callEnd, weather, sunrise,
  scenes, crew, onClose, onUpdateCallSheet,
}: Props) {
  const [ackTab, setAckTab] = useState<AckTab>("All");
  const [search, setSearch] = useState("");

  const st = STATUS_STYLES[status];
  const dateLabel = format(parseISO(date), "MMMM d, yyyy");
  const confirmed = crew.filter((c) => c.status === "Confirmed").length;
  const pending   = crew.filter((c) => c.status === "Pending").length;

  const filteredCrew = crew.filter((m) => {
    const matchTab =
      ackTab === "Confirmed" ? m.status === "Confirmed" :
      ackTab === "Pending"   ? m.status === "Pending"   : true;
    const matchSearch = !search || m.name.toLowerCase().includes(search.toLowerCase()) || m.role.toLowerCase().includes(search.toLowerCase());
    return matchTab && matchSearch;
  });

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="!w-[90vw] !max-w-7xl p-0 rounded-2xl overflow-hidden max-h-[90vh] flex flex-col gap-0 [&>button]:hidden">

        {/* ── Header ── */}
        <div className="px-6 py-5 border-b border-[#E3E9EC] flex items-start justify-between shrink-0">
          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-3">
              <h2
                className="text-[30px] font-extrabold leading-[36px] tracking-[-0.75px] text-[#2B3437]"
                style={{ fontFamily: "Manrope, Inter, sans-serif" }}
              >
                Shooting Day {dayNumber}
              </h2>
              <div className={`flex items-center gap-1 px-2.5 py-0.5 rounded-xl ${st.pill}`}>
                <svg width="11" height="11" viewBox="0 0 11 11" fill="none">
                  <circle cx="5.5" cy="5.5" r="5.5" fill="white" fillOpacity="0.35" />
                  <circle cx="5.5" cy="5.5" r="2.5" fill="white" />
                </svg>
                <span className="text-[10px] font-bold text-white uppercase tracking-[0.5px] leading-[15px]">{status}</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#2B3437] leading-5">{dateLabel}</span>
              {(callSheetType || callStart) && (
                <>
                  <span className="text-sm font-semibold text-[rgba(171,179,183,0.4)] leading-5">·</span>
                  <span className="text-xs font-medium text-[#586064] leading-4">
                    {callSheetType}{callSheetType && (callStart || callEnd) ? "  " : ""}{callStart}{callStart && callEnd ? " – " : ""}{callEnd}
                  </span>
                </>
              )}
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-[30px] h-[30px] rounded-xl flex items-center justify-center hover:bg-[#F3F4F6] transition cursor-pointer shrink-0"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 1l12 12M13 1L1 13" stroke="#586064" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* ── Body ── */}
        <div id="shooting-day-detail-body" className="overflow-y-auto flex-1 bg-slate-50 px-5 py-5 flex flex-col gap-5">

          {/* ── 1 · Location ── */}
          <section className="rounded border bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <MapPin className="h-5 w-5 text-slate-600 shrink-0" />
                <div>
                  <h3 className="font-extrabold text-slate-800">
                    {location || "Location not set"}
                  </h3>
                  {locationAddress && (
                    <p className="text-xs uppercase tracking-wide text-slate-500">{locationAddress}</p>
                  )}
                </div>
              </div>

              {(weather || sunrise) && (
                <div className="flex items-center gap-8 border-l pl-8">
                  {weather && (
                    <InfoBlock
                      icon={<Sun className="h-4 w-4 text-amber-500" />}
                      label="Weather"
                      value={weather}
                    />
                  )}
                  {sunrise && (
                    <InfoBlock
                      icon={<Sunrise className="h-4 w-4 text-orange-400" />}
                      label="Sunrise"
                      value={sunrise}
                    />
                  )}
                </div>
              )}
            </div>
          </section>

          {/* ── 2 · Scene Breakdown ── */}
          <section className="rounded border bg-white p-5 shadow-sm">
            <div className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-slate-500">
              Scene Breakdown
            </div>
            <table className="w-full">
              <thead className="border-b text-left text-[10px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="pb-3">Scene</th>
                  <th className="pb-3">D/N</th>
                  <th className="pb-3">INT/EXT</th>
                  <th className="pb-3">Description</th>
                  <th className="pb-3 text-right">Pages</th>
                </tr>
              </thead>
              <tbody className="text-sm">
                {scenes.map((s, i) => (
                  <tr key={i} className="border-b last:border-0">
                    <td className="py-4 font-bold text-slate-600">{s.num}</td>
                    <td className="py-4 text-slate-500">{s.dn}</td>
                    <td className="py-4 text-slate-500">{s.ie}</td>
                    <td className="py-4 font-medium text-slate-800">{s.description}</td>
                    <td className="py-4 text-right text-slate-500">{s.pages}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {/* ── 3 · Cast & Crew Acknowledgements ── */}
          <section className="overflow-hidden rounded border bg-white shadow-sm">
            {/* Header */}
            <div className="flex items-center justify-between border-b px-5 py-4">
              <div>
                <h2 className="font-extrabold text-slate-800">Cast & Crew Acknowledgements</h2>
                <p className="text-xs text-slate-500">Auto-tracking delivery via App, SMS, and Email</p>
              </div>
              <div className="flex items-center gap-4 rounded-md bg-slate-100 px-4 py-2 text-xs font-bold uppercase">
                <span>Total {crew.length}</span>
                <span className="text-green-600">Confirmed {confirmed}</span>
                <span className="text-amber-600">Pending {pending}</span>
              </div>
            </div>

            {/* Filter bar */}
            <div className="flex items-center justify-between border-b bg-slate-50 px-5 py-3">
              <div className="flex gap-2">
                {ACK_TABS.map((t) => (
                  <button
                    key={t}
                    onClick={() => setAckTab(t)}
                    className={`rounded-md px-3 py-1 text-xs font-bold uppercase transition cursor-pointer ${
                      ackTab === t
                        ? "bg-slate-600 text-white shadow-sm"
                        : "text-slate-500 hover:bg-white"
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search team..."
                  className="rounded border bg-white py-2 pl-9 pr-3 text-sm outline-none shadow-none"
                />
              </div>
            </div>

            {/* Table */}
            <div className="max-h-[300px] overflow-y-auto">
              <table className="w-full">
                <thead className="bg-slate-50 text-left text-[10px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Recipient</th>
                    <th className="py-3">Via</th>
                    <th className="py-3">Status</th>
                    <th className="py-3">Activity</th>
                    <th className="pr-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCrew.map((m) => (
                    <tr key={m.id} className="border-t">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold shrink-0"
                            style={{ background: m.color + "22", color: m.color }}
                          >
                            {m.initials}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-800">{m.name}</div>
                            <div className="text-[10px] uppercase tracking-wide text-slate-500">{m.dept}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4">{VIA_ICON[m.via]}</td>
                      <td className="py-4">
                        <span className={`rounded-full px-2 py-1 text-[10px] font-black uppercase ${CREW_STATUS_STYLES[m.status]}`}>
                          {m.status}
                        </span>
                      </td>
                      <td className="py-4 text-sm text-slate-500">{m.activity}</td>
                      <td className="pr-5 py-4 text-right">
                        <button className="text-xs font-bold uppercase tracking-wider text-slate-600 hover:underline cursor-pointer">
                          Details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

        </div>

        {/* ── Footer ── */}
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

function InfoBlock({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <div>
        <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">{label}</div>
        <div className="font-bold text-slate-800">{value}</div>
      </div>
    </div>
  );
}
