"use client";

import { useState } from "react";
import { Aperture, Camera, Check, Lightbulb, Move3D, Plus, Search, Settings2, Trash2, Wrench, X, Zap } from "lucide-react";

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

const RENTAL_VENDORS = [
  {
    initials: "LC",
    name: "Lumiere Camera Rentals",
    contact: "Vikram Iyer",
    phone: "+91 98201 22345",
    items: [
      { name: "ARRI Alexa Mini LF", qty: 1, icon: Camera, iconClass: "bg-blue-50 text-blue-600" },
      { name: "Cooke S4/i 32mm", qty: 1, icon: Aperture, iconClass: "bg-violet-50 text-violet-600" },
      { name: "Zeiss Supreme 50mm", qty: 1, icon: Aperture, iconClass: "bg-violet-50 text-violet-600" },
      { name: "DJI Ronin 4D", qty: 1, icon: Move3D, iconClass: "bg-cyan-50 text-cyan-600" },
    ],
    tags: [
      { label: "Camera 1", icon: Camera, className: "bg-blue-50 text-blue-700" },
      { label: "Lens 2", icon: Aperture, className: "bg-violet-50 text-violet-700" },
      { label: "Stabilizer 1", icon: Move3D, className: "bg-cyan-50 text-cyan-700" },
    ],
  },
  {
    initials: "SG",
    name: "Skyline Grip & Lighting",
    contact: "Mahesh Pawar",
    phone: "+91 97400 11220",
    items: [
      { name: "ARRI SkyPanel S60-C", qty: 4, icon: Lightbulb, iconClass: "bg-amber-50 text-amber-600" },
      { name: "Aputure 600D Pro", qty: 2, icon: Lightbulb, iconClass: "bg-amber-50 text-amber-600" },
      { name: "C-Stand Heavy Duty", qty: 8, icon: Wrench, iconClass: "bg-stone-50 text-stone-600" },
      { name: "62 KVA Silent Genset", qty: 1, icon: Zap, iconClass: "bg-yellow-50 text-yellow-600" },
    ],
    tags: [
      { label: "Lighting 6", icon: Lightbulb, className: "bg-amber-50 text-amber-700" },
      { label: "Grip 8", icon: Wrench, className: "bg-stone-100 text-stone-700" },
      { label: "Generator 1", icon: Zap, className: "bg-yellow-50 text-yellow-700" },
    ],
  },
];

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

