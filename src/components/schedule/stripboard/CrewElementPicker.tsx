"use client";

import { Circle, CircleCheck, Link2, Search, X } from "lucide-react";

type CrewMember = {
  id: string;
  name: string;
  role: string;
  imageUrl?: string;
};

export type CrewElementGroup = {
  dept: string;
  label: string;
  members: CrewMember[];
};

type FlatMember = CrewMember & { dept: string };

interface CrewElementPickerProps {
  groups: CrewElementGroup[];
  addedIds: Set<string>;
  search: string;
  onSearchChange: (search: string) => void;
  onAdd: (dept: string, member: CrewMember) => void;
  onRemove?: (dept: string, member: CrewMember) => void;
  onClose: () => void;
}

export default function CrewElementPicker({
  groups,
  addedIds,
  search,
  onSearchChange,
  onAdd,
  onRemove,
  onClose,
}: CrewElementPickerProps) {
  const normalized = search.toLowerCase();

  const allMembers: FlatMember[] = groups.flatMap((group) =>
    group.members
      .filter((m) =>
        `${group.dept} ${m.name} ${m.role} ${m.id}`.toLowerCase().includes(normalized)
      )
      .map((m) => ({ ...m, dept: group.dept }))
  );

  // added members first
  const sorted = [...allMembers].sort((a, b) => {
    const aAdded = addedIds.has(a.id);
    const bAdded = addedIds.has(b.id);
    return aAdded === bAdded ? 0 : aAdded ? -1 : 1;
  });

  return (
    <div
      className="relative flex flex-col items-center bg-white border border-[#F3F4F6] rounded-2xl overflow-hidden shadow-[0_20px_40px_-8px_rgba(0,0,0,0.15),0_8px_16px_-4px_rgba(0,0,0,0.08)]"
      style={{ width: "518px", height: "325px", paddingTop: "16px", paddingRight: "8px", paddingBottom: "8px", paddingLeft: "8px", gap: "12px" }}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-[#9CA3AF] transition-colors hover:bg-[#F3F4F6] hover:text-[#111827]"
        title="Close"
        aria-label="Close crew element picker"
      >
        <X className="h-4 w-4" />
      </button>

      {/* ── Search ── */}
      <div className="relative shrink-0" style={{ width: "484px" }}>
        <Search
          className="absolute text-[#9CA3AF] pointer-events-none"
          style={{ width: "13.5px", height: "13.5px", left: "14.25px", top: "14.25px" }}
        />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search crew..."
          className="w-full bg-[#F3F4F6] border border-[#F3F4F6] rounded-xl outline-none font-[Inter] text-sm text-[#111827] placeholder:text-[#9CA3AF]"
          style={{ height: "42px", paddingTop: "11px", paddingBottom: "12px", paddingLeft: "40px", paddingRight: "48px" }}
        />
      </div>

      {/* ── Member list ── */}
      <div
        className="flex flex-col overflow-y-auto"
        style={{ width: "500px", maxHeight: "248px", gap: "4px" }}
      >
        {sorted.length === 0 ? (
          <div className="py-8 text-center text-sm text-[#9CA3AF]">No crew members found</div>
        ) : (
          sorted.map((member, i) => {
            const added = addedIds.has(member.id);
            const crewId = `CRW${String(i + 1).padStart(2, "0")}`;
            return added ? (
              <AddedRow key={member.id} member={member} crewId={crewId} onRemove={onRemove} />
            ) : (
              <AvailableRow key={member.id} member={member} crewId={crewId} onAdd={onAdd} />
            );
          })
        )}
      </div>
    </div>
  );
}

function Avatar({ imageUrl, name, size }: { imageUrl?: string; name: string; size: number }) {
  const abbr = name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("") || "—";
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

// ── Added (selected) row — 68px, bordered ─────────────────────────────────────
function AddedRow({
  member,
  crewId,
  onRemove,
}: {
  member: FlatMember;
  crewId: string;
  onRemove?: (dept: string, m: CrewMember) => void;
}) {
  return (
    <div
      className="shrink-0 flex cursor-pointer flex-row items-center justify-between rounded-xl border-2 border-[#E5E7EB] transition-colors hover:bg-[#F9FAFB]"
      style={{ height: "68px", padding: "12px 16px" }}
      onClick={() => onRemove?.(member.dept, member)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onRemove?.(member.dept, member);
        }
      }}
    >
      {/* Left group */}
      <div className="flex flex-row items-center">
        {/* Dark ID badge */}
        <div
          className="flex items-center justify-center rounded bg-[#111827] shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
          style={{ width: "56px", height: "20px", padding: "4px 0px 5px" }}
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
          <Avatar imageUrl={member.imageUrl} name={member.name} size={40} />
        </div>

        {/* Name + role */}
        <div className="flex flex-col" style={{ paddingLeft: "16px" }}>
          <span
            className="font-[Inter] text-[#111827]"
            style={{ fontSize: "14px", fontWeight: 700, lineHeight: "20px" }}
          >
            {member.name}
          </span>
          <span
            className="font-[Inter] uppercase text-[#2E72D2]"
            style={{ fontSize: "10px", fontWeight: 700, lineHeight: "15px", letterSpacing: "0.5px" }}
          >
            {member.role || member.dept}
          </span>
        </div>
      </div>

      {/* Right group */}
      <div className="flex flex-row items-center gap-3">
        <div
          className="flex items-center rounded-[4px] bg-[#F0FDF4]"
          style={{ height: "19px", padding: "2px 8px" }}
        >
          <span
            className="font-[Inter] uppercase text-[#16A34A]"
            style={{ fontSize: "10px", fontWeight: 900, lineHeight: "15px", letterSpacing: "0.5px" }}
          >
            SELECTED
          </span>
        </div>

        <button
          type="button"
          title="Deselect"
          className="flex cursor-pointer items-center transition-opacity hover:opacity-80"
          onClick={(event) => {
            event.stopPropagation();
            onRemove?.(member.dept, member);
          }}
        >
          <CircleCheck style={{ width: "16.67px", height: "16.67px", color: "#2E72D2" }} />
        </button>
      </div>
    </div>
  );
}

