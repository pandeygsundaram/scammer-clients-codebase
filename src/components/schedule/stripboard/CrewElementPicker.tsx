"use client";

import { Check, Search, X } from "lucide-react";

type CrewElementMember = {
  id: string;
  name: string;
  role: string;
};

export type CrewElementGroup = {
  dept: string;
  label: string;
  members: CrewElementMember[];
};

interface CrewElementPickerProps {
  groups: CrewElementGroup[];
  addedIds: Set<string>;
  search: string;
  onSearchChange: (search: string) => void;
  onAdd: (dept: string, member: CrewElementMember) => void;
  onClose: () => void;
}

export default function CrewElementPicker({ groups, addedIds, search, onSearchChange, onAdd, onClose }: CrewElementPickerProps) {
  return (
    <div className="mb-3 border border-gray-200 rounded-xl bg-white shadow-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
        <span className="text-[11px] font-black uppercase tracking-widest text-gray-500">Element — Crew Members</span>
        <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="px-3 py-2 border-b border-gray-100">
        <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-1.5">
          <Search className="w-3 h-3 text-gray-400 shrink-0" />
          <input
            placeholder="Search by name, role or dept…"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="flex-1 bg-transparent text-[12px] text-gray-700 placeholder-gray-400 outline-none"
          />
        </div>
      </div>
      <div className="max-h-64 overflow-y-auto divide-y divide-gray-50">
        {groups.map((group) => {
          const members = group.members.filter((member) => {
            const haystack = `${group.dept} ${member.name} ${member.role} ${member.id}`.toLowerCase();
            return haystack.includes(search.toLowerCase());
          });
          if (members.length === 0) return null;
          return (
            <div key={group.dept}>
              <div className="px-4 py-1.5 bg-gray-50 text-[9px] font-black uppercase tracking-[0.15em] text-gray-400">{group.label}</div>
              {members.map((member) => {
                const added = addedIds.has(member.id);
                return (
                  <div key={member.id} className="flex items-center justify-between px-4 py-2.5 hover:bg-blue-50/40 transition-colors group">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-[10px] font-mono font-bold text-[#4880FF] bg-blue-50 px-1.5 py-0.5 rounded shrink-0">{member.id}</span>
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-gray-800 leading-tight truncate">{member.name}</div>
                        <div className="text-[11px] text-gray-400 uppercase tracking-wide">{member.role}</div>
                      </div>
                    </div>
                    {added ? (
                      <span className="text-[10px] font-bold text-green-600 flex items-center gap-1 shrink-0">
                        <Check className="w-2.5 h-2.5" strokeWidth={3} /> Added
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAdd(group.dept, member)}
                        className="text-[11px] font-bold text-[#4880FF] hover:text-white hover:bg-[#4880FF] px-2.5 py-1 rounded-full border border-[#4880FF]/30 hover:border-[#4880FF] transition-all shrink-0 opacity-0 group-hover:opacity-100"
                      >
                        + Add
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}
