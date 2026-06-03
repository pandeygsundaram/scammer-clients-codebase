import { motion } from "motion/react";

import {
  formatINR,
  getAmount,
  getMultiplierLabel,
} from "../dailyPricing.helpers";
import { DayKey } from "../pricing.types";
import { DAYS_OF_WEEK } from "../pricing.constants";

type Props = {
  draft: Record<DayKey, number>;
  saving: boolean;
  handleChange: (day: DayKey, value: number) => void;
  BASE_AMOUNT: number;
};

export function DailyPricingTable({ draft, saving, handleChange ,BASE_AMOUNT }: Props) {
  return (
<div className="rounded-[14px] border border-[#E2E8F0] overflow-hidden">
          <div className="grid grid-cols-[1.5fr_0.8fr_1fr_0.6fr] bg-[#F8FAFC] px-4 py-3 text-[11px] uppercase font-[500] text-[#62748E]">
            <div>Day</div>
            <div>Multiplier</div>
            <div>Amount</div>
            <div>Status</div>
          </div>

          {DAYS_OF_WEEK.map((day, index) => {
            const multiplier = draft[day.key] ?? 1;
            const amount = BASE_AMOUNT * multiplier;

            return (
              <motion.div
                key={day.key}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="grid grid-cols-[1.5fr_0.8fr_1fr_0.6fr] items-center px-4 py-3 border-t border-[#F1F5F9] text-[14px] "
              >
                <div className="font-medium text-[#314158]">{day.label}</div>

                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={multiplier}
                  disabled={saving}
                  onChange={(e) =>
                    handleChange(day.key, Number(e.target.value))
                  }
                  className="w-16 h-8 rounded-[8px] border border-[#E2E8F0] bg-[#F8FAFC] px-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-400"
                />

                <div
                  className={
                    multiplier > 1
                      ? "font-[500] text-[#4880FF]"
                      : "font-[500] text-[#45556C] "
                  }
                >
                  ₹{amount.toLocaleString("en-IN")}
                </div>

                <span
                  className={
                    multiplier === 1
                      ? "w-fit rounded-[8px] bg-[#F8FAFC] px-2 py-1 text-[11px] font-[500] text-[#62748E] border border-[#E2E8F0]"
                      : multiplier > 1
                      ? "w-fit rounded-[8px] bg-[#ECFDF5] px-2 py-1 text-[11px] font-[500] text-[#009966] border border-[#A4F4CF]"
                      : "w-fit rounded-[8px]  px-2 py-1 border border-[#FEE685] font-[400] bg-[#FFFBEBB2] text-[12px] text-[#973C00]"
                  }
                >
                  {getMultiplierLabel(multiplier)}
                </span>
              </motion.div>
            );
          })}
        </div>
  );
}