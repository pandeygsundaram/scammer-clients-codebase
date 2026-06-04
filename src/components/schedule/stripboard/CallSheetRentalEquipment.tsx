"use client";

import { useEffect, useState } from "react";
import { Circle, CircleCheck, Link2, Plus, Search, Settings2, Trash2, X } from "lucide-react";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";

type ManualRentalAgency = {
  id: string;
  initials?: string;
  name: string;
  contact: string;
  phone: string;
  items: { id: string; name: string; qty: string }[];
};

type RentalElementAgency = {
  initials: string;
  name: string;
  contact: string;
  phone: string;
};


const RENTAL_ELEMENT_GROUPS = [
  {
    label: "Camera & Lenses",
    agencies: [
      { initials: "LC", name: "Lumiere Camera Rentals", contact: "Vikram Iyer", phone: "+91 98201 22345" },
      { initials: "AR", name: "Arri Rental India", contact: "Suresh Nair", phone: "+91 98765 43210" },
      { initials: "CM", name: "Cinerent Mumbai", contact: "Anand Shah", phone: "+91 99001 12345" },
    ],
  },
  {
    label: "Lighting & Grip",
    agencies: [
      { initials: "SG", name: "Skyline Grip & Lighting", contact: "Mahesh Pawar", phone: "+91 97400 11220" },
      { initials: "GI", name: "GripMaster India", contact: "Ravi Desai", phone: "+91 98100 55678" },
      { initials: "LR", name: "Lumex Rentals", contact: "Priya Menon", phone: "+91 93456 78901" },
    ],
  },
  {
    label: "Sound",
    agencies: [
      { initials: "SP", name: "SoundGear Pro", contact: "Arun Pillai", phone: "+91 90000 34567" },
      { initials: "B&", name: "Boom & Beyond", contact: "Kiran Joshi", phone: "+91 91234 56789" },
    ],
  },
  {
    label: "Transport & Vehicles",
    agencies: [
      { initials: "FI", name: "FilmFleet India", contact: "Deepak Rao", phone: "+91 98888 12345" },
      { initials: "A", name: "ArtistWheels", contact: "Neha Kulkarni", phone: "+91 97777 98765" },
    ],
  },
  {
    label: "Art & Props",
    agencies: [
      { initials: "PM", name: "PropHouse Mumbai", contact: "Sanjay Gupta", phone: "+91 96543 21098" },
      { initials: "SC", name: "SetDecor Co.", contact: "Meera Singh", phone: "+91 95432 10987" },
    ],
  },
];

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "—";
}


interface ManualRentalAgencyCardProps {
  agency: ManualRentalAgency;
  onUpdateAgency: (id: string, field: keyof Omit<ManualRentalAgency, "id" | "items">, value: string) => void;
  onRemoveAgency: (id: string) => void;
  onAddItem: (agencyId: string) => void;
  onUpdateItem: (agencyId: string, itemId: string, field: "name" | "qty", value: string) => void;
  onRemoveItem: (agencyId: string, itemId: string) => void;
}

