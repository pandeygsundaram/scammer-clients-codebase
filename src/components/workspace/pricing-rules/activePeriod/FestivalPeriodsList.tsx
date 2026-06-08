"use client";

import { motion } from "motion/react";
import { Calendar } from "lucide-react";
import type { FestivalPeriod } from "@/lib/api/festivalPeriods";

type Props = {
  festivals: FestivalPeriod[];
  onEdit: (festival: FestivalPeriod) => void;
  onToggle: (id: string | number, currentActive: boolean) => void;
  onDelete: (id: string | number) => void;
};

export function FestivalPeriodsList({ festivals, onEdit, onToggle, onDelete }: Props) {

  
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-5 border-b border-gray-200">
        <h3 className="text-base font-semibold text-slate-800">Active Periods</h3>
        <p className="text-sm text-gray-500 mt-1">Automatically applied during date ranges</p>
      </div>

      <div className="p-6">
        {festivals.length === 0 ? (
          <div className="text-center py-12"><p className="text-gray-500">No active periods yet</p></div>
        ) : (
          <div className="space-y-3">
            {festivals.map((festival, index) => {
              const isActive = festival.active === true;
              const uniqueKey = festival.id ? String(festival.id) : `festival-${index}`;
const multiplier = Number(festival.price_increase);
const percentageChange = (multiplier - 1) * 100;

const isPriceIncrease = percentageChange > 0;
const isPriceDecrease = percentageChange < 0;
              return (
                <motion.div
                  key={uniqueKey}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className={`rounded-lg p-4 border transition-all ${isActive ? "bg-white border-gray-200" : "bg-gray-100 border-gray-200"}`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
            <div className="flex items-center gap-2 mb-2">
  <h4
    className={`font-semibold ${
      isActive ? "text-gray-900" : "text-gray-400"
    }`}
  >
    {festival.name}
  </h4>

  <span
    className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium ${
      !isActive
        ? "border-gray-200 bg-gray-100 text-gray-400"
        : isPriceIncrease
          ? "border-blue-200 bg-blue-50 text-blue-500"
          : isPriceDecrease
            ? "border-orange-200 bg-orange-50 text-orange-600"
            : "border-gray-200 bg-gray-50 text-gray-500"
    }`}
  >
    {percentageChange > 0 ? "+" : ""}
    {percentageChange.toFixed(0)}%
  </span>
</div>



                      <p className={`text-sm flex items-center gap-1 ${isActive ? "text-gray-500" : "text-gray-400"}`}>
                        <Calendar className="w-4 h-4" />
                        {new Date(festival.start_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} - {new Date(festival.end_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </p>
                    </div>

                    <button
                      onClick={() => festival.id && onToggle(festival.id, isActive)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${isActive ? "bg-blue-600" : "bg-gray-200"}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${isActive ? "translate-x-6" : "translate-x-1"}`} />
                    </button>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-gray-200">
                    <button onClick={() => onEdit(festival)} className={`text-sm font-medium ${isActive ? "text-gray-600 hover:text-blue-600" : "text-gray-400 hover:text-gray-500"}`}>Edit</button>
                    <span className="text-gray-300">|</span>
                    <button onClick={() => festival.id && onDelete(festival.id)} className={`text-sm font-medium ${isActive ? "text-gray-600 hover:text-red-600" : "text-gray-400 hover:text-gray-500"}`}>Remove</button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
