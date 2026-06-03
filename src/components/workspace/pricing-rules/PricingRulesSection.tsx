"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import type { DailyPricing } from "@/lib/api/dailyPricing";
import { dailyPricingAPI } from "@/lib/api/dailyPricing";
import type { FestivalPeriod } from "@/lib/api/festivalPeriods";
import { festivalPeriodsAPI } from "@/lib/api/festivalPeriods";
import { DailyPricingCalendar } from "./dailyPricingCalendar/DailyPricingCalendar";
import { FestivalPeriodForm } from "./festivalPeriodForm/FestivalPeriodForm";
import { FestivalPeriodsList } from "./activePeriod/FestivalPeriodsList";

import { BookingDeadline } from "./bookingDeadline/BookingDeadline";
import { FestivalFormState} from "./pricing.types";
import { buildDefaultDailyPricingMap,buildDailyDraft, mapDailyPricing } from "./pricing.helpers";
import { DAYS_OF_WEEK } from "./pricing.constants";
import { MediaType } from "@/lib/api/bookingDeadline";

interface PricingRulesSectionProps {
  refreshTrigger?: number;
  mediaType?: MediaType;
}

const EMPTY_FESTIVAL_FORM: FestivalFormState = {
  name: "",
  start_date: "",
  end_date: "",
  price_increase: "",
};