function ManualRentalAgencyCard({ agency, onUpdateAgency, onRemoveAgency, onAddItem, onUpdateItem, onRemoveItem }: ManualRentalAgencyCardProps) {
  return (
    <div className="border border-gray-200 rounded-xl bg-white overflow-hidden group/card">
      <div className="flex items-start gap-3 px-4 pt-4 pb-3 border-b border-gray-100">
        <div className="w-11 h-11 rounded-xl bg-gray-900 text-white flex items-center justify-center text-[13px] font-black shrink-0 select-none">
          {agency.initials ?? (initials(agency.name) === "—" ? "?" : initials(agency.name))}
        </div>
        <div className="flex-1 min-w-0">
          <input
            placeholder="Agency Name"
            value={agency.name}
            onChange={(e) => onUpdateAgency(agency.id, "name", e.target.value)}
            className="w-full text-[15px] font-black text-gray-900 bg-transparent outline-none focus:bg-blue-50 rounded px-1 -ml-1 leading-tight"
          />
          <div className="flex items-center gap-1 mt-0.5">
            <input
              placeholder="Contact name"
              value={agency.contact}
              onChange={(e) => onUpdateAgency(agency.id, "contact", e.target.value)}
              className="text-[12px] text-gray-500 bg-transparent outline-none focus:bg-blue-50 rounded px-1 -ml-1 w-28"
            />
            <span className="text-gray-300 text-[11px]">·</span>
            <input
              placeholder="+91 00000 00000"
              value={agency.phone}
              onChange={(e) => onUpdateAgency(agency.id, "phone", e.target.value)}
              className="text-[12px] text-gray-500 bg-transparent outline-none focus:bg-blue-50 rounded px-1 flex-1 min-w-0"
            />
          </div>
        </div>
        <button
          type="button"
          onClick={() => onRemoveAgency(agency.id)}
          className="p-1 rounded text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover/card:opacity-100 transition-all shrink-0"
        >
          <Trash2 className="w-[13px] h-[13px]" />
        </button>
      </div>
      <div className="px-4 py-2 space-y-0.5">
        {agency.items.map((item) => (
          <div key={item.id} className="flex items-center gap-2 py-1.5 group/item border-b border-gray-50 last:border-0">
            <input
              placeholder="Equipment name..."
              value={item.name}
              onChange={(e) => onUpdateItem(agency.id, item.id, "name", e.target.value)}
              className="flex-1 min-w-0 text-[13px] font-semibold text-gray-800 bg-transparent outline-none focus:bg-blue-50 rounded px-1 -ml-1"
            />
            <span className="text-gray-300 text-[11px] shrink-0">×</span>
            <input
              value={item.qty}
              onChange={(e) => onUpdateItem(agency.id, item.id, "qty", e.target.value)}
              className="w-8 text-center text-[13px] font-black text-gray-900 bg-transparent outline-none focus:bg-blue-50 rounded"
            />
            <button
              type="button"
              onClick={() => onRemoveItem(agency.id, item.id)}
              className="p-0.5 rounded text-gray-300 hover:text-red-400 opacity-0 group-hover/item:opacity-100 transition-all shrink-0"
            >
              <X className="w-[11px] h-[11px]" strokeWidth={3} />
            </button>
          </div>
        ))}
      </div>
      <div className="px-4 py-2.5 border-t border-gray-100 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onAddItem(agency.id)}
          className="text-[11px] font-bold text-[#4880FF] hover:text-blue-700 flex items-center gap-1 transition-colors"
        >
          <Plus className="w-[11px] h-[11px]" strokeWidth={3} /> Add Item
        </button>
        <div className="flex items-center gap-1.5 flex-wrap justify-end" />
      </div>
    </div>
  );
}

interface RentalElementPickerProps {
  search: string;
  addedRentalAgencies: Record<string, boolean>;
  onSearchChange: (value: string) => void;
  onClose: () => void;
  onAddAgency: (agency: RentalElementAgency) => void;
  onRemoveAgency: (agency: RentalElementAgency) => void;
}

function AgencyAvatar({ initials }: { initials: string }) {
  return (
    <div
      className="flex items-center justify-center rounded-full border-2 border-white bg-[#E5E7EB] overflow-hidden shrink-0"
      style={{ width: 40, height: 40, boxShadow: "0 1px 2px rgba(0,0,0,0.05)" }}
    >
      <span style={{ fontSize: 16, fontWeight: 700, color: "#4B5563" }}>{initials}</span>
    </div>
  );
}

