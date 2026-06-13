"use client";

import { useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";

import type { MediaType } from "@/lib/api/bookingDeadline";
import type { FestivalPeriod } from "@/lib/api/festivalPeriods";
import { festivalPeriodsAPI } from "@/lib/api/festivalPeriods";

import { toISODate } from "../pricing.helpers";
import type { SpecialSurcharge, SurchargeFormState } from "../pricing.types";

const initialSurchargeForm: SurchargeFormState = {
  label: "",
  start: undefined,
  end: undefined,
  multiplier: 1,
  startOpen: false,
  endOpen: false,
};

function parseISODate(value?: string | null): Date | undefined {
  if (!value) return undefined;

  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return undefined;

  return new Date(year, month - 1, day);
}

function mapFestivalToSurcharge(festival: FestivalPeriod): SpecialSurcharge {
  return {
    id: String(festival.id),
    label: festival.name ?? "",
    startDate: festival.start_date ?? "",
    endDate: festival.end_date ?? "",
    multiplier: Number(festival.price_increase ?? 1),
    active: festival.active === true,
  };
}

export function useSpecialIssueSurcharges(
  mediaType: MediaType = "magazine",
  refreshTrigger?: number,
) {
  const [surcharges, setSurcharges] = useState<SpecialSurcharge[]>([]);
  const [surchargeForm, setSurchargeForm] =
    useState<SurchargeFormState>(initialSurchargeForm);
  const [editingSurchargeId, setEditingSurchargeId] = useState<string | null>(
    null,
  );
  const [loadingSurcharges, setLoadingSurcharges] = useState(true);
  const [savingSurcharge, setSavingSurcharge] = useState(false);

  const loadSurcharges = useCallback(async () => {
    try {
      setLoadingSurcharges(true);
      const festivalData = await festivalPeriodsAPI.getAll(mediaType);
      setSurcharges(festivalData.map(mapFestivalToSurcharge));
    } catch (error) {
      console.error("Error loading special issue surcharges:", error);
      toast.error("Failed to load special issue surcharges");
    } finally {
      setLoadingSurcharges(false);
    }
  }, [mediaType]);

  useEffect(() => {
    void loadSurcharges();
  }, [loadSurcharges, refreshTrigger]);

  const resetSurchargeForm = () => {
    setSurchargeForm(initialSurchargeForm);
    setEditingSurchargeId(null);
  };

  const handleAddSurcharge = async () => {
    const label = surchargeForm.label.trim();
    const startDate = surchargeForm.start
      ? toISODate(surchargeForm.start)
      : "";
    const endDate = surchargeForm.end ? toISODate(surchargeForm.end) : "";
    const priceIncrease = Number(surchargeForm.multiplier);

    if (!label || !startDate || !endDate || !Number.isFinite(priceIncrease)) {
      toast.error("Please fill all required fields");
      return;
    }

    if (startDate > endDate) {
      toast.error("End date must be after start date");
      return;
    }

    try {
      setSavingSurcharge(true);

      if (editingSurchargeId) {
        await festivalPeriodsAPI.update(editingSurchargeId, {
          name: label,
          start_date: startDate,
          end_date: endDate,
          price_increase: priceIncrease,
        });
        toast.success("Special issue updated successfully");
      } else {
        await festivalPeriodsAPI.create(
          {
            name: label,
            start_date: startDate,
            end_date: endDate,
            price_increase: priceIncrease,
            active: true,
            media_type: mediaType,
          },
          mediaType,
        );
        toast.success("Special issue added successfully");
      }

      resetSurchargeForm();
      await loadSurcharges();
    } catch (error) {
      console.error("Error saving special issue surcharge:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to save special issue surcharge",
      );
    } finally {
      setSavingSurcharge(false);
    }
  };

  const handleEditSurcharge = (id: string) => {
    const surcharge = surcharges.find((item) => item.id === id);
    if (!surcharge) return;

    setEditingSurchargeId(id);
    setSurchargeForm({
      label: surcharge.label,
      start: parseISODate(surcharge.startDate),
      end: parseISODate(surcharge.endDate),
      multiplier: Number(surcharge.multiplier),
      startOpen: false,
      endOpen: false,
    });
  };

  const handleDeleteSurcharge = async (id: string) => {
    try {
      await festivalPeriodsAPI.delete(id);

      if (editingSurchargeId === id) {
        resetSurchargeForm();
      }

      toast.success("Special issue deleted successfully");
      await loadSurcharges();
    } catch (error) {
      console.error("Error deleting special issue surcharge:", error);
      toast.error("Failed to delete special issue surcharge");
    }
  };

  const handleToggleSurcharge = async (id: string) => {
    const current = surcharges.find((item) => item.id === id);
    if (!current) return;

    const nextActive = !current.active;

    setSurcharges((previous) =>
      previous.map((item) =>
        item.id === id ? { ...item, active: nextActive } : item,
      ),
    );

    try {
      await festivalPeriodsAPI.toggle(id, nextActive);
      toast.success(
        nextActive ? "Special issue enabled" : "Special issue disabled",
      );
    } catch (error) {
      console.error("Error toggling special issue surcharge:", error);
      setSurcharges((previous) =>
        previous.map((item) =>
          item.id === id ? { ...item, active: current.active } : item,
        ),
      );
      toast.error("Failed to update special issue status");
    }
  };

  return {
    surcharges,
    surchargeForm,
    setSurchargeForm,
    editingSurchargeId,
    loadingSurcharges,
    savingSurcharge,
    loadSurcharges,
    handleAddSurcharge,
    handleEditSurcharge,
    handleCancelEditSurcharge: resetSurchargeForm,
    handleDeleteSurcharge,
    handleToggleSurcharge,
  };
}
