import { useState } from 'react';

import { DEFAULT_DURATION_TYPE } from '../pricing.constants';
import type { DurationType } from '../pricing.types';

export function usePublicationFrequency() {
  const [durationType, setDurationType] =
    useState<DurationType>(DEFAULT_DURATION_TYPE);

  return {
    durationType,
    setDurationType,
  };
}