function RentalAddedRow({ agency, agencyId, onRemove }: { agency: RentalElementAgency; agencyId: string; onRemove: (a: RentalElementAgency) => void }) {
  return (
    <div
      className="shrink-0 flex flex-row items-center justify-between rounded-xl border-2 border-[#E5E7EB]"
      style={{ height: "68px", padding: "12px 16px" }}
    >
      {/* Left group */}
      <div className="flex flex-row items-center">
        {/* Dark ID badge */}
        <div
          className="flex items-center justify-center rounded bg-[#111827] shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
          style={{ width: "56px", height: "20px", padding: "4px 0px 5px" }}
        >
          <span className="font-[Inter] text-center text-white" style={{ fontSize: "10px", fontWeight: 900, lineHeight: "15px" }}>
            {agencyId}
          </span>
        </div>
        {/* Chain link connector */}
        <div style={{ paddingLeft: "16px" }}>
          <Link2 style={{ width: "15px", height: "15px", color: "#9CA3AF" }} />
        </div>
        {/* Avatar */}
        <div style={{ paddingLeft: "16px" }}>
          <AgencyAvatar initials={agency.initials} />
        </div>
        {/* Name + contact */}
        <div className="flex flex-col" style={{ paddingLeft: "16px" }}>
          <span className="font-[Inter] text-[#111827]" style={{ fontSize: "14px", fontWeight: 700, lineHeight: "20px" }}>
            {agency.name}
          </span>
          <span className="font-[Inter] uppercase text-[#2E72D2]" style={{ fontSize: "10px", fontWeight: 700, lineHeight: "15px", letterSpacing: "0.5px" }}>
            {agency.contact}
          </span>
        </div>
      </div>
      {/* Right group */}
      <div className="flex flex-row items-center" style={{ width: "141.72px", height: "19px", gap: "4px" }}>
        <div style={{ width: "79.72px", height: "19px", paddingRight: "8px" }}>
          <div className="flex items-center rounded-[4px] bg-[#F0FDF4]" style={{ width: "71.72px", height: "19px", padding: "2px 8px" }}>
            <span className="font-[Inter] uppercase text-[#16A34A]" style={{ fontSize: "10px", fontWeight: 900, lineHeight: "15px", letterSpacing: "0.5px" }}>
              SELECTED
            </span>
          </div>
        </div>
        <div className="flex items-center" style={{ width: "28.67px", height: "16.67px", paddingLeft: "12px" }}>
          <button type="button" title="Deselect" className="flex items-center hover:opacity-80 transition-opacity" onClick={() => onRemove(agency)}>
            <CircleCheck style={{ width: "16.67px", height: "16.67px", color: "#2E72D2" }} />
          </button>
        </div>
        <div className="flex items-center" style={{ width: "25.33px", height: "15px", paddingLeft: "12px" }}>
          <button type="button" title="Remove" className="flex items-center hover:opacity-80 transition-opacity" onClick={() => onRemove(agency)}>
            <Trash2 style={{ width: "13.33px", height: "15px", color: "#EF4444" }} />
          </button>
        </div>
      </div>
    </div>
  );
}

