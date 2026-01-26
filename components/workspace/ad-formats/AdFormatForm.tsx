"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, X, Upload } from "lucide-react";
import { adFormatsAPI } from "@/lib/api/adFormats";
import { API_ENDPOINTS, getAuthToken } from "@/lib/api/config";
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
    [],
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
      const token = await getAuthToken();

      console.log(
        "🔍 Fetching categories from:",
        API_ENDPOINTS.adCategory.getAll,
      );

      // Try multiple URLs with different parameters
      const urls = [
        `${API_ENDPOINTS.adCategory.getAll}?media_type=newsagency&page_size=100`,
        `${API_ENDPOINTS.adCategory.getAll}?page_size=100`,
        API_ENDPOINTS.adCategory.getAll,
      ];

      for (const url of urls) {
        try {
          const response = await fetch(url, {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          });

          console.log(
            "📡 Categories API status:",
            response.status,
            "for URL:",
            url,
          );

          if (!response.ok) {
            console.warn(`⚠️ HTTP ${response.status} - Trying next URL...`);
            continue;
          }

          const data = await response.json();
          console.log("Categories API Response:", data);

          let cats: Category[] = [];

          // Handle the response structure from your API
          if (data?.data?.results && Array.isArray(data.data.results)) {
            cats = data.data.results;
          } else if (data?.results && Array.isArray(data.results)) {
            cats = data.results;
          } else if (data?.data && Array.isArray(data.data)) {
            cats = data.data;
          } else if (Array.isArray(data)) {
            cats = data;
          }

          console.log("Parsed Categories:", cats);

          if (cats.length > 0) {
            setCategories(cats);
            setFormData((prev) => ({ ...prev, category: cats[0].id }));
            console.log(`✅ Loaded ${cats.length} categories successfully`);
            return; // Success - exit loop
          }
        } catch (error) {
          console.error(`Error fetching from ${url}:`, error);
          continue;
        }
      }

      // If no categories found anywhere
      console.error("❌ No categories found in any endpoint");
      toast.error("No categories available. Please contact support.");
      setCategories([]);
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
    value: any,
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
          media_type: "newsagency",
        });

        await adFormatsAPI.create({
          format_type: "standard",
          name: formData.name,
          category: formData.category,
          dimensions: `${formData.length_cm}*${formData.width_cm}`,
          area_sq_cm:
            parseFloat(formData.length_cm) * parseFloat(formData.width_cm),
          price: parseFloat(formData.base_price),
          image: formData.image,
        });

        toast.success("Format added successfully!");

        // Force refresh with delay to ensure backend has processed
        setTimeout(() => {
          onSuccess?.();
        }, 500);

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
          media_type: "newsagency",
          custom_dimensions: customDimensions,
        });

        await adFormatsAPI.create({
          format_type: "custom",
          category: formData.category,
          price: parseFloat(customPrice),
          custom_dimensions: customDimensions.map((d) => ({
            length: parseFloat(d.length),
            width: parseFloat(d.width),
            image: d.image,
          })),
        });

        toast.success("Custom format added successfully!");

        // Force refresh with delay
        setTimeout(() => {
          onSuccess?.();
        }, 500);

        setCustomDimensions([]);
        setCustomPrice("25");
        setFormData((prev) => ({ ...prev, category: categories[0]?.id || "" }));
      }
    } catch (err: any) {
      console.error("Error creating format:", err);
      toast.error(err.message || "Failed to create format");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200">
      {/* Header */}
      <div className="px-6 py-5 border-b border-gray-200">
        <h3 className="text-xl font-semibold text-gray-900">Add New Format</h3>
      </div>

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="p-6 space-y-5"
      >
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
              <span className="font-semibold">Calculation Note:</span> This sets
              the <span className="font-semibold">Base Price</span>. The Final
              Cost is calculated as: Base Price × Position Multiplier × Day
              Multiplier.
            </p>
          </div>
        </div>

        {/* Format Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Format Type
          </label>
          <select
            value={formData.format_type}
            onChange={(e) =>
              setFormData({ ...formData, format_type: e.target.value as any })
            }
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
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
              className="space-y-5"
            >
              {/* Format Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Format Name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Double Spread"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                  required
                />
              </div>

              {/* Dimensions Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Length (cm)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="72"
                    value={formData.length_cm}
                    onChange={(e) =>
                      setFormData({ ...formData, length_cm: e.target.value })
                    }
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Width (cm)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="50"
                    value={formData.width_cm}
                    onChange={(e) =>
                      setFormData({ ...formData, width_cm: e.target.value })
                    }
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
                    required
                  />
                </div>
              </div>

              {/* Area and Price Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Area (sq cm)
                  </label>
                  <input
                    type="text"
                    value={area > 0 ? area.toFixed(2) : "Auto-calculated"}
                    disabled
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg text-gray-400"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Base Price (₹)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="950000"
                    value={formData.base_price}
                    onChange={(e) =>
                      setFormData({ ...formData, base_price: e.target.value })
                    }
                    className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 placeholder-gray-400"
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
              <div className="flex items-center justify-between bg-purple-50 rounded-lg p-3 border border-purple-200">
                <span className="text-sm font-semibold text-gray-700">
                  Price/sq cm: ₹{customPrice}
                </span>
                <span className="text-xs text-purple-600">Add Dimensions</span>
              </div>

              <div className="space-y-3">
                {customDimensions.map((dim, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white rounded-lg p-4 border-2 border-gray-200"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-gray-700">
                        Dimension {index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomDimension(index)}
                        className="p-1 hover:bg-red-100 text-red-600 rounded transition-colors"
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
                            e.target.value,
                          )
                        }
                        className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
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
                            e.target.value,
                          )
                        }
                        className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                        required
                      />
                    </div>
                  </motion.div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddCustomDimension}
                className="w-full py-3 border-2 border-dashed border-purple-300 rounded-lg text-purple-600 font-semibold hover:bg-purple-50 transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Dimension
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Category */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category
          </label>
          <select
            value={formData.category}
            onChange={(e) =>
              setFormData({ ...formData, category: e.target.value })
            }
            className="w-full px-3 py-2.5 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900"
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
          {!categoriesLoading && categories.length === 0 && (
            <p className="text-xs text-red-500 mt-1">
              ⚠️ Failed to load categories. Please refresh the page.
            </p>
          )}
        </div>

        {/* Format Image */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Format Image (Optional)
          </label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition-colors cursor-pointer bg-gray-50">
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
              <Upload className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <p className="text-sm font-medium text-gray-700 mb-1">
                Click to upload image
              </p>
              <p className="text-xs text-gray-500">
                {formData.image ? formData.image.name : "SVG, PNG, JPG or GIF"}
              </p>
            </label>
          </div>
        </div>

        {/* Submit Button */}
        <motion.button
          type="submit"
          disabled={loading || categoriesLoading || categories.length === 0}
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          className="w-full bg-blue-500 text-white font-semibold py-3 rounded-lg hover:bg-blue-600 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" />
          {loading
            ? "Adding..."
            : formData.format_type === "custom"
              ? `Add ${customDimensions.length} Format${customDimensions.length !== 1 ? "s" : ""}`
              : "Add Format"}
        </motion.button>
      </motion.form>
    </div>
  );
}
