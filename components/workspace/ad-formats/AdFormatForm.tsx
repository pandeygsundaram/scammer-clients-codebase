"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Plus, X } from "lucide-react";
import { adFormatsAPI } from "@/lib/api/adFormats";
import { API_ENDPOINTS } from "@/lib/api/config";
import toast from "react-hot-toast";

interface Category {
  id: string;
  name: string;
}

interface CustomDimension {
  length: string;
  width: string;
  image: File | null;
}

interface AdFormatFormProps {
  onSuccess?: () => void;
}

export default function AdFormatForm({ onSuccess }: AdFormatFormProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    format_type: "standard" as "standard" | "custom",
    name: "",
    length_cm: "",
    width_cm: "",
    base_price: "",
    category: "",
    image: null as File | null,
  });

  const [customDimensions, setCustomDimensions] = useState<CustomDimension[]>(
    []
  );
  const [customPrice, setCustomPrice] = useState("25");
  const [area, setArea] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(true);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setCategoriesLoading(true);

      const hardcodedToken =
        "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzcxMjE3NDAxLCJpYXQiOjE3NjM0NDE0MDEsImp0aSI6IjE1MjZmY2M5NjljODQ0ZDlhN2RjYTY3MmJhYjA0NDcwIiwidXNlcl9pZCI6IjgyZGFjZmJjLWNiZmUtNGJhNi1hY2I1LTAxNmYzZGQ2NmJjYSJ9.RHyeYMV4LKQb_1nzYWW8oGYxGC-4Olgt9kqp9BOjVBw";

      const response = await fetch(API_ENDPOINTS.adCategory.getAll, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${hardcodedToken}`,
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log("Categories API Response:", data);

      let cats: Category[] = [];

      // Handle the response structure from your API
      if (data?.data?.results && Array.isArray(data.data.results)) {
        cats = data.data.results;
      } else if (data?.results && Array.isArray(data.results)) {
        cats = data.results;
      } else if (Array.isArray(data)) {
        cats = data;
      }

      console.log("Parsed Categories:", cats);

      setCategories(cats);

      if (cats.length > 0) {
        setFormData((prev) => ({ ...prev, category: cats[0].id }));
      } else {
        toast.error("No categories found");
      }
    } catch (error: any) {
      console.error("Failed to load categories:", error);
      toast.error(`Failed to load categories: ${error.message}`);
      setCategories([]);
    } finally {
      setCategoriesLoading(false);
    }
  };

  useEffect(() => {
    if (formData.format_type === "standard") {
      const length = parseFloat(formData.length_cm) || 0;
      const width = parseFloat(formData.width_cm) || 0;
      setArea(length * width);
    }
  }, [formData.length_cm, formData.width_cm, formData.format_type]);

  const handleAddCustomDimension = () => {
    setCustomDimensions([
      ...customDimensions,
      { length: "", width: "", image: null },
    ]);
  };

  const handleRemoveCustomDimension = (index: number) => {
    setCustomDimensions(customDimensions.filter((_, i) => i !== index));
  };

  const handleCustomDimensionChange = (
    index: number,
    field: keyof CustomDimension,
    value: any
  ) => {
    const updated = [...customDimensions];
    updated[index] = { ...updated[index], [field]: value };
    setCustomDimensions(updated);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (formData.format_type === "standard") {
        if (!formData.category) {
          toast.error("Please select a category");
          setLoading(false);
          return;
        }

        console.log("Submitting standard format:", {
          format_type: "standard",
          name: formData.name,
          category: formData.category,
          dimensions: `${formData.length_cm}*${formData.width_cm}`,
          area_sq_cm:
            parseFloat(formData.length_cm) * parseFloat(formData.width_cm),
          price: parseFloat(formData.base_price),
          media_type: "newspaper",
        });

        await adFormatsAPI.create({
          format_type: "standard",
          name: formData.name,
          category: formData.category,
          dimensions: `${formData.length_cm}*${formData.width_cm}`,
          area_sq_cm:
            parseFloat(formData.length_cm) * parseFloat(formData.width_cm),
          price: parseFloat(formData.base_price),
          media_type: "newspaper",
          image: formData.image,
        });

        toast.success("Format added successfully!");

        setFormData({
          format_type: "standard",
          name: "",
          length_cm: "",
          width_cm: "",
          base_price: "",
          category: categories[0]?.id || "",
          image: null,
        });
      } else {
        // Custom format
        if (customDimensions.length === 0) {
          toast.error("Please add at least one dimension");
          setLoading(false);
          return;
        }

        if (!formData.category) {
          toast.error("Please select a category");
          setLoading(false);
          return;
        }

        console.log("Submitting custom format:", {
          format_type: "custom",
          category: formData.category,
          price: parseFloat(customPrice),
          media_type: "newspaper",
          custom_dimensions: customDimensions,
        });

        await adFormatsAPI.create({
          format_type: "custom",
          category: formData.category,
          price: parseFloat(customPrice),
          media_type: "newspaper",
          custom_dimensions: customDimensions.map((d) => ({
            length: parseFloat(d.length),
            width: parseFloat(d.width),
            image: d.image,
          })),
        });

        toast.success("Custom format added successfully!");

        setCustomDimensions([]);
        setCustomPrice("25");
        setFormData((prev) => ({ ...prev, category: categories[0]?.id || "" }));
      }

      onSuccess?.();
    } catch (err: any) {
      console.error("Error creating format:", err);
      toast.error(err.message || "Failed to create format");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="border-2 border-gray-100 dark:border-gray-700 rounded-lg overflow-hidden bg-transparent">
      <div className="bg-gradient-to-r from-pink-50 to-pink-100 dark:bg-pink-800/20 px-6 py-6 border-b-2 border-gray-200 dark:border-gray-700">
        <h3 className="text-[14px] tracking-wider text-gray-900 dark:text-white">
          Add New Format
        </h3>
      </div>

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="p-6 space-y-5"
      >
        <div>
          <label className="block text-[13px] font-semibold text-gray-500 dark:text-gray-300 mb-1">
            Format Type
          </label>
          <select
            value={formData.format_type}
            onChange={(e) =>
              setFormData({ ...formData, format_type: e.target.value as any })
            }
            className="w-full px-4 py-1 bg-white dark:bg-gray-800 text-black dark:text-white border-2 border-gray-300 dark:border-white rounded-lg focus:outline-none focus:ring-0 focus:border-gray-300 font-medium"
          >
            <option value="standard">Standard Format</option>
            <option value="custom">Custom Dimensions</option>
          </select>
        </div>

        <AnimatePresence mode="wait">
          {formData.format_type === "standard" ? (
            <motion.div
              key="standard"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              <div>
                <label className="block text-[13px] font-semibold text-gray-500 dark:text-gray-300 mb-1">
                  Format Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Double Spread, Full Page"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 "
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-gray-500 dark:text-gray-300 mb-1">
                    Length (cm)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g., 72"
                    value={formData.length_cm}
                    onChange={(e) =>
                      setFormData({ ...formData, length_cm: e.target.value })
                    }
                    className="w-full px-3 py-1 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none"
                    required
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-gray-500 dark:text-gray-300 mb-1">
                    Width (cm)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g., 50"
                    value={formData.width_cm}
                    onChange={(e) =>
                      setFormData({ ...formData, width_cm: e.target.value })
                    }
                    className="w-full px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[13px] font-semibold text-gray-500 dark:text-gray-300 mb-1">
                    Area (sq cm)
                  </label>
                  <input
                    type="text"
                    value={area.toFixed(2)}
                    disabled
                    className="w-full px-2 py-1 bg-gray-100 dark:bg-gray-800 border-2 border-gray-300= dark:border-gray-700 rounded-lg text-gray-500 dark:text-gray-400 font-medium"
                  />
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                    Auto-calculated
                  </p>
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-gray-500 dark:text-gray-300 mb-1">
                    Base Price (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g., 950000"
                    value={formData.base_price}
                    onChange={(e) =>
                      setFormData({ ...formData, base_price: e.target.value })
                    }
                    className="w-full px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none"
                    required
                  />
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="custom"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-lg p-3 border-2 border-purple-200 dark:border-purple-700">
                <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                  Price/sq cm: ₹{customPrice}
                </span>
                <span className="text-xs text-purple-600 dark:text-purple-400">
                  Add Dimensions
                </span>
              </div>

              <div className="space-y-3">
                {customDimensions.map((dim, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white dark:bg-gray-800 rounded-lg p-4 border-2 border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-gray-700 dark:text-gray-300">
                        Dimension {index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomDimension(index)}
                        className="p-1 hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 rounded transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="number"
                        step="0.01"
                        placeholder="Length (cm)"
                        value={dim.length}
                        onChange={(e) =>
                          handleCustomDimensionChange(
                            index,
                            "length",
                            e.target.value
                          )
                        }
                        className="px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                        required
                      />
                      <input
                        type="number"
                        step="0.01"
                        placeholder="Width (cm)"
                        value={dim.width}
                        onChange={(e) =>
                          handleCustomDimensionChange(
                            index,
                            "width",
                            e.target.value
                          )
                        }
                        className="px-3 py-2 bg-gray-50 dark:bg-gray-900 border border-gray-300 dark:border-gray-600 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                        required
                      />
                    </div>
                  </motion.div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddCustomDimension}
                className="w-full py-3 border-2 border-dashed border-purple-300 dark:border-purple-700 rounded-lg text-purple-600 dark:text-purple-400 font-semibold hover:bg-purple-50 dark:hover:bg-purple-900/20 transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Dimension
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <div>
          <label className="block text-[13px] font-semibold text-gray-500 dark:text-gray-300 mb-1">
            Category *
          </label>
          <select
            value={formData.category}
            onChange={(e) =>
              setFormData({ ...formData, category: e.target.value })
            }
            className="w-full px-2 py-1 bg-white dark:bg-gray-800 text-gray-900 dark:text-white border-2 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none font-medium"
            required
            disabled={categoriesLoading}
          >
            {categoriesLoading && (
              <option value="">Loading categories...</option>
            )}
            {!categoriesLoading && categories.length === 0 && (
              <option value="">No categories available</option>
            )}
            {!categoriesLoading &&
              categories.length > 0 &&
              categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
          </select>
          {formData.format_type === "custom" && (
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Custom dimension ads are always in the Standard category
            </p>
          )}
          {!categoriesLoading && categories.length === 0 && (
            <p className="text-xs text-red-500 dark:text-red-400 mt-1">
              ⚠️ Failed to load categories. Please refresh the page.
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Format Image (Optional)
          </label>
          <div className="border-2 border-gray-100 dark:border-gray-700 rounded-lg p-1 text-center transition-colors cursor-pointer bg-white dark:bg-gray-800">
            <input
              type="file"
              accept="image/*"
              onChange={(e) =>
                setFormData({ ...formData, image: e.target.files?.[0] || null })
              }
              className="hidden"
              id="format-image"
            />
            <label htmlFor="format-image" className="cursor-pointer">
              <span className="text-sm font-bold text-gray-600 dark:text-gray-400">
                Choose File
              </span>
              <span className="text-sm text-gray-400 dark:text-gray-500 ml-2">
                {formData.image ? formData.image.name : "No file chosen"}
              </span>
            </label>
          </div>
          {formData.format_type === "custom" && (
            <p className="text-xs text-purple-600 dark:text-purple-400 mt-1">
              This image will be displayed in the Live Preview above the
              position section
            </p>
          )}
        </div>

        <motion.button
          type="submit"
          disabled={loading || categoriesLoading || categories.length === 0}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-purple-300 text-white font-bold py-2 rounded-lg hover:bg-purple-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-purple-500/50"
        >
          {loading
            ? "Adding..."
            : formData.format_type === "custom"
            ? `+ Add ${customDimensions.length} Formats`
            : "+ Add Format"}
        </motion.button>
      </motion.form>
    </div>
  );
}