// ── Available (not selected) row — 56px, no border ───────────────────────────
function AvailableRow({
  member,
  crewId,
  onAdd,
}: {
  member: FlatMember;
  crewId: string;
  onAdd: (dept: string, m: CrewMember) => void;
}) {
  return (
    <div
      className="shrink-0 flex flex-row items-center justify-between rounded-xl hover:bg-[#F9FAFB] transition-colors cursor-pointer"
      style={{ height: "56px", padding: "8px 16px" }}
      onClick={() => onAdd(member.dept, member)}
    >
      {/* Left group */}
      <div className="flex flex-row items-center">
        {/* Light ID badge */}
        <div
          className="flex items-center justify-center rounded bg-[#F3F4F6] border border-[#E5E7EB] shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
          style={{ width: "56px", height: "24px", padding: "3px 0px 4px" }}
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
          <Avatar imageUrl={member.imageUrl} name={member.name} size={40} />
        </div>

        {/* Name + role */}
        <div className="flex flex-col" style={{ paddingLeft: "16px" }}>
          <span
            className="font-[Inter] text-[#111827]"
            style={{ fontSize: "14px", fontWeight: 700, lineHeight: "20px" }}
          >
            {member.name}
          </span>
          <span
            className="font-[Inter] uppercase text-[#9CA3AF]"
            style={{ fontSize: "10px", fontWeight: 700, lineHeight: "15px", letterSpacing: "0.5px" }}
          >
            {member.role || member.dept}
          </span>
        </div>
      </div>

      {/* Right group */}
      <button
        type="button"
        title="Add"
        className="flex cursor-pointer items-center transition-opacity hover:opacity-70"
        onClick={(event) => {
          event.stopPropagation();
          onAdd(member.dept, member);
        }}
      >
        <Circle style={{ width: "16.67px", height: "16.67px", color: "#D1D5DB" }} />
      </button>
    </div>
  );
}