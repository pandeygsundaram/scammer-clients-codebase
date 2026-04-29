import { ServicePricing } from "@/features/rental/studio/types/addStudio";

interface TotalBundleValueProps {
  pricing: ServicePricing;
}

export const TotalBundleValue = ({ pricing }: TotalBundleValueProps) => {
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
        ₹{" "}
        {(() => {
          let total = 0;
          // Audio Sum
          if (pricing?.fullSuiteConfig?.dubbing)
            total += parseInt(
              pricing.fullSuiteConfig.dubbing.price.replace(/,/g, "") || "0",
            );
          if (pricing?.fullSuiteConfig?.songRecording)
            total += parseInt(
              pricing.fullSuiteConfig.songRecording.price.replace(/,/g, "") ||
                "0",
            );
          if (pricing?.fullSuiteConfig?.soundDesign)
            total += parseInt(
              pricing.fullSuiteConfig.soundDesign.price.replace(/,/g, "") ||
                "0",
            );
          if (pricing?.fullSuiteConfig?.mixMaster)
            total += pricing.fullSuiteConfig.mixMaster.formats.reduce(
              (acc, fmt) =>
                acc +
                (fmt.enabled
                  ? parseInt(fmt.price.replace(/,/g, "") || "0")
                  : 0),
              0,
            );

          // Video Sum
          if (pricing?.fullSuiteConfig?.offlineEditing)
            total += parseInt(
              pricing.fullSuiteConfig.offlineEditing.price.replace(/,/g, "") ||
                "0",
            );
          if (pricing?.fullSuiteConfig?.diColorGrading)
            total += parseInt(
              pricing.fullSuiteConfig.diColorGrading.price.replace(/,/g, "") ||
                "0",
            );

          // Deliverables
          total += pricing.deliverables.reduce(
            (acc, item) => acc + parseInt(item.price.replace(/,/g, "") || "0"),
            0,
          );

          return total.toLocaleString();
        })()}
      </div>
    </div>
  );
};
