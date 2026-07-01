import { ServicePricing } from "@/features/rental/studio/types/addStudio";

interface TotalBundleValueProps {
  pricing: ServicePricing;
}

function parseAmount(value: string | undefined): number {
  return parseInt((value ?? "").replace(/,/g, "") || "0", 10) || 0;
}

export const TotalBundleValue = ({ pricing }: TotalBundleValueProps) => {
  const total = (() => {
    let sum = 0;

    if (pricing.suiteSections?.length) {
      for (const section of pricing.suiteSections) {
        if (!section.enabled) continue;
        sum += parseAmount(section.allocatedValue);
        for (const variant of section.nestedVariants ?? []) {
          if (variant.enabled) {
            sum += parseAmount(variant.allocatedValue);
          }
        }
      }
    } else if (pricing.fullSuiteConfig) {
      const config = pricing.fullSuiteConfig;
      if (config.dubbing) sum += parseAmount(config.dubbing.price);
      if (config.songRecording) sum += parseAmount(config.songRecording.price);
      if (config.soundDesign) sum += parseAmount(config.soundDesign.price);
      if (config.mixMaster) {
        sum += config.mixMaster.formats.reduce(
          (acc, fmt) =>
            acc + (fmt.enabled ? parseAmount(fmt.price) : 0),
          0,
        );
      }
      if (config.offlineEditing) sum += parseAmount(config.offlineEditing.price);
      if (config.diColorGrading) sum += parseAmount(config.diColorGrading.price);
    }

    sum += pricing.deliverables.reduce(
      (acc, item) => acc + parseAmount(item.price),
      0,
    );

    return sum;
  })();

  return (
    <div className="rounded-xl bg-zinc-50 border border-zinc-200 p-4 mt-4 flex items-center justify-between">
      <div>
        <p className="text-[14px] font-semibold text-zinc-900">
          Total Bundle Value
        </p>
        <p className="text-[12px] text-zinc-500">
          Sum of all allocated components
        </p>
      </div>
      <div className="text-[18px] font-bold text-zinc-900">
        ₹ {total.toLocaleString()}
      </div>
    </div>
  );
};
