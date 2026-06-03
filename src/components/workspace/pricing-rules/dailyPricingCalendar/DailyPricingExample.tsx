import { dailyPricingAPI } from "@/lib/api/dailyPricing"
import { DAYS_OF_WEEK } from "../pricing.constants";
import { BASE_AMOUNT, formatINR, getAmount } from "../dailyPricing.helpers";
import { DayKey } from "../pricing.types";

type Props = {
  draft: Record<DayKey, number>;
};

export function DailyPricingExample({ draft }: Props) {
  return (
  <div className="mt-4 rounded-[10px] bg-[#F8FAFC] border border-[#F1F5F9] font-[500] p-3 text-[11px] text-[#62748E]">
      Example: Base {formatINR(BASE_AMOUNT)}

       <div className="mt-2 flex flex-wrap gap-3 text-[#90A1B9]">
                  {DAYS_OF_WEEK.map((day) => {
                    const amount = BASE_AMOUNT * (draft[day.key] ?? 1);
      
                    return (
                      <span key={day.key}>
                        {day.label.slice(0, 3)}:{" "}
                        <b
                          className={
                            amount > BASE_AMOUNT
                              ? "font-[500] text-[#4880FF]"
                              : "font-[500] text-[#45556C]"
                          }
                        >
                          ₹{amount.toLocaleString("en-IN")}
                        </b>
                      </span>
                    );
                  })}
                </div>
    </div>
  );
}