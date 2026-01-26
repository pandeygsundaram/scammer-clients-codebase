// components/workspace/pricing-rules/PricingRulesSection.tsx
"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Calendar } from "lucide-react";
import { dailyPricingAPI, DailyPricing } from "@/lib/api/dailyPricing";
import { festivalPeriodsAPI, FestivalPeriod } from "@/lib/api/festivalPeriods";
import DateRangePicker from "@/components/ui/DateRangePicker";
import toast from "react-hot-toast";

// Day mapping to match backend format
const DAYS_OF_WEEK = [
  { key: "Monday", backendKey: "mon", label: "Monday", short: "Mon" },
  { key: "Tuesday", backendKey: "tue", label: "Tuesday", short: "Tue" },
  { key: "Wednesday", backendKey: "wed", label: "Wednesday", short: "Wed" },
  { key: "Thursday", backendKey: "thu", label: "Thursday", short: "Thu" },
  { key: "Friday", backendKey: "fri", label: "Friday", short: "Fri" },
  { key: "Saturday", backendKey: "sat", label: "Saturday", short: "Sat" },
  { key: "Sunday", backendKey: "sun", label: "Sunday", short: "Sun" },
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
  const [updating, setUpdating] = useState<string | null>(null);
  const [editingFestival, setEditingFestival] = useState<FestivalPeriod | null>(
    null,
  );

  const [festivalForm, setFestivalForm] = useState({
    name: "",
    start_date: "",
    end_date: "",
    price_increase: "",
  });

  const [editFestivalForm, setEditFestivalForm] = useState({
    name: "",
    start_date: "",
    end_date: "",
    price_increase: "",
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

      // Load both daily pricing and festival periods
      const [daily, festivalData] = await Promise.all([
        dailyPricingAPI.getAll(),
        festivalPeriodsAPI.getAll(),
      ]);

      console.log("Loaded daily pricing:", daily);
      console.log("Loaded festival periods:", festivalData);

      // Process daily pricing
      const dailyMap: Record<string, DailyPricing> = {};

      if (Array.isArray(daily)) {
        daily.forEach((d) => {
          if (d.day) {
            // Convert backend day format (mon, tue) to our format (Monday, Tuesday)
            const dayConfig = DAYS_OF_WEEK.find(
              (day) => day.backendKey === d.day,
            );
            if (dayConfig) {
              dailyMap[dayConfig.key] = {
                ...d,
                price_multiplier:
                  typeof d.price_multiplier === "string"
                    ? parseFloat(d.price_multiplier)
                    : d.price_multiplier,
              };
            }
          }
        });
      }

      // Initialize missing days with default 1.0 multiplier
      DAYS_OF_WEEK.forEach((day) => {
        if (!dailyMap[day.key]) {
          dailyMap[day.key] = {
            day: day.backendKey,
            price_multiplier: 1.0,
          };
        }
      });

      console.log("Processed daily pricing map:", dailyMap);
      setDailyPricing(dailyMap);

      // Process festival periods - all data from backend
      setFestivals(festivalData);
    } catch (error) {
      console.error("Error loading pricing rules:", error);
      toast.error("Failed to load pricing rules");
    } finally {
      setLoading(false);
    }
  };

  const handleDailyMultiplierChange = async (
    displayDay: string,
    value: string,
  ) => {
    const multiplier = parseFloat(value) || 1.0;

    // Find the backend day key
    const dayConfig = DAYS_OF_WEEK.find((d) => d.key === displayDay);
    if (!dayConfig) {
      toast.error("Invalid day selected");
      return;
    }

    const backendDay = dayConfig.backendKey;

    setUpdating(displayDay);

    try {
      // Get current state to check for existing record
      const existing = dailyPricing[displayDay];

      // Optimistically update UI
      setDailyPricing((prev) => ({
        ...prev,
        [displayDay]: {
          ...prev[displayDay],
          price_multiplier: multiplier,
        },
      }));

      if (existing?.id) {
        // Update existing pricing
        console.log(
          `Updating existing record for ${displayDay} (ID: ${existing.id})`,
        );
        await dailyPricingAPI.update(existing.id, {
          price_multiplier: multiplier,
        });
        toast.success(`${dayConfig.label} pricing updated`);
      } else {
        // Create new pricing
        console.log(`Creating new record for ${displayDay} (${backendDay})`);
        const created = await dailyPricingAPI.create({
          day: backendDay,
          price_multiplier: multiplier,
          media_type: "newsagency",
        });

        toast.success(`${dayConfig.label} pricing created`);

        // Update state with created data including the ID
        setDailyPricing((prev) => ({
          ...prev,
          [displayDay]: {
            ...created,
            id: created.id,
            day: backendDay,
            price_multiplier: multiplier,
          },
        }));
      }
    } catch (error) {
      console.error("Error updating daily pricing:", error);

      // Check if it's a duplicate key error
      if (error instanceof Error && error.message.includes("duplicate key")) {
        console.log("Duplicate key error - reloading data to sync state");
        toast.error("Record already exists. Refreshing...");
      } else {
        toast.error("Failed to update pricing");
      }

      // Reload data to sync with backend state
      await loadData();
    } finally {
      setUpdating(null);
    }
  };

  const handleAddFestival = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !festivalForm.name ||
      !festivalForm.start_date ||
      !festivalForm.end_date ||
      !festivalForm.price_increase
    ) {
      toast.error("Please fill all required fields");
      return;
    }

    if (festivalForm.start_date > festivalForm.end_date) {
      toast.error("End date must be after start date");
      return;
    }

    try {
      console.log("📤 Sending festival data:", {
        name: festivalForm.name,
        start_date: festivalForm.start_date,
        end_date: festivalForm.end_date,
        price_increase: parseFloat(festivalForm.price_increase),
        active: true,
        media_type: "newsagency",
      });

      // Send percentage as-is (e.g., 30 for 30%)
      const created = await festivalPeriodsAPI.create({
        name: festivalForm.name,
        start_date: festivalForm.start_date,
        end_date: festivalForm.end_date,
        price_increase: parseFloat(festivalForm.price_increase),
        active: true,
        media_type: "newsagency",
      });

      console.log("📥 Received created festival:", created);

      // Reload data from backend to ensure we have the correct state
      await loadData();

      setFestivalForm({
        name: "",
        start_date: "",
        end_date: "",
        price_increase: "",
      });

      toast.success("Festival period added successfully");
    } catch (error) {
      console.error("Error adding festival:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to add festival period";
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
          : "",
    });
  };

  const handleCancelEdit = () => {
    setEditingFestival(null);
    setEditFestivalForm({
      name: "",
      start_date: "",
      end_date: "",
      price_increase: "",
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
      console.log("📤 Updating festival:", {
        id: editingFestival.id,
        name: editFestivalForm.name,
        start_date: editFestivalForm.start_date,
        end_date: editFestivalForm.end_date,
        price_increase: parseFloat(editFestivalForm.price_increase),
      });

      // Send percentage as-is
      await festivalPeriodsAPI.update(editingFestival.id, {
        name: editFestivalForm.name,
        start_date: editFestivalForm.start_date,
        end_date: editFestivalForm.end_date,
        price_increase: parseFloat(editFestivalForm.price_increase),
      });

      toast.success("Festival period updated successfully");
      setEditingFestival(null);

      // Reload data to get correct state from backend
      await loadData();
    } catch (error) {
      console.error("Error updating festival:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to update festival period";
      toast.error(errorMessage);
    }
  };

  const handleToggleFestival = async (
    id: string | number,
    currentActive: boolean,
  ) => {
    console.log(
      `Toggling festival ${id} from ${currentActive} to ${!currentActive}`,
    );

    // Optimistically update UI immediately
    setFestivals((prev) =>
      prev.map((f) => (f.id === id ? { ...f, active: !currentActive } : f)),
    );

    try {
      await festivalPeriodsAPI.toggle(id, !currentActive);

      // Different toast colors based on state
      if (!currentActive) {
        toast.success("Festival period enabled", {
          icon: "✅",
          style: {
            background: "#10B981",
            color: "#fff",
          },
        });
      } else {
        toast("Festival period disabled", {
          icon: "⚪",
          style: {
            background: "#6B7280",
            color: "#fff",
          },
        });
      }

      // Don't reload - state already updated optimistically
    } catch (error) {
      console.error("Error toggling festival:", error);
      toast.error("Failed to toggle festival");
      // Revert on error
      setFestivals((prev) =>
        prev.map((f) => (f.id === id ? { ...f, active: currentActive } : f)),
      );
    }
  };

  const handleDeleteFestival = async (id: string | number) => {
    try {
      await festivalPeriodsAPI.delete(id);
      toast.success("Festival period deleted successfully");
      // Reload data after delete
      await loadData();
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

  // Helper to get multiplier display (e.g., "1.30x")
  const getMultiplierDisplay = (percentage: number): string => {
    const multiplier = 1 + percentage / 100;
    return `${multiplier.toFixed(2)}x`;
  };

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
        <p className="text-gray-500">Loading pricing rules...</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Daily Pricing Calendar */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-5 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">
            Daily Pricing Calendar
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Set price multipliers for each day of the week
          </p>
        </div>

        <div className="p-6">
          {/* Calculation Note */}
          <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
            <div className="flex-shrink-0">
              <svg
                className="w-5 h-5 text-blue-600 mt-0.5"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div>
              <p className="text-sm text-blue-800">
                <span className="font-semibold">Calculation Note:</span> This
                multiplier applies to the{" "}
                <span className="font-semibold">Position-adjusted Price</span>.
                Final Cost = Format Price × Position Multiplier × Day
                Multiplier.
              </p>
            </div>
          </div>

          {/* Days List */}
          <div className="space-y-3">
            {DAYS_OF_WEEK.map((day, index) => {
              const pricing = dailyPricing[day.key] || {
                price_multiplier: 1.0,
              };
              const multiplier = pricing.price_multiplier || 1.0;
              const isUpdating = updating === day.key;

              return (
                <motion.div
                  key={day.key}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="bg-gray-50 rounded-lg p-4 border border-gray-200"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-base font-semibold text-gray-900">
                      {day.label}
                    </span>
                    <span
                      className={`px-3 py-1 rounded-md text-xs font-semibold ${
                        multiplier === 1.0
                          ? "bg-gray-100 text-gray-700 border border-gray-300"
                          : multiplier < 1.0
                            ? "bg-red-50 text-red-600"
                            : multiplier >= 1.3
                              ? "bg-green-50 text-green-600"
                              : "bg-green-50 text-green-600"
                      }`}
                    >
                      {getMultiplierLabel(multiplier)}
                    </span>
                  </div>

                  <div className="mb-3">
                    <label className="block text-sm text-gray-600 mb-2">
                      Multiplier:
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        step="0.01"
                        min="0.5"
                        max="5"
                        value={multiplier}
                        onChange={(e) => {
                          handleDailyMultiplierChange(day.key, e.target.value);
                        }}
                        disabled={isUpdating}
                        className="w-full px-3 py-2.5 bg-gray-100 border border-gray-200 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50 text-gray-900"
                      />
                      {isUpdating && (
                        <div className="absolute right-3 top-1/2 -translate-y-1/2">
                          <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="p-3 border border-gray-200 rounded-lg bg-white">
                    <p className="text-sm text-gray-600">
                      Example: <span className="text-gray-500">100k →</span>{" "}
                      <span className="font-semibold text-gray-900">
                        ₹{(100000 * multiplier).toLocaleString()}
                      </span>
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Festival Periods */}
      <div className="space-y-6">
        {/* Add/Edit Festival Form */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-5 border-b border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900">
              {editingFestival
                ? "Edit Festival / Special Period"
                : "Add Festival / Special Period"}
            </h3>
          </div>

          <div className="p-6">
            {/* Calculation Note */}
            <div className="mb-6 bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
              <div className="flex-shrink-0">
                <svg
                  className="w-5 h-5 text-blue-600 mt-0.5"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm text-blue-800">
                  <span className="font-semibold">Calculation Note:</span> This
                  multiplier <span className="font-semibold">overrides</span>{" "}
                  the daily multiplier during the specified period. Final Cost =
                  Format Price × Position Multiplier × Festival Multiplier.
                </p>
              </div>
            </div>

            <form
              onSubmit={
                editingFestival ? handleUpdateFestival : handleAddFestival
              }
              className="space-y-5"
            >
              {/* Festival Name */}
              <div>
                <label className="block text-base font-semibold text-gray-900 mb-2">
                  Festival Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Diwali, Christmas"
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
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                  required
                />
              </div>

              {/* Date Range */}
              <div>
                <label className="block text-base font-semibold text-gray-900 mb-2">
                  Date Range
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

              {/* Price Increase */}
              <div>
                <label className="block text-base font-semibold text-gray-900 mb-2">
                  Price Increase (%)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="1"
                    min="0"
                    placeholder="30"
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
                    className="w-full pr-20 pl-4 py-2.5 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                    required
                  />
                  {(editingFestival
                    ? editFestivalForm.price_increase
                    : festivalForm.price_increase) && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-600 font-semibold text-sm pointer-events-none">
                      {getMultiplierDisplay(
                        parseFloat(
                          editingFestival
                            ? editFestivalForm.price_increase
                            : festivalForm.price_increase,
                        ),
                      )}
                    </div>
                  )}
                </div>

                {(editingFestival
                  ? editFestivalForm.price_increase
                  : festivalForm.price_increase) && (
                  <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                    <p className="text-sm text-gray-700">
                      <span className="font-medium">Example Calculation:</span>
                    </p>
                    <p className="text-sm text-blue-700 font-semibold mt-1">
                      Base ₹100,000 → Final ₹
                      {(
                        100000 *
                        (1 +
                          parseFloat(
                            editingFestival
                              ? editFestivalForm.price_increase
                              : festivalForm.price_increase || "0",
                          ) /
                            100)
                      ).toLocaleString()}
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              {editingFestival ? (
                <div className="flex gap-3 pt-2">
                  <motion.button
                    type="submit"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="flex-1 bg-blue-500 text-white font-semibold py-3 rounded-lg hover:bg-blue-600 transition-all shadow-sm"
                  >
                    Update Period
                  </motion.button>
                  <motion.button
                    type="button"
                    onClick={handleCancelEdit}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="px-6 bg-white text-gray-700 font-semibold py-3 rounded-lg border border-gray-300 hover:bg-gray-50 transition-all"
                  >
                    Cancel
                  </motion.button>
                </div>
              ) : (
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="w-full bg-blue-500 text-white font-semibold py-3 rounded-lg hover:bg-blue-600 transition-all shadow-sm flex items-center justify-center gap-2"
                >
                  <Plus className="w-5 h-5" />
                  Add Period
                </motion.button>
              )}
            </form>
          </div>
        </div>

        {/* Active Festival Periods */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-5 border-b border-gray-200">
            <h3 className="text-xl font-semibold text-gray-900">
              Active Periods
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Automatically applied during date ranges
            </p>
          </div>

          <div className="p-6">
            {festivals.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-500">No active periods yet</p>
              </div>
            ) : (
              <div className="space-y-3">
                {festivals.map((festival, index) => {
                  const isActive = festival.active === true;
                  // Ensure unique key - use id if available, otherwise use index
                  const uniqueKey = festival.id
                    ? String(festival.id)
                    : `festival-${index}`;

                  return (
                    <motion.div
                      key={uniqueKey}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className={`rounded-lg p-4 border transition-all ${
                        isActive
                          ? "bg-white border-gray-200"
                          : "bg-gray-100 border-gray-200"
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4
                              className={`text-base font-semibold ${isActive ? "text-gray-900" : "text-gray-500"}`}
                            >
                              {festival.name}
                            </h4>
                            <span
                              className={`px-2 py-0.5 text-xs font-semibold rounded border ${
                                isActive
                                  ? "bg-blue-50 text-blue-700 border-blue-200"
                                  : "bg-gray-200 text-gray-500 border-gray-300"
                              }`}
                            >
                              +{festival.price_increase || 0}%
                            </span>
                          </div>
                          <p
                            className={`text-sm flex items-center gap-2 ${isActive ? "text-gray-600" : "text-gray-400"}`}
                          >
                            <Calendar className="w-4 h-4" />
                            {new Date(festival.start_date).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )}{" "}
                            -{" "}
                            {new Date(festival.end_date).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              },
                            )}
                          </p>
                        </div>

                        <button
                          onClick={() =>
                            festival.id &&
                            handleToggleFestival(festival.id, isActive)
                          }
                          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                            isActive ? "bg-blue-600" : "bg-gray-200"
                          }`}
                        >
                          <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${
                              isActive ? "translate-x-6" : "translate-x-1"
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex items-center gap-2 pt-3 border-t border-gray-200">
                        <button
                          onClick={() => handleEditFestival(festival)}
                          className={`text-sm font-medium ${
                            isActive
                              ? "text-gray-600 hover:text-blue-600"
                              : "text-gray-400 hover:text-gray-500"
                          }`}
                        >
                          Edit
                        </button>

                        <span className="text-gray-300">|</span>

                        <button
                          onClick={() =>
                            festival.id && handleDeleteFestival(festival.id)
                          }
                          className={`text-sm font-medium ${
                            isActive
                              ? "text-gray-600 hover:text-red-600"
                              : "text-gray-400 hover:text-gray-500"
                          }`}
                        >
                          Remove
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
