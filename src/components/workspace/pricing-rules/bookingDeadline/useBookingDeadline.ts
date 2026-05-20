import { useEffect, useMemo, useState } from "react";

import {
  BookingDeadlineConfig,
  DayKey,
  DeadlineItem,
  MediaType,
} from "@/lib/api/bookingDeadline";
import { bookingDeadlineAPI } from "@/lib/api/bookingDeadline";

import { getDefaultDeadline } from "./bookingDeadline.utils";

export function useBookingDeadline(mediaType: MediaType) {
  const [configId, setConfigId] = useState<string | undefined>();
  const [sameForAll, setSameForAll] = useState(false);
  const [deadline, setDeadline] =
    useState<DeadlineItem[]>(getDefaultDeadline());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const deadlineMap = useMemo(() => {
    return deadline.reduce(
      (acc, item) => {
        acc[item.publication_day] = item;
        return acc;
      },
      {} as Record<DayKey, DeadlineItem>,
    );
  }, [deadline]);

  const loadDeadline = async () => {
    try {
      setLoading(true);

      const data: BookingDeadlineConfig | null =
        await bookingDeadlineAPI.get(mediaType);

      if (data) {
        setConfigId(data.id);
        setSameForAll(Boolean(data.same_for_all));
        setDeadline(
          data.deadline?.length ? data.deadline : getDefaultDeadline(),
        );
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeadline();
  }, []);

  const updateDeadline = (
    dayKey: DayKey,
    field: "lead_time" | "cutoff_time",
    value: string,
  ) => {
    setDeadline((prev) =>
      prev.map((item) =>
        item.publication_day === dayKey ? { ...item, [field]: value } : item,
      ),
    );
  };

  const applySameForAll = (checked: boolean) => {
    setSameForAll(checked);

    if (!checked) return;

    const first = deadline[0];

    setDeadline((prev) =>
      prev.map((item) => ({
        ...item,
        lead_time: first.lead_time,
        cutoff_time: first.cutoff_time,
      })),
    );
  };

  const updateAllLeadTime = (value: string) => {
    setDeadline((prev) =>
      prev.map((item) => ({
        ...item,
        lead_time: value as DeadlineItem["lead_time"],
      })),
    );
  };

  const updateAllCutoffTime = (value: string) => {
    setDeadline((prev) =>
      prev.map((item) => ({
        ...item,
        cutoff_time: value,
      })),
    );
  };

  const saveDeadline = async () => {
    try {
      setSaving(true);

      await bookingDeadlineAPI.save(configId, {
        media_type: mediaType,
        same_for_all: sameForAll,
        deadline,
      });

      await loadDeadline();
    } finally {
      setSaving(false);
    }
  };

  return {
    deadline,
    deadlineMap,
    sameForAll,
    loading,
    saving,
    applySameForAll,
    updateDeadline,
    updateAllLeadTime,
    updateAllCutoffTime,
    saveDeadline,
  };
}