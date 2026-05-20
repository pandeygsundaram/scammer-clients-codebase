export function DailyPricingInfoBox() {
  return (
<div className="rounded-[14px] border border-[#DBEAFE] bg-[#EFF6FF80] p-3 mb-4">
          <p className="text-[11px] font-[600] text-[#193CB8] uppercase mb-2">
            ⓘ How final cost calculated
          </p>

          <div className="rounded-[10px] bg-[#FFFFFFB2] border border-[#DBEAFE] px-3 py-2 text-[11px] text-[#62748E]">
            Final Cost =
            <span className="font-semibold text-[#314158] mx-1">
              Format Price
            </span>
            ×
            <span className="font-semibold text-[#314158] mx-1">
              Position Multiplier
            </span>
            ×
            <span className="font-semibold text-[#4880FF] mx-1">
              Day Multiplier
            </span>
          </div>
        </div>
  );
}