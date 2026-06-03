import { useEffect, useMemo, useState } from "react";

import { DAYS_OF_WEEK } from "../pricing.constants";
import { MediaType } from "@/lib/api/bookingDeadline";
import {
  buildDailyDraft,
  buildDefaultDailyPricingMap,
  mapDailyPricing,
} from "../pricing.helpers";

import type { DailyPricing, DayKey } from "../pricing.types";
import { dailyPricingAPI } from "@/lib/api/dailyPricing";

export function useDailyPricing(mediaType: MediaType = "newsagency") {
  const [pricingMap, setPricingMap] = useState<Record<DayKey, DailyPricing>>(
    buildDefaultDailyPricingMap(),
  );

  const [draft, setDraft] = useState<Record<DayKey, number>>(
    buildDailyDraft(buildDefaultDailyPricingMap()),
  );

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const loadPricing = async () => {
    try {
      setLoading(true);

      const data = await dailyPricingAPI.ensureDefaults(mediaType);
      const mapped = {
        ...buildDefaultDailyPricingMap(),
        ...mapDailyPricing(data),
      };

      setPricingMap(mapped);
      setDraft(buildDailyDraft(mapped));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPricing();
  }, [mediaType]);

  const isDirty = useMemo(() => {
    return DAYS_OF_WEEK.some((day) => {
      const savedValue = Number(pricingMap[day.key]?.price_multiplier ?? 1);
      const draftValue = Number(draft[day.key] ?? 1);

      return draftValue !== savedValue;
    });
  }, [draft, pricingMap]);

  const handleChange = (day: DayKey, value: number) => {
    setDraft((prev) => ({
      ...prev,
      [day]: Number.isNaN(value) ? 1 : value,
    }));
  };

  const handleDiscard = () => {
    setDraft(buildDailyDraft(pricingMap));
  };

  const handleSave = async () => {
    try {
      setSaving(true);

      await dailyPricingAPI.bulkUpdate({
        media_type: mediaType,
        days: DAYS_OF_WEEK.map((day) => ({
          id: pricingMap[day.key]?.id,
          day: pricingMap[day.key]?.day || day.backendKey,
          price_multiplier: String(draft[day.key] ?? 1),
        })),
      });

      await loadPricing();
    } finally {
      setSaving(false);
    }
  };

  return {
    pricingMap,
    draft,
    loading,
    saving,
    isDirty,
    handleChange,
    handleDiscard,
    handleSave,
    reloadPricing: loadPricing,
  };
}