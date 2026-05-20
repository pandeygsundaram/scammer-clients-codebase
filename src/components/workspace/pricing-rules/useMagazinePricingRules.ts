import { useEditionSchedulePricing } from './editionScheduleTable/useEditionSchedulePricing';
import { usePublicationFrequency } from './publicationFrequency/usePublicationFrequency';
import { useSpecialIssueSurcharges } from './specialIssueSurcharges/useSpecialIssueSurcharges';


export function useMagazinePricingRules() {
  const publicationFrequency = usePublicationFrequency();
  const editionSchedulePricing = useEditionSchedulePricing();
  const specialIssueSurcharges = useSpecialIssueSurcharges();

  return {
    publicationFrequency,
    editionSchedulePricing,
    specialIssueSurcharges,
  };
}

export { usePublicationFrequency } from './publicationFrequency/usePublicationFrequency';
export { useEditionSchedulePricing } from './editionScheduleTable/useEditionSchedulePricing';
export { useSpecialIssueSurcharges } from './specialIssueSurcharges/useSpecialIssueSurcharges';