function RentalAvailableRow({ agency, agencyId, onAdd }: { agency: RentalElementAgency; agencyId: string; onAdd: (a: RentalElementAgency) => void }) {
  return (
    <div
      className="shrink-0 flex flex-row items-center justify-between rounded-xl hover:bg-[#F9FAFB] transition-colors cursor-pointer"
      style={{ height: "56px", padding: "8px 16px" }}
      onClick={() => onAdd(agency)}
    >
      {/* Left group */}
      <div className="flex flex-row items-center">
        {/* Light ID badge */}
        <div
          className="flex items-center justify-center rounded bg-[#F3F4F6] border border-[#E5E7EB] shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
          style={{ width: "56px", height: "24px", padding: "3px 0px 4px" }}
        >
          <span className="font-[Inter] text-center text-[#111827]" style={{ fontSize: "10px", fontWeight: 700, lineHeight: "15px" }}>
            {agencyId}
          </span>
        </div>
        {/* Chain link connector */}
        <div style={{ paddingLeft: "16px" }}>
          <Link2 style={{ width: "15px", height: "15px", color: "#D1D5DB" }} />
        </div>
        {/* Avatar */}
        <div style={{ paddingLeft: "16px" }}>
          <AgencyAvatar initials={agency.initials} />
        </div>
        {/* Name + contact */}
        <div className="flex flex-col" style={{ paddingLeft: "16px" }}>
          <span className="font-[Inter] text-[#111827]" style={{ fontSize: "14px", fontWeight: 700, lineHeight: "20px" }}>
            {agency.name}
          </span>
          <span className="font-[Inter] uppercase text-[#9CA3AF]" style={{ fontSize: "10px", fontWeight: 700, lineHeight: "15px", letterSpacing: "0.5px" }}>
            {agency.contact}
          </span>
        </div>
      </div>
      {/* Right group */}
      <div className="flex flex-row items-center" onClick={(e) => e.stopPropagation()}>
        <button type="button" title="Add" className="flex items-center hover:opacity-70 transition-opacity" onClick={(e) => { e.stopPropagation(); onAdd(agency); }}>
          <Circle style={{ width: "16.67px", height: "16.67px", color: "#D1D5DB" }} />
        </button>
        <div style={{ paddingLeft: "12px" }}>
          <button type="button" title="Remove" className="flex items-center hover:opacity-70 transition-opacity" onClick={(e) => e.stopPropagation()}>
            <Trash2 style={{ width: "13.33px", height: "15px", color: "#D1D5DB" }} />
          </button>
        </div>
      </div>
    </div>
  );
}

function RentalElementPicker({ search, addedRentalAgencies, onSearchChange, onClose, onAddAgency, onRemoveAgency }: RentalElementPickerProps) {
  const allAgencies = RENTAL_ELEMENT_GROUPS.flatMap((g) => g.agencies);
  const filtered = allAgencies.filter((a) =>
    `${a.name} ${a.contact} ${a.phone}`.toLowerCase().includes(search.toLowerCase())
  );
  const sorted = [...filtered].sort((a, b) => {
    const aAdded = Boolean(addedRentalAgencies[a.name]);
    const bAdded = Boolean(addedRentalAgencies[b.name]);
    return aAdded === bAdded ? 0 : aAdded ? -1 : 1;
  });

  return (
    <div
      className="flex flex-col items-center bg-white border border-[#F3F4F6] rounded-2xl overflow-hidden shadow-[0_20px_40px_-8px_rgba(0,0,0,0.15),0_8px_16px_-4px_rgba(0,0,0,0.08)] mb-4"
      style={{ width: "518px", paddingTop: "16px", paddingRight: "8px", paddingBottom: "8px", paddingLeft: "8px", gap: "12px" }}
    >
      {/* Close row */}
      <div className="flex items-center justify-between w-full px-2 -mt-2 mb-1">
        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Rental Agencies</span>
        <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Search */}
      <div className="relative shrink-0" style={{ width: "484px" }}>
        <Search
          className="absolute text-[#9CA3AF] pointer-events-none"
          style={{ width: "13.5px", height: "13.5px", left: "14.25px", top: "14.25px" }}
        />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search rental agencies..."
          className="w-full bg-[#F3F4F6] border border-[#F3F4F6] rounded-xl outline-none font-[Inter] text-sm text-[#111827] placeholder:text-[#9CA3AF]"
          style={{ height: "42px", paddingTop: "11px", paddingBottom: "12px", paddingLeft: "40px", paddingRight: "16px" }}
        />
      </div>

      {/* List */}
      <div className="flex flex-col overflow-y-auto" style={{ width: "500px", maxHeight: "248px", gap: "4px" }}>
        {sorted.length === 0 ? (
          <div className="py-8 text-center text-sm text-[#9CA3AF]">No agencies found</div>
        ) : (
          sorted.map((agency, i) => {
            const agencyId = `AGY${String(i + 1).padStart(2, "0")}`;
            return Boolean(addedRentalAgencies[agency.name]) ? (
              <RentalAddedRow key={agency.name} agency={agency} agencyId={agencyId} onRemove={onRemoveAgency} />
            ) : (
              <RentalAvailableRow key={agency.name} agency={agency} agencyId={agencyId} onAdd={onAddAgency} />
            );
          })
        )}
      </div>
    </div>
  );
}

