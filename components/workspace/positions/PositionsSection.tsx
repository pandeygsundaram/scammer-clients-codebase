  // components/workspace/positions/PositionsSection.tsx - UPDATED WITH INTER FONT
  "use client";

  import { useState, useEffect } from "react";
  import { motion } from "motion/react";
  import { Inter } from "next/font/google";
  import { Plus, Edit2, Trash2, MapPin, X, Save, Info } from "lucide-react";
  import { adPositionsAPI, AdPosition } from "@/lib/api/adPositions";
  import toast from "react-hot-toast";

  const inter = Inter({ 
    subsets: ["latin"],
    weight: ["300", "400", "500", "600", "700"],
    variable: "--font-inter",
  });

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

    // ✅ FIXED: Generate label from multiplier correctly
    const generateLabel = (multiplier: number): string => {
      // Convert multiplier to percentage increase
      // Example: 1.3 → 30%, 1.5 → 50%, 1.0 → 0%
      const percentageIncrease = ((multiplier - 1) * 100).toFixed(0);

      if (percentageIncrease === "0") {
        return "Std";
      }

      const sign = Number(percentageIncrease) >= 0 ? "+" : "";
      return `${sign}${percentageIncrease}%`;
    };

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setLoading(true);

      try {
        const multiplier = parseFloat(formData.price_multiplier);
        const autoLabel = generateLabel(multiplier);

        console.log("Creating position with multiplier:", multiplier, "label:", autoLabel);

        await adPositionsAPI.create({
          name: formData.name,
          price_multiplier: multiplier,
          label: autoLabel,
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
          label: autoLabel,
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
      <div className={`grid grid-cols-1 lg:grid-cols-2 gap-8 items-start ${inter.className}`}>
        {/* Add New Position OR Edit Position */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">
          <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF]">
            <h3 className="text-base font-semibold text-slate-800">
              {editingPosition ? "Edit Position" : "Add New Position"}
            </h3>
          </div>

          <div className="p-6">
            {editingPosition ? (
              <form onSubmit={handleUpdateSubmit} className="space-y-4">
                {/* Calculation Note */}
                <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3 flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <p className="text-xs text-blue-700 leading-relaxed font-normal">
                    <span className="font-semibold">Calculation Note:</span> This multiplier applies to the <span className="font-semibold">Format Base Price</span>. Final Cost = Format Price × Position Multiplier × Day Multiplier.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Position Name
                  </label>
                  <input
                    type="text"
                    value={editFormData.name}
                    onChange={(e) =>
                      setEditFormData({ ...editFormData, name: e.target.value })
                    }
                    className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none font-normal"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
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
                    className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none font-normal"
                    required
                  />
                  <p className="text-xs text-slate-500 font-normal">
                    {editIncrease === "0"
                      ? "Standard pricing (no change)"
                      : `${
                          Number(editIncrease) >= 0 ? "+" : ""
                        }${editIncrease}% ${
                          Number(editIncrease) < 0 ? "decrease" : "price increase"
                        }`}
                  </p>
                </div>

                <div className="bg-[#F0F5FF] p-4 rounded-lg border border-[#D6E4FF]">
                  <p className="text-xs font-medium text-slate-600 mb-1">
                    Example Calculation:
                  </p>
                  <p className="text-sm text-[#4880FF] font-medium">
                    Base ₹{basePrice.toLocaleString('en-IN')} <span className="mx-1">→</span> Final ₹
                    {editFinalPrice.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="flex-1 h-11 bg-[#4880FF] hover:bg-[#3b6acc] text-white font-medium text-sm shadow-sm transition-all disabled:opacity-50 rounded-md flex items-center justify-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    {loading ? "Updating..." : "Update Position"}
                  </motion.button>

                  <motion.button
                    type="button"
                    onClick={handleCancelEdit}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="px-6 h-11 bg-white text-slate-700 font-medium rounded-md border border-slate-300 hover:bg-slate-50 transition-all"
                  >
                    Cancel
                  </motion.button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Calculation Note */}
                <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3 flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
                  <p className="text-xs text-blue-700 leading-relaxed font-normal">
                    <span className="font-semibold">Calculation Note:</span> Enter multiplier (e.g., 1.3 for 30% increase). Final Cost = Format Price × Position Multiplier × Day Multiplier.
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Position Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g., Front Page"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none font-normal"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-slate-700">
                    Price Multiplier
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0.1"
                    placeholder="1.3"
                    value={formData.price_multiplier}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        price_multiplier: e.target.value,
                      })
                    }
                    className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none font-normal"
                    required
                  />
                  <p className="text-xs text-slate-500 font-normal">
                    {multiplier === 1.0
                      ? "Standard pricing (no change)"
                      : `${Number(increase) >= 0 ? "+" : ""}${increase}% ${
                          Number(increase) < 0 ? "decrease" : "price increase"
                        }`}
                  </p>
                </div>

                <div className="bg-[#F0F5FF] p-4 rounded-lg border border-[#D6E4FF]">
                  <p className="text-xs font-medium text-slate-600 mb-1">
                    Example Calculation:
                  </p>
                  <p className="text-sm text-[#4880FF] font-medium">
                    Base ₹{basePrice.toLocaleString('en-IN')} <span className="mx-1">→</span> Final ₹
                    {finalPrice.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="pt-2">
                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.99 }}
                    className="w-full h-11 bg-[#4880FF] hover:bg-[#3b6acc] text-white font-medium text-sm shadow-sm transition-all disabled:opacity-50 rounded-md flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    {loading ? "Adding..." : "Add Position"}
                  </motion.button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Current Positions */}
        <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden flex flex-col h-full">
          <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF]">
            <h3 className="text-base font-semibold text-slate-800">Current Positions</h3>
            <p className="text-sm text-slate-500 mt-1 font-normal">
              Manage price multipliers for different ad positions
            </p>
          </div>

          <div className="p-6 bg-white flex-1 overflow-y-auto max-h-[700px]">
            {positions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-64 text-slate-400 border-2 border-dashed border-slate-100 rounded-xl bg-slate-50/50">
                <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm border border-slate-100">
                  <MapPin size={24} className="opacity-50" />
                </div>
                <p className="text-sm font-medium text-slate-600">
                  No positions added yet
                </p>
                <p className="text-xs mt-1 text-slate-400 font-normal">
                  Add your first position to see it here
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {positions.map((position, index) => {
                  // ✅ FIXED: Always generate label from multiplier
                  const displayLabel = generateLabel(position.price_multiplier);
                  const examplePrice = (100000 * position.price_multiplier);

                  return (
                    <motion.div
                      key={position.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      className="p-5 rounded-xl border border-slate-100 bg-white shadow-sm hover:shadow-md hover:border-[#D6E4FF] transition-all"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#F0F5FF] text-[#4880FF] flex items-center justify-center text-xs font-bold">
                            #{index + 1}
                          </div>
                          <div>
                            <h4 className="text-base font-medium text-slate-900">{position.name}</h4>
                            <p className="text-xs text-slate-500 mt-1 font-normal">
                              Multiplier: {position.price_multiplier}x
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-[10px] font-medium border border-[#D6E4FF] text-slate-600 bg-[#F0F5FF] px-2 py-0.5 rounded">
                            {displayLabel}
                          </span>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => handleEdit(position)}
                              className="p-1.5 text-slate-400 hover:text-[#4880FF] transition-colors rounded-lg"
                              title="Edit"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(position.id)}
                              className="p-1.5 text-slate-400 hover:text-red-600 transition-colors rounded-lg"
                              title="Delete"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                      
                      <p className="text-sm text-slate-600 mb-3 font-normal">
                        {position.price_multiplier === 1.0
                          ? "Standard pricing (no change)"
                          : position.price_multiplier > 1.0
                          ? `+${((position.price_multiplier - 1) * 100).toFixed(0)}% price increase`
                          : `${((1 - position.price_multiplier) * 100).toFixed(0)}% price decrease`}
                      </p>

                      <div className="bg-slate-50 p-3 rounded-lg text-xs font-normal text-slate-600 border border-slate-100 flex items-center justify-between">
                        <span>Example: ₹100k <span className="text-slate-400">→</span></span>
                        <span className="font-semibold text-slate-900">₹{(examplePrice / 1000).toFixed(0)}k</span>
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
