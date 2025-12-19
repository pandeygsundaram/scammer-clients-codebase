// components/workspace/pricing-rules/PricingRulesSection.tsx
"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit2,
  Trash2,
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
const [dailyPricing, setDailyPricing] = useState<Record<string, DailyPricing>>({});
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
          if (d.day_of_week) {
            dailyMap[d.day_of_week] = d;
          }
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

      // Ensure active property is properly set
      const normalizedFestivals = Array.isArray(festivalData)
        ? festivalData.map((f) => ({
          ...f,
          active: f.active === true || String(f.active) === "true" || Number(f.active) === 1,
        }))
        : [];

      console.log("Loaded festivals with active states:", normalizedFestivals);
      setFestivals(normalizedFestivals);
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
    } catch (error) {
      console.error("Error adding festival:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to add festival period";
      toast.error(errorMessage);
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
    } catch (error) {
      console.error("Error updating festival:", error);
      const errorMessage = error instanceof Error ? error.message : "Failed to update festival period";
      toast.error(errorMessage);
    }
  };

  const handleToggleFestival = async (
    id: string | number,
    currentActive: boolean
  ) => {
    console.log(
      `Toggling festival ${id} from ${currentActive} to ${!currentActive}`
    );
    try {
      await pricingRulesAPI.toggleFestivalPeriod(id, !currentActive);
      toast.success(`Festival ${!currentActive ? "enabled" : "disabled"}`);
      await loadData();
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
    if (multiplier === 1.0 || multiplier === 1) return "Standard";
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
      <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-gray-900">
        <div className="bg-white dark:bg-gray-900 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
          <h3 className="text-base font-semibold text-gray-900 dark:text-white">
            Daily Pricing Calendar
          </h3>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
            Set price multipliers for each day of the week
          </p>
        </div>

        <div className="p-6 space-y-4">
          {DAYS_OF_WEEK.map((day, index) => {
            const pricing = dailyPricing[day.key] || { multiplier: 1.0 };
            const multiplier = pricing.multiplier || 1.0;
     

            return (
              <motion.div
                key={day.key}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
              >
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    {day.label}
                  </span>
                  <span
                    className={`px-3 py-1 rounded-md text-xs font-medium border ${multiplier === 1.0
                      ? "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600"
                      : multiplier < 1.0
                        ? "bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800"
                        : multiplier >= 1.3
                          ? "bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400 border-green-200 dark:border-green-800"
                          : "bg-teal-50 dark:bg-teal-900/20 text-teal-600 dark:text-teal-400 border-teal-200 dark:border-teal-800"
                      }`}
                  >
                    {getMultiplierLabel(multiplier)}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <label className="text-xs font-medium text-gray-600 dark:text-gray-400 whitespace-nowrap">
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
                    className="flex-1 px-3 py-2 bg-white dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div className="mt-3 p-2.5 border border-gray-200 dark:border-gray-700 rounded-md bg-white dark:bg-gray-900">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    Example: ₹100,000 → ₹
                    <span className="font-medium text-gray-900 dark:text-white">
                      {(100000 * multiplier).toLocaleString()}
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
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-gray-900">
          <div className="bg-white dark:bg-gray-900 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              {editingFestival
                ? "Edit Festival / Special Period"
                : "Add Festival / Special Period"}
            </h3>
          </div>

          <div className="p-6">
            <form
              onSubmit={
                editingFestival ? handleUpdateFestival : handleAddFestival
              }
              className="space-y-4"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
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
                      : setFestivalForm({
                        ...festivalForm,
                        name: e.target.value,
                      })
                  }
                  className="w-full px-3 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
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
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
                  Price Increase *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-500">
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
                    className="w-full pl-8 pr-10 py-2 bg-gray-50 dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium text-gray-500">
                    %
                  </span>
                </div>
                <div className="mt-2 p-3 bg-gray-50 dark:bg-gray-800 rounded-md border border-gray-200 dark:border-gray-700">
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Multiplier:{" "}
                    <span className="font-medium text-gray-900 dark:text-white">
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
                  <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                    Example: ₹100,000 → ₹
                    <span className="font-medium text-gray-900 dark:text-white">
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
                    </span>
                  </p>
                </div>
              </div>

              {editingFestival ? (
                <div className="flex gap-3 pt-2">
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-medium py-2.5 px-4 rounded-md transition-colors flex items-center justify-center gap-2 text-sm"
                  >
                    <Save className="w-4 h-4" />
                    Update Festival Period
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={handleCancelEdit}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="px-6 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 font-medium py-2.5 rounded-md border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    <X className="w-4 h-4 inline mr-1.5" />
                    Cancel
                  </motion.button>
                </div>
              ) : (
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-2.5 px-4 rounded-md transition-colors flex items-center justify-center gap-2 text-sm mt-2"
                >
                  <Plus className="w-4 h-4" />
                  Add
                </motion.button>
              )}
            </form>
          </div>
        </div>

        {/* Active Festival Periods */}
        <div className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden bg-white dark:bg-gray-900">
          <div className="bg-white dark:bg-gray-900 px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white">
              Active Festival Periods
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              These apply automatically during specified date ranges
            </p>
          </div>

          <div className="p-6">
            {festivals.length === 0 ? (
              <div className="text-center py-8">
                <CalendarDays className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-3" />
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  No festival periods added yet
                </p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {festivals.map((festival, index) => {
                  const isActive = festival.active === true;
                  console.log(
                    `Rendering festival ${festival.name}, active:`,
                    isActive
                  );

                  return (
                    <motion.div
                      key={festival.id}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className={`rounded-lg p-4 border transition-all ${isActive
                        ? "bg-purple-50 dark:bg-purple-900/10 border-purple-200 dark:border-purple-800"
                        : "bg-gray-100 dark:bg-gray-800 border-gray-300 dark:border-gray-700 opacity-60"
                        }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5">
                            <h4 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
                              {festival.name}
                            </h4>
                            <span className="px-2 py-0.5 bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-300 text-xs font-medium rounded border border-pink-200 dark:border-pink-800 whitespace-nowrap">
                              +{festival.price_increase || 0}%
                            </span>
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            {new Date(festival.start_date).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              }
                            )}{" "}
                            -{" "}
                            {new Date(festival.end_date).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              }
                            )}
                          </p>
                        </div>

                        <button
                          onClick={() =>
                            festival.id &&
                            handleToggleFestival(festival.id, isActive)
                          }
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${isActive
                            ? "bg-blue-600"
                            : "bg-gray-300 dark:bg-gray-600"
                            }`}
                          title={
                            isActive ? "Click to disable" : "Click to enable"
                          }
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isActive ? "translate-x-6" : "translate-x-1"
                              }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 pt-3 border-t border-gray-200 dark:border-gray-700">
                        <button
                          onClick={() => handleEditFestival(festival)}
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-md hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors text-xs font-medium"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          Edit
                        </button>

                        <button
                          onClick={() =>
                            festival.id && handleDeleteFestival(festival.id)
                          }
                          className="flex items-center gap-1.5 px-3 py-1.5 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-md hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors text-xs font-medium"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}