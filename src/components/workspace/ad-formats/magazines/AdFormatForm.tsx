"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, X, Upload, Info, Save, Trash2 } from "lucide-react";
import { adFormatsAPI, AdFormat } from "@/lib/api/adFormats";
import toast from "react-hot-toast";


interface Category {
  id: string;
  name: string;
}

type MediaType = "newsagency" | "magazine";

interface AdFormatFormProps {
  onSuccess?: () => void;
  editingFormat?: AdFormat | null;
  onCancelEdit?: () => void;
  mediaType?: MediaType;
}

export default function AdFormatForm({
  onSuccess,
  editingFormat,
  onCancelEdit,
  mediaType = "newsagency",
}: AdFormatFormProps) {
  const isMagazine = mediaType === "magazine";

  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
format_type: "regular" as const,
    name: "",
    description: "",
    length_cm: "",
    width_cm: "",
    base_price: "",
    category: "",
    // Magazine: upload up to 3 images together
    images: [] as File[],
    imagePreviews: [] as string[],
    // Newsagency: single image
    image: null as File | null,
  });

  const [customDimensions, setCustomDimensions] = useState<
    { length: string; width: string; image: File | null; imagePreview?: string }[]
  >([]);
  const [customPrice, setCustomPrice] = useState("25");
  const [tempLength, setTempLength] = useState("");
  const [tempWidth, setTempWidth] = useState("");
  const [area, setArea] = useState<number>(0);
  const DESCRIPTION_LENGTH_LIMIT = 45;
  const descriptionLength = formData.description.length;
  const isNearLimit = descriptionLength >= 28 && descriptionLength < DESCRIPTION_LENGTH_LIMIT;
  const isAtLimit = descriptionLength >= DESCRIPTION_LENGTH_LIMIT;
  const [loading, setLoading] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [tempImage, setTempImage] = useState<File | null>(null);
  const [tempImagePreview, setTempImagePreview] = useState<string | null>(null);

  // ── Populate form when editing ────────────────────────────────────────────
  useEffect(() => {
    if (!editingFormat) return;

    let categoryId = "";
    if (editingFormat.category && typeof editingFormat.category === "object") {
      categoryId = (editingFormat.category as any).id || "";
    } else if (typeof editingFormat.category === "string") {
      categoryId = editingFormat.category;
    }

    const ftype = (editingFormat.format_type || "").toLowerCase() as "regular" | "custom";

    if (ftype === "regular") {
      setFormData({
        format_type: "regular",
        name: editingFormat.name || "",
        description: (editingFormat as any).description || "",
        length_cm: editingFormat.length_cm?.toString() || "",
        width_cm: editingFormat.width_cm?.toString() || "",
        base_price: (editingFormat.base_price ?? editingFormat.price ?? "").toString(),
        category: categoryId,
        images: [],
        imagePreviews: editingFormat.images || [],
        image: null,
      });
    } else {
      setFormData({
        format_type: "regular",
        name: "",
        description: "",
        length_cm: "",
        width_cm: "",
        base_price: "",
        category: categoryId,
        images: [],
        imagePreviews: [],
        image: null,
      });
      setCustomPrice((editingFormat.price ?? "25").toString());
      if (editingFormat.custom_dimensions && editingFormat.custom_dimensions.length > 0) {
        setCustomDimensions(
          editingFormat.custom_dimensions.map((dim) => ({
            length: dim.length?.toString() || "",
            width: dim.width?.toString() || "",
            image: null,
          }))
        );
      } else {
        setCustomDimensions([]);
      }
    }
  }, [editingFormat]);

  // ── Load categories ───────────────────────────────────────────────────────
  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setCategoriesLoading(true);
      const cats = await adFormatsAPI.getCategories(mediaType);
      
      if (cats.length > 0) {
        setCategories(cats);
        if (!editingFormat) setFormData((p) => ({ ...p, category: cats[0].id }));
      } else {
        toast.error("No categories available.");
        setCategories([]);
      }
    } catch (error: any) {
      console.error("Failed to load categories:", error);
      toast.error(`Loading failed: ${error.message}`);
      setCategories([]);
    } finally {
      setCategoriesLoading(false);
    }
  };


  // ── Auto-calculate area ───────────────────────────────────────────────────
  useEffect(() => {
    if (formData.format_type === "regular") {
      const l = parseFloat(formData.length_cm) || 0;
      const w = parseFloat(formData.width_cm) || 0;
      setArea(l * w);
    }
  }, [formData.length_cm, formData.width_cm, formData.format_type]);

  const handleAddDimensionEntry = () => {
    if (!tempLength || !tempWidth) return;
    setCustomDimensions([
      ...customDimensions,
      { length: tempLength, width: tempWidth, image: tempImage, imagePreview: tempImagePreview || undefined },
    ]);
    setTempLength(""); setTempWidth(""); setTempImage(null); setTempImagePreview(null);
  };

  const handleRemoveCustomDimension = (index: number) =>
    setCustomDimensions(customDimensions.filter((_, i) => i !== index));

  // ── Magazine image helpers ─────────────────────────────────────────────
  const MAX_MAGAZINE_IMAGES = 3;

  const handleMagazineImagesAdd = (files: FileList | null) => {
    if (!files) return;

    const remaining = MAX_MAGAZINE_IMAGES - formData.images.length;

    if (remaining <= 0) {
      toast.error(`Maximum ${MAX_MAGAZINE_IMAGES} images allowed`);
      return;
    }

    const filesToAdd = Array.from(files).slice(0, remaining);
    const previewsToAdd = filesToAdd.map((file) =>
      URL.createObjectURL(file)
    );

    if (files.length > remaining) {
      toast.error(
        `Only ${remaining} more image${remaining === 1 ? "" : "s"} can be uploaded`
      );
    }

    setFormData((previous) => ({
      ...previous,
      images: [...previous.images, ...filesToAdd],
      imagePreviews: [...previous.imagePreviews, ...previewsToAdd],
    }));
  };

  const handleMagazineImageRemove = (index: number) => {
    const preview = formData.imagePreviews[index];

    if (preview?.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    setFormData((previous) => ({
      ...previous,
      images: previous.images.filter((_, imageIndex) => imageIndex !== index),
      imagePreviews: previous.imagePreviews.filter(
        (_, previewIndex) => previewIndex !== index
      ),
    }));
  };

  const resetForm = () => {
    setFormData({
      format_type: "regular",
      name: "",
      description: "",
      length_cm: "",
      width_cm: "",
      base_price: "",
      category: categories[0]?.id || "",
      images: [],
      imagePreviews: [],
      image: null,
    });
    setCustomDimensions([]);
    setCustomPrice("25");
    setTempLength(""); setTempWidth("");
    onCancelEdit?.();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const ftype = formData.format_type.toLowerCase() as "regular" | "custom";

      if (editingFormat) {
        if (ftype === "regular") {
          const length = parseFloat(formData.length_cm);
          const width = parseFloat(formData.width_cm);
          const price = parseFloat(formData.base_price);

          if (!formData.name || isNaN(length) || isNaN(width) || isNaN(price)) {
            toast.error("Please fill all required fields correctly");
            return;
          }

          const fd = new FormData();
          fd.append("name", formData.name);
          if (formData.description) fd.append("description", formData.description);
          fd.append("category", formData.category);
          fd.append("dimensions", `${length}*${width}`);
          fd.append("area_sq_cm", (length * width).toString());
          fd.append("price", price.toString());
          fd.append("format_type", "regular");
          fd.append("media_type", mediaType);

          if (isMagazine) {
            formData.images.forEach((img, i) => {
              if (img) fd.append(`image_${i + 1}`, img);
            });
          } else {
            if (formData.image) fd.append("image", formData.image);
          }

          await adFormatsAPI.update(editingFormat.id, fd);
          toast.success("Format updated successfully!");

        } else {
          const pricePerSqCm = parseFloat(customPrice);
          if (isNaN(pricePerSqCm) || pricePerSqCm <= 0) { toast.error("Please enter a valid price per sq cm"); return; }
          if (customDimensions.length === 0) { toast.error("Please add at least one dimension"); return; }
          const invalidDim = customDimensions.find(
            (d) => !d.length || !d.width || isNaN(parseFloat(d.length)) || isNaN(parseFloat(d.width))
          );
          if (invalidDim) { toast.error("Please fill in all dimension length and width values"); return; }

          const fd = new FormData();
          const defaultCategory = categories[0]?.id || "";
          fd.append("category", defaultCategory);
          fd.append("price", pricePerSqCm.toString());
          fd.append("format_type", "custom");
          fd.append("media_type", mediaType);
          if (formData.image) fd.append("image", formData.image);
          customDimensions.forEach((dim, i) => {
            fd.append(`custom_dimensions[${i}][length]`, dim.length);
            fd.append(`custom_dimensions[${i}][width]`, dim.width);
            const dimPrice = parseFloat(dim.length) * parseFloat(dim.width) * pricePerSqCm;
            fd.append(`custom_dimensions[${i}][price]`, dimPrice.toString());
            if (dim.image) fd.append(`custom_dimensions[${i}][image]`, dim.image);
          });

          await adFormatsAPI.update(editingFormat.id, fd);
          toast.success("Custom format updated successfully!");
        }

        resetForm();
        setTimeout(() => onSuccess?.(), 500);

      } else {
        if (ftype === "regular") {
          if (!formData.category || !formData.name || !formData.base_price) {
            toast.error("Please fill all required fields");
            return;
          }

          if (isMagazine) {
            const length = parseFloat(formData.length_cm);
            const width = parseFloat(formData.width_cm);
            const price = parseFloat(formData.base_price);
            
await adFormatsAPI.create(
  {
    name: formData.name,
    description: formData.description,
    category: formData.category,
    dimensions: `${length}*${width}`,
    area_sq_cm: length * width,
    price: price,
    format_type: "regular",
    images: formData.images,
  },
  mediaType
);
          } else {
            await adFormatsAPI.create({
              format_type: "regular",
              name: formData.name,
              category: formData.category,
              dimensions: `${formData.length_cm}*${formData.width_cm}`,
              area_sq_cm: parseFloat(formData.length_cm) * parseFloat(formData.width_cm),
              price: (formData.base_price),
              images: formData.image ? [formData.image] : undefined,
            });
          }

          toast.success("Format added successfully!");
          resetForm();

        } else {
          if (customDimensions.length === 0) { toast.error("Please add at least one dimension"); return; }
          const pricePerSqCm = parseFloat(customPrice);
          if (isNaN(pricePerSqCm) || pricePerSqCm <= 0) { toast.error("Please enter a valid price per sq cm"); return; }
          const invalidDim = customDimensions.find(
            (d) => !d.length || !d.width || isNaN(parseFloat(d.length)) || isNaN(parseFloat(d.width))
          );
          if (invalidDim) { toast.error("Please fill in all dimension values"); return; }

          const fd = new FormData();
          const defaultCategory = categories[0]?.id || "";
          fd.append("category", defaultCategory);
          fd.append("price", pricePerSqCm.toString());
          fd.append("format_type", "custom");
          fd.append("media_type", mediaType);
          if (formData.image) fd.append("image", formData.image);
          customDimensions.forEach((dim, i) => {
            fd.append(`custom_dimensions[${i}][length]`, dim.length);
            fd.append(`custom_dimensions[${i}][width]`, dim.width);
            const dimPrice = parseFloat(dim.length) * parseFloat(dim.width) * pricePerSqCm;
            fd.append(`custom_dimensions[${i}][price]`, dimPrice.toString());
          });

          await adFormatsAPI.create(fd);
          toast.success("Custom format added successfully!");
          resetForm();
        }

        setTimeout(() => onSuccess?.(), 500);
      }
    } catch (err: any) {
      console.error("❌ Error with format:", err);
      toast.error(err.message || `Failed to ${editingFormat ? "update" : "create"} format`);
    } finally {
      setLoading(false);
    }
  };


  const isStandard = true;
  const priceNum = parseFloat(customPrice) || 0;

  return (
    <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-hidden">

      {/* ── Header — exact Figma ────────────────────────────────────────────── */}
      <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF] flex items-center justify-between">
        <h3 className="text-lg font-medium text-slate-800">
          {editingFormat ? "Edit Format" : "Add New Format"}
        </h3>
        {editingFormat && (
          <button type="button" onClick={resetForm}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-white/60 transition-colors">
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <motion.form
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        onSubmit={handleSubmit}
        className="p-6 space-y-4"
      >
        {/* ── Calculation Note — exact Figma ──────────────────────────────── */}
        <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
          <p className="text-xs text-blue-700 leading-relaxed">
            <span className="font-semibold">Calculation Note:</span> This sets the{" "}
            <span className="font-semibold">Base Price</span>. The Final Cost is calculated as: Base Price × Position Multiplier × Edition Multiplier.
          </p>
        </div>

        {/* ── Format Type — magazine shows disabled Standard ──────────────── */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 block">Format Type</label>
          <div className="relative">
          <select
    value="regular"
    disabled
    className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 opacity-70 cursor-default appearance-none"
  >
    <option value="regular">Standard Format</option>
  </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
              <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </div>
          </div>
        </div>

        {/* ── Category — exact Figma position ────────────────────────────── */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-slate-700 block">Category</label>
          <div className="relative">
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all cursor-pointer appearance-none disabled:opacity-50 font-normal"
              required
              disabled={categoriesLoading || (!isStandard && !isMagazine)}
            >
              {categoriesLoading && <option value="">Loading categories...</option>}
              {!categoriesLoading && categories.length === 0 && <option value="">No categories available</option>}
              {!categoriesLoading && categories.map((cat) => (
                <option key={cat.id} value={cat.id}>{cat.name}</option>
              ))}
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-slate-500">
              <svg className="h-4 w-4 fill-current" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
              </svg>
            </div>
          </div>
          {!categoriesLoading && categories.length === 0 && (
            <p className="text-xs text-red-500">⚠️ Failed to load categories. Please refresh.</p>
          )}
          {!isStandard && !isMagazine && (
            <p className="text-xs text-slate-500">Custom dimension ads are always in the Standard category</p>
          )}
        </div>

        <AnimatePresence mode="wait">
          {isStandard ? (
            /* ── STANDARD FIELDS — exact Figma layout ─────────────────────── */
            <motion.div key="regular" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-4">

              {/* Format Name */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-slate-700 block">Format Name</label>
                <input
                  type="text"
                  placeholder="e.g., Full Page, Half Page, Double Page Spread"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all font-normal"
                  required
                />
              </div>

              {/* Description — Magazine only, appears directly below Format Name */}
              <div className="space-y-2">
  <label className="text-sm font-medium text-slate-700 block">
    Description
    <span className="ml-1.5 text-xs font-normal text-slate-400">(optional)</span>
  </label>
  <input
  maxLength={DESCRIPTION_LENGTH_LIMIT}
   type="text"
    placeholder="Short explanation about this ad format..."
    value={formData.description}
    onChange={(e) => setFormData({ ...formData, description: e.target.value.slice(0, DESCRIPTION_LENGTH_LIMIT) })}
 className={`flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all font-normal
  ${isAtLimit ? "text-red-600" : isNearLimit ? "text-orange-500" : "text-slate-900"}`}
/>
<div className="flex justify-between items-center mt-1">
  <p
    className={`text-xs transition-colors ${
      isAtLimit
        ? "text-red-500"
        : isNearLimit
        ? "text-orange-500"
        : "text-slate-400"
    }`}
  >
    Only 35 characters allowed
  </p>

  <span
    className={`text-xs font-medium ${
      isAtLimit
        ? "text-red-600"
        : isNearLimit
        ? "text-orange-500"
        : "text-slate-500"
    }`}
  >
    {descriptionLength} / {DESCRIPTION_LENGTH_LIMIT}
  </span>
</div>
</div>
              {/* Length + Width */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 block">Length (cm)</label>
                  <input type="number" step="0.01" placeholder="28"
                    value={formData.length_cm}
                    onChange={(e) => setFormData({ ...formData, length_cm: e.target.value })}
                    className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none font-normal"
                    required />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 block">Width (cm)</label>
                  <input type="number" step="0.01" placeholder="21"
                    value={formData.width_cm}
                    onChange={(e) => setFormData({ ...formData, width_cm: e.target.value })}
                    className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none font-normal"
                    required />
                </div>
              </div>

              {/* Area + Base Price */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 block">Area (sq cm)</label>
                  <input type="text" value={area > 0 ? area.toFixed(2) : "Auto-calculated"} disabled
                    className="flex h-11 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500 font-medium" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-slate-700 block">Base Price (₹)</label>
                  <input type="number" step="0.01" placeholder="150000"
                    value={formData.base_price}
                    onChange={(e) => setFormData({ ...formData, base_price: e.target.value })}
                    className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none font-normal"
                    required />
                </div>
              </div>
            </motion.div>

          ) : (
            /* ── CUSTOM FIELDS (newsagency only) ──────────────────────────── */
            <motion.div key="custom" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-5">
              <div className="flex items-center justify-between bg-[#F0F5FF] p-3 rounded-lg border border-[#D6E4FF]">
                <label className="text-sm font-medium text-slate-700">Add Dimensions</label>
                <span className="text-sm font-medium text-[#4880FF]">Price: ₹{customPrice}/sq cm</span>
              </div>

              <div className="grid grid-cols-3 gap-3 items-end">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide">Length (cm)</label>
                  <input type="number" step="0.01" placeholder="cm" value={tempLength} onChange={(e) => setTempLength(e.target.value)}
                    className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none font-normal" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide">Width (cm)</label>
                  <input type="number" step="0.01" placeholder="cm" value={tempWidth} onChange={(e) => setTempWidth(e.target.value)}
                    className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none font-normal" />
                </div>
                <button type="button" onClick={handleAddDimensionEntry} disabled={!tempLength || !tempWidth}
                  className="h-11 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 hover:border-slate-400 hover:text-slate-900 font-medium text-sm rounded-md flex items-center justify-center transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                  <Plus size={18} />
                </button>
              </div>

              {customDimensions.length > 0 && (
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="bg-slate-50 px-4 py-3 grid grid-cols-5 gap-4 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                    <div>Length</div><div>Width</div><div>Area</div><div>Price</div><div></div>
                  </div>
                  <div className="max-h-48 overflow-y-auto divide-y divide-slate-100">
                    {customDimensions.map((dim, index) => {
                      const l = parseFloat(dim.length) || 0, w = parseFloat(dim.width) || 0;
                      const dimArea = l * w, dimPrice = dimArea * priceNum;
                      return (
                        <div key={index} className="px-4 py-3 grid grid-cols-5 gap-4 text-sm items-center hover:bg-[#F8FAFC]">
                          <div className="text-slate-700">{dim.length}</div>
                          <div className="text-slate-700">{dim.width}</div>
                          <div className="text-slate-500">{dimArea.toFixed(1)}</div>
                          <div className="font-medium text-slate-900">₹{dimPrice.toLocaleString()}</div>
                          <div className="flex justify-end">
                            <button type="button" className="text-slate-400 hover:text-red-600 transition-colors p-1" onClick={() => handleRemoveCustomDimension(index)}>
                              <X size={16} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  <div className="bg-slate-50 px-4 py-3 text-xs text-slate-500 border-t border-slate-200 flex justify-between">
                    <span>Total formats:</span>
                    <span className="font-semibold text-slate-900">{customDimensions.length}</span>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Format Image Upload ────────────────────────────────────────── */}
        {isMagazine ? (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-sm font-medium text-slate-700 block">
                Format Images (Optional)
              </label>
              <span className="text-xs text-slate-400">
                {formData.images.length}/{MAX_MAGAZINE_IMAGES} uploaded
              </span>
            </div>

            {formData.imagePreviews.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.imagePreviews.map((preview, index) => (
                  <div
                    key={`${preview}-${index}`}
                    className="group relative h-20 w-20 overflow-hidden rounded-lg border border-slate-200"
                  >
                    <img
                      src={preview}
                      alt={`Format image ${index + 1}`}
                      className="h-full w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => handleMagazineImageRemove(index)}
                      className="absolute right-1 top-1 z-20 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-white opacity-0 transition-opacity group-hover:opacity-100"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>

                    <div className="absolute bottom-0 left-0 right-0 bg-black/40 py-0.5 text-center text-[9px] text-white">
                      {index + 1}/{MAX_MAGAZINE_IMAGES}
                    </div>
                  </div>
                ))}

                {formData.images.length < MAX_MAGAZINE_IMAGES && (
                  <div className="relative flex h-20 w-20 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 transition-colors hover:border-[#4880FF]">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(event) => {
                        handleMagazineImagesAdd(event.target.files);
                        event.target.value = "";
                      }}
                      className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                    />

                    <div className="flex flex-col items-center gap-0.5">
                      <Plus className="h-4 w-4 text-slate-400" />
                      <span className="text-[9px] text-slate-400">Add</span>
                    </div>
                  </div>
                )}
              </div>
            )}

            {formData.imagePreviews.length === 0 && (
              <div className="group relative cursor-pointer overflow-hidden rounded-xl border-2 border-dashed border-slate-200 p-6 text-center transition-all hover:border-[#4880FF]/50 hover:bg-slate-50">
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(event) => {
                    handleMagazineImagesAdd(event.target.files);
                    event.target.value = "";
                  }}
                  className="absolute inset-0 z-10 h-full w-full cursor-pointer opacity-0"
                />

                <div className="pointer-events-none flex flex-col items-center gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F0F5FF]">
                    <Upload className="h-5 w-5 text-[#4880FF]" />
                  </div>

                  <div>
                    <p className="text-sm font-medium text-slate-700">
                      Click to upload images
                    </p>
                    <p className="mt-0.5 text-xs text-slate-400">
                      Up to {MAX_MAGAZINE_IMAGES} images · SVG, PNG, JPG or GIF
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          /* Newsagency: single image — exact Figma */
          isStandard && (
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 block">Format Image (Optional)</label>
              {!formData.image ? (
                <div className="relative border-2 border-dashed border-slate-200 rounded-xl p-8 hover:bg-slate-50 hover:border-[#4880FF]/50 transition-all cursor-pointer group text-center overflow-hidden">
                  <input type="file" accept="image/*"
                    onChange={(e) => setFormData({ ...formData, image: e.target.files?.[0] || null })}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" />
                  <div className="pointer-events-none flex flex-col items-center gap-3">
                    <div className="h-12 w-12 rounded-full bg-[#F0F5FF] flex items-center justify-center group-hover:bg-white group-hover:shadow-md transition-all">
                      <Upload className="h-6 w-6 text-[#4880FF]" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700 group-hover:text-[#4880FF] transition-colors">Click to upload image</p>
                      <p className="text-xs text-slate-400 mt-1">SVG, PNG, JPG or GIF</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="relative rounded-xl border border-slate-200 overflow-hidden group">
                  <div className="p-4 flex items-center justify-between bg-slate-50">
                    <div>
                      <p className="text-sm font-medium text-slate-700">{formData.image.name}</p>
                      <p className="text-xs text-slate-500">{(formData.image.size / 1024).toFixed(2)} KB</p>
                    </div>
                    <button type="button" onClick={() => setFormData({ ...formData, image: null })} className="p-2 text-slate-400 hover:text-red-600">
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
        )}

        {/* ── Submit button — exact Figma ──────────────────────────────────── */}
        <div className="pt-4 flex">
          <button type="submit"
            disabled={loading || categoriesLoading || categories.length === 0}
            className="w-[80%] h-11 bg-[#4880FF] hover:bg-[#3b6acc] text-white font-medium text-sm shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed rounded-md flex items-center justify-center gap-2">
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {editingFormat ? "Updating..." : "Adding..."}
              </>
            ) : editingFormat ? (
              <><Save className="mr-2" size={18} /> Update Format</>
            ) : (
              <>
                <Plus className="mr-2" size={18} />
                {!isStandard
                  ? `Add ${customDimensions.length} Format${customDimensions.length !== 1 ? "s" : ""}`
                  : "Add Format"}
              </>
            )}
          </button>
          {editingFormat && (
            <button type="button" onClick={resetForm}
              className="w-[20%] mt-3 text-slate-500 hover:text-slate-800 font-medium h-10 text-sm transition-colors">
              Cancel
            </button>
          )}
        </div>
      </motion.form>
    </div>
  );
}