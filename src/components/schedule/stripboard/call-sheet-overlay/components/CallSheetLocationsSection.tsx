"use client";

import CallSheetLocationSection from "@/components/schedule/stripboard/CallSheetLocationSection";
import type { LocationDraft } from "@/components/schedule/stripboard/AddLocationDialog";

interface Props {
  locations: any[];
  location: string;
  locationDetail: string;
  locationLink: string;
  onAddAddress: () => void;
  onEditFallbackAddress: (draft: LocationDraft) => void;
  onResetFallbackAddress: () => void;
  onEditLocation: (location: any) => void;
  onDeleteLocation: (location: any) => void;
}

export default function CallSheetLocationsSection({
  locations,
  location,
  locationDetail,
  locationLink,
  onAddAddress,
  onEditFallbackAddress,
  onResetFallbackAddress,
  onEditLocation,
  onDeleteLocation,
}: Props) {
  if (locations.length === 0) {
    return (
      <CallSheetLocationSection
        location={location}
        locationDetail={locationDetail}
        locationLink={locationLink}
        onAddAddress={onAddAddress}
        onEditAddress={onEditFallbackAddress}
        onResetAddress={onResetFallbackAddress}
      />
    );
  }

  return (
    <div className="flex flex-col">
      {locations.map((item, index) => {
        const id = String(item.id ?? "");
        const name = item.name || item.set_name || "";
        const detail = [
          item.address,
          [item.city, item.state, item.pincode].filter(Boolean).join(", "),
        ]
          .filter(Boolean)
          .join("\n");

        return (
          <CallSheetLocationSection
            key={id}
            location={name}
            showHeader={index === 0}
            locationDetail={detail}
            locationLink={item.google_map_url ?? ""}
            onAddAddress={onAddAddress}
            onEditAddress={() => onEditLocation(item)}
            onResetAddress={() => onDeleteLocation(item)}
          />
        );
      })}
    </div>
  );
}
