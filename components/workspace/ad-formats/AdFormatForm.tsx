// components/workspace/ad-formats/AdFormatForm.tsx - UPDATED WITH INTER FONT

"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Inter } from "next/font/google";
import { Plus, X, Upload, Info, Save, Edit2 } from "lucide-react";
import { adFormatsAPI, AdFormat } from "@/lib/api/adFormats";
import { API_ENDPOINTS, getAuthToken } from "@/lib/api/config";
import toast from "react-hot-toast";

const inter = Inter({ 
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-inter",
});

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
  editingFormat?: AdFormat | null;
  onCancelEdit?: () => void;
   mediaType?: MediaType;
}
type MediaType = "newsagency" | "magazine";
export default function AdFormatForm({ onSuccess, editingFormat, onCancelEdit, mediaType = "newsagency" }: AdFormatFormProps) {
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

  const [customDimensions, setCustomDimensions] = useState<CustomDimension[]>([]);
  const [customPrice, setCustomPrice] = useState("25");
  const [area, setArea] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);

  // ✅ Load format data when editingFormat changes
  useEffect(() => {
    if (editingFormat) {
      console.log("📝 Loading format for editing:", editingFormat);
      setIsEditMode(true);
      
      // Get category ID
      let categoryId = "";
      if (typeof editingFormat.category === "object" && editingFormat.category !== null) {
        categoryId = editingFormat.category.id;
      } else if (typeof editingFormat.category === "string") {
        categoryId = editingFormat.category;
      }

      // Set form data based on format type
      if (editingFormat.format_type === "standard") {
        setFormData({
          format_type: "standard",
          name: editingFormat.name || "",
          length_cm: editingFormat.length_cm?.toString() || "",
          width_cm: editingFormat.width_cm?.toString() || "",
          base_price: (editingFormat.base_price || editingFormat.price)?.toString() || "",
          category: categoryId,
          image: null,
        });
      } else {
        // Custom format
        setFormData({
          format_type: "custom",
          name: "",
          length_cm: "",
          width_cm: "",
          base_price: "",
          category: categoryId,
          image: null,
        });
        
        // Set custom price (price per sq cm)
        setCustomPrice(editingFormat.price?.toString() || "25");
        
        // ✅ FIXED: Load existing custom dimensions for editing
        if (editingFormat.custom_dimensions && editingFormat.custom_dimensions.length > 0) {
          setCustomDimensions(
            editingFormat.custom_dimensions.map(dim => ({
              length: dim.length?.toString() || "",
              width: dim.width?.toString() || "",
              image: null, // Can't pre-load existing images
            }))
          );
        } else {
          setCustomDimensions([]);
        }
      }
    } else {
      setIsEditMode(false);
    }
  }, [editingFormat]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setCategoriesLoading(true);
      const token = await getAuthToken();

      const urls = [
        `${API_ENDPOINTS.adCategory.getAll}?media_type=${mediaType}&page_size=100`,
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

          if (!response.ok) {
            continue;
          }

          const data = await response.json();
          let cats: Category[] = [];

          if (data?.data?.results && Array.isArray(data.data.results)) {
            cats = data.data.results;
          } else if (data?.results && Array.isArray(data.results)) {
            cats = data.results;
          } else if (data?.data && Array.isArray(data.data)) {
            cats = data.data;
          } else if (Array.isArray(data)) {
            cats = data;
          }

          if (cats.length > 0) {
            setCategories(cats);
            if (!editingFormat) {
              setFormData((prev) => ({ ...prev, category: cats[0].id }));
            }
            return;
          }
        } catch (error) {
          continue;
        }
      }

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

  const handleCancelEdit = () => {
    setIsEditMode(false);
    setFormData({
      format_type: "standard",
      name: "",
      length_cm: "",
      width_cm: "",
      base_price: "",
      category: categories[0]?.id || "",
      image: null,
    });
    setCustomDimensions([]);
    setCustomPrice("25");
    onCancelEdit?.();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isEditMode && editingFormat) {
        // ✅ UPDATE existing format
        
        if (editingFormat.format_type === "standard") {
          // ✅ STANDARD FORMAT UPDATE
          const updateData: any = {
            name: formData.name,
            category: formData.category,
            dimensions: `${formData.length_cm}*${formData.width_cm}`,
            area_sq_cm: parseFloat(formData.length_cm) * parseFloat(formData.width_cm),
            price: parseFloat(formData.base_price),
          };

          console.log("📤 Updating standard format:", editingFormat.id, updateData);

          await adFormatsAPI.update(editingFormat.id, updateData);
          
          toast.success("Standard format updated successfully!");
          
        } else {
          // ✅ CUSTOM FORMAT UPDATE
          const pricePerSqCm = parseFloat(customPrice);
          
          if (isNaN(pricePerSqCm) || pricePerSqCm <= 0) {
            toast.error("Please enter a valid price per sq cm");
            setLoading(false);
            return;
          }

          if (customDimensions.length === 0) {
            toast.error("Please add at least one dimension");
            setLoading(false);
            return;
          }

          // ✅ FIXED: For custom format, we need to send as FormData with new dimensions
          const token = await getAuthToken();
          const formDataToSend = new FormData();
          
          formDataToSend.append("category", formData.category);
          formDataToSend.append("price", pricePerSqCm.toString());
          formDataToSend.append("format_type", "custom");
          formDataToSend.append("media_type", "newsagency");

          // Add all dimensions (existing + new)
          customDimensions.forEach((dim, index) => {
            formDataToSend.append(
              `custom_dimensions[${index}][length]`,
              dim.length.toString()
            );
            formDataToSend.append(
              `custom_dimensions[${index}][width]`,
              dim.width.toString()
            );
            if (dim.image) {
              formDataToSend.append(`custom_dimensions[${index}][image]`, dim.image);
            }
          });

          console.log("📤 Updating custom format:", editingFormat.id, {
            category: formData.category,
            price: pricePerSqCm,
            dimensions_count: customDimensions.length,
          });

          const response = await fetch(
            API_ENDPOINTS.adFormat.update(editingFormat.id),
            {
              method: "PATCH",
              headers: { Authorization: `Bearer ${token}` },
              body: formDataToSend,
            }
          );

          if (!response.ok) {
            const error = await response.json().catch(() => ({}));
            throw new Error(error.message || "Failed to update custom format");
          }

          toast.success("Custom format updated successfully!");
        }
        
        // Reset form
        handleCancelEdit();
        
        // Notify parent
        setTimeout(() => {
          onSuccess?.();
        }, 500);
        
      } else {
        // ✅ CREATE new format (existing code)
        if (formData.format_type === "standard") {
          if (!formData.category) {
            toast.error("Please select a category");
            setLoading(false);
            return;
          }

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

          const pricePerSqCm = parseFloat(customPrice);
          if (isNaN(pricePerSqCm) || pricePerSqCm <= 0) {
            toast.error("Please enter a valid price per sq cm");
            setLoading(false);
            return;
          }

          await adFormatsAPI.create({
            format_type: "custom",
            category: formData.category,
            price: pricePerSqCm,
            custom_dimensions: customDimensions.map((d) => ({
              length: parseFloat(d.length),
              width: parseFloat(d.width),
              image: d.image,
            })),
          });

          toast.success("Custom format added successfully!");

          setTimeout(() => {
            onSuccess?.();
          }, 500);

          setCustomDimensions([]);
          setCustomPrice("25");
          setFormData((prev) => ({ ...prev, category: categories[0]?.id || "" }));
        }
      }
    } catch (err: any) {
      console.error("❌ Error with format:", err);
      toast.error(err.message || `Failed to ${isEditMode ? 'update' : 'create'} format`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden ${inter.className}`}>
      {/* Header */}
      <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF] flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold text-slate-800 flex items-center gap-2">
            {isEditMode ? (
              <>
                <Edit2 className="w-5 h-5" />
                Edit Format
              </>
            ) : (
              "Add New Format"
            )}
          </h3>
          {isEditMode && editingFormat && (
            <p className="text-xs text-slate-600 mt-1 font-normal">
              Editing: {editingFormat.name || "Custom Format"} (ID: {editingFormat.id})
            </p>
          )}
        </div>
        {isEditMode && (
          <button
            onClick={handleCancelEdit}
            className="px-3 py-1.5 text-sm font-medium text-slate-600 hover:text-slate-800 hover:bg-slate-100 rounded-lg transition-colors"
          >
            Cancel Edit
          </button>
        )}
      </div>

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="p-6 space-y-4"
      >
        {/* Calculation Note */}
        <div className="mb-6 bg-blue-50/50 border border-blue-100 rounded-lg p-3 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
          <p className="text-[14px] text-blue-700 leading-relaxed">
            <span className="font-semibold">Calculation Note:</span> This sets
            the <span className="font-semibold">Base Price</span>. The Final
            Cost is calculated as: Base Price × Position Multiplier × Day
            Multiplier.
          </p>
        </div>

        {/* Format Type - DISABLED in edit mode */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-800">
            Format Type
          </label>
          <div className="relative">
            <select
              value={formData.format_type}
              onChange={(e) =>
                setFormData({ ...formData, format_type: e.target.value as any })
              }
              disabled={isEditMode}
              className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all cursor-pointer appearance-none disabled:opacity-60 disabled:cursor-not-allowed font-normal"
            >
              <option value="standard">Standard Format</option>
              <option value="custom">Custom Dimensions</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
              <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </div>
          </div>
          {isEditMode && (
            <p className="text-xs text-amber-600 font-normal">
              ℹ️ Format type cannot be changed when editing
            </p>
          )}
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
              {/* Format Name */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-800">
                  Format Name {isEditMode && <span className="text-green-600 font-semibold">✓ Editable</span>}
                </label>
                <input
                  type="text"
                  placeholder="e.g., Double Spread"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all font-normal"
                  required
                />
              </div>

              {/* Dimensions Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700">
                    Length (cm) {isEditMode && <span className="text-green-600 font-semibold">✓ Editable</span>}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="72"
                    value={formData.length_cm}
                    onChange={(e) =>
                      setFormData({ ...formData, length_cm: e.target.value })
                    }
                    className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none font-normal"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700">
                    Width (cm) {isEditMode && <span className="text-green-600 font-semibold">✓ Editable</span>}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="50"
                    value={formData.width_cm}
                    onChange={(e) =>
                      setFormData({ ...formData, width_cm: e.target.value })
                    }
                    className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none font-normal"
                    required
                  />
                </div>
              </div>

              {/* Area and Price Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700">
                    Area (sq cm)
                  </label>
                  <input
                    type="text"
                    value={area > 0 ? area.toFixed(2) : "Auto-calculated"}
                    disabled
                    className="flex h-11 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 font-medium"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700">
                    Base Price (₹) {isEditMode && <span className="text-green-600 font-semibold">✓ Editable</span>}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="950000"
                    value={formData.base_price}
                    onChange={(e) =>
                      setFormData({ ...formData, base_price: e.target.value })
                    }
                    className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none font-normal"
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
              {/* Price per sq cm */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-700">
                  Price per Square Centimeter (₹/sq cm) {isEditMode && <span className="text-green-600 font-semibold">✓ Editable</span>}
                </label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="25"
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none font-normal"
                  required
                />
                <p className="text-xs text-slate-500 font-normal">
                  This rate will be used to calculate the final price for each custom dimension
                </p>
              </div>

              {/* ✅ FIXED: Allow adding/editing dimensions in edit mode */}
              {isEditMode && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-xs text-green-700 font-normal">
                    ✓ You can add, edit, or remove dimensions below. All changes will be saved.
                  </p>
                </div>
              )}

              {/* Dimension management (available in both create and edit mode) */}
              <div className="space-y-3">
                {customDimensions.map((dim, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="bg-white rounded-lg p-4 border border-slate-200 shadow-sm"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-sm font-semibold text-slate-700">
                        Dimension {index + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveCustomDimension(index)}
                        className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors"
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
                        className="flex h-10 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none font-normal"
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
                        className="flex h-10 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none font-normal"
                        required
                      />
                    </div>

                    {dim.length && dim.width && customPrice && (
                      <div className="mt-3 pt-3 border-t border-slate-200">
                        <p className="text-xs text-slate-600 font-normal">
                          Area: {(parseFloat(dim.length) * parseFloat(dim.width)).toFixed(2)} sq cm
                          <span className="mx-2">•</span>
                          Price: ₹{(parseFloat(dim.length) * parseFloat(dim.width) * parseFloat(customPrice)).toLocaleString('en-IN', { 
                            minimumFractionDigits: 0,
                            maximumFractionDigits: 0 
                          })}
                        </p>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>

              <button
                type="button"
                onClick={handleAddCustomDimension}
                className="w-full h-11 border-2 border-dashed border-slate-300 rounded-lg text-slate-600 font-medium hover:bg-slate-50 hover:border-slate-400 transition-colors flex items-center justify-center gap-2"
              >
                <Plus className="w-5 h-5" />
                Add Dimension
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Category */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-700">
            Category {isEditMode && <span className="text-green-600 font-semibold">✓ Editable</span>}
          </label>
          <div className="relative">
            <select
              value={formData.category}
              onChange={(e) =>
                setFormData({ ...formData, category: e.target.value })
              }
              className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all cursor-pointer appearance-none disabled:opacity-50 font-normal"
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
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
              <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </div>
          </div>
          {!categoriesLoading && categories.length === 0 && (
            <p className="text-xs text-red-500 font-normal">
              ⚠️ Failed to load categories. Please refresh the page.
            </p>
          )}
        </div>

        {/* Format Image - Only for standard formats in create mode */}
        {formData.format_type === "standard" && !isEditMode && (
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
              Format Image (Optional)
            </label>
            {!formData.image ? (
              <div className="relative border-2 border-dashed border-slate-200 rounded-xl p-8 hover:bg-slate-50 hover:border-[#4880FF]/50 transition-all cursor-pointer group text-center">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    setFormData({ ...formData, image: e.target.files?.[0] || null })
                  }
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  id="format-image"
                />
                <label htmlFor="format-image" className="cursor-pointer">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-[#F0F5FF] flex items-center justify-center group-hover:bg-white group-hover:shadow-md transition-all">
                      <Upload className="h-6 w-6 text-[#4880FF]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700 group-hover:text-[#4880FF] transition-colors">
                        Click to upload image
                      </p>
                      <p className="text-xs text-slate-400 mt-1 font-normal">
                        SVG, PNG, JPG or GIF
                      </p>
                    </div>
                  </div>
                </label>
              </div>
            ) : (
              <div className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-50 p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-lg bg-[#F0F5FF] flex items-center justify-center">
                      <Upload className="h-5 w-5 text-[#4880FF]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700">{formData.image.name}</p>
                      <p className="text-xs text-slate-500 font-normal">{(formData.image.size / 1024).toFixed(2)} KB</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, image: null })}
                    className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-2">
          <motion.button
            type="submit"
            disabled={loading || categoriesLoading || categories.length === 0}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className="w-full h-11 bg-[#4880FF] hover:bg-[#3b6acc] text-white font-medium text-sm shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed rounded-md flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Save className="w-5 h-5 animate-spin" />
                {isEditMode ? "Updating..." : "Adding..."}
              </>
            ) : (
              <>
                {isEditMode ? (
                  <>
                    <Save className="w-5 h-5" />
                    Update Format
                  </>
                ) : (
                  <>
                    <Plus className="w-5 h-5" />
                    {formData.format_type === "custom"
                      ? `Add ${customDimensions.length} Custom Dimension${customDimensions.length !== 1 ? "s" : ""}`
                      : "Add Format"}
                  </>
                )}
              </>
            )}
          </motion.button>
        </div>
      </motion.form>
    </div>
  );
}
