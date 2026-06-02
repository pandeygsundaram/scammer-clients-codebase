"use client";

import { FileText, Plus, Trash2, Users } from "lucide-react";
import type { CallSheetCastRow } from "@/store/useStripBoardStore";
import { initials } from "@/components/schedule/stripboard/callSheetUtils";
import CastElementPicker, { type CastElement } from "@/components/schedule/stripboard/CastElementPicker";

interface CastCallTimesTableProps {
  rows: CallSheetCastRow[];
  elements: CastElement[];
  elementOpen: boolean;
  elementSearch: string;
  onToggleElementOpen: () => void;
  onCloseElement: () => void;
  onElementSearchChange: (search: string) => void;
  onAddElement: (element: CastElement) => void;
  onRemoveElement: (element: CastElement) => void;
  onAddRow: () => void;
  onRemoveRow: (id: string) => void;
  onUpdateRow: (id: string, field: keyof CallSheetCastRow, value: string) => void;
  onOpenNote: (id: string) => void;
}

export default function CastCallTimesTable({
  rows,
  elements,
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
}: CastCallTimesTableProps) {
  return (
    <div>
      <div className="flex items-end justify-between mb-2 pb-1 border-b border-gray-800">
        <p className="text-sm font-black uppercase tracking-widest text-gray-900">Cast Call Times</p>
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
              <div
                className="fixed inset-0 z-40"
                onClick={onCloseElement}
              />
              <div className="absolute right-0 top-full z-50 mt-2">
                <CastElementPicker
                  elements={elements}
                  addedCharacters={new Set(rows.map((row) => row.character.toLowerCase()))}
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
      <div className="rounded-none overflow-hidden bg-white shadow-none">
        <table className="w-full text-sm border-collapse border border-gray-800">
          <thead className="bg-gray-50 text-[10px] uppercase font-bold text-gray-600 tracking-wider">
            <tr>
              <th className="border-b border-r border-gray-800 px-3 py-2 w-12 text-center text-[12px]">#</th>
              <th className="border-b border-r border-gray-800 px-3 py-2 w-16 text-center text-[12px]">Cast ID</th>
              <th className="border-b border-r border-gray-800 px-3 py-2 text-left text-[12px]">Character</th>
              <th className="border-b border-r border-gray-800 px-3 py-2 text-left text-[12px]">Artist</th>
              <th className="border-b border-r border-gray-800 px-3 py-2 w-24 text-center text-[12px]">Pickup</th>
              <th className="border-b border-r border-gray-800 px-3 py-2 w-24 text-center text-[12px]">On Set</th>
              <th className="border-b border-r border-gray-800 px-2 py-2 w-10 text-center text-[12px]">Note</th>
              <th className="border-b border-gray-800 px-2 py-2 w-8 text-center" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={8} className="border-b border-gray-800 px-3 py-3 text-center text-gray-400">
                  No cast added yet.{" "}
                  <button onClick={onAddRow} className="text-blue-500 hover:underline cursor-pointer">Add a row</button>
                </td>
              </tr>
            ) : rows.map((row, i) => {
              const isManualRow = /^\d+$/.test(row.id);
              return (
                <tr key={row.id} className="hover:bg-gray-50/50 group">
                  <td className="border-b border-r border-gray-800 px-3 py-2 text-center text-xs text-gray-500">{i + 1}</td>
                  <td className="border-b border-r border-gray-800 px-2 py-2 text-center">
                    {isManualRow ? (
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-black font-mono tracking-wide text-gray-300">—</span>
                    ) : (
                      <span className="inline-block px-2 py-0.5 rounded text-[11px] font-black font-mono tracking-wide bg-gray-100 text-gray-900">C{i + 1}</span>
                    )}
                  </td>
                  <td className="border-b border-r border-gray-800 px-1 py-1 font-bold uppercase text-xs p-0">
                    <input value={row.character} onChange={(e) => onUpdateRow(row.id, "character", e.target.value)}
                      className="w-full h-full px-2 py-1 bg-transparent focus:bg-blue-50 focus:outline-none uppercase font-bold text-[14px]" />
                  </td>
                  <td className="border-b border-r border-gray-800 px-2 py-1 text-xs font-medium">
                    <div className="flex items-center gap-2.5">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 ${isManualRow ? "bg-amber-100 text-amber-700" : i % 2 === 0 ? "bg-rose-100 text-rose-700" : "bg-cyan-100 text-cyan-700"}`}>
                        {initials(row.artist)}
                      </div>
                      <input value={row.artist} onChange={(e) => onUpdateRow(row.id, "artist", e.target.value)}
                        className="flex-1 min-w-0 h-full px-1 py-1 bg-transparent focus:bg-blue-50 focus:outline-none font-medium text-[14px]" />
                    </div>
                  </td>
                  <td className="border-b border-r border-gray-800 px-1 py-1 text-center text-xs text-gray-500 font-mono p-0">
                    <input value={row.pickup} onChange={(e) => onUpdateRow(row.id, "pickup", e.target.value)}
                      className="w-full h-full px-1 py-1 text-center bg-transparent focus:bg-blue-50 focus:outline-none font-mono text-gray-500 text-[14px]" />
                  </td>
                  <td className="border-b border-r border-gray-800 px-1 py-1 text-center font-bold text-xs font-mono p-0">
                    <input value={row.onSet} onChange={(e) => onUpdateRow(row.id, "onSet", e.target.value)}
                      className="w-full h-full px-1 py-1 text-center bg-transparent focus:bg-blue-50 focus:outline-none font-mono font-bold text-gray-900 text-[14px]" />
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
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
