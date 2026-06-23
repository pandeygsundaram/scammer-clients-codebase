import { MixFormatPricing } from "../../../../types/addStudio";
import { DailyRateSection } from "../DailyRateSection";

interface DailyRateCardProps {
  format: MixFormatPricing;
  updateMixFormat: (
    svcKey: string,
    formatId: string,
    field: keyof MixFormatPricing,
    value: string,
  ) => void;
  svc: { key: string; label: string; description: string };
}

export const DailyRateCard = ({
  format,
  updateMixFormat,
  svc,
}: DailyRateCardProps) => {
  return (
    <DailyRateSection
      dayShiftRate={format.dayShiftRate}
      dayShiftDuration={format.dayShiftDuration}
      onRateChange={(value) =>
        updateMixFormat(svc.key, format.id, "dayShiftRate", value)
      }
      onDurationChange={(value) =>
        updateMixFormat(svc.key, format.id, "dayShiftDuration", value)
      }
    />
  );
};
