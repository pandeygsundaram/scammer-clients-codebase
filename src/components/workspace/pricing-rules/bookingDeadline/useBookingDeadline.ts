import { useEffect, useMemo, useRef, useState } from "react";

import {
  BookingDeadlineConfig,
  DayKey,
  DeadlineItem,
  MediaType,
} from "@/lib/api/bookingDeadline";
import { bookingDeadlineAPI } from "@/lib/api/bookingDeadline";

import { getDefaultDeadline } from "./bookingDeadline.utils";

const AUTO_SAVE_DELAY = 700;

function normalizeDeadline(deadline: DeadlineItem[]) {
  return JSON.stringify(deadline);
}

export function useBookingDeadline(mediaType: MediaType) {
  const autoSaveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [configId, setConfigId] = useState<string | undefined>();
  const [sameForAll, setSameForAll] = useState(false);
  const [deadline, setDeadline] =
    useState<DeadlineItem[]>(getDefaultDeadline());

  const [savedSameForAll, setSavedSameForAll] = useState(false);
  const [savedDeadline, setSavedDeadline] =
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

  const isDirty = useMemo(() => {
    return (
      sameForAll !== savedSameForAll ||
      normalizeDeadline(deadline) !== normalizeDeadline(savedDeadline)
    );
  }, [sameForAll, savedSameForAll, deadline, savedDeadline]);

  const loadDeadline = async () => {
    try {
      setLoading(true);

      const data: BookingDeadlineConfig | null =
        await bookingDeadlineAPI.get(mediaType);

      if (data) {
        const nextSameForAll = Boolean(data.same_for_all);
        const nextDeadline = data.deadline?.length
          ? data.deadline
          : getDefaultDeadline();

        setConfigId(data.id);
        setSameForAll(nextSameForAll);
        setDeadline(nextDeadline);

        setSavedSameForAll(nextSameForAll);
        setSavedDeadline(nextDeadline);
      } else {
        const defaultDeadline = getDefaultDeadline();

        setSameForAll(false);
        setDeadline(defaultDeadline);

        setSavedSameForAll(false);
        setSavedDeadline(defaultDeadline);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDeadline();
  }, [mediaType]);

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

      const result = await bookingDeadlineAPI.save(configId, {
        media_type: mediaType,
        same_for_all: sameForAll,
        deadline,
      });

      if (result?.id) {
        setConfigId(result.id);
      }

      setSavedSameForAll(sameForAll);
      setSavedDeadline(deadline);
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
      saveDeadline();
    }, AUTO_SAVE_DELAY);

    return () => {
      if (autoSaveTimer.current) {
        clearTimeout(autoSaveTimer.current);
      }
    };
  }, [sameForAll, deadline, isDirty, loading]);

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