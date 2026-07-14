"use client";

import { Circle, CircleCheck, Link2, Search, Trash2 } from "lucide-react";
import { initials } from "@/components/schedule/stripboard/callSheetUtils";

export type CastElement = {
  id: string;
  character: string;
  imageUrl?: string;
  elementUnique?: string;
};

interface CastElementPickerProps {
  elements: CastElement[];
  addedCharacters: Set<string>;
  search: string;
  onSearchChange: (search: string) => void;
  onAdd: (element: CastElement) => void;
  onRemove?: (element: CastElement) => void;
  onClose: () => void;
}

export default function CastElementPicker({
  elements,
  addedCharacters,
  search,
  onSearchChange,
  onAdd,
  onRemove,
}: CastElementPickerProps) {
  const normalized = search.toLowerCase();
  const filtered = elements.filter((el) =>
    el.character.toLowerCase().includes(normalized)
  );

  // added members first
  const sorted = [...filtered].sort((a, b) => {
    const aAdded = addedCharacters.has(a.character.toLowerCase());
    const bAdded = addedCharacters.has(b.character.toLowerCase());
    return aAdded === bAdded ? 0 : aAdded ? -1 : 1;
  });

  return (
    <div
      className="flex flex-col items-center bg-white border border-[#F3F4F6] rounded-2xl overflow-hidden shadow-[0_20px_40px_-8px_rgba(0,0,0,0.15),0_8px_16px_-4px_rgba(0,0,0,0.08)]"
      style={{ width: "518px", height: "325px", paddingTop: "16px", paddingRight: "8px", paddingBottom: "8px", paddingLeft: "8px", gap: "12px" }}
    >
      {/* ── Search ── */}
      <div className="relative shrink-0" style={{ width: "484px" }}>
        <Search
          className="absolute text-[#9CA3AF] pointer-events-none"
          style={{ width: "13.5px", height: "13.5px", left: "14.25px", top: "14.25px" }}
        />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search cast..."
          className="w-full bg-[#F3F4F6] border border-[#F3F4F6] rounded-xl outline-none font-[Inter] text-sm text-[#111827] placeholder:text-[#9CA3AF]"
          style={{ height: "42px", paddingTop: "11px", paddingBottom: "12px", paddingLeft: "40px", paddingRight: "16px" }}
        />
      </div>

      {/* ── Member list ── */}
      <div
        className="flex flex-col overflow-y-auto"
        style={{ width: "500px", maxHeight: "248px", gap: "4px" }}
      >
        {sorted.length === 0 ? (
          <div className="py-8 text-center text-sm text-[#9CA3AF]">No cast elements found</div>
        ) : (
          sorted.map((el, i) => {
            const added = addedCharacters.has(el.character.toLowerCase());
            const crewId = String(i + 1);
            return added ? (
              <AddedRow key={el.id} element={el} crewId={crewId} onRemove={onRemove} />
            ) : (
              <AvailableRow key={el.id} element={el} crewId={crewId} onAdd={onAdd} />
            );
          })
        )}
      </div>
    </div>
  );
}

// ── Added (selected) row — 68px, bordered ─────────────────────────────────────
function Avatar({ imageUrl, name, size }: { imageUrl?: string; name: string; size: number }) {
  const abbr = initials(name);
  return (
    <div
      className="flex items-center justify-center rounded-full border-2 border-white bg-[#E5E7EB] overflow-hidden shrink-0"
      style={{ width: size, height: size, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}
    >
      {imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={imageUrl}
          alt={name}
          className="w-full h-full object-cover"
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = "none"; }}
        />
      ) : (
        <span style={{ fontSize: size * 0.4, fontWeight: 700, color: "#4B5563" }}>{abbr}</span>
      )}
    </div>
  );
}

