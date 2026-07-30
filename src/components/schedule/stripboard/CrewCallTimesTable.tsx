"use client";

import { FileText, Plus, Trash2, Users } from "lucide-react";
import type { CallSheetCrewRow } from "@/store/useStripBoardStore";
import { callSheetActionButtonClass, crewAvatarColor, initials, interFontStyle } from "@/components/schedule/stripboard/callSheetUtils";
import CrewElementPicker, { type CrewElementGroup } from "@/components/schedule/stripboard/CrewElementPicker";

const SHORT_CREW_ID_RE = /^[A-Za-z]{1,3}\d{1,4}$/;

function displayCrewId(crewId: string | null | undefined, index: number): string {
  if (crewId && SHORT_CREW_ID_RE.test(crewId)) return crewId;
  return `CR${String(index + 1).padStart(2, "0")}`;
}

interface CrewCallTimesTableProps {
  rows: CallSheetCrewRow[];
  elementGroups: CrewElementGroup[];
  elementOpen: boolean;
  elementSearch: string;
  onToggleElementOpen: () => void;
  onCloseElement: () => void;
  onElementSearchChange: (search: string) => void;
  onAddElement: (dept: string, member: CrewElementGroup["members"][number]) => void;
  onRemoveElement: (dept: string, member: CrewElementGroup["members"][number]) => void;
  onAddRow: () => void;
  onRemoveRow: (id: string) => void;
  onUpdateRow: (id: string, field: keyof CallSheetCrewRow, value: string) => void;
  onOpenNote: (id: string) => void;
}

