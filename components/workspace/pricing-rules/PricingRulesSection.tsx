"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Calendar,
  Plus,
  Edit2,
  Trash2,
  Power,
  CalendarDays,
  Save,
  X,
} from "lucide-react";
import {
  pricingRulesAPI,
  DailyPricing,
  FestivalPeriod,
} from "@/lib/api/pricingRules";
import DateRangePicker from "@/components/ui/DateRangePicker";
import toast from "react-hot-toast";

const DAYS_OF_WEEK = [
  { key: "Monday", label: "Monday", short: "Mon" },
  { key: "Tuesday", label: "Tuesday", short: "Tue" },
  { key: "Wednesday", label: "Wednesday", short: "Wed" },
  { key: "Thursday", label: "Thursday", short: "Thu" },
  { key: "Friday", label: "Friday", short: "Fri" },
  { key: "Saturday", label: "Saturday", short: "Sat" },
  { key: "Sunday", label: "Sunday", short: "Sun" },
];

interface PricingRulesSectionProps {
  refreshTrigger?: number;
}

export default function PricingRulesSection({
  refreshTrigger,
}: PricingRulesSectionProps) {
  const [dailyPricing, setDailyPricing] = useState<
    Record<string, DailyPricing>
  >({});
  const [festivals, setFestivals] = useState<FestivalPeriod[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingFestival, setEditingFestival] = useState<FestivalPeriod | null>(
    null
  );

  const [festivalForm, setFestivalForm] = useState({
    name: "",
    start_date: "",
    end_date: "",
    price_increase: "30",
  });

  const [editFestivalForm, setEditFestivalForm] = useState({
    name: "",
    start_date: "",
    end_date: "",
    price_increase: "30",
  });

  const getTodayDate = () => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  };

  useEffect(() => {
    loadData();
  }, [refreshTrigger]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [daily, festivalData] = await Promise.all([
        pricingRulesAPI.getDailyPricing(),
        pricingRulesAPI.getFestivalPeriods(),
      ]);

      const dailyMap: Record<string, DailyPricing> = {};

      if (Array.isArray(daily)) {
        daily.forEach((d) => {
          dailyMap[d.day_of_week] = d;
        });
      }

      DAYS_OF_WEEK.forEach((day) => {
        if (!dailyMap[day.key]) {
          dailyMap[day.key] = {
            day_of_week: day.key,
            multiplier: 1.0,
          };
        }
      });

      setDailyPricing(dailyMap);
      setFestivals(Array.isArray(festivalData) ? festivalData : []);
    } catch (error) {
      console.error("Error loading pricing rules:", error);
      toast.error("Failed to load pricing rules");
    } finally {
      setLoading(false);
    }
  };

  const handleDailyMultiplierChange = async (day: string, value: string) => {
    const multiplier = parseFloat(value) || 1.0;

    setDailyPricing((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        multiplier,
      },
    }));

    try {
      const existing = dailyPricing[day];

      if (existing?.id) {
        await pricingRulesAPI.updateDailyPricing(existing.id, multiplier);
        toast.success(`${day} pricing updated to ${multiplier}x`);
      } else {
        const created = await pricingRulesAPI.upsertDailyPricing(
          day,
          multiplier
        );
        toast.success(`${day} pricing created`);

        setDailyPricing((prev) => ({
          ...prev,
          [day]: created,
        }));
      }
    } catch (error) {
      console.error("Error updating daily pricing:", error);
      toast.error("Failed to update pricing");
      await loadData();
    }
  };

  const handleAddFestival = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !festivalForm.name ||
      !festivalForm.start_date ||
      !festivalForm.end_date
    ) {
      toast.error("Please fill all required fields");
      return;
    }

    if (festivalForm.start_date > festivalForm.end_date) {
      toast.error("End date must be after start date");
      return;
    }

    try {
      await pricingRulesAPI.createFestivalPeriod({
        name: festivalForm.name,
        start_date: festivalForm.start_date,
        end_date: festivalForm.end_date,
        price_increase: parseFloat(festivalForm.price_increase),
        active: true,
      });

      setFestivalForm({
        name: "",
        start_date: "",
        end_date: "",
        price_increase: "30",
      });

      await loadData();
      toast.success("Festival period added successfully");
    } catch (error: any) {
      console.error("Error adding festival:", error);
      toast.error(error.message || "Failed to add festival period");
    }
  };

  const handleEditFestival = (festival: FestivalPeriod) => {
    console.log("Editing festival:", festival);
    setEditingFestival(festival);
    setEditFestivalForm({
      name: festival.name || "",
      start_date: festival.start_date || "",
      end_date: festival.end_date || "",
      price_increase:
        festival.price_increase !== undefined &&
        festival.price_increase !== null
          ? festival.price_increase.toString()
          : "30",
    });
  };

  const handleCancelEdit = () => {
    setEditingFestival(null);
    setEditFestivalForm({
      name: "",
      start_date: "",
      end_date: "",
      price_increase: "30",
    });
  };

  const handleUpdateFestival = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFestival?.id) return;

    if (editFestivalForm.start_date > editFestivalForm.end_date) {
      toast.error("End date must be after start date");
      return;
    }

    try {
      await pricingRulesAPI.updateFestivalPeriod(editingFestival.id, {
        name: editFestivalForm.name,
        start_date: editFestivalForm.start_date,
        end_date: editFestivalForm.end_date,
        price_increase: parseFloat(editFestivalForm.price_increase),
      });

      toast.success("Festival period updated successfully");
      setEditingFestival(null);
      await loadData();
    } catch (error: any) {
      console.error("Error updating festival:", error);
      toast.error(error.message || "Failed to update festival period");
    }
  };

  const handleToggleFestival = async (id: string | number, active: boolean) => {
    try {
      await pricingRulesAPI.toggleFestivalPeriod(id, !active);
      await loadData();
      toast.success(`Festival ${!active ? "enabled" : "disabled"}`);
    } catch (error) {
      console.error("Error toggling festival:", error);
      toast.error("Failed to toggle festival");
    }
  };

  const handleDeleteFestival = async (id: string | number) => {
    if (!confirm("Are you sure you want to delete this festival period?"))
      return;

    try {
      await pricingRulesAPI.deleteFestivalPeriod(id);
      await loadData();
      toast.success("Festival period deleted");
    } catch (error) {
      console.error("Error deleting festival:", error);
      toast.error("Failed to delete festival");
    }
  };

  const getMultiplierLabel = (multiplier: number) => {
    if (multiplier === 1.0 || multiplier === 1) return "Std";
    const percentage = ((multiplier - 1) * 100).toFixed(0);
    const sign = Number(percentage) >= 0 ? "+" : "";
    return `${sign}${percentage}%`;
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
        <p className="text-gray-500 dark:text-gray-400">
          Loading pricing rules...
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Daily Pricing Calendar */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 rounded-xl p-4 md:p-6 border border-blue-200 dark:border-blue-800">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
            <Calendar className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              Daily Pricing Calendar
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Set price multipliers for each day of the week
            </p>
          </div>
        </div>

        <div className="space-y-3">
          {DAYS_OF_WEEK.map((day, index) => {
            const pricing = dailyPricing[day.key] || { multiplier: 1.0 };
            const multiplier = pricing.multiplier;

            return (
              <motion.div
                key={day.key}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white dark:bg-gray-800 rounded-xl p-4 border-2 border-gray-200 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-500 transition-all"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-lg font-bold text-gray-900 dark:text-white">
                    {day.label}
                  </span>
                  <span
                    className={`px-3 py-1.5 rounded-lg text-sm font-bold ${
                      multiplier === 1.0
                        ? "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300"
                        : multiplier >= 1.3
                        ? "bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border-2 border-orange-300 dark:border-orange-600"
                        : multiplier > 1.0
                        ? "bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-2 border-green-300 dark:border-green-600"
                        : "bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-2 border-blue-300 dark:border-blue-600"
                    }`}
                  >
                    {getMultiplierLabel(multiplier)}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">
                      Multiplier:
                    </label>
                    <input
                      type="number"
                      step="0.05"
                      min="0.5"
                      max="5"
                      value={multiplier}
                      onChange={(e) => {
                        handleDailyMultiplierChange(day.key, e.target.value);
                      }}
                      className="w-full px-4 py-2.5 bg-gray-50 dark:bg-gray-900 border-2 border-gray-300 dark:border-gray-600 rounded-lg text-base font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Example: ₹100,000 →{" "}
                    <span className="font-bold text-gray-900 dark:text-white">
                      ₹{(100000 * multiplier).toLocaleString()}
                    </span>
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Festival Periods */}
      <div className="space-y-6">
        {/* Add/Edit Festival Form */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/10 dark:to-pink-900/10 rounded-xl p-4 md:p-6 border border-purple-200 dark:border-purple-800">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
              <CalendarDays className="w-6 h-6 text-purple-600 dark:text-purple-400" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 dark:text-white">
              {editingFestival
                ? "Edit Festival / Special Period"
                : "Add Festival / Special Period"}
            </h3>
          </div>

          <form
            onSubmit={
              editingFestival ? handleUpdateFestival : handleAddFestival
            }
            className="space-y-4"
          >
            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Festival Name *
              </label>
              <input
                type="text"
                placeholder="e.g., Diwali, Christmas, New Year"
                value={
                  editingFestival ? editFestivalForm.name : festivalForm.name
                }
                onChange={(e) =>
                  editingFestival
                    ? setEditFestivalForm({
                        ...editFestivalForm,
                        name: e.target.value,
                      })
                    : setFestivalForm({ ...festivalForm, name: e.target.value })
                }
                className="w-full px-4 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg text-base font-medium focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Date Range *
              </label>
              <DateRangePicker
                value={{
                  start: editingFestival
                    ? editFestivalForm.start_date
                    : festivalForm.start_date,
                  end: editingFestival
                    ? editFestivalForm.end_date
                    : festivalForm.end_date,
                }}
                onChange={(range) =>
                  editingFestival
                    ? setEditFestivalForm({
                        ...editFestivalForm,
                        start_date: range.start,
                        end_date: range.end,
                      })
                    : setFestivalForm({
                        ...festivalForm,
                        start_date: range.start,
                        end_date: range.end,
                      })
                }
                minDate={getTodayDate()}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                Price Increase *
              </label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-lg font-bold text-purple-600">
                  +
                </span>
                <input
                  type="number"
                  step="5"
                  min="0"
                  value={
                    editingFestival
                      ? editFestivalForm.price_increase
                      : festivalForm.price_increase
                  }
                  onChange={(e) =>
                    editingFestival
                      ? setEditFestivalForm({
                          ...editFestivalForm,
                          price_increase: e.target.value,
                        })
                      : setFestivalForm({
                          ...festivalForm,
                          price_increase: e.target.value,
                        })
                  }
                  className="w-full pl-10 pr-14 py-3 bg-white dark:bg-gray-800 border-2 border-gray-200 dark:border-gray-700 rounded-lg text-base font-bold focus:outline-none focus:ring-2 focus:ring-purple-500"
                  required
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-lg font-bold text-purple-600">
                  %
                </span>
              </div>
              <div className="mt-2 p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg border border-purple-200 dark:border-purple-700">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                  Multiplier:{" "}
                  <span className="font-bold text-purple-600 dark:text-purple-400">
                    {(
                      1 +
                      parseFloat(
                        editingFestival
                          ? editFestivalForm.price_increase
                          : festivalForm.price_increase || "0"
                      ) /
                        100
                    ).toFixed(2)}
                    x
                  </span>
                </p>
                <p className="text-sm font-semibold text-gray-900 dark:text-white">
                  Example: ₹100,000 → ₹
                  {(
                    100000 *
                    (1 +
                      parseFloat(
                        editingFestival
                          ? editFestivalForm.price_increase
                          : festivalForm.price_increase || "0"
                      ) /
                        100)
                  ).toLocaleString()}
                </p>
              </div>
            </div>

            {editingFestival ? (
              <div className="flex gap-3">
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-4 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-500/50"
                >
                  <Save className="w-5 h-5" />
                  Update Festival Period
                </motion.button>
                <motion.button
                  type="button"
                  onClick={handleCancelEdit}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-6 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-bold py-4 rounded-lg border-2 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
                >
                  <X className="w-5 h-5 inline mr-2" />
                  Cancel
                </motion.button>
              </div>
            ) : (
              <motion.button
                type="submit"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-4 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-500/50"
              >
                <Plus className="w-5 h-5" />
                Add Festival Period
              </motion.button>
            )}
          </form>
        </div>

        {/* Active Festival Periods */}
        <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/10 dark:to-pink-900/10 rounded-xl p-4 md:p-6 border border-purple-200 dark:border-purple-800">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Active Festival Periods
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            These apply automatically during specified date ranges
          </p>

          {festivals.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-lg border-2 border-dashed border-purple-300 dark:border-purple-700">
              <CalendarDays className="w-16 h-16 text-purple-300 dark:text-purple-600 mx-auto mb-3" />
              <p className="text-gray-600 dark:text-gray-400 font-semibold">
                No festival periods added yet
              </p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto scrollbar-hide">
              {festivals.map((festival, index) => (
                <motion.div
                  key={festival.id}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className={`rounded-xl p-4 border-2 transition-all ${
                    festival.active
                      ? "bg-white dark:bg-gray-800 border-purple-300 dark:border-purple-600 shadow-md"
                      : "bg-gray-100 dark:bg-gray-800/50 border-gray-300 dark:border-gray-700 opacity-60"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-bold text-lg text-gray-900 dark:text-white">
                          {festival.name}
                        </h4>
                        <span className="px-3 py-1 bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-300 text-sm font-bold rounded-lg border border-purple-300 dark:border-purple-600">
                          +{festival.price_increase || 0}%
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                        {new Date(festival.start_date).toLocaleDateString(
                          "en-US",
                          { month: "short", day: "numeric", year: "numeric" }
                        )}{" "}
                        -{" "}
                        {new Date(festival.end_date).toLocaleDateString(
                          "en-US",
                          { month: "short", day: "numeric", year: "numeric" }
                        )}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          festival.id &&
                          handleToggleFestival(festival.id, festival.active)
                        }
                        className={`p-2.5 rounded-lg transition-all ${
                          festival.active
                            ? "bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 hover:bg-green-200 dark:hover:bg-green-900/50"
                            : "bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-600"
                        }`}
                        title={festival.active ? "Disable" : "Enable"}
                      >
                        <Power className="w-5 h-5" />
                      </button>

                      <button
                        onClick={() => handleEditFestival(festival)}
                        className="p-2.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-all"
                        title="Edit"
                      >
                        <Edit2 className="w-5 h-5" />
                      </button>

                      <button
                        onClick={() =>
                          festival.id && handleDeleteFestival(festival.id)
                        }
                        className="p-2.5 bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/50 transition-all"
                        title="Delete"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
