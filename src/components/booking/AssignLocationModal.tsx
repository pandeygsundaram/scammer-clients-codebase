"use client";

import { useEffect, useState } from "react";
import { MapPin, CheckCircle2, Trash2, PlusCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import apiClient from "@/lib/api-client";
import AddLocationDialog, { type LocationDraft } from "@/components/schedule/stripboard/AddLocationDialog";

/** A shoot location - either an existing one (has `id`) or a newly added one. */
export type BookingLocation = {
  id?: string | null;
  name: string;
  area?: string;
  city?: string;
  state?: string;
  pincode?: string;
  link?: string;
};

const EMPTY_LOCATION_DRAFT: LocationDraft = {
  name: "", area: "", city: "", state: "", pincode: "", link: "",
};

export const locationSubtitle = (l: BookingLocation) =>
  [l.city, l.state].filter(Boolean).join(", ").toUpperCase();

interface AssignLocationModalProps {
  isOpen: boolean;
  selected: BookingLocation | null;
  onSave: (location: BookingLocation | null) => void;
  onClose: () => void;
}

/**
 * Dedicated shoot-location picker. Fetches the project's saved locations,
 * lets the producer select one (or add a new one via {@link AddLocationDialog}),
 * and returns the chosen location through `onSave`. Shared by the talent
 * BookingModal and the marketplace cart edit bar.
 */
export default function AssignLocationModal({
  isOpen,
  selected,
  onSave,
  onClose,
}: AssignLocationModalProps) {
  const [locations, setLocations] = useState<BookingLocation[]>([]);
  const [draftLocation, setDraftLocation] = useState<BookingLocation | null>(selected);
  const [isAddLocationOpen, setIsAddLocationOpen] = useState(false);
  const [locationDraft, setLocationDraft] = useState<LocationDraft>(EMPTY_LOCATION_DRAFT);

  useEffect(() => {
    if (!isOpen) return;
    setDraftLocation(selected);
    let mounted = true;
    (async () => {
      try {
        const res: any = await apiClient.get("/api/breakdown/locations/");
        const raw = res?.data?.results ?? res?.results ?? res?.data ?? res;
        const list = Array.isArray(raw) ? raw : [];
        if (!mounted) return;
        setLocations(
          list.map((l: any) => ({
            id: l.id,
            name: l.name || l.set_name || "Location",
            area: l.address ?? "",
            city: l.city ?? "",
            state: l.state ?? "",
            pincode: l.pincode ?? "",
            link: l.google_map_url ?? "",
          }))
        );
      } catch (err) {
        console.error("Failed to fetch locations:", err);
      }
    })();
    return () => {
      mounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleAddLocation = () => {
    if (!locationDraft.name.trim()) return;
    const created: BookingLocation = {
      name: locationDraft.name.trim(),
      area: locationDraft.area.trim(),
      city: locationDraft.city.trim(),
      state: locationDraft.state.trim(),
      pincode: locationDraft.pincode.trim(),
      link: locationDraft.link.trim(),
    };
    setLocations((prev) => [created, ...prev]);
    setDraftLocation(created);
    setLocationDraft(EMPTY_LOCATION_DRAFT);
    setIsAddLocationOpen(false);
  };

  if (!isOpen) return null;

  return (
    <>
      {!isAddLocationOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-[560px] max-h-[85vh] flex flex-col bg-white rounded-2xl shadow-2xl overflow-hidden">
            {/* Header - stays visible */}
            <div className="shrink-0 px-6 pt-6 pb-4 border-b border-zinc-100">
              <div className="flex items-center gap-2 mb-4">
                <MapPin className="w-5 h-5 text-zinc-900" />
                <h2 className="text-xl font-bold text-zinc-900">Assign Location</h2>
              </div>

              <label className="text-[11px] font-bold uppercase tracking-[0.12em] text-zinc-400">
                Shoot Location
              </label>
              <div className="mt-1 flex items-center gap-2 border-b-2 border-[#4880FF] pb-1.5">
                <input
                  readOnly
                  value={draftLocation?.name ?? ""}
                  placeholder="Assign Location..."
                  className="flex-1 text-[15px] italic text-zinc-500 bg-transparent outline-none placeholder:text-zinc-300"
                />
                <MapPin className="w-4 h-4 text-[#4880FF]" />
              </div>
            </div>

            {/* Scrollable list - only this overflows */}
            <div className="flex-1 min-h-0 overflow-y-auto px-6 py-4">
              <div className="rounded-xl border border-zinc-100 divide-y divide-zinc-50">
                {locations.length === 0 ? (
                  <div className="p-4 text-center text-sm text-zinc-400">No saved locations yet.</div>
                ) : (
                  locations.map((loc, i) => {
                    const isSelected = draftLocation
                      ? loc.id
                        ? draftLocation.id === loc.id
                        : !draftLocation.id && draftLocation.name === loc.name
                      : false;
                    return (
                      <div key={loc.id ?? `new-${i}`} className="flex items-center justify-between p-3">
                        <button
                          onClick={() => setDraftLocation(loc)}
                          className="flex items-center gap-3 flex-1 text-left"
                        >
                          <MapPin className="w-5 h-5 text-[#4880FF] shrink-0" />
                          <div className="min-w-0">
                            <div className="text-[15px] font-bold text-zinc-900 truncate">{loc.name}</div>
                            {locationSubtitle(loc) && (
                              <div className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wide truncate">
                                {locationSubtitle(loc)}
                              </div>
                            )}
                          </div>
                        </button>
                        <div className="flex items-center gap-2.5 shrink-0">
                          {isSelected ? (
                            <>
                              <span className="rounded bg-green-50 px-2 py-0.5 text-[10px] font-bold uppercase text-green-600">
                                Selected
                              </span>
                              <CheckCircle2 className="w-5 h-5 text-[#4880FF]" />
                            </>
                          ) : (
                            <button
                              onClick={() => setDraftLocation(loc)}
                              className="w-5 h-5 rounded-full border-2 border-zinc-200 hover:border-[#4880FF]"
                            />
                          )}
                          <button
                            onClick={() => {
                              setLocations((prev) => prev.filter((_, j) => j !== i));
                              if (isSelected) setDraftLocation(null);
                            }}
                            className="text-zinc-300 hover:text-red-500"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Footer - stays visible */}
            <div className="shrink-0 px-6 pt-4 pb-6 border-t border-zinc-100">
              <button
                onClick={() => {
                  setLocationDraft(EMPTY_LOCATION_DRAFT);
                  setIsAddLocationOpen(true);
                }}
                className="flex items-center justify-center gap-2 w-full py-2.5 mb-3 rounded-xl border border-dashed border-[#4880FF]/40 text-[12px] font-bold uppercase tracking-wide text-[#4880FF] hover:bg-blue-50/50"
              >
                <PlusCircle className="w-4 h-4" /> Add New Location
              </button>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={onClose}
                  className="flex-1 h-11 rounded-xl border-zinc-200 text-zinc-600 font-semibold"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => onSave(draftLocation)}
                  className="flex-1 h-11 rounded-xl bg-[#4880FF] hover:bg-[#3D70EF] text-white font-semibold"
                >
                  Save Changes
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add New Location form (reused stripboard dialog) */}
      {isAddLocationOpen && (
        <AddLocationDialog
          draft={locationDraft}
          onDraftChange={setLocationDraft}
          onClose={() => setIsAddLocationOpen(false)}
          onSave={handleAddLocation}
        />
      )}
    </>
  );
}
