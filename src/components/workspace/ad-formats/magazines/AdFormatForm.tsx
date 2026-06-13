"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, X, Upload, Info, Save, Image as ImageIcon, ChevronLeft, ChevronRight, ChevronDown, Check } from "lucide-react";
import { adFormatsAPI, AdFormat } from "@/lib/api/adFormats";
import toast from "react-hot-toast";

interface Category {
  id: string;
  name: string;
}

interface CustomDimension {
  id?: string;
  length: string;
  width: string;
  images: File[];
  imagePreviews: string[];
  existingImageUrls: string[];
  existingImageIds: string[];
}

type MediaType = "newsagency" | "magazine";

interface AdFormatFormProps {
  onSuccess?: () => void;
  editingFormat?: AdFormat | null;
  onCancelEdit?: () => void;
  mediaType?: MediaType;
}

const MAX_IMAGES = 3;

interface SelectOption {
  value: string;
  label: string;
}

function StyledSelect({
  value,
  options,
  onChange,
  disabled = false,
  placeholder = "Select an option",
  dropdownPosition = "below",
}: {
  value: string;
  options: SelectOption[];
  onChange: (value: string) => void;
  disabled?: boolean;
  placeholder?: string;
  dropdownPosition?: "above" | "below";
}) {
  const [isOpen, setIsOpen] = useState(false);
  const selectRef = useRef<HTMLDivElement>(null);
  const selectedOption = options.find((option) => option.value === value);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        selectRef.current &&
        !selectRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <div ref={selectRef} className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((previous) => !previous)}
        className={`flex h-11 w-full items-center justify-between rounded-[12px] border bg-white px-3 text-left text-sm font-normal transition-all disabled:cursor-not-allowed disabled:opacity-50 ${
          isOpen
            ? "border-[#B8CCFF] ring-2 ring-[#4880FF]/15"
            : "border-[#E2E8F0] hover:border-[#CBD5E1]"
        }`}
      >
        <span className={selectedOption ? "text-slate-900" : "text-slate-400"}>
          {selectedOption?.label || placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {isOpen && !disabled && (
          <motion.div
            initial={{ opacity: 0, y: dropdownPosition === "above" ? 4 : -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: dropdownPosition === "above" ? 4 : -4 }}
            transition={{ duration: 0.14 }}
            className={`absolute left-0 right-0 z-[100] overflow-hidden rounded-[14px] border border-[#E2E8F0] bg-white p-1.5 shadow-[0px_10px_25px_-5px_#00000026,0px_8px_10px_-6px_#0000001A] ${
              dropdownPosition === "above"
                ? "bottom-full mb-2"
                : "top-full mt-2"
            }`}
          >
            {options.map((option) => {
              const isSelected = option.value === value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setIsOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-[10px] px-3 py-2.5 text-left text-sm transition-colors ${
                    isSelected
                      ? "bg-[#EEF3FF] text-[#3F51C6]"
                      : "text-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <span>{option.label}</span>
                  {isSelected && <Check className="h-4 w-4 text-slate-500" />}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function AdFormatForm({
  onSuccess,
  editingFormat,
  onCancelEdit,
  mediaType = "newsagency",
}: AdFormatFormProps) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [formData, setFormData] = useState({
    format_type: "regular" as "regular" | "custom",
    name: "",
    tagline: "",
    length_cm: "",
    width_cm: "",
    base_price: "",
    category: "",
    images: [] as File[],
    imagePreviews: [] as string[],
  });

  const [customDimensions, setCustomDimensions] = useState<CustomDimension[]>(
    [],
  );
  const [customPrice, setCustomPrice] = useState("25");
  const [tempLength, setTempLength] = useState("");
  const [tempWidth, setTempWidth] = useState("");
  const [area, setArea] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  // Existing image URLs from the server (shown when editing — not File objects)
  const [existingImageUrls, setExistingImageUrls] = useState<string[]>([]);
  const [existingImageIds, setExistingImageIds] = useState<string[]>([]);

  // Images currently selected for the custom dimension being added
  const [tempImages, setTempImages] = useState<File[]>([]);
  const [tempImagePreviews, setTempImagePreviews] = useState<string[]>([]);
  const [dimensionImageIndexes, setDimensionImageIndexes] = useState<Record<number, number>>({});

  useEffect(() => {
    if (!editingFormat) return;

    let categoryId = "";
    if (editingFormat.category && typeof editingFormat.category === "object") {
      categoryId = (editingFormat.category as any).id || "";
    } else if (typeof editingFormat.category === "string") {
      categoryId = editingFormat.category;
    }

    const ftype = (editingFormat.format_type || "").toLowerCase() as
      | "regular"
      | "custom";

    // Keep URLs for preview, but keep IDs separately for PATCH payload.
    const rawFormatImages = Array.isArray((editingFormat as any).ad_format_image)
      ? (editingFormat as any).ad_format_image
      : [];

    const existingImgs = rawFormatImages
      .map((entry: any) =>
        typeof entry === "string" ? entry : entry?.image,
      )
      .filter(Boolean);

    const existingIds = rawFormatImages
      .map((entry: any) =>
        typeof entry === "object" && entry !== null ? entry.id : undefined,
      )
      .filter(Boolean);

    // Fallback only for display when the API did not return ad_format_image.
    if (existingImgs.length === 0) {
      if ((editingFormat as any).images?.length > 0) {
        existingImgs.push(...(editingFormat as any).images.filter(Boolean));
      } else if ((editingFormat as any).image) {
        existingImgs.push((editingFormat as any).image);
      }
    }

    setExistingImageUrls(existingImgs);
    setExistingImageIds(existingIds);

    if (ftype === "regular") {
      setFormData({
        format_type: "regular",
        name: editingFormat.name || "",
        tagline: (editingFormat as any).tagline || "",
        length_cm: editingFormat.length_cm?.toString() || "",
        width_cm: editingFormat.width_cm?.toString() || "",
        base_price: (
          editingFormat.base_price ??
          editingFormat.price ??
          ""
        ).toString(),
        category: categoryId,
        images: [],
        imagePreviews: [],
      });
    } else {
      setFormData({
        format_type: "custom",
        name: "",
        tagline: "",
        length_cm: "",
        width_cm: "",
        base_price: "",
        category: categoryId,
        images: [],
        imagePreviews: [],
      });
      setCustomPrice((editingFormat.price ?? "25").toString());

      if (
        editingFormat.custom_dimensions &&
        editingFormat.custom_dimensions.length > 0
      ) {
        setCustomDimensions(
          editingFormat.custom_dimensions.map((dim) => {
            const rawDimensionImages = Array.isArray(
              (dim as any).ad_format_image,
            )
              ? (dim as any).ad_format_image
              : [];

            const urls = rawDimensionImages.length > 0
              ? rawDimensionImages
                  .map((entry: any) =>
                    typeof entry === "string" ? entry : entry?.image,
                  )
                  .filter(Boolean)
              : (dim as any).image
                ? [(dim as any).image]
                : [];

            const ids = rawDimensionImages
              .map((entry: any) =>
                typeof entry === "object" && entry !== null
                  ? entry.id
                  : undefined,
              )
              .filter(Boolean);

            return {
              id: (dim as any).id,
              length: dim.length?.toString() || "",
              width: dim.width?.toString() || "",
              images: [],
              imagePreviews: [],
              existingImageUrls: urls,
              existingImageIds: ids,
            };
          }),
        );
      } else {
        setCustomDimensions([]);
      }
    }
  }, [editingFormat]);

  useEffect(() => {
    loadCategories();
  }, []);

  const loadCategories = async () => {
    try {
      setCategoriesLoading(true);
      const cats = await adFormatsAPI.getCategories(mediaType);

      if (cats.length > 0) {
        setCategories(cats);
        if (!editingFormat)
          setFormData((p) => ({ ...p, category: cats[0].id }));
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

  useEffect(() => {
    if (formData.format_type === "regular") {
      const l = parseFloat(formData.length_cm) || 0;
      const w = parseFloat(formData.width_cm) || 0;
      setArea(l * w);
    }
  }, [formData.length_cm, formData.width_cm, formData.format_type]);

  // ── Image helpers ─────────────────────────────────────────────────────────────
  const handleStandardImageAdd = (files: FileList | null) => {
    if (!files) return;

    const totalImages = existingImageUrls.length + formData.images.length;
    const remaining = MAX_IMAGES - totalImages;

    if (remaining <= 0) {
      toast.error(`Maximum ${MAX_IMAGES} images allowed`);
      return;
    }

    const toAdd = Array.from(files).slice(0, remaining);
    const newPreviews = toAdd.map((file) => URL.createObjectURL(file));

    if (files.length > remaining) {
      toast.error(
        `Only ${remaining} more image${remaining === 1 ? "" : "s"} can be uploaded`,
      );
    }

    setFormData((previous) => ({
      ...previous,
      images: [...previous.images, ...toAdd],
      imagePreviews: [...previous.imagePreviews, ...newPreviews],
    }));
  };

  const handleExistingImageRemove = (index: number) => {
    // Keep preview URLs and backend image IDs synchronized.
    // The removed image ID will therefore not be included in PATCH.
    setExistingImageUrls((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index),
    );
    setExistingImageIds((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index),
    );
  };

  const handleStandardImageRemove = (index: number) => {
    const preview = formData.imagePreviews[index];

    if (preview?.startsWith("blob:")) {
      URL.revokeObjectURL(preview);
    }

    setFormData((previous) => ({
      ...previous,
      images: previous.images.filter((_, imageIndex) => imageIndex !== index),
      imagePreviews: previous.imagePreviews.filter(
        (_, previewIndex) => previewIndex !== index,
      ),
    }));
  };

  const handleTempDimensionImagesAdd = (files: FileList | null) => {
    if (!files) return;

    const remaining = MAX_IMAGES - tempImages.length;
    if (remaining <= 0) {
      toast.error(`Maximum ${MAX_IMAGES} images allowed per dimension`);
      return;
    }

    const toAdd = Array.from(files).slice(0, remaining);
    const previews = toAdd.map((file) => URL.createObjectURL(file));

    if (files.length > remaining) {
      toast.error(
        `Only ${remaining} more image${remaining === 1 ? "" : "s"} can be uploaded`,
      );
    }

    setTempImages((previous) => [...previous, ...toAdd]);
    setTempImagePreviews((previous) => [...previous, ...previews]);
  };

  const handleTempDimensionImageRemove = (index: number) => {
    const preview = tempImagePreviews[index];
    if (preview?.startsWith("blob:")) URL.revokeObjectURL(preview);

    setTempImages((previous) => previous.filter((_, i) => i !== index));
    setTempImagePreviews((previous) =>
      previous.filter((_, i) => i !== index),
    );
  };

  const handleCustomDimensionImageRemove = (
    dimensionIndex: number,
    imageIndex: number,
  ) => {
    setCustomDimensions((previous) =>
      previous.map((dimension, currentDimensionIndex) => {
        if (currentDimensionIndex !== dimensionIndex) return dimension;

        const existingCount = dimension.existingImageUrls.length;

        if (imageIndex < existingCount) {
          return {
            ...dimension,
            existingImageUrls: dimension.existingImageUrls.filter(
              (_, currentImageIndex) => currentImageIndex !== imageIndex,
            ),
            existingImageIds: dimension.existingImageIds.filter(
              (_, currentImageIndex) => currentImageIndex !== imageIndex,
            ),
          };
        }

        const newImageIndex = imageIndex - existingCount;
        const preview = dimension.imagePreviews[newImageIndex];

        if (preview?.startsWith("blob:")) {
          URL.revokeObjectURL(preview);
        }

        return {
          ...dimension,
          images: dimension.images.filter(
            (_, currentImageIndex) => currentImageIndex !== newImageIndex,
          ),
          imagePreviews: dimension.imagePreviews.filter(
            (_, currentImageIndex) => currentImageIndex !== newImageIndex,
          ),
        };
      }),
    );

    setDimensionImageIndexes((previous) => ({
      ...previous,
      [dimensionIndex]: Math.max(0, (previous[dimensionIndex] ?? 0) - 1),
    }));
  };

  // ── Dimension helpers ─────────────────────────────────────────────────────────
  const handleAddDimensionEntry = () => {
    const length = parseFloat(tempLength);
    const width = parseFloat(tempWidth);

    if (!tempLength || !tempWidth || length <= 0 || width <= 0) {
      toast.error("Please enter a valid length and width");
      return;
    }

    setCustomDimensions((previous) => [
      ...previous,
      {
        length: tempLength,
        width: tempWidth,
        images: tempImages,
        imagePreviews: tempImagePreviews,
        existingImageUrls: [],
        existingImageIds: [],
      },
    ]);
    setTempLength("");
    setTempWidth("");
    setTempImages([]);
    setTempImagePreviews([]);
  };

  const handleRemoveCustomDimension = (index: number) => {
    customDimensions[index]?.imagePreviews.forEach((preview) => {
      if (preview.startsWith("blob:")) URL.revokeObjectURL(preview);
    });

    setCustomDimensions((previous) =>
      previous.filter((_, dimensionIndex) => dimensionIndex !== index),
    );

    setDimensionImageIndexes((previous) => {
      const next: Record<number, number> = {};

      Object.entries(previous).forEach(([key, value]) => {
        const currentIndex = Number(key);
        if (currentIndex < index) next[currentIndex] = value;
        if (currentIndex > index) next[currentIndex - 1] = value;
      });

      return next;
    });
  };

  const resetForm = () => {
    setFormData({
      format_type: "regular",
      name: "",
      tagline: "",
      length_cm: "",
      width_cm: "",
      base_price: "",
      category: categories[0]?.id || "",
      images: [],
      imagePreviews: [],
    });
    setExistingImageUrls([]);
    setExistingImageIds([]);
    setCustomDimensions([]);
    setCustomPrice("25");
    setTempImages([]);
    setTempImagePreviews([]);
    setDimensionImageIndexes({});
    setTempLength("");
    setTempWidth("");
    onCancelEdit?.();
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    

    try {
      const ftype = formData.format_type.toLowerCase() as "regular" | "custom";

      if (ftype === "regular") {
        const length = parseFloat(formData.length_cm);
        const width = parseFloat(formData.width_cm);
        const price = parseFloat(formData.base_price);
        const hasValidDimensions =
          Number.isFinite(length) &&
          Number.isFinite(width) &&
          length > 0 &&
          width > 0;

        if (!formData.name || isNaN(price)) {
          toast.error("Please fill all required fields correctly");
          return;
        }

        if (editingFormat) {
         
          const fd = new FormData();
          fd.append("name", formData.name);
          if (formData.tagline) fd.append("tagline", formData.tagline);
          fd.append("category", formData.category);

          // Length and width are optional. Only send dimensions and area
          // when both values are provided and valid.
          if (hasValidDimensions) {
            fd.append("dimensions", `${length}*${width}`);
            fd.append("area_sq_cm", (length * width).toString());
          }

          fd.append("price", price.toString());
          fd.append("format_type", "regular");
          fd.append("media_type", mediaType);

          // Send only the existing images that are still retained in the UI.
          // When one of three existing images is removed, this array contains
          // only the remaining two image IDs.
        
          existingImageIds.forEach((imageId, index) => {
            fd.append(`existing_images[${index}]`, imageId);
            
          });

          formData.images.forEach((image, index) => {
            fd.append(`images[${index}]`, image);
         
          });

          await adFormatsAPI.update(editingFormat.id, fd);
          toast.success("Format updated successfully!");
        } else {
   
          await adFormatsAPI.create(
            {
              name: formData.name,
              tagline: formData.tagline || undefined,
              category: formData.category,
              ...(hasValidDimensions
                ? {
                    dimensions: `${length}*${width}`,
                    area_sq_cm: length * width,
                  }
                : {}),
              price: price.toString(),
              format_type: "regular",
              images: formData.images,
            },
            mediaType,
          );

          toast.success("Format added successfully!");
        }
      } else {
   
        const pricePerSqCm = parseFloat(customPrice);

        if (isNaN(pricePerSqCm) || pricePerSqCm <= 0) {
          toast.error("Please enter a valid price per sq cm");
          return;
        }

        if (customDimensions.length === 0) {
          toast.error("Please add at least one dimension");
          return;
        }

        const invalidDim = customDimensions.find(
          (dimension) =>
            !dimension.length ||
            !dimension.width ||
            isNaN(parseFloat(dimension.length)) ||
            isNaN(parseFloat(dimension.width)) ||
            parseFloat(dimension.length) <= 0 ||
            parseFloat(dimension.width) <= 0,
        );

        if (invalidDim) {
          toast.error("Please fill in all dimension length and width values");
          return;
        }

        const categoryId = formData.category || categories[0]?.id || "";

        if (!categoryId) {
          toast.error("Please select a category");
          return;
        }

        if (editingFormat) {
          const fd = new FormData();

          fd.append("category", categoryId);
          fd.append("price", pricePerSqCm.toString());
          fd.append("format_type", "custom");
          fd.append("media_type", mediaType);

          customDimensions.forEach((dimension, dimensionIndex) => {
            fd.append(
              `custom_dimensions[${dimensionIndex}][length]`,
              parseFloat(dimension.length).toString(),
            );
            fd.append(
              `custom_dimensions[${dimensionIndex}][width]`,
              parseFloat(dimension.width).toString(),
            );

            if (dimension.id) {
              fd.append(
                `custom_dimensions[${dimensionIndex}][id]`,
                dimension.id,
              );
            }

            dimension.existingImageIds.forEach((imageId, imageIndex) => {
              fd.append(
                `custom_dimensions[${dimensionIndex}][existing_images][${imageIndex}]`,
                imageId,
              );
            });

            dimension.images.forEach((image, imageIndex) => {
              fd.append(
                `custom_dimensions[${dimensionIndex}][images][${imageIndex}]`,
                image,
              );
            });
          });

          await adFormatsAPI.update(editingFormat.id, fd);
          toast.success("Custom format updated successfully!");
        } else {
          await adFormatsAPI.create(
            {
              category: categoryId,
              price: pricePerSqCm,
              format_type: "custom",
              custom_dimensions: customDimensions.map((dimension) => ({
                length: parseFloat(dimension.length),
                width: parseFloat(dimension.width),
                images: dimension.images,
              })),
            },
            mediaType,
          );

          toast.success("Custom format added successfully!");
        }
      }

      resetForm();
      setTimeout(() => onSuccess?.(), 500);
    } catch (err: any) {
      console.error("❌ Error with format:", err);
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          `Failed to ${editingFormat ? "update" : "create"} format`,
      );
    } finally {
      setLoading(false);
    }
  };

  const isRegular = formData.format_type.toLowerCase() === "regular";
  const priceNum = parseFloat(customPrice) || 0;

  // ── Reusable multi-image uploader ─────────────────────────────────────────────
  const MultiImageUploader = ({
    images,
    previews,
    onAdd,
    onRemove,
    label = "Format Images",
  }: {
    images: File[];
    previews: string[];
    onAdd: (files: FileList | null) => void;
    onRemove: (index: number) => void;
    label?: string;
  }) => (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-sm font-semibold text-slate-700">
          {label}
        </label>
        <span className="text-xs text-slate-400">
          {images.length}/{MAX_IMAGES} uploaded
        </span>
      </div>

      {/* Uploaded previews */}
      {previews.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          {previews.map((src, i) => (
            <div
              key={i}
              className="relative w-20 h-20 rounded-lg border border-slate-200 overflow-hidden group"
            >
              <img
                src={src}
                alt={`preview-${i}`}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => onRemove(i)}
                className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-2.5 h-2.5" />
              </button>
              <div className="absolute bottom-0 left-0 right-0 bg-black/40 text-white text-[9px] text-center py-0.5">
                {i + 1}/{MAX_IMAGES}
              </div>
            </div>
          ))}

          {/* Add more slot */}
          {images.length < MAX_IMAGES && (
            <div className="relative w-20 h-20 rounded-lg border-2 border-dashed border-slate-200 hover:border-[#4880FF] transition-colors cursor-pointer flex items-center justify-center bg-slate-50">
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => onAdd(e.target.files)}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="flex flex-col items-center gap-0.5">
                <Plus className="w-4 h-4 text-slate-400" />
                <span className="text-[9px] text-slate-400">Add</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty upload area */}
      {previews.length === 0 && (
        <div className="relative border-2 border-dashed border-slate-200 rounded-xl p-6 hover:bg-slate-50 hover:border-[#4880FF]/50 transition-all cursor-pointer group text-center overflow-hidden">
          <input
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => onAdd(e.target.files)}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
          />
          <div className="pointer-events-none flex flex-col items-center gap-2">
            <div className="h-10 w-10 rounded-full bg-[#F0F5FF] flex items-center justify-center">
              <Upload className="h-5 w-5 text-[#4880FF]" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-700">
                Click to upload images
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                Up to {MAX_IMAGES} images · SVG, PNG, JPG or GIF
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="bg-white border border-slate-200 shadow-sm rounded-xl overflow-visible">
      {/* Header */}
      <div className="bg-[#F0F5FF] px-6 py-4 border-b border-[#D6E4FF] flex items-center justify-between">
        <h3 className="text-base font-semibold text-slate-800">
          {editingFormat ? "Edit Format" : "Add New Format"}
        </h3>
        {editingFormat && (
          <button
            type="button"
            onClick={resetForm}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-white/60 transition-colors"
          >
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
        {/* Calculation Note */}
        <div className="bg-blue-50/50 border border-blue-100 rounded-lg p-3 flex items-start gap-2.5">
          <Info className="w-4 h-4 text-blue-600 mt-0.5 shrink-0" />
          <p className="text-[13px] text-blue-700 leading-relaxed">
            <span className="font-semibold">Calculation Note:</span> This sets
            the <span className="font-semibold">Base Price</span>. Final Cost =
            Base Price × Position Multiplier × Day Multiplier.
          </p>
        </div>

        {/* Format Type */}
        <div className="space-y-2">
          <label className="block text-sm font-semibold text-slate-800">
            Format Type
          </label>
          <StyledSelect
            value={formData.format_type}
            options={[
              { value: "regular", label: "Regular Format" },
              { value: "custom", label: "Custom Dimensions" },
            ]}
            onChange={(value) =>
              setFormData({
                ...formData,
                format_type: value as "regular" | "custom",
              })
            }
            dropdownPosition="below"
          />
        </div>

        <AnimatePresence mode="wait">
          {isRegular ? (
            /* ─────────────────── REGULAR ─────────────────── */
            <motion.div
              key="regular"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-slate-800">
                  Format Name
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

              {/* Tagline */}
              {/* Tagline */}
<div className="space-y-2">
  <label className="block text-sm font-semibold text-slate-800">
    Tagline{" "}
    <span className="text-xs font-normal text-slate-400">
      (Optional)
    </span>
  </label>

  <input
    type="text"
    placeholder="e.g., Prime front-page visibility"
    value={formData.tagline}
    maxLength={45}
    onChange={(e) =>
      setFormData({
        ...formData,
        tagline: e.target.value,
      })
    }
    className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm font-normal text-slate-900 outline-none placeholder:text-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF]"
  />

  <div className="flex items-center justify-between text-xs font-medium text-slate-500">
    <span>Only 45 characters allowed</span>
    <span>{formData.tagline.length} / 45</span>
  </div>
</div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700">
                    Length (cm){" "}
                    <span className="text-xs font-normal text-slate-400">
                      (Optional)
                    </span>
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
                    
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-slate-700">
                    Width (cm){" "}
                    <span className="text-xs font-normal text-slate-400">
                      (Optional)
                    </span>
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
                    
                  />
                </div>
              </div>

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
                    className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none font-normal"
                    required
                  />
                </div>
              </div>

              {/* Format images: saved and newly selected images share the same UI */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-sm font-semibold text-slate-700">
                    Format Images (Optional)
                  </label>
                  <span className="text-xs text-slate-400">
                    {existingImageUrls.length + formData.images.length}/
                    {MAX_IMAGES} uploaded
                  </span>
                </div>

                {existingImageUrls.length + formData.imagePreviews.length >
                0 ? (
                  <div className="flex flex-wrap gap-2">
                    {existingImageUrls.map((url, index) => (
                      <div
                        key={`existing-${url}-${index}`}
                        className="group relative h-20 w-20 overflow-hidden rounded-lg border border-slate-200"
                      >
                        <img
                          src={url}
                          alt={`Format image ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleExistingImageRemove(index)}
                          className="absolute right-1 top-1 z-20 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-white opacity-0 transition-opacity group-hover:opacity-100"
                          aria-label={`Remove saved format image ${index + 1}`}
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                        <div className="absolute bottom-0 left-0 right-0 bg-black/40 py-0.5 text-center text-[9px] text-white">
                          {index + 1}/{MAX_IMAGES}
                        </div>
                      </div>
                    ))}

                    {formData.imagePreviews.map((preview, index) => {
                      const displayIndex = existingImageUrls.length + index;

                      return (
                        <div
                          key={`new-${preview}-${index}`}
                          className="group relative h-20 w-20 overflow-hidden rounded-lg border border-slate-200"
                        >
                          <img
                            src={preview}
                            alt={`Format image ${displayIndex + 1}`}
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleStandardImageRemove(index)}
                            className="absolute right-1 top-1 z-20 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-white opacity-0 transition-opacity group-hover:opacity-100"
                            aria-label={`Remove new format image ${displayIndex + 1}`}
                          >
                            <X className="h-2.5 w-2.5" />
                          </button>
                          <div className="absolute bottom-0 left-0 right-0 bg-black/40 py-0.5 text-center text-[9px] text-white">
                            {displayIndex + 1}/{MAX_IMAGES}
                          </div>
                        </div>
                      );
                    })}

                    {existingImageUrls.length + formData.images.length <
                      MAX_IMAGES && (
                      <div className="relative flex h-20 w-20 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-slate-200 bg-slate-50 transition-colors hover:border-[#4880FF]">
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={(event) => {
                            handleStandardImageAdd(event.target.files);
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
                ) : (
                  <div className="group relative cursor-pointer overflow-hidden rounded-xl border-2 border-dashed border-slate-200 p-6 text-center transition-all hover:border-[#4880FF]/50 hover:bg-slate-50">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(event) => {
                        handleStandardImageAdd(event.target.files);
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
                          Up to {MAX_IMAGES} images · SVG, PNG, JPG or GIF
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            /* ─────────────────── CUSTOM ─────────────────── */
            <motion.div
              key="custom"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              {/* Price per sq cm */}
              <div className="flex items-center justify-between bg-[#F0F5FF] p-3 rounded-lg border border-[#D6E4FF]">
                <label className="text-sm font-semibold text-slate-700">
                  Set a Base Price
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-500">₹</span>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="25"
                    value={customPrice}
                    onChange={(e) => setCustomPrice(e.target.value)}
                    className="w-20 h-8 rounded-md border border-[#D6E4FF] bg-white px-2 text-sm text-[#4880FF] font-semibold focus:outline-none focus:ring-2 focus:ring-[#4880FF] text-center"
                  />
                  <span className="text-xs font-medium text-[#4880FF]">
                    / sq cm
                  </span>
                </div>
              </div>

              {/* Dimension inputs */}
              {customDimensions.length < 4 && (
                <div className="space-y-3">
                  <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide">
                    Add Dimension
                  </label>

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-xs text-slate-400">Length (cm)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="e.g. 36"
                      value={tempLength}
                      onChange={(e) => setTempLength(e.target.value)}
                      className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs text-slate-400">Width (cm)</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="e.g. 25"
                      value={tempWidth}
                      onChange={(e) => setTempWidth(e.target.value)}
                      className="flex h-11 w-full rounded-md border-0 bg-slate-100 px-3 py-2 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:ring-2 focus:ring-[#4880FF] transition-all outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs text-slate-400">Area (sq cm)</label>
                    <input
                      type="text"
                      disabled
                      value={
                        tempLength && tempWidth
                          ? (parseFloat(tempLength) * parseFloat(tempWidth) || 0).toFixed(2)
                          : "Auto-calculated"
                      }
                      className="flex h-11 w-full rounded-md border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-500"
                    />
                  </div>
                </div>

                <MultiImageUploader
                  images={tempImages}
                  previews={tempImagePreviews}
                  onAdd={handleTempDimensionImagesAdd}
                  onRemove={handleTempDimensionImageRemove}
                  label="Format Images (Optional)"
                />

                <button
                  type="button"
                  onClick={handleAddDimensionEntry}
                  disabled={!tempLength || !tempWidth}
                  className="w-full h-11 bg-[#4880FF] hover:bg-[#7FA2F7] text-white font-semibold text-sm shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed rounded-md flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" />
                  Add Dimension
                </button>
              </div> )}

              {/* Dimensions table */}
              {customDimensions.length > 0 && (
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="bg-slate-50 px-4 py-2.5 grid grid-cols-[1fr_1fr_1fr_1fr_1fr_40px] gap-3 text-xs font-semibold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                    <div>Length</div>
                    <div>Width</div>
                    <div>Area</div>
                    <div>Price</div>
                    <div>Image</div>
                    <div></div>
                  </div>

                  <div className="divide-y divide-slate-100 max-h-52 overflow-y-auto">
                    {customDimensions.map((dim, index) => {
                      const l = parseFloat(dim.length) || 0;
                      const w = parseFloat(dim.width) || 0;
                      const dimArea = l * w;
                      const dimPrice = dimArea * priceNum;

                      return (
                        <div
                          key={index}
                          className="px-4 py-3 grid grid-cols-[1fr_1fr_1fr_1fr_1fr_40px] gap-3 items-center hover:bg-slate-50/50 transition-colors"
                        >
                          <div className="text-sm text-slate-700 font-medium">
                            {dim.length ? `${dim.length} cm` : "—"}
                          </div>
                          <div className="text-sm text-slate-700 font-medium">
                            {dim.width ? `${dim.width} cm` : "—"}
                          </div>
                          <div className="text-sm text-slate-500">
                            {dimArea > 0 ? `${dimArea.toFixed(1)} cm²` : "—"}
                          </div>
                          <div className="text-sm font-semibold text-slate-900">
                            {dimPrice > 0
                              ? `₹${dimPrice.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`
                              : "—"}
                          </div>
                          <div className="flex items-center justify-center">
                            {(() => {
                              const allImages = [
                                ...dim.existingImageUrls,
                                ...dim.imagePreviews,
                              ];
                              const activeIndex = Math.min(
                                dimensionImageIndexes[index] ?? 0,
                                Math.max(allImages.length - 1, 0),
                              );

                              if (allImages.length === 0) {
                                return <span className="text-xs text-slate-400">—</span>;
                              }

                              return (
                                <div className="flex items-center gap-1">
                                  {allImages.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setDimensionImageIndexes((previous) => ({
                                          ...previous,
                                          [index]:
                                            (activeIndex - 1 + allImages.length) %
                                            allImages.length,
                                        }))
                                      }
                                      className="flex h-6 w-6 items-center justify-center rounded hover:bg-slate-100"
                                      aria-label="Previous image"
                                    >
                                      <ChevronLeft className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                  <div className="group relative">
                                    <img
                                      src={allImages[activeIndex]}
                                      alt={`Dimension ${index + 1} image ${activeIndex + 1}`}
                                      className="h-10 w-10 rounded border object-cover"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleCustomDimensionImageRemove(
                                          index,
                                          activeIndex,
                                        )
                                      }
                                      className="absolute -right-1 -top-1 z-20 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-white opacity-0 transition-opacity group-hover:opacity-100"
                                      aria-label={`Remove dimension ${index + 1} image ${activeIndex + 1}`}
                                    >
                                      <X className="h-2.5 w-2.5" />
                                    </button>
                                    {allImages.length > 1 && (
                                      <span className="absolute -bottom-1 -right-1 rounded-full bg-slate-800 px-1 text-[8px] text-white">
                                        {activeIndex + 1}/{allImages.length}
                                      </span>
                                    )}
                                  </div>
                                  {allImages.length > 1 && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setDimensionImageIndexes((previous) => ({
                                          ...previous,
                                          [index]: (activeIndex + 1) % allImages.length,
                                        }))
                                      }
                                      className="flex h-6 w-6 items-center justify-center rounded hover:bg-slate-100"
                                      aria-label="Next image"
                                    >
                                      <ChevronRight className="h-3.5 w-3.5" />
                                    </button>
                                  )}
                                </div>
                              );
                            })()}
                          </div>
                          <div className="flex items-center justify-center">
                            <button
                              type="button"
                              onClick={() => handleRemoveCustomDimension(index)}
                              className="w-7 h-7 rounded text-slate-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="bg-slate-50 px-4 py-2.5 border-t border-slate-200 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      Total dimensions:
                    </span>
                    <span className="text-xs font-semibold text-slate-900">
                      {customDimensions.length}
                    </span>
                  </div>
                </div>
              )}

              {/* Empty state */}
              {customDimensions.length === 0 && (
                <div className="flex flex-col items-center justify-center py-8 border-2 border-dashed border-slate-200 rounded-lg text-slate-400 bg-slate-50/50">
                  <Plus size={20} className="mb-2 opacity-50" />
                  <p className="text-xs font-medium">No dimensions added yet</p>
                  <p className="text-xs mt-0.5 text-slate-400">
                    Enter length & width above and click +
                  </p>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Category — standard only */}
        {isRegular && (
          <div className="space-y-2">
            <label className="block text-sm font-semibold text-slate-700">
              Category
            </label>
            <StyledSelect
              value={formData.category}
              options={categories.map((category) => ({
                value: category.id,
                label: category.name,
              }))}
              onChange={(value) =>
                setFormData({ ...formData, category: value })
              }
              disabled={categoriesLoading || categories.length === 0}
              placeholder={
                categoriesLoading
                  ? "Loading categories..."
                  : "No categories available"
              }
              dropdownPosition="above"
            />
            {!categoriesLoading && categories.length === 0 && (
              <p className="text-xs text-red-500">
                ⚠️ Failed to load categories. Please refresh.
              </p>
            )}
          </div>
        )}

        {/* Submit */}
        <div className="pt-2 flex gap-2">
          <motion.button
            type="submit"
            disabled={loading || categoriesLoading || categories.length === 0}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            className="flex-1 h-11 bg-[#4880FF] hover:bg-[#3b6acc] text-white font-medium text-sm shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed rounded-md flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {editingFormat ? "Updating..." : "Adding..."}
              </>
            ) : editingFormat ? (
              <>
                <Save className="w-4 h-4" />
                Update Format
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                {!isRegular
                  ? `Add ${customDimensions.length} Custom Dimension${customDimensions.length !== 1 ? "s" : ""}`
                  : "Add Format"}
              </>
            )}
          </motion.button>

          {editingFormat && (
            <button
              type="button"
              onClick={resetForm}
              className="h-11 px-4 border border-slate-200 rounded-md text-sm text-slate-600 hover:bg-slate-50 font-medium transition-colors"
            >
              Cancel
            </button>
          )}
        </div>
      </motion.form>
    </div>
  );
}
