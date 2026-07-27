"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import apiClient from "@/lib/api-client";
import { DJANGO_STRIPBOARD } from "@/lib/apiRoutes";
import type { LocationDraft } from "@/components/schedule/stripboard/AddLocationDialog";
import { isRealCallSheet } from "../utils";

interface UseCallSheetLocationControllerParams {
  activeCallSheetId: string;
  activePreviewCallSheet: any;
  cached?: any;
  fetchLatestPreviewDay: () => Promise<any>;
  setPreviewDay: (day: any) => void;
  refreshPreviewDay: () => Promise<any>;
}

const EMPTY_DRAFT: LocationDraft = {
  name: "",
  set_name: "",
  area: "",
  city: "",
  state: "",
  pincode: "",
  link: "",
};

export function useCallSheetLocationController({
  activeCallSheetId,
  activePreviewCallSheet,
  cached,
  fetchLatestPreviewDay,
  setPreviewDay,
  refreshPreviewDay,
}: UseCallSheetLocationControllerParams) {
  const [location, setLocation] = useState(cached?.location ?? "");
  const [locationDetail, setLocationDetail] = useState(
    cached?.locationDetail ?? "",
  );
  const [locationLink, setLocationLink] = useState(
    cached?.locationLink ?? "",
  );
  const [locationId, setLocationId] = useState<string>();
  const [locationSource, setLocationSource] = useState("manual");
  const [locationRaw, setLocationRaw] = useState({
    set_name: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
  });
  const [modalOpen, setModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<LocationDraft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const item = (activePreviewCallSheet?.locations ?? [])[0];
    if (!item) {
      setLocationId(undefined);
      setLocationSource("manual");
      setLocation("");
      setLocationDetail("");
      setLocationLink("");
      setLocationRaw({
        set_name: "",
        area: "",
        city: "",
        state: "",
        pincode: "",
      });
      return;
    }

    setLocationId(item.id ? String(item.id) : undefined);
    setLocationSource(item.source ?? "manual");
    setLocation(item.name || item.set_name || "");
    setLocationDetail(
      [item.address, item.city, item.state].filter(Boolean).join(", "),
    );
    setLocationLink(item.google_map_url ?? "");
    setLocationRaw({
      set_name: item.set_name ?? "",
      area: item.address ?? "",
      city: item.city ?? "",
      state: item.state ?? "",
      pincode: item.pincode ?? "",
    });
  }, [activePreviewCallSheet]);

  function closeModal() {
    setModalOpen(false);
    setIsEditing(false);
    setDraft(EMPTY_DRAFT);
  }

  function openNewLocation() {
    setLocationId(undefined);
    setLocationSource("manual");
    setIsEditing(false);
    setDraft(EMPTY_DRAFT);
    setModalOpen(true);
  }

  function openFallbackLocation() {
    setIsEditing(true);
    setDraft({
      name: location,
      set_name: locationRaw.set_name,
      area: locationRaw.area,
      city: locationRaw.city,
      state: locationRaw.state,
      pincode: locationRaw.pincode,
      link: locationLink,
    });
    setModalOpen(true);
  }

  function openExistingLocation(item: any) {
    const id = String(item.id ?? "");
    setIsEditing(true);
    setLocationId(id || undefined);
    setLocationSource(item.source ?? "manual");
    setLocationRaw({
      area: item.address ?? "",
      city: item.city ?? "",
      state: item.state ?? "",
      pincode: item.pincode ?? "",
       set_name: "",
    });
    setDraft({
      name: item.name ?? "",
      set_name: item.set_name ?? "",
      area: item.address ?? "",
      city: item.city ?? "",
      state: item.state ?? "",
      pincode: item.pincode ?? "",
      link: item.google_map_url ?? "",
    });
    setModalOpen(true);
  }

  async function saveDraft() {
    if (!draft.name.trim() || saving) return;
    if (!isRealCallSheet(activeCallSheetId)) {
      toast.error("Call sheet is not ready. Please try again.");
      return;
    }

    const value = { ...draft };
    const existingId = locationId;
    const existingSource = locationSource;
    const payload = {
      call_sheet: activeCallSheetId,
      source: existingId ? existingSource : "manual",
      name: value.name.trim(),
      set_name: value.set_name.trim(),
      address: value.area.trim(),
      city: value.city.trim(),
      state: value.state.trim(),
      pincode: value.pincode.trim(),
      google_map_url: value.link.trim(),
    };

    setSaving(true);
    try {
      let nextId = existingId;
      if (existingId) {
        await apiClient.patch(DJANGO_STRIPBOARD.location(), {
          ...payload,
          id: existingId,
        });
      } else {
        const response: any = await apiClient.post(
          DJANGO_STRIPBOARD.location(),
          payload,
        );
        const createdId =
          response?.data?.id ?? response?.data?.data?.id ?? response?.id;
        if (createdId) nextId = String(createdId);
      }

      setPreviewDay(await fetchLatestPreviewDay());
      setLocationId(nextId);
      setLocationSource(existingId ? existingSource : "manual");
      setLocation(value.name.trim());
      setLocationDetail(
        [
          value.area,
          [value.city, value.state, value.pincode]
            .filter(Boolean)
            .join(", "),
        ]
          .filter(Boolean)
          .join("\n"),
      );
      setLocationLink(value.link.trim());
      setLocationRaw({
        set_name: value.set_name,
        area: value.area,
        city: value.city,
        state: value.state,
        pincode: value.pincode,
      });
      closeModal();
      toast.success(existingId ? "Location updated" : "Location saved");
    } catch (error: any) {
      console.error(
        "Location save failed:",
        error?.response?.data ?? error?.message,
      );
      toast.error(
        existingId ? "Failed to update location" : "Failed to save location",
      );
    } finally {
      setSaving(false);
    }
  }

  function deleteLocation(item: any) {
    const id = String(item.id ?? "");
    if (!isRealCallSheet(activeCallSheetId) || !id) return;

    apiClient
      .delete(
        DJANGO_STRIPBOARD.locationDelete(
          activeCallSheetId,
          id,
          item.source ?? "manual",
        ),
      )
      .then(() => {
        toast.success("Location removed");
        void refreshPreviewDay();
      })
      .catch(() => toast.error("Failed to remove location"));
  }

  function resetAddress() {
    if (isRealCallSheet(activeCallSheetId) && locationId) {
      apiClient
        .delete(
          DJANGO_STRIPBOARD.locationDelete(
            activeCallSheetId,
            locationId,
            locationSource,
          ),
        )
        .then(() => {
          toast.success("Location removed");
          void refreshPreviewDay();
        })
        .catch(() => toast.error("Failed to remove location"));
    }

    setLocation("");
    setLocationDetail("");
    setLocationLink("");
    setLocationId(undefined);
    setLocationSource("manual");
    setLocationRaw({
      set_name: "",
      area: "",
      city: "",
      state: "",
      pincode: "",
    });
  }

  return {
    locations: activePreviewCallSheet?.locations ?? [],
    location,
    locationDetail,
    locationLink,
    modalOpen,
    isEditing,
    draft,
    setDraft,
    saving,
    openNewLocation,
    openFallbackLocation,
    openExistingLocation,
    closeModal,
    saveDraft,
    deleteLocation,
    resetAddress,
  };
}

export type CallSheetLocationController = ReturnType<
  typeof useCallSheetLocationController
>;