export default function CrewCallTimesTable({
  rows,
  elementGroups,
  elementOpen,
  elementSearch,
  onToggleElementOpen,
  onCloseElement,
  onElementSearchChange,
  onAddElement,
  onRemoveElement,
  onAddRow,
  onRemoveRow,
  onUpdateRow,
  onOpenNote,
}: CrewCallTimesTableProps) {
  return (
    <div className="w-full">
      <div className="flex w-full items-end justify-between mb-2 pb-1 border-b border-gray-800">
        <p
          className="text-[0.875rem] font-black uppercase leading-[1.25rem] tracking-[0.0875rem] text-[#101828]"
          style={interFontStyle}
        >
          Crew Call Times
        </p>
        <div className="relative flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleElementOpen}
            className={callSheetActionButtonClass}
            style={interFontStyle}
          >
            <Users className="w-3 h-3" /> Add From Element
          </button>
          <span className="w-px h-4 bg-gray-300" />
          <button
            type="button"
            onClick={onAddRow}
            className={`${callSheetActionButtonClass} cursor-pointer`}
            style={interFontStyle}
          >
            <Plus className="w-3 h-3" /> Add Row
          </button>
          {elementOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={onCloseElement} />
              <div className="absolute right-0 top-full z-50 mt-2">
                <CrewElementPicker
                  groups={elementGroups}
                  addedIds={new Set(rows.map((row) => row.elementId ?? row.id))}
                  search={elementSearch}
                  onSearchChange={onElementSearchChange}
                  onAdd={onAddElement}
                  onRemove={onRemoveElement}
                  onClose={onCloseElement}
                />
              </div>
            </>
          )}
        </div>
      </div>
      <div className="border border-gray-800 rounded-none overflow-hidden bg-white shadow-none">
        <table className="w-full table-fixed text-sm border-collapse border border-gray-800">
          <thead className="bg-gray-50 text-[10px] uppercase font-bold text-gray-600 tracking-wider">
            <tr>
              <th className="border-b border-r border-gray-800 px-1 py-2 text-center text-[10px]" style={{ width: "30px" }}>#</th>
              <th className="border-b border-r border-gray-800 px-2 py-2 text-left text-[10px]" style={{ width: "64px" }}>ID</th>
              <th className="border-b border-r border-gray-800 px-3 py-2 text-left text-[12px]" style={{ width: "14%" }}>Dept</th>
              <th className="border-b border-r border-gray-800 px-3 py-2 text-left text-[12px]" style={{ width: "16%" }}>Role</th>
              <th className="border-b border-r border-gray-800 px-3 py-2 text-left text-[12px]" style={{ width: "24%" }}>Name</th>
                            <th className="border-b border-r border-gray-800 px-3 py-2 text-center text-[12px]" style={{ width: "120px" }}>Pickup</th>
              <th className="border-b border-r border-gray-800 px-3 py-2 text-center text-[12px]" style={{ width: "120px" }}>On Set</th>
              <th className="border-b border-r border-gray-800 px-2 py-2 text-center text-[12px]" style={{ width: "44px" }}>Note</th>
              <th className="border-b border-gray-800 px-2 py-2 text-center" style={{ width: "36px" }} />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="border-b border-gray-800 px-3 py-3 text-center text-gray-400">
                  No crew added yet.{" "}
                  <button onClick={onAddRow} className="text-blue-500 hover:underline cursor-pointer">Add a row</button>
                </td>
              </tr>
            )}
            {rows.map((row, i) => (
              <tr key={`${row.id}-${i}`} className="hover:bg-gray-50/50 group">
                <td className="border-b border-r border-gray-800 px-1 py-2 text-center text-[10px] text-gray-500">{i + 1}</td>
                <td className="border-b border-r border-gray-800 px-2 py-2 text-left overflow-hidden">
                  <span
                    className="inline-block max-w-full truncate rounded bg-gray-100 px-2 py-0.5 font-mono text-[11px] font-black tracking-wide text-gray-900 align-middle"
                    title={row.crewId || undefined}
                  >
                    {displayCrewId(row.crewId, i)}
                  </span>
                </td>
                <td className="border-b border-r border-gray-800 px-1 py-1 font-bold uppercase text-xs p-0 overflow-hidden">
                  <input
                    value={row.dept}
                    placeholder="DEPT"
                    onChange={(e) => onUpdateRow(row.id, "dept", e.target.value)}
                    className="w-full h-full min-w-0 px-2 py-1 bg-transparent focus:bg-blue-50 focus:outline-none uppercase font-bold text-[14px] truncate"
                  />
                </td>
                <td className="border-b border-r border-gray-800 px-1 py-1 font-bold uppercase text-xs p-0 overflow-hidden">
                  <input
                    value={row.role}
                    placeholder="ROLE"
                    onChange={(e) => onUpdateRow(row.id, "role", e.target.value)}
                    className="w-full h-full min-w-0 px-2 py-1 bg-transparent focus:bg-blue-50 focus:outline-none uppercase font-bold text-[14px] truncate"
                  />
                </td>
                <td className="border-b border-r border-gray-800 px-2 py-1 text-xs font-medium overflow-hidden">
                  <div className="flex items-center gap-2 min-w-0">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-black shrink-0 select-none"
                      style={{ background: crewAvatarColor(row.name || row.id) }}
                    >
                      {initials(row.name || "New Crew")}
                    </div>
                    <input
                      value={row.name}
                      placeholder="Name"
                      onChange={(e) => onUpdateRow(row.id, "name", e.target.value)}
                      className="flex-1 min-w-0 py-1 bg-transparent focus:bg-blue-50 focus:outline-none font-medium text-[14px] truncate"
                    />
                  </div>
                </td>
                <td className="border-b border-r border-gray-800 px-1 py-1 text-center font-bold text-xs font-mono p-0">
                  <input
                    type="time"
                    value={row.pickup}
                    onChange={(e) => onUpdateRow(row.id, "pickup", e.target.value)}
                    className="w-full h-full px-1 py-1 text-center bg-transparent focus:bg-blue-50 focus:outline-none font-mono font-bold text-gray-900 text-[14px]"
                  />
                </td>
                <td className="border-b border-r border-gray-800 px-1 py-1 text-center font-bold text-xs font-mono p-0">
                  <input
                    type="time"
                    value={row.onSet}
                    onChange={(e) => onUpdateRow(row.id, "onSet", e.target.value)}
                    className="w-full h-full px-1 py-1 text-center bg-transparent focus:bg-blue-50 focus:outline-none font-mono font-bold text-gray-900 text-[14px]"
                  />
                </td>
                <td className="border-b border-r border-gray-800 px-1 py-1 text-center">
                  <button
                    type="button"
                    title="Add note"
                    onClick={() => onOpenNote(row.id)}
                    className="p-1 rounded transition-all text-gray-300 hover:text-[#4880FF]"
                  >
                    <FileText className="w-3 h-3" />
                  </button>
                </td>
                <td className="border-b border-gray-800 px-1 py-1 text-center">
                  <button onClick={() => onRemoveRow(row.id)} className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all">
                    <Trash2 className="w-3 h-3" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