/* ── Add Agency picker (simple: avatar + name, no badge/connector) ── */

function RentalSimpleAddedRow({ agency, onRemove }: { agency: RentalElementAgency; onRemove: (a: RentalElementAgency) => void }) {
  return (
    <div
      className="shrink-0 flex flex-row items-center justify-between rounded-xl border-2 border-[#E5E7EB]"
      style={{ height: "68px", padding: "12px 16px" }}
    >
      <div className="flex flex-row items-center">
        <div style={{ paddingLeft: "16px" }}>
          <AgencyAvatar initials={agency.initials} />
        </div>
        <div className="flex flex-col" style={{ paddingLeft: "16px" }}>
          <span className="font-[Inter] text-[#111827]" style={{ fontSize: "14px", fontWeight: 700, lineHeight: "20px" }}>
            {agency.name}
          </span>
          <span className="font-[Inter] uppercase text-[#2E72D2]" style={{ fontSize: "10px", fontWeight: 700, lineHeight: "15px", letterSpacing: "0.5px" }}>
            {agency.contact}
          </span>
        </div>
      </div>
      <div className="flex flex-row items-center" style={{ width: "141.72px", height: "19px", gap: "4px" }}>
        <div style={{ width: "79.72px", height: "19px", paddingRight: "8px" }}>
          <div className="flex items-center rounded-[4px] bg-[#F0FDF4]" style={{ width: "71.72px", height: "19px", padding: "2px 8px" }}>
            <span className="font-[Inter] uppercase text-[#16A34A]" style={{ fontSize: "10px", fontWeight: 900, lineHeight: "15px", letterSpacing: "0.5px" }}>
              SELECTED
            </span>
          </div>
        </div>
        <div className="flex items-center" style={{ width: "28.67px", height: "16.67px", paddingLeft: "12px" }}>
          <button type="button" className="flex items-center hover:opacity-80 transition-opacity" onClick={() => onRemove(agency)}>
            <CircleCheck style={{ width: "16.67px", height: "16.67px", color: "#2E72D2" }} />
          </button>
        </div>
        <div className="flex items-center" style={{ width: "25.33px", height: "15px", paddingLeft: "12px" }}>
          <button type="button" className="flex items-center hover:opacity-80 transition-opacity" onClick={() => onRemove(agency)}>
            <Trash2 style={{ width: "13.33px", height: "15px", color: "#EF4444" }} />
          </button>
        </div>
      </div>
    </div>
  );
}

function RentalSimpleAvailableRow({ agency, onAdd }: { agency: RentalElementAgency; onAdd: (a: RentalElementAgency) => void }) {
  return (
    <div
      className="shrink-0 flex flex-row items-center justify-between rounded-xl hover:bg-[#F9FAFB] transition-colors cursor-pointer"
      style={{ height: "56px", padding: "8px 16px" }}
      onClick={() => onAdd(agency)}
    >
      <div className="flex flex-row items-center">
        <div style={{ paddingLeft: "16px" }}>
          <AgencyAvatar initials={agency.initials} />
        </div>
        <div className="flex flex-col" style={{ paddingLeft: "16px" }}>
          <span className="font-[Inter] text-[#111827]" style={{ fontSize: "14px", fontWeight: 700, lineHeight: "20px" }}>
            {agency.name}
          </span>
          <span className="font-[Inter] uppercase text-[#9CA3AF]" style={{ fontSize: "10px", fontWeight: 700, lineHeight: "15px", letterSpacing: "0.5px" }}>
            {agency.contact}
          </span>
        </div>
      </div>
      <div className="flex flex-row items-center" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="flex items-center hover:opacity-70 transition-opacity" onClick={(e) => { e.stopPropagation(); onAdd(agency); }}>
          <Circle style={{ width: "16.67px", height: "16.67px", color: "#D1D5DB" }} />
        </button>
        <div style={{ paddingLeft: "12px" }}>
          <button type="button" className="flex items-center hover:opacity-70 transition-opacity" onClick={(e) => e.stopPropagation()}>
            <Trash2 style={{ width: "13.33px", height: "15px", color: "#D1D5DB" }} />
          </button>
        </div>
      </div>
    </div>
  );
}

