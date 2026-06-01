"use client";

import { Download, MapPin, PenLine, Share2, X } from "lucide-react";
import { format, parseISO } from "date-fns";
import type { StripboardDay } from "@/store/useStripBoardStore";
import { formatCallTime } from "@/components/schedule/stripboard/callSheetUtils";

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
  const generalCall = formatCallTime(firstCallSheet?.from_time) || "07:00 AM";
  const wrapTime = formatCallTime(firstCallSheet?.to_time) || "06:00 PM";
  const readyToShoot = "08:00 AM";
  const locations = Array.from(
    new Set(day.scenes.map((scene) => scene.breakdown?.shoot_location).filter(Boolean) as string[])
  );
  const castRows = Array.from(
    new Set(
      day.scenes.flatMap((placement) => placement.breakdown.characters ?? [])
    )
  );
  const previewCastRows =
    castRows.length > 0
      ? castRows.slice(0, 6).map((name, index) => ({
          id: index + 1,
          character: index === 0 ? "Lead" : "Supporting",
          artist: name,
          pickup: index === 0 ? "06:00 AM" : "06:30 AM",
          onSet: generalCall,
        }))
      : [
          {
            id: 1,
            character: "Lead",
            artist: "Sarah Connor",
            pickup: "06:00 AM",
            onSet: generalCall,
          },
          {
            id: 2,
            character: "Supporting",
            artist: "John Smith",
            pickup: "06:30 AM",
            onSet: generalCall,
          },
        ];
  const previewSceneRows =
    day.scenes.length > 0
      ? day.scenes.map((placement) => {
          const scene = placement.breakdown;
          const sceneMeta = scene as { int_ext?: string; day_night?: string };
          const setting = [
            sceneMeta.int_ext || parseIntExt(scene.scene_label),
            sceneMeta.day_night || parseDayNight(scene.scene_label),
          ]
            .filter(Boolean)
            .join("/");

          return {
            id: placement.id,
            sceneNumber: scene.scene_number,
            setDescription: scene.shoot_location || scene.scene_label,
            description: scene.description || scene.scene_label,
            setting,
            cast:
              (scene.characters ?? []).length > 0
                ? (scene.characters ?? []).join(", ")
                : "1, 2",
            pages: scene.pages,
          };
        })
      : [
          {
            id: "preview-scene-1",
            sceneNumber: "1",
            setDescription: "Desert Hwy - EXT",
            description: "Completed sequence #1",
            setting: "INT/DAY",
            cast: "1, 2",
            pages: "2/8",
          },
          {
            id: "preview-scene-2",
            sceneNumber: "2",
            setDescription: "Cyberdyne - INT",
            description: "Completed sequence #2",
            setting: "INT/DAY",
            cast: "1, 2",
            pages: "3/8",
          },
          {
            id: "preview-scene-3",
            sceneNumber: "3",
            setDescription: "Steel Mill - EXT",
            description: "Completed sequence #3",
            setting: "EXT/DAY",
            cast: "1, 2",
            pages: "1/8",
          },
        ];

  return (
    <aside className="fixed top-0 right-0 bottom-0 w-[400px] bg-white shadow-2xl border-l border-gray-200 transform transition-transform duration-300 z-50 flex flex-col translate-x-0">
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
            <div className="font-bold text-gray-800 uppercase flex items-center gap-2">
              <span>Mumbai, MH</span>
              <span className="text-gray-300">|</span>
              <span>Partly Cloudy &bull; 28&deg;C</span>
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
            <div className="border border-gray-400 overflow-hidden">
              <table className="w-full table-fixed text-left text-xs">
                <thead className="bg-gray-100 text-gray-900 border-b border-gray-400 uppercase font-bold text-[10px] tracking-tight">
                  <tr>
                    <th className="px-2 py-1.5 w-10 border-r border-gray-300 text-center">Scn</th>
                    <th className="px-2 py-1.5 border-r border-gray-300">Set / Description</th>
                    <th className="px-2 py-1.5 w-16 border-r border-gray-300 text-center">D/N</th>
                    <th className="px-2 py-1.5 w-16 border-r border-gray-300 text-center">Cast</th>
                    <th className="px-2 py-1.5 w-12 text-center">Pgs</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-300">
                  {previewSceneRows.map((scene) => (
                    <tr key={scene.id} className="divide-x divide-gray-300 hover:bg-yellow-50/50">
                      <td className="px-2 py-1.5 font-bold text-gray-900 text-center text-sm">{scene.sceneNumber}</td>
                      <td className="px-2 py-1.5 min-w-0">
                        <div className="font-bold text-gray-900 uppercase text-[11px] truncate">{scene.setDescription}</div>
                        <div className="text-gray-700 font-medium truncate text-[10px]">{scene.description}</div>
                      </td>
                      <td className="px-2 py-1.5 text-center font-bold uppercase text-[10px]">{scene.setting}</td>
                      <td className="px-2 py-1.5 text-center font-mono text-[10px] text-gray-600 truncate">{scene.cast}</td>
                      <td className="px-2 py-1.5 text-center font-bold text-gray-900">{scene.pages}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="bg-gray-50 border-t border-gray-400 p-1.5 flex justify-end gap-6 text-xs font-bold uppercase">
                <span>Total Scenes: {previewSceneRows.length}</span>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest border-b-2 border-gray-900 pb-1 mb-2">Cast Call Times</h3>
            <div className="border border-gray-400 overflow-hidden">
              <table className="w-full text-left text-xs">
                <thead className="bg-gray-100 text-gray-900 border-b border-gray-400 uppercase font-bold text-[10px]">
                  <tr>
                    <th className="px-2 py-1.5 w-8 border-r border-gray-300 text-center">#</th>
                    <th className="px-2 py-1.5 border-r border-gray-300">Character</th>
                    <th className="px-2 py-1.5 border-r border-gray-300">Artist</th>
                    <th className="px-2 py-1.5 w-20 border-r border-gray-300 text-center">Pickup</th>
                    <th className="px-2 py-1.5 w-20 text-center bg-gray-200">On Set</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-300">
                  {previewCastRows.map((row) => (
                    <tr key={`${row.id}-${row.artist}`} className="divide-x divide-gray-300">
                      <td className="px-2 py-1.5 text-center font-bold text-gray-500">{row.id}</td>
                      <td className="px-2 py-1.5 font-bold text-gray-900 uppercase text-[11px]">{row.character}</td>
                      <td className="px-2 py-1.5 text-gray-700 font-medium">{row.artist}</td>
                      <td className="px-2 py-1.5 text-center font-mono text-gray-600">{row.pickup}</td>
                      <td className="px-2 py-1.5 text-center font-mono font-bold bg-yellow-50 text-black border-l-2 border-l-gray-300">{row.onSet}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <div className="min-w-0 border border-gray-900 p-1.5">
              <h4 className="text-[9px] font-bold uppercase underline mb-0.5 leading-tight">Advance Schedule</h4>
              <p className="text-[9px] text-gray-600 leading-[1.15] break-words">Tomorrow we move to Location B for EXT sequences. Please check transport schedule with Transport Captain.</p>
            </div>
            <div className="min-w-0 border border-gray-900 p-1.5 bg-gray-50">
              <h4 className="text-[9px] font-bold uppercase underline mb-0.5 leading-tight">Production Notes</h4>
              <div className="text-[9px] font-medium text-gray-800 leading-[1.15] space-y-0.5 break-words">
                <p>&bull; STRICTLY NO MOBILE PHONES ON SET</p>
                <p>&bull; SAFETY MEETING AT 07:00 AM SHARP</p>
                <p className="text-red-600 font-bold">&bull; REPORT ALL ACCIDENTS IMMEDIATELY</p>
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
              <PenLine className="w-4 h-4" />
              Edit
            </button>
          </div>
        </div>
      </aside>
  );
}
