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
  });
  const [editingPosition, setEditingPosition] = useState<AdPosition | null>(
    null,
  );
  const [editFormData, setEditFormData] = useState({
    name: "",
    price_multiplier: "1.0",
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

  // Helper function to generate label from multiplier
  const generateLabel = (multiplier: number): string => {
    const increase = ((multiplier - 1) * 100).toFixed(0);

    if (increase === "0") {
      return "Std";
    }

    return `${Number(increase) >= 0 ? "+" : ""}${increase}%`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const multiplier = parseFloat(formData.price_multiplier);
      const autoLabel = generateLabel(multiplier);

      await adPositionsAPI.create({
        name: formData.name,
        price_multiplier: multiplier,
        label: autoLabel, // Auto-generated label
        description: null,
      });

      toast.success("Position added successfully!");
      setFormData({ name: "", price_multiplier: "1.0" });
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
    });
  };

  const handleCancelEdit = () => {
    setEditingPosition(null);
    setEditFormData({ name: "", price_multiplier: "1.0" });
  };

  const handleUpdateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPosition) return;

    setLoading(true);
    try {
      const multiplier = parseFloat(editFormData.price_multiplier);
      const autoLabel = generateLabel(multiplier);

      await adPositionsAPI.update(editingPosition.id, {
        name: editFormData.name,
        price_multiplier: multiplier,
        label: autoLabel, // Auto-generated label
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

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Add New Position OR Edit Position */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">
            {editingPosition ? "Edit Position" : "Add New Position"}
          </h3>
        </div>

        <div className="p-6">
          {editingPosition ? (
            // Edit Form
            <form onSubmit={handleUpdateSubmit} className="space-y-5">
              {/* Calculation Note */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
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
                    <span className="font-semibold">Calculation Note:</span>{" "}
                    This multiplier applies to the{" "}
                    <span className="font-semibold">Format Base Price</span>.
                    Final Cost = Format Price × Position Multiplier × Day
                    Multiplier.
                  </p>
                </div>
              </div>

              {/* Position Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Position Name
                </label>
                <input
                  type="text"
                  value={editFormData.name}
                  onChange={(e) =>
                    setEditFormData({ ...editFormData, name: e.target.value })
                  }
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                  required
                />
              </div>

              {/* Price Multiplier */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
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
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  {editIncrease === "0"
                    ? "Standard pricing (no change)"
                    : `${
                        Number(editIncrease) >= 0 ? "+" : ""
                      }${editIncrease}% ${
                        Number(editIncrease) < 0 ? "decrease" : "price increase"
                      }`}
                </p>
              </div>

              {/* Example Calculation */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-gray-700 mb-1">
                  Example Calculation:
                </p>
                <p className="text-base font-semibold text-blue-700">
                  Base ₹{basePrice.toLocaleString()} → Final ₹
                  {editFinalPrice.toLocaleString()}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  className="flex-1 bg-blue-500 text-white font-semibold py-3 rounded-lg hover:bg-blue-600 transition-all disabled:opacity-50 shadow-sm flex items-center justify-center gap-2"
                >
                  <Save className="w-5 h-5" />
                  {loading ? "Updating..." : "Update Position"}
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
            </form>
          ) : (
            // Add Form
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Calculation Note */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex gap-3">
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
                    <span className="font-semibold">Calculation Note:</span>{" "}
                    This multiplier applies to the{" "}
                    <span className="font-semibold">Format Base Price</span>.
                    Final Cost = Format Price × Position Multiplier × Day
                    Multiplier.
                  </p>
                </div>
              </div>

              {/* Position Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Position Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Front"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                  required
                />
              </div>

              {/* Price Multiplier */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Price Multiplier
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  placeholder="1.5"
                  value={formData.price_multiplier}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      price_multiplier: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  {multiplier === 1.0
                    ? "Standard pricing (no change)"
                    : `${Number(increase) >= 0 ? "+" : ""}${increase}% ${
                        Number(increase) < 0 ? "decrease" : "price increase"
                      }`}
                </p>
              </div>

              {/* Example Calculation */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-gray-700 mb-1">
                  Example Calculation:
                </p>
                <p className="text-base font-semibold text-blue-700">
                  Base ₹{basePrice.toLocaleString()} → Final ₹
                  {finalPrice.toLocaleString()}
                </p>
              </div>

              {/* Submit Button */}
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                className="w-full bg-blue-500 text-white font-semibold py-3 rounded-lg hover:bg-blue-600 transition-all disabled:opacity-50 shadow-sm flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                {loading ? "Adding..." : "Add Position"}
              </motion.button>
            </form>
          )}
        </div>
      </div>

      {/* Current Positions */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">
            Current Positions
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Manage price multipliers for different ad positions
          </p>
        </div>

        <div className="p-6">
          {positions.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500 text-base">No positions added yet</p>
            </div>
          ) : (
            <div className="space-y-4">
              {positions.map((position, index) => {
                const increase = (
                  (position.price_multiplier - 1) *
                  100
                ).toFixed(0);

                // Always generate label from multiplier
                const displayLabel = generateLabel(position.price_multiplier);

                const examplePrice = (
                  100000 * position.price_multiplier
                ).toLocaleString();

                return (
                  <motion.div
                    key={position.id}
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="bg-white rounded-lg border border-gray-200 p-5 hover:border-gray-300 hover:shadow-sm transition-all"
                  >
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className="text-lg font-semibold text-gray-900 mb-1">
                          {position.name}
                        </h4>
                        <p className="text-sm text-gray-600">
                          Multiplier:{" "}
                          <span className="font-medium">
                            {position.price_multiplier}x
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1.5 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                          {displayLabel}
                        </span>
                        <button
                          onClick={() => handleEdit(position)}
                          className="p-2 hover:bg-gray-100 text-gray-600 rounded-lg transition-colors"
                          title="Edit"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(position.id)}
                          className="p-2 hover:bg-gray-100 text-gray-600 rounded-lg transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <p className="text-sm text-gray-600">
                        {increase === "0"
                          ? "Standard pricing (no change)"
                          : `${Number(increase) >= 0 ? "+" : ""}${increase}% price ${
                              Number(increase) < 0 ? "decrease" : "increase"
                            }`}
                      </p>
                      <p className="text-sm text-gray-900 mt-2">
                        Example: <span className="text-gray-600">100k →</span>{" "}
                        <span className="font-semibold">₹{examplePrice}</span>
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
