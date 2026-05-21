import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

import {
  clampDeadlineDays,
  formatDateDisplay,
  normalizeMultiplier,
  parseISO,
  toISODate,
  toUIEntry,
} from '../pricing.helpers';
import { magazinePricingAPI } from '../pricing.api';
import type {
  BookingDeadlineState,
  DeadlineInfo,
  EditionEditState,
  EditionFormState,
  UIScheduleEntry,
} from '../pricing.types';
import { AgencyProfile, agencyProfileAPI } from '@/lib/api/PublicationProfiles/agencyProfile';

const initialAddForm: EditionFormState = {
  name: '',
  date: undefined,
  multiplier: '1.0',
};

const initialEditState: EditionEditState = {
  id: null,
  name: '',
  date: undefined,
  multiplier: '',
};

export function useEditionSchedulePricing() {
  const [upcomingEntries, setUpcomingEntries] = useState<UIScheduleEntry[]>([]);
  const [expiredEntries, setExpiredEntries] = useState<UIScheduleEntry[]>([]);
  const [deadlineConfig, setDeadlineConfig] = useState<AgencyProfile>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingExpired, setIsLoadingExpired] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [editState, setEditState] = useState<EditionEditState>(initialEditState);
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [addForm, setAddForm] = useState<EditionFormState>(initialAddForm);
  const [isAdding, setIsAdding] = useState(false);

  const [deadlineDays, setDeadlineDays] = useState(0);
  const [isSavingDeadline, setIsSavingDeadline] = useState(false);
  const deadlineTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchAll = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);

    try {
      const [upcoming, profile] = await Promise.all([
        magazinePricingAPI.getUpcomingEntries(),
        agencyProfileAPI.getProfile(),
      ]);

      setUpcomingEntries(upcoming.map(toUIEntry));
      console.log("Profile with deadline info:", profile);

     if(profile){
      setDeadlineConfig(profile);


     } 

      if (profile?.booking_deadline !== undefined) {
        setDeadlineDays(profile.booking_deadline);
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Failed to load pricing data';

      setLoadError(msg);
      toast.error('Could not load pricing data', { description: msg });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchExpired = useCallback(async () => {
    setIsLoadingExpired(true);

    try {
      const expired = await magazinePricingAPI.getExpiredEntries();
      setExpiredEntries(expired.map(toUIEntry));
    } catch {
      // Expired issues are non-critical.
    } finally {
      setIsLoadingExpired(false);
    }
  }, []);

  const refresh = useCallback(() => {
    fetchAll();
    fetchExpired();
  }, [fetchAll, fetchExpired]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    return () => {
      if (deadlineTimer.current) clearTimeout(deadlineTimer.current);
    };
  }, []);

  const handleDeadlineDaysChange = (raw: string) => {
    const value = clampDeadlineDays(raw);
    setDeadlineDays(value);

    if (deadlineTimer.current) clearTimeout(deadlineTimer.current);

    deadlineTimer.current = setTimeout(async () => {
      if (!deadlineConfig?.id) {
        toast.warning(
          'Booking deadline config not found on server — displayed only',
        );
        return;
      }

      setIsSavingDeadline(true);

      try {
        const updated = await agencyProfileAPI.updateProfile(
          { booking_deadline: value },
          deadlineConfig?.media_type || "magazine"
        );

        if (updated) setDeadlineConfig(updated);
        toast.success('Booking deadline saved');
      } catch (err: unknown) {
        const msg =
          err instanceof Error ? err.message : 'Could not save deadline';

        toast.error('Failed to update deadline', { description: msg });
        setDeadlineDays(deadlineConfig.booking_deadline);
      } finally {
        setIsSavingDeadline(false);
      }
    }, 800);
  };

  const handleAddEntry = async () => {
    if (!addForm.name.trim()) {
      toast.error('Edition name is required');
      return;
    }

    if (!addForm.date) {
      toast.error('Publish date is required');
      return;
    }

    const multiplier = normalizeMultiplier(addForm.multiplier);

    setIsAdding(true);

    try {
      await magazinePricingAPI.createEdition({
        name: addForm.name.trim(),
        start_date: toISODate(addForm.date),
        price_multiplier: multiplier,
      });

      toast.success('Edition added', {
        description: `"${addForm.name.trim()}" — ${formatDateDisplay(
          toISODate(addForm.date),
        )}`,
      });

      setAddForm(initialAddForm);
      await fetchAll();
    } catch (err: unknown) {
      toast.error('Failed to add edition', {
        description: err instanceof Error ? err.message : 'Unknown error',
      });
    } finally {
      setIsAdding(false);
    }
  };

  const handleStartEdit = (entry: UIScheduleEntry) => {
    setEditState({
      id: entry.id,
      name: entry.name,
      date: parseISO(entry.start_date),
      multiplier: entry.price_multiplier.toString(),
    });
  };

  const handleCancelEdit = () => setEditState(initialEditState);

  const handleSaveEdit = async (id: string) => {
    if (!editState.name.trim()) {
      toast.error('Edition name is required');
      return;
    }

    if (!editState.date) {
      toast.error('Date is required');
      return;
    }

    const multiplier = normalizeMultiplier(editState.multiplier);
    const startDate = toISODate(editState.date);

    setIsSavingEdit(true);
    setUpcomingEntries((prev) =>
      prev.map((entry) =>
        entry.id === id
          ? {
              ...entry,
              name: editState.name.trim(),
              start_date: startDate,
              price_multiplier: multiplier,
              isOptimistic: true,
            }
          : entry,
      ),
    );

    try {
      await magazinePricingAPI.updateEdition(id, {
        name: editState.name.trim(),
        start_date: startDate,
        price_multiplier: multiplier,
      });

      toast.success('Edition updated');
      setEditState(initialEditState);
      await fetchAll();
    } catch (err: unknown) {
      toast.error('Failed to update', {
        description: err instanceof Error ? err.message : 'Unknown error',
      });
      await fetchAll();
    } finally {
      setIsSavingEdit(false);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    setDeletingId(id);
    setUpcomingEntries((prev) => prev.filter((entry) => entry.id !== id));

    try {
      await magazinePricingAPI.deleteEdition(id);
      toast.success(`"${name}" deleted`);
    } catch (err: unknown) {
      toast.error('Failed to delete', {
        description: err instanceof Error ? err.message : 'Unknown error',
      });
      await fetchAll();
    } finally {
      setDeletingId(null);
    }
  };

  const handleToggleActive = async (entry: UIScheduleEntry) => {
    if (togglingId === entry.id) return;

    setTogglingId(entry.id);

    const next = !entry.is_active;

    setUpcomingEntries((prev) =>
      prev.map((item) =>
        item.id === entry.id
          ? { ...item, is_active: next, isOptimistic: true }
          : item,
      ),
    );

    try {
      await magazinePricingAPI.updateEdition(entry.id, { is_active: next });

      toast.success(
        next ? `"${entry.name}" activated` : `"${entry.name}" deactivated`,
      );

      await fetchAll();
    } catch (err: unknown) {
      toast.error('Failed to update status', {
        description: err instanceof Error ? err.message : 'Unknown error',
      });
      await fetchAll();
    } finally {
      setTogglingId(null);
    }
  };

  const getDeadlineInfo = (
    entry: UIScheduleEntry,
  ): DeadlineInfo | null => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (entry.deadline_date) {
      const deadline = parseISO(entry.deadline_date);

      return {
        str: formatDateDisplay(entry.deadline_date),
        isPast: deadline < today,
      };
    }

    if (deadlineDays > 0 && entry.start_date) {
      const deadline = parseISO(entry.start_date);
      deadline.setDate(deadline.getDate() - deadlineDays);

      return {
        str: formatDateDisplay(toISODate(deadline)),
        isPast: deadline < today,
      };
    }

    return null;
  };

  return {
    upcomingEntries,
    expiredEntries,
    deadlineConfig,
    isLoading,
    isLoadingExpired,
    loadError,

    editState,
    setEditState,
    isSavingEdit,

    deletingId,
    togglingId,

    addForm,
    setAddForm,
    isAdding,

    deadlineDays,
    isSavingDeadline,

    refresh,
    handleDeadlineDaysChange,
    handleAddEntry,
    handleStartEdit,
    handleCancelEdit,
    handleSaveEdit,
    handleDelete,
    handleToggleActive,
    getDeadlineInfo,
  };
}
