"use client";

import { motion } from "motion/react";
import { Plus } from "lucide-react";
import type { FestivalPeriod } from "@/lib/api/festivalPeriods";
import DateRangePicker from "@/components/ui/DateRangePicker";
import { FestivalFormState } from "../pricing.types";
import { getTodayDate } from "../pricing.helpers";


type Props = {
  editingFestival: FestivalPeriod | null;
  festivalForm: FestivalFormState;
  editFestivalForm: FestivalFormState;
  setFestivalForm: (value: FestivalFormState) => void;
  setEditFestivalForm: (value: FestivalFormState) => void;
  onSubmit: (e: React.FormEvent) => void;
  onCancelEdit: () => void;
};

export function FestivalPeriodForm({
  editingFestival,
  festivalForm,
  editFestivalForm,
  setFestivalForm,
  setEditFestivalForm,
  onSubmit,
  onCancelEdit,
}: Props) {
  const form = editingFestival ? editFestivalForm : festivalForm;
  const setForm = editingFestival ? setEditFestivalForm : setFestivalForm;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      <div className="px-6 py-5 border-b border-gray-200">
        <h3 className="text-xl font-semibold text-gray-900">
          {editingFestival ? "Edit Festival / Special Period" : "Add Festival / Special Period"}
        </h3>
      </div>

      <div className="p-6">
        <div className="mb-6 bg-blue-50/50 border border-blue-200 rounded-lg p-4 flex gap-3">
          <p className="text-[14px] text-blue-800">
            <span className="font-semibold">Calculation Note:</span> Enter the direct price multiplier (e.g., 1.3 for a 30% increase). This overrides the daily multiplier during the specified period.
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-5">
          <div>
            <label className="block text-sm text-slate-700 mb-2 font-medium">Festival Name</label>
            <input
              type="text"
              placeholder="e.g., Diwali, Christmas"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-2 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
              required
            />
          </div>

          <div>
            <label className="block text-sm text-slate-700 mb-2 font-medium">Date Range</label>
            <DateRangePicker
              value={{ start: form.start_date, end: form.end_date }}
              onChange={(range) => setForm({ ...form, start_date: range.start, end_date: range.end })}
              minDate={getTodayDate()}
            />
          </div>

          <div className="space-y-2">
            {(() => {
              const multiplier = Number.parseFloat(form.price_increase);
              const hasValidMultiplier = Number.isFinite(multiplier);
              const percentageChange = hasValidMultiplier
                ? (multiplier - 1) * 100
                : 0;
              const isIncrease = hasValidMultiplier && multiplier > 1;
              const isDecrease = hasValidMultiplier && multiplier < 1;

              return (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <label className="block text-sm font-semibold text-slate-700">
                      Price Multiplier
                    </label>

                    {hasValidMultiplier && (
                      <span
                        className="inline-flex shrink-0 items-center rounded-lg px-2.5 py-1 text-xs font-medium"
                        style={{
                          color: isIncrease
                            ? "#059669"
                            : isDecrease
                              ? "#C2410C"
                              : "#64748B",
                          backgroundColor: isIncrease
                            ? "#ECFDF5"
                            : isDecrease
                              ? "#FFF7ED"
                              : "#F8FAFC",
                          border: `1px solid ${
                            isIncrease
                              ? "#A7F3D0"
                              : isDecrease
                                ? "#FCD34D"
                                : "#CBD5E1"
                          }`,
                        }}
                      >
                        {multiplier === 1
                          ? "0% no change"
                          : `${percentageChange > 0 ? "+" : ""}${percentageChange.toFixed(
                              1,
                            )}% ${isIncrease ? "price increase" : "price decrease"}`}
                      </span>
                    )}
                  </div>

                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    placeholder="1.0"
                    value={form.price_increase}
                    onChange={(e) =>
                      setForm({ ...form, price_increase: e.target.value })
                    }
                    className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm font-normal text-slate-900 transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4880FF] focus:ring-offset-0"
                    required
                  />

                  {hasValidMultiplier && (
                    <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4">
                      <p className="text-sm text-gray-700">
                        <span className="font-medium">Example Calculation:</span>
                      </p>
                      <p className="mt-1 text-sm font-semibold text-blue-700">
                        Base ₹1,00,000 → Final ₹
                        {(100000 * multiplier).toLocaleString("en-IN")}
                      </p>
                    </div>
                  )}
                </>
              );
            })()}
          </div>

          {editingFestival ? (
            <div className="flex gap-3 pt-2">
              <motion.button type="submit" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="flex-1 bg-blue-500 text-white font-semibold py-3 rounded-lg hover:bg-blue-600 transition-all shadow-sm">
                Update Period
              </motion.button>
              <motion.button type="button" onClick={onCancelEdit} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="px-6 bg-white text-gray-700 font-semibold py-3 rounded-lg border border-gray-300 hover:bg-gray-50 transition-all">
                Cancel
              </motion.button>
            </div>
          ) : (
            <motion.button type="submit" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }} className="w-full bg-blue-500 text-white font-semibold py-2 rounded-lg hover:bg-blue-600 transition-all shadow-sm flex items-center justify-center gap-2">
              <Plus className="w-5 h-5" /> Add Period
            </motion.button>
          )}
        </form>
      </div>
    </div>
  );
}
