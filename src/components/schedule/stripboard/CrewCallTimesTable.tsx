"use client";

import { FileText, Plus, Trash2, Users } from "lucide-react";
import type { CallSheetCrewRow } from "@/store/useStripBoardStore";
import { crewAvatarColor, initials } from "@/components/schedule/stripboard/callSheetUtils";
import CrewElementPicker, { type CrewElementGroup } from "@/components/schedule/stripboard/CrewElementPicker";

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
  onUpdateRowId: (id: string, value: string) => void;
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
  onUpdateRowId,
  onOpenNote,
}: CrewCallTimesTableProps) {
  return (
    <div>
      <div className="flex items-end justify-between mb-2 pb-1 border-b border-gray-800">
        <p className="text-sm font-black uppercase tracking-widest text-gray-900">Crew Call Times</p>
        <div className="relative flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleElementOpen}
            className="text-[14px] font-bold uppercase tracking-wider flex items-center gap-1 text-[rgb(72,128,255)] hover:text-gray-900 transition-colors"
          >
            <Users className="w-3 h-3" /> Add From Element
          </button>
          <span className="w-px h-4 bg-gray-300" />
          <button onClick={onAddRow} className="text-[14px] font-bold uppercase tracking-wider flex items-center gap-1 text-[rgb(72,128,255)] hover:text-gray-900 transition-colors cursor-pointer">
            <Plus className="w-3 h-3" /> Add Row
          </button>
          {elementOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={onCloseElement} />
              <div className="absolute right-0 top-full z-50 mt-2">
                <CrewElementPicker
                  groups={elementGroups}
                  addedIds={new Set(rows.map((row) => row.id))}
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
        <table className="w-full text-sm border-collapse border border-gray-800">
          <thead className="bg-gray-50 text-[10px] uppercase font-bold text-gray-600 tracking-wider">
            <tr>
              <th className="border-b border-r border-gray-800 px-1 py-2 w-7 text-center text-[10px]">#</th>
              <th className="border-b border-r border-gray-800 px-2 py-2 w-16 text-left text-[10px]">ID</th>
              <th className="border-b border-r border-gray-800 px-3 py-2 text-left text-[12px]">Dept</th>
              <th className="border-b border-r border-gray-800 px-3 py-2 text-left text-[12px]">Role</th>
              <th className="border-b border-r border-gray-800 px-3 py-2 text-left text-[12px]">Name</th>
              <th className="border-b border-r border-gray-800 px-3 py-2 w-24 text-center text-[12px]">On Set</th>
              <th className="border-b border-r border-gray-800 px-2 py-2 w-10 text-center text-[12px]">Note</th>
              <th className="border-b border-gray-800 px-2 py-2 w-8 text-center" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="border-b border-gray-800 py-4 text-center text-gray-400 italic text-xs">
                  No crew required
                </td>
              </tr>
            ) : rows.map((row, i) => (
              <tr key={`${row.id}-${i}`} className="hover:bg-gray-50/50 group">
                <td className="border-b border-r border-gray-800 px-1 py-2 text-center text-[10px] text-gray-500">{i + 1}</td>
                <td className="border-b border-r border-gray-800 px-1 py-1 p-0">
                  <input
                    placeholder="CRW-000"
                    value={row.id.startsWith("CRW-") ? row.id : `CRW-${String(i + 1).padStart(3, "0")}`}
                    onChange={(e) => onUpdateRowId(row.id, e.target.value)}
                    className="w-full h-full px-2 py-1 bg-gray-100 focus:bg-blue-50 focus:outline-none font-mono text-gray-900 font-black text-[11px] rounded placeholder-gray-300"
                  />
                </td>
                <td className="border-b border-r border-gray-800 px-1 py-1 font-bold uppercase text-xs p-0">
                  <input
                    value={row.dept || "DEPT"}
                    onChange={(e) => onUpdateRow(row.id, "dept", e.target.value)}
                    className="w-full h-full px-2 py-1 bg-transparent focus:bg-blue-50 focus:outline-none uppercase font-bold text-[14px]"
                  />
                </td>
                <td className="border-b border-r border-gray-800 px-1 py-1 font-bold uppercase text-xs p-0">
                  <input
                    value={row.role || "ROLE"}
                    onChange={(e) => onUpdateRow(row.id, "role", e.target.value)}
                    className="w-full h-full px-2 py-1 bg-transparent focus:bg-blue-50 focus:outline-none uppercase font-bold text-[14px]"
                  />
                </td>
                <td className="border-b border-r border-gray-800 px-2 py-1 text-xs font-medium">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-full flex items-center justify-center text-white text-[10px] font-black shrink-0 select-none"
                      style={{ background: crewAvatarColor(row.name || row.id) }}
                    >
                      {initials(row.name || "New Crew")}
                    </div>
                    <input
                      value={row.name || "New Crew Member"}
                      onChange={(e) => onUpdateRow(row.id, "name", e.target.value)}
                      className="flex-1 min-w-0 py-1 bg-transparent focus:bg-blue-50 focus:outline-none font-medium text-[14px]"
                    />
                  </div>
                </td>
                <td className="border-b border-r border-gray-800 px-1 py-1 text-center font-bold text-xs font-mono p-0">
                  <input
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
                  <button onClick={() => onRemoveRow(row.id)} className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all">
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
