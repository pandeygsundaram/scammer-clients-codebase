"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { dailyPricingAPI } from "@/lib/api/dailyPricing";
import { MediaType } from "@/lib/api/bookingDeadline";
import { mapDailyPricing } from "../pricing.helpers";
import { DailyPricingExample } from "./DailyPricingExample";
import { DailyPricingInfoBox } from "./DailyPricingInfoBox";
import { DailyPricingTable } from "./DailyPricingTable";
import { DailyPricing, DayKey } from "../pricing.types";
import { DAYS_OF_WEEK } from "../pricing.constants";

const BASE_AMOUNT = 100000;
const AUTO_SAVE_DELAY = 700;

export function DailyPricingCalendar() {
  const mediaType: MediaType = "newsagency";
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [pricingMap, setPricingMap] = useState<Record<DayKey, DailyPricing>>(
    {} as Record<DayKey, DailyPricing>,
  );

  const [draft, setDraft] = useState<Record<DayKey, number>>(
    {} as Record<DayKey, number>,
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadPricing = async () => {
    try {
      setLoading(true);

      const data = await dailyPricingAPI.ensureDefaults(mediaType);
      const mapped = mapDailyPricing(data);

      setPricingMap(mapped);

      const draftValues = DAYS_OF_WEEK.reduce(
        (acc, day) => {
          acc[day.key] = Number(mapped[day.key]?.price_multiplier ?? 1);
          return acc;
        },
        {} as Record<DayKey, number>,
      );

      setDraft(draftValues);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPricing();
  }, []);

  const isDirty = useMemo(() => {
    return DAYS_OF_WEEK.some((day) => {
      const current = Number(pricingMap[day.key]?.price_multiplier ?? 1);
      return Number(draft[day.key] ?? 1) !== current;
    });
  }, [draft, pricingMap]);

  const handleChange = (day: DayKey, value: number) => {
    setDraft((prev) => ({
      ...prev,
      [day]: Number.isNaN(value) ? 1 : value,
    }));
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      const changedDays = DAYS_OF_WEEK.filter((day) => pricingMap[day.key]).map(
        (day) => ({
          id: pricingMap[day.key].id,
          day: pricingMap[day.key].day,
          price_multiplier: String(draft[day.key] ?? 1),
        }),
      );

      await dailyPricingAPI.bulkUpdate({
        media_type: mediaType,
        days: changedDays,
      });

      setPricingMap((prev) => {
        const updated = { ...prev };

        DAYS_OF_WEEK.forEach((day) => {
          if (!updated[day.key]) return;

          updated[day.key] = {
            ...updated[day.key],
            price_multiplier: draft[day.key] ?? 1,
          };
        });

        return updated;
      });
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (!isDirty || loading || saving) return;

    if (autoSaveTimer.current) {
      clearTimeout(autoSaveTimer.current);
    }

    autoSaveTimer.current = setTimeout(() => {
      handleSave();
    }, AUTO_SAVE_DELAY);

    return () => {
      if (autoSaveTimer.current) {
        clearTimeout(autoSaveTimer.current);
      }
    };
  }, [draft, isDirty, loading]);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        Loading daily pricing...
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
      <div className="px-5 py-4 bg-[#F0F5FF] border-b border-[#D6E4FF]">
        <h3 className="text-[18px] font-[500] text-[#1D293D]">
          Daily Pricing Calendar
        </h3>
        <p className="text-[14px] text-[#62748E] mt-1">
          Apply a preset or adjust individual days
        </p>
      </div>

      <div className="p-[20px]">
        <DailyPricingInfoBox />
        <DailyPricingTable
          draft={draft}
          saving={saving}
          handleChange={handleChange}
          BASE_AMOUNT={BASE_AMOUNT}
        />

        <DailyPricingExample draft={draft} />
      </div>
    </div>
  );
}