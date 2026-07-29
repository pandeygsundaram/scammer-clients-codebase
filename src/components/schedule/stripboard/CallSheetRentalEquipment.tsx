"use client";

import { useEffect, useRef, useState } from "react";
import { Circle, CircleCheck, Plus, Search, Trash2, Users, X } from "lucide-react";
import toast from "react-hot-toast";
import apiClient from "@/lib/api-client";
import { DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import { useSelectedMovieId } from "@/hooks/useSelectedMovieId";
import { callSheetActionButtonClass, interFontStyle } from "@/components/schedule/stripboard/callSheetUtils";
import DeleteConfirmationDialog from "@/components/schedule/stripboard/call-sheet-overlay/components/DeleteConfirmationDialog";

type ApiAgency = {
  agencyId: string;
  name: string;
  initials: string;
  ownerName?: string;
  city?: string;
  state?: string;
};

type ManualRentalItem = {
  id: string;
  name: string;
  qty: string;
  source?: string;
};

type ManualRentalAgency = {
  id: string;
  agencyId?: string; // set when added from element picker
  source?: string;
  initials?: string;
  name: string;
  ownerName?: string;
  city?: string;
  state?: string;
  items: ManualRentalItem[];
};

function formatOwnerLocation(ownerName?: string, city?: string, state?: string): string {
  const location = [city, state].filter(Boolean).join(", ");
  return [ownerName, location].filter(Boolean).join(" · ");
}

const RENTAL_ITEM_SAVE_DELAY_MS = 2500;

function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function agencyInitials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("") || "—";
}

interface RentalElementPickerProps {
  agencies: ApiAgency[];
  search: string;
  addedIds: Set<string>;
  onSearchChange: (v: string) => void;
  onClose: () => void;
  onAdd: (agency: ApiAgency) => void;
  onRemove: (agency: ApiAgency) => void;
  loading: boolean;
}