export default function PricingRulesSection({
  refreshTrigger,
  mediaType = "newsagency",
}: PricingRulesSectionProps) {
  const [dailyPricing, setDailyPricing] = useState<Record<string, DailyPricing>>({});
  const [dailyDraft, setDailyDraft] = useState<Record<string, number>>({});
  const [dailyDirty, setDailyDirty] = useState(false);
  const [festivals, setFestivals] = useState<FestivalPeriod[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [editingFestival, setEditingFestival] = useState<FestivalPeriod | null>(null);
  const [festivalForm, setFestivalForm] = useState<FestivalFormState>(EMPTY_FESTIVAL_FORM);
  const [editFestivalForm, setEditFestivalForm] = useState<FestivalFormState>(EMPTY_FESTIVAL_FORM);

const loadData = async () => {
  try {
    setLoading(true);

    const [daily, festivalData] = await Promise.all([
      dailyPricingAPI.getAll(mediaType),
      festivalPeriodsAPI.getAll(mediaType),
    ]);

    const dailyMap = {
      ...buildDefaultDailyPricingMap(),
      ...mapDailyPricing(daily),
    };

    setDailyPricing(dailyMap);
    setDailyDraft(buildDailyDraft(dailyMap));
    setDailyDirty(false);
    setFestivals(festivalData);
  } catch (error) {
    console.error("Error loading pricing rules:", error);
    toast.error("Failed to load pricing rules");
  } finally {
    setLoading(false);
  }
};

useEffect(() => {
  loadData();
}, [refreshTrigger, mediaType]);

  const handleDailyDraftChange = (dayKey: string, value: number) => {
    setDailyDraft((prev) => ({ ...prev, [dayKey]: value }));
    setDailyDirty(true);
  };

  const handleDiscardDailyPricing = () => {
    setDailyDraft(buildDailyDraft(dailyPricing));
    setDailyDirty(false);
    toast("Changes discarded");
  };

  const handleSaveDailyPricing = async () => {
    try {
      setUpdating("saving");

      for (const day of DAYS_OF_WEEK) {
        const newMultiplier = dailyDraft[day.key] ?? 1.0;
        const existing = dailyPricing[day.key];
        if ((existing?.price_multiplier ?? 1.0) === newMultiplier) continue;

        if (existing?.id) {
          await dailyPricingAPI.update(existing.id, { price_multiplier: newMultiplier });
        } else {
          await dailyPricingAPI.create(
            { day: day.backendKey, price_multiplier: newMultiplier, media_type: mediaType },
            mediaType,
          );
        }
      }

      toast.success("Daily pricing saved");
      await loadData();
    } catch (error) {
      console.error("Save daily pricing error:", error);
      toast.error("Failed to save daily pricing");
    } finally {
      setUpdating(null);
    }
  };

  const handleAddFestival = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!festivalForm.name || !festivalForm.start_date || !festivalForm.end_date || !festivalForm.price_increase) {
      toast.error("Please fill all required fields");
      return;
    }
    if (festivalForm.start_date > festivalForm.end_date) {
      toast.error("End date must be after start date");
      return;
    }

    try {
      await festivalPeriodsAPI.create(
        {
          name: festivalForm.name,
          start_date: festivalForm.start_date,
          end_date: festivalForm.end_date,
          price_increase: Number.parseFloat(festivalForm.price_increase),
          active: true,
          media_type: mediaType,
        },
        mediaType,
      );
      await loadData();
      setFestivalForm(EMPTY_FESTIVAL_FORM);
      toast.success("Festival period added successfully");
    } catch (error) {
      console.error("Error adding festival:", error);
      toast.error(error instanceof Error ? error.message : "Failed to add festival period");
    }
  };

  const handleEditFestival = (festival: FestivalPeriod) => {
    setEditingFestival(festival);
    setEditFestivalForm({
      name: festival.name || "",
      start_date: festival.start_date || "",
      end_date: festival.end_date || "",
      price_increase: festival.price_increase != null ? festival.price_increase.toString() : "",
    });
  };

  const handleCancelEdit = () => {
    setEditingFestival(null);
    setEditFestivalForm(EMPTY_FESTIVAL_FORM);
  };

  const handleUpdateFestival = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFestival?.id) return;
    if (editFestivalForm.start_date > editFestivalForm.end_date) {
      toast.error("End date must be after start date");
      return;
    }

    try {
      await festivalPeriodsAPI.update(editingFestival.id, {
        name: editFestivalForm.name,
        start_date: editFestivalForm.start_date,
        end_date: editFestivalForm.end_date,
        price_increase: Number.parseFloat(editFestivalForm.price_increase),
      });
      toast.success("Festival period updated successfully");
      setEditingFestival(null);
      await loadData();
    } catch (error) {
      console.error("Error updating festival:", error);
      toast.error(error instanceof Error ? error.message : "Failed to update festival period");
    }
  };

  const handleToggleFestival = async (id: string | number, currentActive: boolean) => {
    setFestivals((prev) => prev.map((f) => (f.id === id ? { ...f, active: !currentActive } : f)));
    try {
      await festivalPeriodsAPI.toggle(id, !currentActive);
      !currentActive ? toast.success("Festival period enabled") : toast("Festival period disabled");
    } catch (error) {
      console.error("Error toggling festival:", error);
      toast.error("Failed to toggle festival");
      setFestivals((prev) => prev.map((f) => (f.id === id ? { ...f, active: currentActive } : f)));
    }
  };

  const handleDeleteFestival = async (id: string | number) => {
    try {
      await festivalPeriodsAPI.delete(id);
      toast.success("Festival period deleted successfully");
      await loadData();
    } catch (error) {
      console.error("Error deleting festival:", error);
      toast.error("Failed to delete festival");
    }
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#4880FF] border-t-transparent mx-auto mb-4" />
        <p className="text-slate-500">Loading pricing rules...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <DailyPricingCalendar/>
      <BookingDeadline/>

      <div className="space-y-6">
        <FestivalPeriodForm
          editingFestival={editingFestival}
          festivalForm={festivalForm}
          editFestivalForm={editFestivalForm}
          setFestivalForm={setFestivalForm}
          setEditFestivalForm={setEditFestivalForm}
          onSubmit={editingFestival ? handleUpdateFestival : handleAddFestival}
          onCancelEdit={handleCancelEdit}
        />
        <FestivalPeriodsList
          festivals={festivals}
          onEdit={handleEditFestival}
          onToggle={handleToggleFestival}
          onDelete={handleDeleteFestival}
        />
      </div>
    </div>
  );
}
