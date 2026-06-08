"use client";

import { MapPin, Pencil, Plus, Sun, Trash2 } from "lucide-react";
import type { LocationDraft } from "@/components/schedule/stripboard/AddLocationDialog";

interface CallSheetLocationSectionProps {
  location: string;
  locationDetail: string;
  locationLink?: string;
  onAddAddress: () => void;
  onEditAddress: (draft: LocationDraft) => void;
  onResetAddress: () => void;
}

export default function CallSheetLocationSection({
  location,
  locationDetail,
  locationLink,
  onAddAddress,
  onEditAddress,
  onResetAddress,
}: CallSheetLocationSectionProps) {
  return (
    <div className="grid grid-cols-2 gap-8 mb-10">
      <div className="group/location">
        <div className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 border-b border-gray-200 pb-1 flex items-center justify-between">
          <span>Location</span>
          <button
            type="button"
            onClick={onAddAddress}
            className="flex items-center gap-1 text-[9px] font-bold text-blue-600 hover:text-blue-800 border border-blue-300 hover:border-blue-500 rounded px-1.5 py-0.5 transition-colors"
          >
            <Plus className="w-[9px] h-[9px]" /> Add Address
          </button>
        </div>
        <div className="flex items-start gap-3">
          <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-base font-bold text-gray-900 leading-tight">{location}</p>
            <p className="text-sm font-semibold text-gray-700 mt-0.5 whitespace-pre-line">{locationDetail}</p>
            <a
              href={
                locationLink ||
                `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${location} ${locationDetail}`.trim())}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block text-[10px] font-bold text-blue-600 hover:underline mt-2 uppercase tracking-wide"
            >
              View on Google Maps
            </a>
          </div>
          <div className="flex items-center gap-1 opacity-0 group-hover/location:opacity-100 transition-opacity shrink-0 pt-0.5">
            <button
              type="button"
              onClick={() => {
                const [area = "", cityState = ""] = locationDetail.split("\n");
                const [city = "", state = ""] = cityState.split(",").map((part) => part.trim());
                onEditAddress({ name: location, area, city, state, pincode: "", link: "" });
              }}
              className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-blue-600 transition-colors"
              title="Edit address"
            >
              <Pencil className="w-[11px] h-[11px]" />
            </button>
            <button
              type="button"
              onClick={onResetAddress}
              className="p-1 rounded hover:bg-gray-100 text-gray-400 hover:text-red-500 transition-colors"
              title="Delete address"
            >
              <Trash2 className="w-[11px] h-[11px]" />
            </button>
          </div>
        </div>
      </div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 border-b border-gray-200 pb-1">Atmospherics</p>
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2">
            <Sun className="w-5 h-5 text-amber-500" />
            <span className="text-base font-bold text-gray-900">28°C • Clear</span>
          </div>
          <div className="text-right text-[10px] font-medium text-gray-500 uppercase leading-relaxed">
            <div className="flex items-center gap-2 justify-end">
              <span>Sunrise</span>
              <span className="text-gray-900 font-bold ml-1">06:15 AM</span>
            </div>
            <div className="flex items-center gap-2 justify-end">
              <span>Sunset</span>
              <span className="text-gray-900 font-bold ml-1">07:45 PM</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
