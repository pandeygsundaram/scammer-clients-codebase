import { useState } from 'react';

import { DEFAULT_SURCHARGES } from '../pricing.constants';
import { toISODate } from '../pricing.helpers';
import type { SpecialSurcharge, SurchargeFormState } from '../pricing.types';

const initialSurchargeForm: SurchargeFormState = {
  label: '',
  start: undefined,
  end: undefined,
  percent: '',
  startOpen: false,
  endOpen: false,
};

export function useSpecialIssueSurcharges() {
  const [surcharges, setSurcharges] =
    useState<SpecialSurcharge[]>(DEFAULT_SURCHARGES);

  const [surchargeForm, setSurchargeForm] =
    useState<SurchargeFormState>(initialSurchargeForm);

  const handleAddSurcharge = () => {
    if (!surchargeForm.label.trim() || !surchargeForm.percent) return;

    setSurcharges((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        label: surchargeForm.label.trim(),
        startDate: surchargeForm.start ? toISODate(surchargeForm.start) : '',
        endDate: surchargeForm.end ? toISODate(surchargeForm.end) : '',
        percent: parseFloat(surchargeForm.percent) || 0,
        active: true,
      },
    ]);

    setSurchargeForm(initialSurchargeForm);
  };

  const handleDeleteSurcharge = (id: string) => {
    setSurcharges((prev) => prev.filter((surcharge) => surcharge.id !== id));
  };

  const handleToggleSurcharge = (id: string) => {
    setSurcharges((prev) =>
      prev.map((surcharge) =>
        surcharge.id === id
          ? { ...surcharge, active: !surcharge.active }
          : surcharge,
      ),
    );
  };

  return {
    surcharges,
    surchargeForm,
    setSurchargeForm,
    handleAddSurcharge,
    handleDeleteSurcharge,
    handleToggleSurcharge,
  };
}
