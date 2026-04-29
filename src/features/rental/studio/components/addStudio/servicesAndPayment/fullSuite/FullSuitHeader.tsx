import { Info } from "lucide-react";

export const FullSuitHeader = () => {
  return (
    <div className="rounded-xl border border-blue-100 bg-blue-50/30 p-4 mb-6">
      <div className="flex items-start gap-3">
        <Info className="h-5 w-5 text-blue-500 shrink-0 mt-0.5" />
        <div>
          <p className="text-[14px] font-medium text-blue-900">
            Full Suite Bundle Configuration
          </p>
          <p className="text-[13px] text-blue-700 mt-1">
            Configure the default limits and pricing for the complete
            post-production package.
          </p>
        </div>
      </div>
    </div>
  );
};