function AddedRow({
  element,
  crewId,
  onRemove,
}: {
  element: CastElement;
  crewId: string;
  onRemove?: (el: CastElement) => void;
}) {
  return (
    <div
      className="shrink-0 flex flex-row items-center justify-between rounded-xl border-2 border-[#E5E7EB]"
      style={{ height: "68px", padding: "12px 16px" }}
    >
      {/* Left group */}
      <div className="flex flex-row items-center">
        {/* Dark circular badge */}
        <div
          className="flex items-center justify-center rounded-full bg-[#111827] shadow-[0_1px_2px_rgba(0,0,0,0.05)] shrink-0"
          style={{ width: "24px", height: "24px", padding: "4px 0px 5px" }}
        >
          <span
            className="font-[Inter] text-center text-white"
            style={{ fontSize: "10px", fontWeight: 900, lineHeight: "15px" }}
          >
            {crewId}
          </span>
        </div>

        {/* Chain link connector */}
        <div style={{ paddingLeft: "16px" }}>
          <Link2 style={{ width: "15px", height: "15px", color: "#9CA3AF" }} />
        </div>

        {/* Avatar */}
        <div style={{ paddingLeft: "16px" }}>
          <Avatar imageUrl={element.imageUrl} name={element.character} size={40} />
        </div>

        {/* Name + role */}
        <div className="flex flex-col" style={{ paddingLeft: "16px" }}>
          <span
            className="font-[Inter] text-[#111827]"
            style={{ fontSize: "14px", fontWeight: 700, lineHeight: "20px" }}
          >
            {element.character}
          </span>
          <span
            className="font-[Inter] uppercase text-[#2E72D2]"
            style={{ fontSize: "10px", fontWeight: 700, lineHeight: "15px", letterSpacing: "0.5px" }}
          >
            LEAD
          </span>
        </div>
      </div>

      {/* Right group — 141.72×19px, gap: 4px */}
      <div
        className="flex flex-row items-center"
        style={{ width: "141.72px", height: "19px", gap: "4px" }}
      >
        {/* Badge wrapper — 79.72×19px with 8px right padding */}
        <div style={{ width: "79.72px", height: "19px", paddingRight: "8px" }}>
          <div
            className="flex items-center rounded-[4px] bg-[#F0FDF4]"
            style={{ width: "71.72px", height: "19px", padding: "2px 8px" }}
          >
            <span
              className="font-[Inter] uppercase text-[#16A34A]"
              style={{ fontSize: "10px", fontWeight: 900, lineHeight: "15px", letterSpacing: "0.5px" }}
            >
              SELECTED
            </span>
          </div>
        </div>

        {/* CircleCheck wrapper — 28.67×16.67, 12px left padding */}
        <div
          className="flex items-center"
          style={{ width: "28.67px", height: "16.67px", paddingLeft: "12px" }}
        >
          <button
            type="button"
            title="Deselect"
            className="flex items-center hover:opacity-80 transition-opacity"
            onClick={() => onRemove?.(element)}
          >
            <CircleCheck style={{ width: "16.67px", height: "16.67px", color: "#2E72D2" }} />
          </button>
        </div>

        {/* Trash wrapper — 25.33×15, 12px left padding */}
        <div
          className="flex items-center"
          style={{ width: "25.33px", height: "15px", paddingLeft: "12px" }}
        >
          <button
            type="button"
            title="Remove"
            className="flex items-center hover:opacity-80 transition-opacity"
            onClick={() => onRemove?.(element)}
          >
            <Trash2 style={{ width: "13.33px", height: "15px", color: "#EF4444" }} />
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Available (not selected) row — 56px, no border ───────────────────────────
function AvailableRow({
  element,
  crewId,
  onAdd,
}: {
  element: CastElement;
  crewId: string;
  onAdd: (el: CastElement) => void;
}) {
  return (
    <div
      className="shrink-0 flex flex-row items-center justify-between rounded-xl hover:bg-[#F9FAFB] transition-colors cursor-pointer"
      style={{ height: "56px", padding: "8px 16px" }}
      onClick={() => onAdd(element)}
    >
      {/* Left group */}
      <div className="flex flex-row items-center">
        {/* Light circular badge */}
        <div
          className="flex items-center justify-center rounded-full bg-[#F3F4F6] border border-[#E5E7EB] shadow-[0_1px_2px_rgba(0,0,0,0.05)] shrink-0"
          style={{ width: "24px", height: "24px", padding: "3px 0px 4px" }}
        >
          <span
            className="font-[Inter] text-center text-[#111827]"
            style={{ fontSize: "10px", fontWeight: 700, lineHeight: "15px" }}
          >
            {crewId}
          </span>
        </div>

        {/* Chain link connector */}
        <div style={{ paddingLeft: "16px" }}>
          <Link2 style={{ width: "15px", height: "15px", color: "#D1D5DB" }} />
        </div>

        {/* Avatar */}
        <div style={{ paddingLeft: "16px" }}>
          <Avatar imageUrl={element.imageUrl} name={element.character} size={40} />
        </div>

        {/* Name + role */}
        <div className="flex flex-col" style={{ paddingLeft: "16px" }}>
          <span
            className="font-[Inter] text-[#111827]"
            style={{ fontSize: "14px", fontWeight: 700, lineHeight: "20px" }}
          >
            {element.character}
          </span>
          <span
            className="font-[Inter] uppercase text-[#9CA3AF]"
            style={{ fontSize: "10px", fontWeight: 700, lineHeight: "15px", letterSpacing: "0.5px" }}
          >
            CAST
          </span>
        </div>
      </div>

      {/* Right group */}
      <div
        className="flex flex-row items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Empty circle — clicking adds */}
        <button
          type="button"
          title="Add"
          className="flex items-center hover:opacity-70 transition-opacity"
          onClick={(e) => { e.stopPropagation(); onAdd(element); }}
        >
          <Circle style={{ width: "16.67px", height: "16.67px", color: "#D1D5DB" }} />
        </button>

        {/* Trash — gray, 12px left margin */}
        <div style={{ paddingLeft: "12px" }}>
          <button
            type="button"
            title="Remove"
            className="flex items-center hover:opacity-70 transition-opacity"
            onClick={(e) => e.stopPropagation()}
          >
            <Trash2 style={{ width: "13.33px", height: "15px", color: "#D1D5DB" }} />
          </button>
        </div>
      </div>
    </div>
  );
}