interface RentalAddAgencyPickerProps {
  search: string;
  addedRentalAgencies: Record<string, boolean>;
  onSearchChange: (v: string) => void;
  onClose: () => void;
  onAddAgency: (a: RentalElementAgency) => void;
  onRemoveAgency: (a: RentalElementAgency) => void;
}

function RentalAddAgencyPicker({ search, addedRentalAgencies, onSearchChange, onClose, onAddAgency, onRemoveAgency }: RentalAddAgencyPickerProps) {
  const allAgencies = RENTAL_ELEMENT_GROUPS.flatMap((g) => g.agencies);
  const filtered = allAgencies.filter((a) =>
    `${a.name} ${a.contact} ${a.phone}`.toLowerCase().includes(search.toLowerCase())
  );
  const sorted = [...filtered].sort((a, b) => {
    const aAdded = Boolean(addedRentalAgencies[a.name]);
    const bAdded = Boolean(addedRentalAgencies[b.name]);
    return aAdded === bAdded ? 0 : aAdded ? -1 : 1;
  });

  return (
    <div
      className="flex flex-col items-center bg-white border border-[#F3F4F6] rounded-2xl overflow-hidden shadow-[0_20px_40px_-8px_rgba(0,0,0,0.15),0_8px_16px_-4px_rgba(0,0,0,0.08)] mb-4"
      style={{ width: "518px", paddingTop: "16px", paddingRight: "8px", paddingBottom: "8px", paddingLeft: "8px", gap: "12px" }}
    >
      <div className="flex items-center justify-between w-full px-2 -mt-2 mb-1">
        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Add Agency</span>
        <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="relative shrink-0" style={{ width: "484px" }}>
        <Search className="absolute text-[#9CA3AF] pointer-events-none" style={{ width: "13.5px", height: "13.5px", left: "14.25px", top: "14.25px" }} />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search agencies..."
          className="w-full bg-[#F3F4F6] border border-[#F3F4F6] rounded-xl outline-none font-[Inter] text-sm text-[#111827] placeholder:text-[#9CA3AF]"
          style={{ height: "42px", paddingTop: "11px", paddingBottom: "12px", paddingLeft: "40px", paddingRight: "16px" }}
        />
      </div>
      <div className="flex flex-col overflow-y-auto" style={{ width: "500px", maxHeight: "248px", gap: "4px" }}>
        {sorted.length === 0 ? (
          <div className="py-8 text-center text-sm text-[#9CA3AF]">No agencies found</div>
        ) : (
          sorted.map((agency) =>
            Boolean(addedRentalAgencies[agency.name]) ? (
              <RentalSimpleAddedRow key={agency.name} agency={agency} onRemove={onRemoveAgency} />
            ) : (
              <RentalSimpleAvailableRow key={agency.name} agency={agency} onAdd={onAddAgency} />
            )
          )
        )}
      </div>
    </div>
  );
}

