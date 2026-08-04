"use client";

import {
  Activity,
  BarChart3,
  Box,
  Calendar,
  Camera,
  CircleDot,
  Eye,
  Hash,
  IndianRupee,
  Info,
  Layers,
  LayoutGrid,
  List,
  Shield,
  Star,
  Tag,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { EquipmentForm } from "../types";

type PreviewMode = "card" | "list";

type EquipmentLivePreviewProps = {
  form: EquipmentForm;
  photos: { id: string; name: string; url: string; file?: File }[];
  categoryLabel: string;
  categoryCode: string;
  subcategoryLabel: string;
  previewMode: PreviewMode;
  setPreviewMode: (mode: PreviewMode) => void;
};

const DEFAULT_PREVIEW_IMAGES: Record<string, string> = {
  camera:
    "https://images.unsplash.com/photo-1606900591389-838aa070d88d?q=80&w=800&auto=format&fit=crop",
  lens: "https://images.unsplash.com/photo-1617005082133-548c4dd27f35?q=80&w=800&auto=format&fit=crop",
  light: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=800&auto=format&fit=crop",
  drone: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?q=80&w=800&auto=format&fit=crop",
  generator:
    "https://images.unsplash.com/photo-1621905252507-b35492cc74b4?q=80&w=800&auto=format&fit=crop",
  audio: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?q=80&w=800&auto=format&fit=crop",
  stabilizer_movement:
    "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=800&auto=format&fit=crop",
};

const categoryIcons: Record<string, typeof Camera> = {
  camera: Camera,
  lens: Box,
  light: Star,
  drone: Camera,
  generator: Box,
  audio: Box,
  stabilizer_movement: Box,
};

function PreviewFieldValue({ value }: { value: string }) {
  if (!value.trim()) {
    return <span className="text-[12px] text-[#D4D4D8]">Empty</span>;
  }
  return <span className="text-[12px] font-semibold text-[#27272A]">{value}</span>;
}

function DetailsDivider() {
  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px bg-zinc-200" />
      <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">Details</span>
      <div className="flex-1 h-px bg-zinc-200" />
    </div>
  );
}

