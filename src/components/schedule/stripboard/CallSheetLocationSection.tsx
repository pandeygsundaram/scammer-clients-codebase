"use client";

import { MapPin, Pencil, Plus, Sun, Trash2 } from "lucide-react";
import type { LocationDraft } from "@/components/schedule/stripboard/AddLocationDialog";

interface CallSheetLocationSectionProps {
  location: string;
  locationDetail: string;
  locationLink?: string;
  showAtmospherics?: boolean;
  showHeader?: boolean;
  onAddAddress: () => void;
  onEditAddress: (draft: LocationDraft) => void;
  onResetAddress: () => void;
}

export default function CallSheetLocationSection({
  location,
  locationDetail,
  locationLink,
  showAtmospherics = true,
  showHeader = true,
  onAddAddress,
  onEditAddress,
  onResetAddress,
}: CallSheetLocationSectionProps) {
  const [areaLine = "", cityStateLine = ""] = locationDetail.split("\n");

  return (
    <div className="grid grid-cols-2 gap-8 pt-4">
      <div className="group/location">
        {showHeader ? (
          <div className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 border-b border-gray-200 pb-1 flex items-center justify-between">
            <span>Location</span>
            <button
              type="button"
              onClick={onAddAddress}
              className="flex items-center gap-1 leading-[13.5px] tracking-[1px] text-[9px] font-bold text-[#155DFC] hover:text-blue-800 border border-[#8EC5FF] hover:border-blue-500 rounded px-1.5 py-0.5 transition-colors"
            >
              <Plus className="w-[9px] h-[9px]" /> Add Address
            </button>
          </div>
        ) : (
          <div className="border-t border-gray-200 mb-3" />
        )}
        <div className="flex items-start gap-3">
          <MapPin className="w-4 h-4 text-gray-400 flex-shrink-0 mt" />
          <div className="flex-1 min-w-0">
            <p
              className="text-[16px] font-bold leading-[20px] text-[#101828]"
              style={{ fontFamily: "Inter, sans-serif" }}
            >
              {location}
            </p>
            {areaLine ? (
              <p
                className="mt-0.5 text-[14px] font-semibold leading-[20px] text-[#364153]"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                {areaLine}
              </p>
            ) : null}
            {cityStateLine ? (
              <p
                className="mt-0.5 text-[0.75rem] font-medium leading-[1rem] text-[#6A7282]"
                style={{ fontFamily: "Inter, sans-serif" }}
              >
                {cityStateLine}
              </p>
            ) : null}
            <a
              href={
                locationLink ||
                `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${location} ${locationDetail}`.trim())}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block mt-2 text-[0.625rem] font-bold uppercase leading-[0.9375rem] tracking-[0.01563rem] text-[#155DFC] hover:underline"
              style={{ fontFamily: "Inter, sans-serif" }}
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
                onEditAddress({ name: location, area, city, state, pincode: "", link: "",set_name: "" });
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
      {showAtmospherics && (
        <div>
          {showHeader && <p className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 border-b border-gray-200 pb-1">Atmospherics</p>}
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <Sun className="w-5 h-5 text-amber-500" />
              <span className="text-base font-bold text-gray-900">N/A</span>
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 justify-end">
                <span className="text-[0.625rem] font-medium uppercase leading-[1.01563rem] text-[#6A7282]" style={{ fontFamily: "Inter, sans-serif" }}>Sunrise</span>
                <span className="text-[0.625rem] font-extrabold uppercase leading-[1.01563rem] text-[#101828]" style={{ fontFamily: "Inter, sans-serif" }}>N/A</span>
              </div>
              <div className="flex items-center gap-2 justify-end">
                <span className="text-[0.625rem] font-medium uppercase leading-[1.01563rem] text-[#6A7282]" style={{ fontFamily: "Inter, sans-serif" }}>Sunset</span>
                <span className="text-[0.625rem] font-extrabold uppercase leading-[1.01563rem] text-[#101828]" style={{ fontFamily: "Inter, sans-serif" }}>N/A</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
