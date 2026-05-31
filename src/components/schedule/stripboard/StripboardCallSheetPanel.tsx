"use client";

import { Download, Edit3, MapPin, Share2, X } from "lucide-react";
import { format, parseISO } from "date-fns";
import type { StripboardDay } from "@/store/useStripBoardStore";

interface Props {
  day: StripboardDay;
  onClose: () => void;
}

function parseDayNight(label: string) {
  return /\bNIGHT\b/i.test(label) ? "NIGHT" : "DAY";
}

function parseIntExt(label: string) {
  return /\bEXT\b/i.test(label) ? "EXT" : "INT";
}

function formatDate(date: string) {
  if (!date) return "";
  try {
    return format(parseISO(date), "M/d/yyyy");
  } catch {
    return date;
  }
}

export default function StripboardCallSheetPanel({ day, onClose }: Props) {
  const firstCallSheet = day.call_sheets[0];
  const generalCall = firstCallSheet?.from_time?.slice(0, 5) || "07:00";
  const wrapTime = firstCallSheet?.to_time?.slice(0, 5) || "18:00";
  const readyToShoot = "08:00 AM";
  const locations = Array.from(
    new Set(day.scenes.map((scene) => scene.breakdown?.shoot_location).filter(Boolean) as string[])
  );

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex">
      <div className="fixed inset-0 bg-black/20" onClick={onClose} />
      <aside className="relative ml-auto w-[400px] bg-white shadow-2xl border-l border-gray-200 flex flex-col translate-x-0">
        <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <div>
            <h2 className="text-lg font-bold text-gray-900">Call Sheet Preview</h2>
            <p className="text-sm text-gray-500">Day {day.day} &bull; {formatDate(day.date)}</p>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full text-gray-500" type="button">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-white font-sans text-gray-900">
          <div className="grid grid-cols-4 border border-gray-900 divide-x divide-gray-900 text-center text-sm">
            <div className="p-2 bg-gray-100 font-bold text-gray-900 uppercase tracking-tight flex items-center justify-center flex-col">
              <span>General Call</span>
              <span className="text-[9px] font-normal text-gray-500 normal-case">{firstCallSheet?.name || "Regular Shift"}</span>
            </div>
            <div className="p-2 font-black text-xl text-gray-900 flex items-center justify-center">{generalCall}</div>
            <div className="p-2 bg-gray-100 font-bold text-gray-900 uppercase tracking-tight flex items-center justify-center">Ready to Shoot</div>
            <div className="p-2 font-black text-xl text-gray-900 flex items-center justify-center">{readyToShoot}</div>
          </div>

          <div className="grid grid-cols-2 border-x border-b border-gray-900 divide-x divide-gray-900 text-center text-xs">
            <div className="flex justify-between px-4 py-1.5">
              <span className="font-bold uppercase text-gray-600">Lunch / Dinner:</span>
              <span className="font-mono font-bold">01:00 PM - 02:00 PM</span>
            </div>
            <div className="flex justify-between px-4 py-1.5">
              <span className="font-bold uppercase text-gray-600">Est. Wrap:</span>
              <span className="font-mono font-bold text-red-600">{wrapTime}</span>
            </div>
          </div>

          <div className="flex justify-between items-center text-xs border-b border-gray-300 pb-2">
            <div className="flex gap-6">
              <span className="font-bold text-gray-600">SUNRISE: <span className="text-gray-900 font-mono">06:15 AM</span></span>
              <span className="font-bold text-gray-600">SUNSET: <span className="text-gray-900 font-mono">07:45 PM</span></span>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest border-b-2 border-gray-900 pb-1">Locations</h3>
            {(locations.length ? locations : ["Location TBD"]).map((location) => (
              <div key={location} className="grid grid-cols-[20px_1fr] gap-3 mb-3">
                <div className="mt-1 flex justify-center">
                  <MapPin className="w-4 h-4 text-gray-900" />
                </div>
                <div>
                  <div className="font-bold text-gray-900 text-sm uppercase underline decoration-gray-300 underline-offset-2">{location}</div>
                  <div className="text-xs text-gray-600 mt-1 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1">
                    <span className="flex gap-2"><span className="font-bold text-gray-700 min-w-[80px]">Unit Base:</span> Parking Lot A</span>
                    <span className="flex gap-2"><span className="font-bold text-gray-700 min-w-[80px]">Nearest Hosp:</span> City General (Traffic: 15m)</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div>
            <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest border-b-2 border-gray-900 pb-1 mb-2">Shooting Schedule</h3>
            <div className="border border-gray-400">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-100 text-gray-900 border-b border-gray-400 uppercase font-bold text-[10px] tracking-tight">
                  <tr>
                    <th className="px-2 py-1.5 w-10 border-r border-gray-300 text-center">Scn</th>
                    <th className="px-2 py-1.5 border-r border-gray-300">Set / Description</th>
                    <th className="px-2 py-1.5 w-16 border-r border-gray-300 text-center">D/N</th>
                    <th className="px-2 py-1.5 w-12 text-center">Pgs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-300">
                  {day.scenes.map((placement) => {
                    const scene = placement.breakdown;
                    return (
                      <tr key={placement.id} className="divide-x divide-gray-300 hover:bg-yellow-50/50">
                        <td className="px-2 py-1.5 font-bold text-gray-900 text-center text-sm">{scene.scene_number}</td>
                        <td className="px-2 py-1.5">
                          <div className="font-bold text-gray-900 uppercase text-[11px]">{scene.shoot_location || scene.scene_label}</div>
                          <div className="text-gray-700 font-medium truncate text-[10px]">{scene.description || scene.scene_label}</div>
                        </td>
                        <td className="px-2 py-1.5 text-center font-bold uppercase text-[10px]">{parseIntExt(scene.scene_label)}/{parseDayNight(scene.scene_label)}</td>
                        <td className="px-2 py-1.5 text-center font-bold text-gray-900">{scene.pages}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <div className="bg-gray-50 border-t border-gray-400 p-1.5 flex justify-end gap-6 text-xs font-bold uppercase">
                <span>Total Scenes: {day.scenes.length}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="border border-gray-900 p-2">
              <h4 className="text-[10px] font-bold uppercase underline mb-1">Advance Schedule</h4>
              <p className="text-[10px] text-gray-600 leading-tight">Tomorrow we move to the next location. Please confirm transport schedule with the transport captain.</p>
            </div>
            <div className="border border-gray-900 p-2 bg-gray-50">
              <h4 className="text-[10px] font-bold uppercase underline mb-1">Production Notes</h4>
              <div className="text-[10px] font-medium text-gray-800 leading-tight space-y-1">
                <p>STRICTLY NO MOBILE PHONES ON SET</p>
                <p>SAFETY MEETING AT 07:00 AM SHARP</p>
                <p className="text-red-600 font-bold">REPORT ALL ACCIDENTS IMMEDIATELY</p>
              </div>
            </div>
          </div>
        </div>

        <div className="p-5 border-t border-gray-200 bg-gray-50">
          <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-medium py-2.5 rounded-lg shadow-sm mb-3 flex items-center justify-center gap-2" type="button">
            <Download className="w-[18px] h-[18px]" />
            Export PDF
          </button>
          <div className="grid grid-cols-2 gap-3">
            <button className="flex items-center justify-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-2 rounded-lg" type="button">
              <Share2 className="w-4 h-4" />
              Share
            </button>
            <button className="flex items-center justify-center gap-2 bg-white border border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-2 rounded-lg" type="button">
              <Edit3 className="w-4 h-4" />
              Edit
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
