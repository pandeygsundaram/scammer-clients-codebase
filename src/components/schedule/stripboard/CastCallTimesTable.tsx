"use client";

import { FileText, Plus, Trash2, Users } from "lucide-react";
import type { CallSheetCastRow } from "@/store/useStripBoardStore";
import {
  callSheetActionButtonClass,
  initials,
  interFontStyle,
} from "@/components/schedule/stripboard/callSheetUtils";
import CastElementPicker, {
  type CastElement,
} from "@/components/schedule/stripboard/CastElementPicker";

const SHORT_CAST_ID_RE = /^[A-Za-z]{1,3}\d{1,4}$/;

function displayCastId(
  castId: string | null | undefined,
  index: number,
): string {
  if (castId && SHORT_CAST_ID_RE.test(castId)) return castId;
  return `C${String(index + 1).padStart(2, "0")}`;
}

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
  onUpdateRow: (
    id: string,
    field: keyof CallSheetCastRow,
    value: string,
  ) => void;
  onOpenNote: (id: string) => void;
  onOpenArtistPicker: (id: string) => void;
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
  onOpenArtistPicker,
}: CastCallTimesTableProps) {

  return (
    <div className="w-full">
      <div className="flex w-full items-end justify-between mb-2 pb-1 border-b border-gray-800">
        <p
          className="text-[0.875rem] font-black uppercase leading-[1.25rem] tracking-[0.0875rem] text-[#101828]"
          style={interFontStyle}
        >
          Cast Call Times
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
                <CastElementPicker
                  elements={elements}
                  addedCharacters={
                    new Set(rows.map((row) => row.character.toLowerCase()))
                  }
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
        <table className="w-full table-fixed text-sm border-collapse border border-gray-800">
          <thead className="bg-gray-50 text-[10px] uppercase font-bold text-gray-600 tracking-wider">
            <tr>
              <th
                className="border-b border-r border-gray-800 px-3 py-2 text-center text-[12px]"
                style={{ width: "32px" }}
              >
                #
              </th>
              <th
                className="border-b border-r border-gray-800 px-3 py-2 text-center text-[12px]"
                style={{ width: "72px" }}
              >
                Cast ID
              </th>
              <th
                className="border-b border-r border-gray-800 px-3 py-2 text-left text-[12px]"
                style={{ width: "22%" }}
              >
                Character
              </th>
              <th
                className="border-b border-r border-gray-800 px-3 py-2 text-left text-[12px]"
                style={{ width: "28%" }}
              >
                Artist
              </th>
              <th
                className="border-b border-r border-gray-800 px-3 py-2 text-center text-[12px]"
                style={{ width: "120px" }}
              >
                Pickup
              </th>
              <th
                className="border-b border-r border-gray-800 px-3 py-2 text-center text-[12px]"
                style={{ width: "120px" }}
              >
                On Set
              </th>
              <th
                className="border-b border-r border-gray-800 px-2 py-2 text-center text-[12px]"
                style={{ width: "44px" }}
              >
                Note
              </th>
              <th
                className="border-b border-gray-800 px-2 py-2 text-center"
                style={{ width: "36px" }}
              />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="border-b border-gray-800 px-3 py-3 text-center text-gray-400"
                >
                  No cast added yet.{" "}
                  <button
                    onClick={onAddRow}
                    className="text-blue-500 hover:underline cursor-pointer"
                  >
                    Add a row
                  </button>
                </td>
              </tr>
            ) : (
              rows.map((row, i) => {
                return (
                  <tr key={row.id} className="hover:bg-gray-50/50 group">
                    <td className="border-b border-r border-gray-800 px-3 py-2 text-center text-xs text-gray-500">
                      {i + 1}
                    </td>
                    <td className="border-b border-r border-gray-800 px-2 py-2 text-center overflow-hidden">
                      <span
                        className="inline-block max-w-full truncate rounded bg-gray-100 px-2 py-0.5 text-[11px] font-black font-mono tracking-wide text-gray-900 align-middle"
                        title={row.castId || undefined}
                      >
                        {displayCastId(row.castId, i)}
                      </span>
                    </td>
                    <td className="border-b border-r border-gray-800 px-1 py-1 font-bold uppercase text-xs p-0 overflow-hidden">
                      <input
                        value={row.character}
                        onChange={(e) =>
                          onUpdateRow(row.id, "character", e.target.value)
                        }
                        className="w-full h-full min-w-0 px-2 py-1 bg-transparent focus:bg-blue-50 focus:outline-none uppercase font-bold text-[14px] truncate"
                      />
                    </td>
                    <td className="border-b border-r border-gray-800 px-2 py-1 text-xs font-medium overflow-hidden">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-full flex items-center justify-center text-[10px] font-black shrink-0 overflow-hidden ${
                            row.image
                              ? "bg-gray-100"
                              : i % 2 === 0
                                ? "bg-rose-100 text-rose-700"
                                : "bg-cyan-100 text-cyan-700"
                          }`}
                        >
                          {row.image ? (
                            <img
                              src={row.image}
                              alt={row.artist || row.character || "Cast"}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            initials(row.artist)
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenArtistPicker(row.id)}
                          className={`flex-1 min-w-0 h-full rounded px-1 py-1 text-left text-[14px] font-medium truncate transition ${
                            row.artist
                              ? "text-gray-900 hover:bg-blue-50"
                              : "text-gray-400 hover:bg-blue-50 hover:text-[#4880FF]"
                          }`}
                          title={
                            row.artist
                              ? `Change artist: ${row.artist}`
                              : "Select artist from Talent Database"
                          }
                        >
                          {row.artist || "Select artist..."}
                        </button>
                      </div>
                    </td>
                    <td className="border-b border-r border-gray-800 px-1 py-1 text-center text-xs text-gray-500 font-mono p-0">
                      <input
                        type="time"
                        value={row.pickup}
                        onChange={(e) =>
                          onUpdateRow(row.id, "pickup", e.target.value)
                        }
                        className="w-full h-full px-1 py-1 text-center bg-transparent focus:bg-blue-50 focus:outline-none font-mono text-gray-500 text-[14px]"
                      />
                    </td>
                    <td className="border-b border-r border-gray-800 px-1 py-1 text-center font-bold text-xs font-mono p-0">
                      <input
                        type="time"
                        value={row.onSet}
                        onChange={(e) =>
                          onUpdateRow(row.id, "onSet", e.target.value)
                        }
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
                      <button
                        onClick={() => onRemoveRow(row.id)}
                        className="p-1 rounded text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}