function AllFieldsSection({
  form,
  categoryLabel,
  categoryCode,
  subcategoryLabel,
}: {
  form: EquipmentForm;
  categoryLabel: string;
  categoryCode: string;
  subcategoryLabel: string;
}) {
  const fields: {
    icon: typeof Tag;
    label: string;
    value: string;
    accent?: boolean;
  }[] = categoryCode === "generator" ? [
    { icon: Layers, label: "Category", value: categoryLabel || "Generator", accent: !!categoryLabel },
    { icon: CircleDot, label: "kVA Range", value: subcategoryLabel, accent: !!subcategoryLabel },
    { icon: Shield, label: "Brand", value: form.brand, accent: !!form.brand },
    { icon: Box, label: "Model", value: form.model, accent: !!form.model },
    { icon: Hash, label: "Serial No.", value: form.serialNo, accent: !!form.serialNo },
    { icon: Layers, label: "Enclosure", value: form.specifications?.enclosure_type || "", accent: !!form.specifications?.enclosure_type },
    { icon: Zap, label: "Phase", value: form.specifications?.phase || "", accent: !!form.specifications?.phase },
    { icon: IndianRupee, label: "Daily (With Diesel)", value: form.ratePerDay_with_diesel ? `₹${form.ratePerDay_with_diesel} / day` : "", accent: !!form.ratePerDay_with_diesel },
    { icon: IndianRupee, label: "Daily (Without Diesel)", value: form.ratePerDay_with_out_diesel ? `₹${form.ratePerDay_with_out_diesel} / day` : "", accent: !!form.ratePerDay_with_out_diesel },
    { icon: Calendar, label: "Movie Pkg (With Diesel)", value: form.moviePackageRate_with_diesel ? `₹${form.moviePackageRate_with_diesel} (${form.moviePackageDays_with_diesel})` : "", accent: !!form.moviePackageRate_with_diesel },
    { icon: Calendar, label: "Movie Pkg (Without Diesel)", value: form.moviePackageRate_with_out_diesel ? `₹${form.moviePackageRate_with_out_diesel} (${form.moviePackageDays_with_out_diesel})` : "", accent: !!form.moviePackageRate_with_out_diesel },
    { icon: Zap, label: "Running Charges", value: form.runningChargesLitres ? `1 hr = ${form.runningChargesLitres} litres` : "", accent: !!form.runningChargesLitres },
    { icon: Tag, label: "Extra Oil", value: form.extraOilCharges ? `₹${form.extraOilCharges} / day` : "", accent: !!form.extraOilCharges },
    { icon: Tag, label: "Travel Charges", value: form.travelCharges ? `₹${form.travelCharges} / km` : "", accent: !!form.travelCharges },
    { icon: Tag, label: "Journey Bata", value: form.journeyBata ? `${form.journeyBata} km limit` : "", accent: !!form.journeyBata },
  ] : [
    { icon: Tag, label: "Name", value: form.name, accent: !!form.name },
    { icon: Shield, label: "Brand", value: form.brand, accent: !!form.brand },
    { icon: Box, label: "Model", value: form.model, accent: !!form.model },
    { icon: Hash, label: "Serial No.", value: form.serialNo, accent: !!form.serialNo },
    { icon: Layers, label: "Category", value: categoryLabel, accent: !!categoryLabel },
    { icon: CircleDot, label: "Subcategory", value: subcategoryLabel, accent: !!subcategoryLabel },
    { icon: Star, label: "Condition", value: form.condition, accent: !!form.condition },
    { icon: IndianRupee, label: "Daily Rate", value: form.ratePerDay ? `₹${form.ratePerDay}` : "", accent: !!form.ratePerDay },
    { icon: Calendar, label: "Weekly Rate", value: form.weeklyRate ? `₹${form.weeklyRate}` : "", accent: !!form.weeklyRate },
    { icon: Tag, label: "Purchase", value: form.purchasePrice ? `₹${form.purchasePrice}` : "", accent: !!form.purchasePrice },
  ];

  return (
    <>
      <DetailsDivider />
      <div className="space-y-2.5">
        <div className="flex items-center gap-1.5 mb-1">
          <Info className="h-3.5 w-3.5 text-zinc-400" />
          <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">All Fields</span>
        </div>
        {fields.map(({ icon: Icon, label, value, accent }) => (
          <div key={label} className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Icon
                className={cn(
                  "h-3.5 w-3.5 shrink-0",
                  accent ? "text-emerald-500" : "text-zinc-400",
                )}
              />
              <span className="text-[12px] text-zinc-500">{label}</span>
            </div>
            <PreviewFieldValue value={value} />
          </div>
        ))}
      </div>
    </>
  );
}

function AvailableBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-white/95 border border-emerald-100 shadow-sm",
        compact ? "px-1.5 py-0.5" : "px-2 py-0.5",
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      <span className={cn("font-semibold text-emerald-600", compact ? "text-[9px]" : "text-[10px]")}>
        Available
      </span>
    </span>
  );
}

