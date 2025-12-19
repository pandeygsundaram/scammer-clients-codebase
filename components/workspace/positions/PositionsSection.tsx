// components/workspace/positions/PositionsSection.tsx
"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Edit2, Trash2, MapPin, X, Save } from "lucide-react";
import { adPositionsAPI, AdPosition } from "@/lib/api/adPositions";
import toast from "react-hot-toast";

interface PositionsSectionProps {
  refreshTrigger?: number;
}

export default function PositionsSection({
  refreshTrigger,
}: PositionsSectionProps) {
  const [positions, setPositions] = useState<AdPosition[]>([]);
  const [formData, setFormData] = useState({
    name: "",
    price_multiplier: "1.0",
    label: "",
  });
  const [editingPosition, setEditingPosition] = useState<AdPosition | null>(
    null
  );
  const [editFormData, setEditFormData] = useState({
    name: "",
    price_multiplier: "1.0",
    label: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadPositions();
  }, [refreshTrigger]);

  const loadPositions = async () => {
    try {
      const data = await adPositionsAPI.getAll();
      console.log("Loaded positions:", data);
      setPositions(data);
    } catch (error) {
      console.error("Error loading positions:", error);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await adPositionsAPI.create({
        name: formData.name,
        price_multiplier: parseFloat(formData.price_multiplier),
        label: formData.label.trim() || null,
        description: null,
      });

      toast.success("Position added successfully!");
      setFormData({ name: "", price_multiplier: "1.0", label: "" });
      await loadPositions();
    } catch (error: any) {
      console.error("Position creation error:", error);
      toast.error(error.message || "Failed to add position");
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (position: AdPosition) => {
    setEditingPosition(position);
    setEditFormData({
      name: position.name,
      price_multiplier: position.price_multiplier.toString(),
      label: position.label || "",
    });
  };

  const handleCancelEdit = () => {
    setEditingPosition(null);
    setEditFormData({ name: "", price_multiplier: "1.0", label: "" });
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPosition) return;

    setLoading(true);
    try {
      await adPositionsAPI.update(editingPosition.id, {
        name: editFormData.name,
        price_multiplier: parseFloat(editFormData.price_multiplier),
        label: editFormData.label.trim() || null,
      });

      toast.success("Position updated successfully!");
      setEditingPosition(null);
      await loadPositions();
    } catch (error: any) {
      console.error("Position update error:", error);
      toast.error(error.message || "Failed to update position");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this position?")) return;

    try {
      await adPositionsAPI.delete(id);
      toast.success("Position deleted");
      await loadPositions();
    } catch (error: any) {
      console.error(error);
      if (error.message?.includes("marketingcart")) {
        toast.error("Cannot delete: Position is being used in campaigns");
      } else {
        toast.error("Failed to delete position");
      }
    }
  };

  const basePrice = 100000;
  const multiplier = parseFloat(formData.price_multiplier) || 1;
  const finalPrice = basePrice * multiplier;
  const increase = ((multiplier - 1) * 100).toFixed(0);

  const editMultiplier = parseFloat(editFormData.price_multiplier) || 1;
  const editFinalPrice = basePrice * editMultiplier;
  const editIncrease = ((editMultiplier - 1) * 100).toFixed(0);

  // Helper function to check if a label is valid/custom
  const hasValidCustomLabel = (label: string | null | undefined): boolean => {
    if (!label) return false; // null or undefined
    if (typeof label !== "string") return false;
    return label.trim().length > 0; // Has actual content after trimming
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Add New Position OR Edit Position */}
      <div className="border-2 border-gray-200/40 dark:border-yellow-800 rounded-xl overflow-hidden bg-transparent">
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10 p-4 md:p-6 pb-4">
          <div className="flex items-center gap-2">
            <h3 className="text-[17px] tracking-wider text-gray-100 mt-1 mx-2 dark:text-white">
              {editingPosition ? "Edit Position" : "Add New Position"}
            </h3>
          </div>
        </div>
        <div className="border-b-2 border-black/10 dark:border-yellow-800"></div>
        <div className="bg-white dark:bg-gray-900 p-6 pt-16">
          {editingPosition ? (
            // Edit Form
            <form onSubmit={handleUpdateSubmit} className="space-y-4">
              <div>
                <label className="block text-[13px] font-semibold text-gray-500 dark:text-gray-300 mb-1">
                  Position Name
                </label>
                <input
                  type="text"
                  value={editFormData.name}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, name: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-gray-500 dark:text-gray-300 mb-1">
                  Price Multiplier
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  value={editFormData.price_multiplier}
                  onChange={(e) =>
                    setEditFormData({
                      ...editFormData,
                      price_multiplier: e.target.value,
                    })
                  }
                  className="w-full px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 font-medium"
                  required
                />
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  {editIncrease === "0"
                    ? "Standard pricing (no change)"
                    : `${
                        Number(editIncrease) >= 0 ? "+" : ""
                      }${editIncrease}% ${
                        Number(editIncrease) < 0 ? "decrease" : "increase"
                      }`}
                </p>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-gray-500 dark:text-gray-300 mb-1">
                  Label (Optional)
                </label>
                <input
                  type="text"
                  placeholder="+50%"
                  value={editFormData.label}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, label: e.target.value })
                  }
                  className="w-full px-4 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 font-medium"
                />
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Leave blank for auto-generated label
                </p>
              </div>

              <div className="bg-yellow-100 dark:bg-yellow-900/30 border-2 border-yellow-300 dark:border-yellow-700 rounded-lg p-4">
                <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Example Calculation:
                </p>
                <p className="text-lg font-bold text-gray-900 dark:text-white">
                  Base ₹{basePrice.toLocaleString()} → Final ₹
                  {editFinalPrice.toLocaleString()}
                </p>
              </div>

              <div className="flex gap-3">
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="flex-1 bg-gradient-to-r from-orange-600 to-yellow-600 text-white font-bold py-4 rounded-lg hover:from-orange-700 hover:to-yellow-700 transition-all disabled:opacity-50 shadow-lg shadow-orange-500/50"
                >
                  <Save className="w-5 h-5 inline mr-2" />
                  {loading ? "Updating..." : "Update Position"}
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
            </form>
          ) : (
            // Add Form
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[13px] font-semibold text-gray-500 dark:text-gray-300 mb-1">
                  Position Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Premium Front"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2"
                  required
                />
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-gray-500 dark:text-gray-300 mb-1">
                  Price Multiplier
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  placeholder="1.0"
                  value={formData.price_multiplier}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      price_multiplier: e.target.value,
                    })
                  }
                  className="w-full px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2"
                  required
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {multiplier === 1.0
                    ? "Standard pricing (no change)"
                    : `${Number(increase) >= 0 ? "+" : ""}${increase}% ${
                        Number(increase) < 0 ? "decrease" : "increase"
                      }`}
                </p>
              </div>

              <div>
                <label className="block text-[13px] font-semibold text-gray-500 dark:text-gray-300 mb-1">
                  Label (Optional)
                </label>
                <input
                  type="text"
                  placeholder="e.g., +50%"
                  value={formData.label}
                  onChange={(e) =>
                    setFormData({ ...formData, label: e.target.value })
                  }
                  className="w-full px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2"
                />
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Leave blank for auto-generated label
                </p>
              </div>

              <div className="bg-[#FFFBEB] dark:bg-yellow-900/30 border-2 border-yellow-100 dark:border-yellow-700 rounded-lg p-4">
                <p className="text-[13px] tracking-wide text-gray-500 dark:text-gray-300 mb-1">
                  Example Calculation:
                </p>
                <p className="text-[13px] tracking-wider text-red-700 dark:text-white">
                  Base ₹{basePrice.toLocaleString()} → Final ₹
                  {finalPrice.toLocaleString()}
                </p>
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className="w-full  bg-orange-600  text-white font-bold py-2 rounded-lg hover:from-orange-700 hover:to-yellow-700 transition-all disabled:opacity-50 shadow-lg shadow-orange-500/50"
              >
                {/* w-full bg-purple-300 text-white font-bold py-2 rounded-lg hover:bg-purple-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/50 */}
                <Plus className="w-5 h-5 inline mr-2" />
                {loading ? "Adding..." : "Add Position"}
              </motion.button>
            </form>
          )}
        </div>
      </div>

      {/* Current Positions */}
      <div className="border-2 border-gray-200/40 dark:border-yellow-800 rounded-xl overflow-hidden bg-transparent">
        <div className="bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/10 dark:to-orange-900/10 p-4 md:p-4 pb-2">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[17px] tracking-wider font-semibold text-gray-600 mt-1 mx-1 dark:text-white">
                Current Positions
              </h3>
              <p className="text-[12px] text-gray-600 mx-1 mt-1.5 dark:text-gray-400">
                Manage price multipliers for different ad positions
              </p>
            </div>
            <button
              onClick={loadPositions}
              className="p-2 hover:bg-orange-100 dark:hover:bg-orange-900/30 rounded-lg transition-colors"
              title="Refresh"
            ></button>
          </div>
        </div>
        <div className="border-b-2 border-black/10 dark:border-yellow-800"></div>
        <div className="bg-white dark:bg-gray-900 p-4 md:p-6">
          {positions.length === 0 ? (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              <MapPin className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No positions added yet</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[600px] overflow-y-auto scrollbar-hide">
              {positions.map((position, index) => {
                const increase = (
                  (position.price_multiplier - 1) *
                  100
                ).toFixed(0);

                // CRITICAL FIX: Use the helper function to properly validate labels
                const hasCustomLabel = hasValidCustomLabel(position.label);

                // Generate display label
                const displayLabel = hasCustomLabel
                  ? (position.label as string).trim()
                  : increase === "0"
                  ? "Std"
                  : `${Number(increase) >= 0 ? "+" : ""}${increase}%`;

                // Debug log to help troubleshoot
                console.log(`Position: ${position.name}`, {
                  raw_label: position.label,
                  hasCustomLabel,
                  displayLabel,
                  increase,
                });

                return (
                  <motion.div
                    key={position.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white dark:bg-gray-800 rounded-lg p-4 border-2 border-black/10 dark:border-orange-700 hover:shadow-md transition-shadow"
                  >
                    {/*  <div className="border-b-2 border-black/10 dark:border-yellow-800"></div> */}
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className=" text-gray-600 font-semibold text-[16px] dark:text-white">
                          {position.name}
                        </h4>
                        <p className="text-[13px] font-semibold text-gray-600 dark:text-gray-400 mt-1">
                          Multiplier:{" "}
                          <span className="font-semibold text-[13px]">
                            {position.price_multiplier}x
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-5 py-1 rounded-lg text-[12px] font-semibold bg-transparent border-2 border-orange-400 text-orange-600 dark:text-orange-400">
                          {displayLabel}
                        </span>
                        <button
                          onClick={() => handleEdit(position)}
                          className="p-2 hover:bg-blue-100 dark:hover:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(position.id)}
                          className="p-2 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="bg-gray-100 dark:bg-orange-900/20 rounded-lg p-3 border dark:border-orange-800">
                      {/* <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                        {increase === "0"
                          ? "Standard pricing (no change)"
                          : `${
                              Number(increase) >= 0 ? "+" : ""
                            }${increase}% price ${
                              Number(increase) < 0 ? "decrease" : "increase"
                            }`}
                      </p> */}
                      <p className="text-[12px] font-semibold  text-gray-500 dark:text-white">
                        Example: Base ₹100,000 → Final ₹
                        {(100000 * position.price_multiplier).toLocaleString()}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