function RentalElementPicker({ agencies, search, addedIds, onSearchChange, onClose, onAdd, onRemove, loading }: RentalElementPickerProps) {
  const filtered = agencies.filter((a) => a.name.toLowerCase().includes(search.toLowerCase()));
  const sorted = [...filtered].sort((a, b) => {
    const aAdded = addedIds.has(a.agencyId);
    const bAdded = addedIds.has(b.agencyId);
    return aAdded === bAdded ? 0 : aAdded ? -1 : 1;
  });

  return (
    <div
      className="flex flex-col items-center bg-white border border-[#F3F4F6] rounded-2xl overflow-hidden shadow-[0_20px_40px_-8px_rgba(0,0,0,0.15),0_8px_16px_-4px_rgba(0,0,0,0.08)] mb-4"
      style={{ width: 400, paddingTop: 16, paddingRight: 8, paddingBottom: 8, paddingLeft: 8, gap: 12 }}
    >
      <div className="flex items-center justify-between w-full px-2 -mt-2 mb-1">
        <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">Rental Agencies</span>
        <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-700 transition-colors">
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="relative shrink-0 w-full px-2">
        <Search className="absolute text-[#9CA3AF] pointer-events-none" style={{ width: 13.5, height: 13.5, left: 22, top: 14 }} />
        <input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search rental agencies..."
          className="w-full bg-[#F3F4F6] border border-[#F3F4F6] rounded-xl outline-none text-sm text-[#111827] placeholder:text-[#9CA3AF]"
          style={{ height: 42, paddingTop: 11, paddingBottom: 12, paddingLeft: 40, paddingRight: 16 }}
        />
      </div>

      <div className="flex flex-col overflow-y-auto w-full px-2" style={{ maxHeight: 280, gap: 4 }}>
        {loading ? (
          <div className="py-8 text-center text-sm text-[#9CA3AF]">Loading agencies...</div>
        ) : sorted.length === 0 ? (
          <div className="py-8 text-center text-sm text-[#9CA3AF]">No agencies found</div>
        ) : sorted.map((agency) => {
          const isAdded = addedIds.has(agency.agencyId);
          return (
            <div
              key={agency.agencyId}
              className={`flex items-center justify-between rounded-xl px-3 py-2.5 cursor-pointer transition-colors ${isAdded ? "border-2 border-[#E5E7EB]" : "hover:bg-[#F9FAFB]"}`}
              onClick={() => isAdded ? onRemove(agency) : onAdd(agency)}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gray-900 text-white flex items-center justify-center text-[12px] font-black shrink-0 select-none">
                  {agency.initials}
                </div>
                <span className="text-[13px] font-bold text-[#111827]">{agency.name}</span>
              </div>
              <div className="flex items-center gap-2">
                {isAdded && (
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#16A34A] bg-[#F0FDF4] px-2 py-0.5 rounded">
                    Selected
                  </span>
                )}
                {isAdded
                  ? <CircleCheck className="w-4 h-4 text-blue-500" />
                  : <Circle className="w-4 h-4 text-gray-300" />
                }
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ManualRentalAgencyCard({
  agency,
  onRemove,
  onAddItem,
  onUpdateItem,
  onRemoveItem,
}: {
  agency: ManualRentalAgency;
  onRemove: (id: string) => void;
  onAddItem: (agencyId: string) => void;
  onUpdateItem: (agencyId: string, itemId: string, field: "name" | "qty", value: string) => void;
  onRemoveItem: (agencyId: string, itemId: string) => void;
}) {
  return (
    <div className="border border-gray-200 rounded-xl bg-white overflow-hidden group/card">
      <div className="flex items-start gap-3 px-4 pt-4 pb-3 border-b border-gray-100">
        <div className="w-11 h-11 rounded-xl bg-gray-900 text-white flex items-center justify-center text-[13px] font-black shrink-0 select-none">
          {agency.initials ?? agencyInitials(agency.name)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[15px] font-black text-gray-900 leading-tight">{agency.name || "Unnamed Agency"}</p>
          {formatOwnerLocation(agency.ownerName, agency.city, agency.state) && (
            <p className="text-[13px] text-gray-500 font-medium mt-0.5">
              {formatOwnerLocation(agency.ownerName, agency.city, agency.state)}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => onRemove(agency.id)}
          className="p-1 rounded text-gray-300 hover:text-red-500 hover:bg-red-50 opacity-0 group-hover/card:opacity-100 transition-all shrink-0"
        >
          <Trash2 className="w-[13px] h-[13px]" />
        </button>
      </div>
      <div className="px-4 py-2 space-y-0.5">
        {agency.items.length === 0 && (
          <p className="py-1.5 text-[12px] italic text-gray-400">No equipment added yet</p>
        )}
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
      <div className="px-4 py-2.5 border-t border-gray-100">
        <button
          type="button"
          onClick={() => onAddItem(agency.id)}
          className="text-[11px] font-bold text-[#4880FF] hover:text-blue-700 flex items-center gap-1 transition-colors"
        >
          <Plus className="w-[11px] h-[11px]" strokeWidth={3} /> Add Item
        </button>
      </div>
    </div>
  );
}

export default function CallSheetRentalEquipment({
  dayId,
  callSheetId,
  serverRentals = [],
  onRentalsChanged,
}: {
  dayId: string;
  callSheetId?: string;
  serverRentals?: any[];
  onRentalsChanged?: () => void;
}) {
  const movieId = useSelectedMovieId();
  const [rentalElementOpen, setRentalElementOpen] = useState(false);
  const [rentalElementSearch, setRentalElementSearch] = useState("");
  const [apiAgencies, setApiAgencies] = useState<ApiAgency[]>([]);
  const [agenciesLoading, setAgenciesLoading] = useState(false);
  const [agenciesLoaded, setAgenciesLoaded] = useState(false);

  const [addedAgencyIds, setAddedAgencyIds] = useState<Set<string>>(new Set());
  const [manualRentalAgencies, setManualRentalAgencies] = useState<ManualRentalAgency[]>([]);
  const [pendingDeleteAgency, setPendingDeleteAgency] =
    useState<ManualRentalAgency | null>(null);
  const [deletingAgency, setDeletingAgency] = useState(false);
  const [storageMounted, setStorageMounted] = useState(false);
  const [seededFromServer, setSeededFromServer] = useState(false);
  const rentalPatchDebounceMap = useRef<Record<string, ReturnType<typeof setTimeout>>>({});
  const pendingRentalItemIds = useRef(new Set<string>());

  const keyId = callSheetId || dayId;
  const storageKey = movieId && keyId ? `rental-equipment-${movieId}-${keyId}` : null;

  // Seed from server data whenever the call sheet changes (serverRentals comes from previewDay)
  useEffect(() => {
    setSeededFromServer(false);
    if (!serverRentals || serverRentals.length === 0) {
      setAddedAgencyIds(new Set());
      setManualRentalAgencies([]);
      setSeededFromServer(true);
      return;
    }
    const seededIds = new Set<string>();
    const seeded: ManualRentalAgency[] = serverRentals.map((r: any) => {
      const agId = String(r.agency ?? "");
      if (agId) seededIds.add(agId);

      // Existing rental cards come directly from schedule-preview.
      // The agency listing endpoint remains only for picker options.
      const resolvedName =
        r.agency_name ??
        (agId ? `Agency ${agId.slice(0, 6)}` : "Agency");

      return {
        id: String(r.id),
        agencyId: agId || undefined,
        source: r.source ?? undefined,
        initials: agencyInitials(resolvedName),
        name: resolvedName,
        ownerName: r.owner_name ?? r.contact_person_name ?? undefined,
        city: r.city ?? undefined,
        state: r.state ?? undefined,
        items: (r.items ?? [])
          .filter((item: any) => item.id)
          .map((item: any) => ({
            id: String(item.id),
            name: item.name ?? "",
            qty: String(item.quantity ?? "1"),
            source: item.source ?? undefined,
          })),
      };
    });
    setAddedAgencyIds(seededIds);
    setManualRentalAgencies(seeded);
    pendingRentalItemIds.current.clear();
    setSeededFromServer(true);
  }, [callSheetId, serverRentals]);

  // Hydrate from localStorage only if server gave us nothing
  useEffect(() => {
    setStorageMounted(false);
    if (!storageKey || !seededFromServer) return;
    if (serverRentals && serverRentals.length > 0) {
      // Server data takes priority — skip localStorage
      setStorageMounted(true);
      return;
    }
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        setAddedAgencyIds(new Set(parsed.addedAgencyIds ?? []));
        setManualRentalAgencies(parsed.manualRentalAgencies ?? []);
      }
    } catch {}
    setStorageMounted(true);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, seededFromServer]);

  // Persist on change — only after initial hydration
  useEffect(() => {
    if (!storageMounted || !storageKey) return;
    localStorage.setItem(storageKey, JSON.stringify({
      addedAgencyIds: Array.from(addedAgencyIds),
      manualRentalAgencies,
    }));
  }, [addedAgencyIds, manualRentalAgencies, storageMounted, storageKey]);

  const rentalItemCount = manualRentalAgencies.reduce((total, a) => total + a.items.length, 0);

  async function fetchRentalAgencies() {
    if (agenciesLoaded || agenciesLoading) return;

    setAgenciesLoading(true);

    try {
      const res: any = await apiClient.get(
        DJANGO_STRIPBOARD.agencyListing()
      );

      const list: any[] = res?.data?.data ?? res?.data ?? [];

      setApiAgencies(
        list.map((agency: any) => {
          const name =
            agency.brand_name ??
            agency.registered_name ??
            agency.screen_name ??
            `Agency ${String(agency.id).slice(0, 6)}`;

          return {
            agencyId: String(agency.id),
            name,
            initials: agencyInitials(name),
            ownerName:
              agency.owner_name ??
              agency.contact_person_name ??
              undefined,
            city: agency.city ?? undefined,
            state: agency.state ?? undefined,
          };
        })
      );

      setAgenciesLoaded(true);
    } catch (error: any) {
      console.error(
        "Failed to fetch rental agencies:",
        error?.response?.data ?? error?.message
      );
      toast.error("Failed to load rental agencies");
    } finally {
      setAgenciesLoading(false);
    }
  }

  async function handleToggleRentalPicker() {
    const nextOpen = !rentalElementOpen;
    setRentalElementOpen(nextOpen);

    if (nextOpen) {
      await fetchRentalAgencies();
    }
  }

  function saveRentalItem(agencyId: string, itemId: string, agencies: ManualRentalAgency[]) {
    if (!callSheetId) return;
    const agency = agencies.find((a) => a.id === agencyId);
    if (!agency) return;
    const item = agency.items.find((candidate) => candidate.id === itemId);
    if (!item?.name.trim()) return;
    clearTimeout(rentalPatchDebounceMap.current[itemId]);
    rentalPatchDebounceMap.current[itemId] = setTimeout(() => {
      const isSavedItem = isUuid(item.id);
      if (!isSavedItem && pendingRentalItemIds.current.has(item.id)) return;
      if (!isSavedItem) pendingRentalItemIds.current.add(item.id);
      if (!agency.agencyId) {
        pendingRentalItemIds.current.delete(item.id);
        toast.error("Rental agency is missing");
        return;
      }

      apiClient.patch(DJANGO_STRIPBOARD.stripboardRental(), {
        id: agency.id,
        call_sheet: callSheetId,
        agency: agency.agencyId,
        items: [{
          ...(isSavedItem ? { id: item.id } : {}),
          name: item.name.trim(),
          quantity: item.qty || "1",
        }],
      }).then(() => {
        onRentalsChanged?.();
        toast.success("Equipment updated");
      }).catch(() => {
        if (!isSavedItem) pendingRentalItemIds.current.delete(item.id);
        toast.error("Failed to update rental items");
      });
    }, RENTAL_ITEM_SAVE_DELAY_MS);
  }

  function addAgencyFromPicker(agency: ApiAgency) {
    if (addedAgencyIds.has(agency.agencyId)) return;
    if (!callSheetId) {
      const newId = `${agency.agencyId}-${Date.now()}`;
      setAddedAgencyIds((prev) => new Set([...prev, agency.agencyId]));
      setManualRentalAgencies((prev) => [...prev, {
        id: newId,
        agencyId: agency.agencyId,
        source: "manual",
        initials: agency.initials,
        name: agency.name,
        ownerName: agency.ownerName,
        city: agency.city,
        state: agency.state,
        items: [],
      }]);
      toast.success(`${agency.name} added`);
      return;
    }
    apiClient.post(DJANGO_STRIPBOARD.stripboardRental(), {
      call_sheet: callSheetId,
      agency: agency.agencyId,
      items: [],
    }).then((res: any) => {
      const serverId = String(res?.data?.id ?? res?.data?.data?.id ?? `${agency.agencyId}-${Date.now()}`);
      setAddedAgencyIds((prev) => new Set([...prev, agency.agencyId]));
      setManualRentalAgencies((prev) => [...prev, {
        id: serverId,
        agencyId: agency.agencyId,
        source:
          res?.data?.data?.source ??
          res?.data?.source ??
          "manual",
        initials: agency.initials,
        name: agency.name,
        ownerName: agency.ownerName,
        city: agency.city,
        state: agency.state,
        items: [],
      }]);
      toast.success(`${agency.name} added to rental`);
      // The picker's agency list has no owner/city/state — refetch previewDay
      // so this card immediately gets those fields from the real rental data
      // instead of only showing them after a manual page refresh.
      onRentalsChanged?.();
    }).catch(() => toast.error("Failed to add agency"));
  }

  function requestRemoveRentalAgency(id: string) {
    const agency = manualRentalAgencies.find(
      (candidate) => candidate.id === id,
    );
    if (agency) setPendingDeleteAgency(agency);
  }

  function cancelRemoveRentalAgency() {
    if (!deletingAgency) setPendingDeleteAgency(null);
  }

  async function confirmRemoveRentalAgency() {
    const agency = pendingDeleteAgency;
    if (!agency || deletingAgency) return;

    setDeletingAgency(true);

    try {
      if (callSheetId) {
        await apiClient.delete(
          DJANGO_STRIPBOARD.stripboardRentalDelete(agency.id),
          {
            params: {
              source: agency.source,
              callsheet_id: callSheetId,
            },
          },
        );
      }

      if (agency.agencyId) {
        setAddedAgencyIds((current) => {
          const next = new Set(current);
          next.delete(agency.agencyId!);
          return next;
        });
      }

      setManualRentalAgencies((current) =>
        current.filter((item) => item.id !== agency.id),
      );
      setPendingDeleteAgency(null);
      toast.success(`${agency.name || "Rental vendor"} removed`);

      if (callSheetId) {
        await onRentalsChanged?.();
      }
    } catch (error: any) {
      console.error(
        "Failed to remove rental vendor:",
        error?.response?.data ?? error?.message ?? error,
      );
      toast.error("Failed to remove rental vendor");
    } finally {
      setDeletingAgency(false);
    }
  }

  function removeAgencyFromPicker(agency: ApiAgency) {
    const existing = manualRentalAgencies.find(
      (item) => item.agencyId === agency.agencyId,
    );
    if (existing) requestRemoveRentalAgency(existing.id);
  }

  function removeManualRentalAgency(id: string) {
    requestRemoveRentalAgency(id);
  }

  function addManualRentalItem(agencyId: string) {
    setManualRentalAgencies((prev) => {
      return prev.map((a) => a.id === agencyId
        ? { ...a, items: [...a.items, { id: `${agencyId}-${Date.now()}`, name: "", qty: "1" }] }
        : a
      );
    });
  }

  function updateManualRentalItem(agencyId: string, itemId: string, field: "name" | "qty", value: string) {
    setManualRentalAgencies((prev) => {
      const next = prev.map((a) => a.id === agencyId
        ? { ...a, items: a.items.map((item) => item.id === itemId ? { ...item, [field]: value } : item) }
        : a
      );
      saveRentalItem(agencyId, itemId, next);
      return next;
    });
  }

  function removeManualRentalItem(agencyId: string, itemId: string) {
    const item = manualRentalAgencies
      .find((a) => a.id === agencyId)
      ?.items.find((candidate) => candidate.id === itemId);
    const updated = manualRentalAgencies.map((a) => a.id === agencyId
      ? { ...a, items: a.items.filter((item) => item.id !== itemId) }
      : a
    );
    setManualRentalAgencies(updated);
    if (callSheetId && item && isUuid(item.id)) {
      const agency = manualRentalAgencies.find(
        (candidate) => candidate.id === agencyId
      );

      apiClient.delete(
        DJANGO_STRIPBOARD.stripboardRentalItemDelete(item.id),
        {
          params: {
            source: item.source ?? agency?.source,
            callsheet_id: callSheetId,
          },
        }
      )
        .then(() => onRentalsChanged?.())
        .catch(() => toast.error("Failed to delete rental item"));
      return;
    }
  }

  return (
    <div className="w-full">
      <div className="flex w-full items-end justify-between mb-2 pb-1 border-b border-gray-800">
        <div className="flex items-center gap-3">
          <h3 className="text-[0.875rem] font-black uppercase leading-[1.25rem] tracking-[0.0875rem] text-[#101828]" style={interFontStyle}>
            Rentals & Equipment
          </h3>
          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            {manualRentalAgencies.length} Vendors • {rentalItemCount} Items
          </span>
        </div>
        <div className="relative flex items-center gap-3">
          <button
            type="button"
            onClick={handleToggleRentalPicker}
            className={callSheetActionButtonClass}
            style={interFontStyle}
          >
            <Users className="w-3 h-3" /> Add From Element
          </button>
          {rentalElementOpen && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setRentalElementOpen(false)} />
              <div className="absolute right-0 top-full z-50 mt-2">
                <RentalElementPicker
                  agencies={apiAgencies}
                  search={rentalElementSearch}
                  addedIds={addedAgencyIds}
                  loading={agenciesLoading}
                  onSearchChange={setRentalElementSearch}
                  onClose={() => setRentalElementOpen(false)}
                  onAdd={addAgencyFromPicker}
                  onRemove={removeAgencyFromPicker}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {manualRentalAgencies.length > 0 ? (
        <div className="grid grid-cols-2 gap-3">
          {manualRentalAgencies.map((agency) => (
            <ManualRentalAgencyCard
              key={agency.id}
              agency={agency}
              onRemove={removeManualRentalAgency}
              onAddItem={addManualRentalItem}
              onUpdateItem={updateManualRentalItem}
              onRemoveItem={removeManualRentalItem}
            />
          ))}
        </div>
      ) : (
        <div style={{ paddingTop: 8 }}>
          <div
            className="flex items-center justify-center"
            style={{ width: "752px", height: 82, background: "rgba(249,250,251,0.4)", border: "1px dashed #D1D5DC", borderRadius: 14, padding: "32px 0" }}
          >
            <span style={{ fontFamily: "Poppins,sans-serif", fontStyle: "italic", fontWeight: 400, fontSize: 12, lineHeight: "16px", textAlign: "center", color: "#99A1AF" }}>
              No rental agencies added — use &ldquo;Add From Element&rdquo; to get started
            </span>
          </div>
        </div>
      )}

      <DeleteConfirmationDialog
        open={Boolean(pendingDeleteAgency)}
        title="Delete Rental Vendor"
        itemLabel={pendingDeleteAgency?.name || "Rental Vendor"}
        confirmLabel="Delete Vendor"
        deleting={deletingAgency}
        onCancel={cancelRemoveRentalAgency}
        onConfirm={confirmRemoveRentalAgency}
      />
    </div>
  );
}