function CardPreview({
  form,
  imageUrl,
  categoryLabel,
  categoryCode,
  subcategoryLabel,
}: {
  form: EquipmentForm;
  imageUrl: string;
  categoryLabel: string;
  categoryCode: string;
  subcategoryLabel: string;
}) {
  const CategoryIcon = categoryIcons[categoryCode] || Camera;
  const displayName =
    form.name.trim() || (form.brand && form.model ? `${form.brand} ${form.model}` : "");
  const serialLabel = form.serialNo.trim() || "EQ-NEW";
  const subtitle = categoryCode === "generator"
    ? [form.specifications?.kva_rating ? `${form.specifications.kva_rating} kVA` : "", subcategoryLabel].filter(Boolean).join(" | ")
    : [serialLabel, subcategoryLabel].filter(Boolean).join(" | ");
  const dailyRate = form.ratePerDay ? parseFloat(form.ratePerDay) : 0;

  const specEntries = categoryCode === "generator"
    ? [
        form.specifications?.enclosure_type,
        form.specifications?.phase,
        form.specifications?.engine_type,
      ].filter(Boolean)
    : [
        form.sensorSize,
        form.maxResolution,
        form.maxFrameRate,
        ...(Object.values(form.specifications || {}) as string[]),
      ].filter((v) => v?.trim());

  return (
    <div className="rounded-xl border border-zinc-200 bg-white overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <div className="relative aspect-[16/10] bg-zinc-100">
        <img src={imageUrl} alt="Equipment preview" className="h-full w-full object-cover" />
        <div className="absolute top-2 right-2">
          <AvailableBadge />
        </div>
        <div className="absolute bottom-2 left-2 rounded bg-black/55 px-1.5 py-0.5">
          <span className="text-[10px] font-semibold text-white">{form.brand || "Brand"}</span>
        </div>
      </div>

      <div className="p-3 space-y-2.5">
        <div>
          <h4
            className={cn(
              "text-[14px] font-semibold leading-tight",
              displayName ? "text-zinc-800" : "text-zinc-300",
            )}
          >
            {displayName || "Equipment Name"}
          </h4>
          {subtitle && (
            <p className="text-[11px] text-zinc-400 mt-0.5">{subtitle}</p>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {categoryLabel && (
            <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 border border-sky-100 px-2 py-0.5 text-[10px] font-semibold text-[#007FFF]">
              <CategoryIcon className="h-3 w-3" />
              {categoryLabel}
            </span>
          )}
          {categoryCode === "generator" && form.specifications?.enclosure_type && (
            <span className="inline-flex items-center rounded-md bg-orange-50 border border-orange-100 px-2 py-0.5 text-[10px] font-semibold text-orange-600">
              {form.specifications.enclosure_type}
            </span>
          )}
          {form.condition && (
            <span className="inline-flex items-center rounded-md bg-emerald-50 border border-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-600">
              {form.condition}
            </span>
          )}
        </div>

        <div className="py-2 border-y border-zinc-100">
          {specEntries.length > 0 ? (
            <p className="text-[11px] text-zinc-600 text-center leading-relaxed">
              {specEntries.slice(0, 4).join(" • ")}
            </p>
          ) : (
            <p className="text-[11px] text-zinc-300 text-center italic">
              Add specs to see them here
            </p>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-lg bg-zinc-50 border border-zinc-100 py-2 px-1 text-center">
            <Activity className="h-3.5 w-3.5 text-violet-400 mx-auto mb-0.5" />
            <p className="text-[13px] font-bold text-zinc-700">0%</p>
            <p className="text-[9px] text-zinc-400">Utilization</p>
          </div>
          <div className="rounded-lg bg-zinc-50 border border-zinc-100 py-2 px-1 text-center">
            <IndianRupee className="h-3.5 w-3.5 text-sky-500 mx-auto mb-0.5" />
            <p className="text-[13px] font-bold text-zinc-700">{dailyRate || 0}</p>
            <p className="text-[9px] text-zinc-400">Per Day</p>
          </div>
          <div className="rounded-lg bg-zinc-50 border border-zinc-100 py-2 px-1 text-center">
            <BarChart3 className="h-3.5 w-3.5 text-violet-400 mx-auto mb-0.5" />
            <p className="text-[13px] font-bold text-zinc-700">0</p>
            <p className="text-[9px] text-zinc-400">Rentals</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ListPreview({
  form,
  imageUrl,
  categoryLabel,
  categoryCode,
  subcategoryLabel,
}: {
  form: EquipmentForm;
  imageUrl: string;
  categoryLabel: string;
  categoryCode: string;
  subcategoryLabel: string;
}) {
  const CategoryIcon = categoryIcons[categoryCode] || Camera;
  const serialLabel = form.serialNo.trim() || "EQ-NEW";
  const dailyRate = form.ratePerDay ? parseFloat(form.ratePerDay) : 0;
  const brandLine = [form.brand || "Brand", subcategoryLabel || form.model]
    .filter(Boolean)
    .join(" | ");

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.06)]">
      <div className="flex gap-2.5">
        <div className="relative w-[72px] h-[54px] shrink-0 rounded-lg overflow-hidden bg-zinc-100">
          <img src={imageUrl} alt="Equipment preview" className="h-full w-full object-cover" />
          <div className="absolute bottom-0 left-0 right-0 bg-black/60 px-1 py-0.5">
            <span className="text-[8px] font-bold text-white tracking-wide">{serialLabel}</span>
          </div>
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
          <div className="flex items-start justify-between gap-1">
            <div className="min-w-0 space-y-1">
              {categoryLabel && (
                <span className="inline-flex items-center gap-1 rounded-md bg-sky-50 border border-sky-100 px-1.5 py-0.5 text-[9px] font-semibold text-[#007FFF]">
                  <CategoryIcon className="h-2.5 w-2.5" />
                  {categoryLabel}
                </span>
              )}
              <p className="text-[11px] text-zinc-400 truncate">{brandLine}</p>
            </div>
            <div className="shrink-0 text-right space-y-0.5">
              <p className="text-[9px] text-zinc-400">Daily</p>
              <p className="text-[13px] font-bold text-zinc-800">₹{dailyRate || 0}</p>
            </div>
          </div>
          <div className="flex justify-end">
            <AvailableBadge compact />
          </div>
        </div>
      </div>
    </div>
  );
}

export function EquipmentLivePreview({
  form,
  photos,
  categoryLabel,
  categoryCode,
  subcategoryLabel,
  previewMode,
  setPreviewMode,
}: EquipmentLivePreviewProps) {
  const imageUrl =
    photos[0]?.url ||
    DEFAULT_PREVIEW_IMAGES[categoryCode] ||
    DEFAULT_PREVIEW_IMAGES.camera;

  return (
    <div className="w-[340px] shrink-0 border-l border-zinc-100 bg-white flex flex-col overflow-hidden">
      <div className="shrink-0 px-5 pt-5 pb-3">
        <div className="flex items-start justify-between gap-2 mb-1">
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#007FFF]/10">
              <Eye className="h-3.5 w-3.5 text-[#007FFF]" />
            </div>
            <h3 className="text-[13px] font-semibold text-zinc-800">Live Preview</h3>
          </div>
          <div className="flex bg-zinc-100 p-0.5 rounded-lg border border-zinc-200/80 shrink-0">
            <button
              type="button"
              onClick={() => setPreviewMode("card")}
              className={cn(
                "flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md transition-all",
                previewMode === "card"
                  ? "bg-[#007FFF] text-white shadow-sm"
                  : "text-zinc-400 hover:text-zinc-600",
              )}
            >
              <LayoutGrid className="h-3 w-3" />
              Card
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode("list")}
              className={cn(
                "flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-md transition-all",
                previewMode === "list"
                  ? "bg-[#007FFF] text-white shadow-sm"
                  : "text-zinc-400 hover:text-zinc-600",
              )}
            >
              <List className="h-3 w-3" />
              List
            </button>
          </div>
        </div>
        <p className="text-[11px] text-zinc-400">Updates in real-time as you fill the form</p>
      </div>

      <div
        className="flex-1 overflow-y-auto px-5 pb-5"
        style={{ overscrollBehavior: "contain" }}
      >
        {previewMode === "card" ? (
          <CardPreview
            form={form}
            imageUrl={imageUrl}
            categoryLabel={categoryLabel}
            categoryCode={categoryCode}
            subcategoryLabel={subcategoryLabel}
          />
        ) : (
          <ListPreview
            form={form}
            imageUrl={imageUrl}
            categoryLabel={categoryLabel}
            categoryCode={categoryCode}
            subcategoryLabel={subcategoryLabel}
          />
        )}

        <AllFieldsSection
          form={form}
          categoryLabel={categoryLabel}
          categoryCode={categoryCode}
          subcategoryLabel={subcategoryLabel}
        />
      </div>
    </div>
  );
}
