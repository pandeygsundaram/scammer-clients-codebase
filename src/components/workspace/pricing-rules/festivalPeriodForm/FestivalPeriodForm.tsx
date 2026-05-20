"use client";

import { motion } from "motion/react";
import { Plus } from "lucide-react";
import type { FestivalPeriod } from "@/lib/api/festivalPeriods";
import DateRangePicker from "@/components/ui/DateRangePicker";
import { FestivalFormState } from "../pricing.types";
import { getTodayDate,getMultiplierDisplay } from "../pricing.helpers";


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
            <span className="font-semibold">Calculation Note:</span> Enter percentage increase (e.g., 30 for 30% increase). This overrides the daily multiplier during the specified period.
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

          <div>
            <label className="block text-sm text-slate-700 mb-2 font-medium">Price Increase (%)</label>
            <div className="relative">
              <input
                type="number"
                step="1"
                min="0"
                placeholder="30"
                value={form.price_increase}
                onChange={(e) => setForm({ ...form, price_increase: e.target.value })}
                className="w-full pr-20 pl-2 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                required
              />
              {form.price_increase && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-600 font-semibold text-sm pointer-events-none">
                  {getMultiplierDisplay(Number.parseFloat(form.price_increase))}
                </div>
              )}
            </div>

            {form.price_increase && (
              <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <p className="text-sm text-gray-700"><span className="font-medium">Example Calculation:</span></p>
                <p className="text-sm text-blue-700 font-semibold mt-1">
                  Base ₹1,00,000 → Final ₹{(100000 * (1 + Number.parseFloat(form.price_increase || "0") / 100)).toLocaleString("en-IN")}
                </p>
              </div>
            )}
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