export default function CallSheetRentalEquipment({ dayId }: { dayId: string }) {
  const movieId = useSelectedMovieId();
  const [rentalElementOpen, setRentalElementOpen] = useState(false);
  const [rentalElementSearch, setRentalElementSearch] = useState("");
  const [rentalAddAgencyOpen, setRentalAddAgencyOpen] = useState(false);
  const [rentalAddAgencySearch, setRentalAddAgencySearch] = useState("");
  const [rentalManagerOpen, setRentalManagerOpen] = useState(false);

  const [addedRentalAgencies, setAddedRentalAgencies] = useState<Record<string, boolean>>({});
  const [manualRentalAgencies, setManualRentalAgencies] = useState<ManualRentalAgency[]>([]);
  const [storageMounted, setStorageMounted] = useState(false);

  const storageKey = movieId && dayId ? `rental-equipment-${movieId}-${dayId}` : null;

  // Hydrate from localStorage — re-runs when movie or day changes
  useEffect(() => {
    setStorageMounted(false);
    if (!storageKey) return;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        setAddedRentalAgencies(parsed.addedRentalAgencies ?? {});
        setManualRentalAgencies(parsed.manualRentalAgencies ?? []);
      } else {
        setAddedRentalAgencies({});
        setManualRentalAgencies([]);
      }
    } catch {}
    setStorageMounted(true);
  }, [storageKey]);

  // Persist on change — only after initial hydration
  useEffect(() => {
    if (!storageMounted || !storageKey) return;
    localStorage.setItem(storageKey, JSON.stringify({ addedRentalAgencies, manualRentalAgencies }));
  }, [addedRentalAgencies, manualRentalAgencies, storageMounted, storageKey]);

  const rentalItemCount = manualRentalAgencies.reduce(
    (total, agency) => total + agency.items.length,
    0
  );

  function addManualRentalAgency(prefill?: RentalElementAgency) {
    const id = Date.now().toString();
    setManualRentalAgencies((agencies) => [
      ...agencies,
      {
        id,
        initials: prefill?.initials,
        name: prefill?.name ?? "",
        contact: prefill?.contact ?? "",
        phone: prefill?.phone ?? "",
        items: [{ id: `${id}-item`, name: "", qty: "1" }],
      },
    ]);
  }

  function addRentalElementAgency(agency: RentalElementAgency) {
    setAddedRentalAgencies((agenciesByName) => ({ ...agenciesByName, [agency.name]: true }));
    setManualRentalAgencies((agencies) => {
      if (agencies.some((manualAgency) => manualAgency.name === agency.name)) return agencies;
      const id = `${agency.name}-${Date.now()}`;
      return [
        ...agencies,
        {
          id,
          initials: agency.initials,
          name: agency.name,
          contact: agency.contact,
          phone: agency.phone,
          items: [{ id: `${id}-item`, name: "", qty: "1" }],
        },
      ];
    });
  }

  function removeRentalElementAgency(agency: RentalElementAgency) {
    setAddedRentalAgencies((prev) => {
      const next = { ...prev };
      delete next[agency.name];
      return next;
    });
    setManualRentalAgencies((agencies) => agencies.filter((a) => a.name !== agency.name));
  }

  function updateManualRentalAgency(id: string, field: keyof Omit<ManualRentalAgency, "id" | "items">, value: string) {
    setManualRentalAgencies((agencies) => agencies.map((agency) => agency.id === id ? { ...agency, [field]: value } : agency));
  }

  function removeManualRentalAgency(id: string) {
    setManualRentalAgencies((agencies) => agencies.filter((agency) => agency.id !== id));
  }

  function addManualRentalItem(agencyId: string) {
    setManualRentalAgencies((agencies) => agencies.map((agency) => agency.id === agencyId ? {
      ...agency,
      items: [...agency.items, { id: `${agencyId}-${Date.now()}`, name: "", qty: "1" }],
    } : agency));
  }

  function updateManualRentalItem(agencyId: string, itemId: string, field: "name" | "qty", value: string) {
    setManualRentalAgencies((agencies) => agencies.map((agency) => agency.id === agencyId ? {
      ...agency,
      items: agency.items.map((item) => item.id === itemId ? { ...item, [field]: value } : item),
    } : agency));
  }

  function removeManualRentalItem(agencyId: string, itemId: string) {
    setManualRentalAgencies((agencies) => agencies.map((agency) => agency.id === agencyId ? {
      ...agency,
      items: agency.items.filter((item) => item.id !== itemId),
    } : agency));
  }

  return (
    <div className="mb-8">
      <div className="flex items-end justify-between mb-2 pb-1 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-black uppercase tracking-widest text-gray-900">Rentals & Equipment</h3>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            {manualRentalAgencies.length} Vendors • {rentalItemCount} Items
          </span>
        </div>
        <button
          type="button"
          onClick={() => setRentalManagerOpen((open) => !open)}
          className="text-[13px] font-bold uppercase tracking-wider flex items-center gap-1 text-[rgb(72,128,255)] hover:text-gray-900 transition-colors"
        >
          <Settings2 className="w-3 h-3" /> Manage Vendors
        </button>
      </div>

      {rentalManagerOpen && (
        <div className="mb-4 border border-gray-200 rounded-xl bg-white p-3">
          <div className="flex items-center justify-between mb-3 pb-2 border-b border-gray-100">
            <span className="text-[11px] font-black uppercase tracking-widest text-gray-500">Vendor Management</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => { setRentalElementOpen((open) => !open); setRentalAddAgencyOpen(false); }}
                className="text-[14px] font-bold uppercase tracking-wider flex items-center gap-1 text-[rgb(72,128,255)] hover:text-gray-900 transition-colors"
              >
                <Search className="w-3 h-3" /> Add From Element
              </button>
              <button
                type="button"
                onClick={() => { setRentalAddAgencyOpen((open) => !open); setRentalElementOpen(false); }}
                className="text-[14px] font-bold uppercase tracking-wider flex items-center gap-1 text-[rgb(72,128,255)] hover:text-gray-900 transition-colors"
              >
                <Plus className="w-3 h-3" /> Add Agency
              </button>
            </div>
          </div>

          {rentalElementOpen && (
            <RentalElementPicker
              search={rentalElementSearch}
              addedRentalAgencies={addedRentalAgencies}
              onSearchChange={setRentalElementSearch}
              onClose={() => setRentalElementOpen(false)}
              onAddAgency={addRentalElementAgency}
              onRemoveAgency={removeRentalElementAgency}
            />
          )}

          {rentalAddAgencyOpen && (
            <RentalAddAgencyPicker
              search={rentalAddAgencySearch}
              addedRentalAgencies={addedRentalAgencies}
              onSearchChange={setRentalAddAgencySearch}
              onClose={() => setRentalAddAgencyOpen(false)}
              onAddAgency={addRentalElementAgency}
              onRemoveAgency={removeRentalElementAgency}
            />
          )}

        </div>
      )}

      {manualRentalAgencies.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {manualRentalAgencies.map((agency) => (
            <ManualRentalAgencyCard
              key={agency.id}
              agency={agency}
              onUpdateAgency={updateManualRentalAgency}
              onRemoveAgency={removeManualRentalAgency}
              onAddItem={addManualRentalItem}
              onUpdateItem={updateManualRentalItem}
              onRemoveItem={removeManualRentalItem}
            />
          ))}
        </div>
      ) : (
        <div style={{ paddingTop: "8px" }}>
          <div
            className="flex items-center justify-center"
            style={{
              width: "752px",
              height: "82px",
              background: "rgba(249, 250, 251, 0.4)",
              border: "1px dashed #D1D5DC",
              borderRadius: "14px",
              padding: "32px 0px",
            }}
          >
            <span
              style={{
                fontFamily: "Poppins, sans-serif",
                fontStyle: "italic",
                fontWeight: 400,
                fontSize: "12px",
                lineHeight: "16px",
                textAlign: "center",
                color: "#99A1AF",
              }}
            >
              No rental agencies added — use &ldquo;Add From Element&rdquo;
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