function RentalVendorCard({ vendor }: { vendor: (typeof RENTAL_VENDORS)[number] }) {
  return (
    <div className="border border-gray-200 rounded-lg p-3.5 bg-white hover:border-gray-400 transition-colors flex flex-col">
      <div className="flex items-start gap-3 pb-3 border-b border-gray-100">
        <div className="w-10 h-10 rounded-lg bg-gray-900 text-white flex items-center justify-center text-[12px] font-black shrink-0">
          {vendor.initials}
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[13px] font-black text-gray-900 leading-tight truncate">{vendor.name}</div>
          <div className="text-[10px] font-medium text-gray-500 mt-0.5 truncate flex items-center gap-1.5">
            <span>{vendor.contact}</span>
            <span className="text-gray-300">·</span>
            <span className="tabular-nums">{vendor.phone}</span>
          </div>
        </div>
      </div>
      <div className="pt-2.5 flex-1">
        <div className="space-y-1.5">
          {vendor.items.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.name} className="flex items-center gap-2.5">
                <div className={`w-5 h-5 rounded flex items-center justify-center shrink-0 ${item.iconClass}`}>
                  <Icon className="w-[11px] h-[11px]" strokeWidth={2.5} />
                </div>
                <div className="flex-1 min-w-0 text-[12px] font-semibold text-gray-800 truncate">{item.name}</div>
                <div className="text-[11px] font-black text-gray-900 tabular-nums">×{item.qty}</div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="flex flex-wrap gap-1 pt-2.5 mt-2 border-t border-gray-100">
        {vendor.tags.map((tag) => {
          const Icon = tag.icon;
          return (
            <span key={tag.label} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${tag.className}`}>
              <Icon className="w-[9px] h-[9px]" strokeWidth={3} /> {tag.label}
            </span>
          );
        })}
      </div>
    </div>
  );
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
}

function RentalElementPicker({ search, addedRentalAgencies, onSearchChange, onClose, onAddAgency }: RentalElementPickerProps) {
  return (
    <div className="mb-4 border border-gray-200 rounded-xl bg-white shadow-xl overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 bg-gray-50">
        <span className="text-[11px] font-black uppercase tracking-widest text-gray-500">Element — Rental Agencies</span>
        <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
      <div className="px-3 py-2 border-b border-gray-100">
        <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-3 py-1.5">
          <Search className="w-3 h-3 text-gray-400 shrink-0" />
          <input
            placeholder="Search by agency name or type..."
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="flex-1 bg-transparent text-[12px] text-gray-700 placeholder-gray-400 outline-none"
          />
        </div>
      </div>
      <div className="max-h-64 overflow-y-auto divide-y divide-gray-50">
        {RENTAL_ELEMENT_GROUPS.map((group) => {
          const agencies = group.agencies.filter((agency) => {
            const haystack = `${group.label} ${agency.name} ${agency.contact} ${agency.phone}`.toLowerCase();
            return haystack.includes(search.toLowerCase());
          });
          if (agencies.length === 0) return null;
          return (
            <div key={group.label}>
              <div className="px-4 py-1.5 bg-gray-50 text-[9px] font-black uppercase tracking-[0.15em] text-gray-400">{group.label}</div>
              {agencies.map((agency) => {
                const added = Boolean(addedRentalAgencies[agency.name]);
                return (
                  <div key={agency.name} className="flex items-center justify-between px-4 py-2.5 hover:bg-blue-50/40 transition-colors group">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-gray-900 text-white flex items-center justify-center text-[10px] font-black shrink-0">{agency.initials}</div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-semibold text-gray-800 leading-tight truncate">{agency.name}</div>
                        <div className="text-[11px] text-gray-400">{agency.contact} · {agency.phone}</div>
                      </div>
                    </div>
                    {added ? (
                      <span className="text-[10px] font-bold text-green-600 flex items-center gap-1 shrink-0">
                        <Check className="w-2.5 h-2.5" strokeWidth={3} /> Added
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onAddAgency(agency)}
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

export default function CallSheetRentalEquipment() {
  const [rentalElementOpen, setRentalElementOpen] = useState(false);
  const [rentalElementSearch, setRentalElementSearch] = useState("");
  const [rentalManagerOpen, setRentalManagerOpen] = useState(false);
  const [addedRentalAgencies, setAddedRentalAgencies] = useState<Record<string, boolean>>({
    "Lumiere Camera Rentals": true,
  });
  const [manualRentalAgencies, setManualRentalAgencies] = useState<ManualRentalAgency[]>([]);

  const rentalItemCount = RENTAL_VENDORS.reduce(
    (total, vendor) => total + vendor.items.reduce((sum, item) => sum + item.qty, 0),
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
            {RENTAL_VENDORS.length} Vendors • {rentalItemCount} Items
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
                onClick={() => setRentalElementOpen((open) => !open)}
                className="text-[14px] font-bold uppercase tracking-wider flex items-center gap-1 text-[rgb(72,128,255)] hover:text-gray-900 transition-colors"
              >
                <Search className="w-3 h-3" /> Add From Element
              </button>
              <button
                type="button"
                onClick={() => addManualRentalAgency()}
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
            />
          )}

          <div className="grid grid-cols-2 gap-4">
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
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {RENTAL_VENDORS.map((vendor) => (
          <RentalVendorCard key={vendor.name} vendor={vendor} />
        ))}
      </div>
    </div>
  );
}
