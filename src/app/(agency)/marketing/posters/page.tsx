/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
// app/(agency)/marketing/posters/page.tsx
// COMPLETE API-INTEGRATED POSTER BUILDER
"use client";

import {  useState, useEffect, useCallback , Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SocialMediaTopbar } from "@/components/workspace/social-media/SocialMediaTopbar";
import { ProductBuilderHeader } from "@/components/workspace/posters/product-builder/ProductBuilderHeader";
import { WorkflowConfiguration } from "@/components/workspace/posters/product-builder/WorkflowConfiguration";
import { ProductInformation } from "@/components/workspace/posters/product-builder/ProductInformation";
import { PricingLogic } from "@/components/workspace/posters/product-builder/PricingLogic";
import { ProductFormat } from "@/components/workspace/posters/product-builder/ProductFormat";
import { FabricMaterial } from "@/components/workspace/posters/product-builder/FabricMaterial";
import { FinishesAddons } from "@/components/workspace/posters/product-builder/FinishesAddons";
import { QuantityDiscounts } from "@/components/workspace/posters/product-builder/QuantityDiscounts";
import { GstSettings } from "@/components/workspace/posters/product-builder/GstSettings";
import { MinimumConstraints } from "@/components/workspace/posters/product-builder/MinimumConstraints";
import { DeliveryOptions } from "@/components/workspace/posters/product-builder/DeliveryOptions";
import { LiveQuotePreview } from "@/components/workspace/posters/product-builder/LiveQuotePreview";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import {
  getDeliveryOptions,
  createPosterDetails,
  getPosterDetails,
  updatePosterDetails,
  createAdFormat,
  updateAdFormat,
  deleteAdFormat,
  createPriceRule,
  updatePriceRule,
  deletePriceRule,
  createDiscount,
  updateDiscount,
  deleteDiscount,
  updateBasicDetails,
  buildPosterFlexPayload,
  type PosterDetailsInput,
  type PrintMasterRecord,
  type DeliveryOption,
} from "@/lib/api/printMaster";

// ─── Local UI types ────────────────────────────────────────────────────────────

interface FormatItem {
  id: string;           // temp id (Date.now()) or API id when saved
  _apiId?: string;      // set after first save — used for PATCH/DELETE
  name: string;
  widthFt: number;
  widthIn: number;
  heightFt: number;
  heightIn: number;
}

interface MaterialItem {
  id: string;
  _apiId?: string;
  name: string;
  price: number;
}

interface FinishItem {
  id: string;
  _apiId?: string;
  name: string;
  extraCost: number;
}

interface DiscountTier {
  id: string;
  _apiId?: string;
  minQty: number;
  maxQty: number;
  discount: number;
}

interface DeliveryOpt {
  id: string;       // delivery-option UUID from API
  name: string;
  surcharge: number;
  enabled: boolean;
}

// ─── Hydrate UI state from API response ───────────────────────────────────────

function hydrateFromAPI(record: PrintMasterRecord): {
  formats: FormatItem[];
  materials: MaterialItem[];
  finishes: FinishItem[];
  discounts: DiscountTier[];
  gstRate: number;
  minQuantity: number;
  title: string;
  description: string;
} {
  const formats: FormatItem[] = record.ad_format.map((f) => ({
    id: f.id,
    _apiId: f.id,
    name: f.name,
    widthFt: parseFloat(f.width ?? "0") || 0,
    widthIn: 0,
    heightFt: parseFloat(f.height ?? "0") || 0,
    heightIn: 0,
  }));

  const materials: MaterialItem[] = (record.price_rule.material ?? []).map((m) => ({
    id: m.id,
    _apiId: m.id,
    name: m.name ?? "",
    price: parseFloat(m.price_multiplier) || 0,
  }));

  const finishes: FinishItem[] = (record.price_rule.addon ?? []).map((a) => ({
    id: a.id,
    _apiId: a.id,
    name: a.name ?? "",
    extraCost: parseFloat(a.price_multiplier) || 0,
  }));

  const discounts: DiscountTier[] = record.discount.map((d) => ({
    id: d.id,
    _apiId: d.id,
    minQty: d.quantity,
    maxQty: d.quantity,
    discount: parseFloat(d.price_multiplier) || 0,
  }));

  return {
    formats,
    materials,
    finishes,
    discounts,
    gstRate: record.tax ?? 18,
    minQuantity: record.min_quantity ?? 1,
    title: record.name ?? "",
    description: record.description ?? "",
  };
}

// ─── Main Page ─────────────────────────────────────────────────────────────────

function PosterBuilder() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");

  // ── Loading / save state ──────────────────────────────────────────────────
  const [pageLoading, setPageLoading]   = useState(!!editId);
  const [saving, setSaving]             = useState(false);
  const [recordId, setRecordId]         = useState<string | null>(editId);

  // ── Form state ────────────────────────────────────────────────────────────
  const [productType, setProductType]   = useState("Poster");
  const [productTitle, setProductTitle] = useState("");
  const [productDescription, setProductDescription] = useState("");

  const [formats, setFormats] = useState<FormatItem[]>([
    { id: "1", name: "1 Sheet", widthFt: 1.67, widthIn: 20, heightFt: 2.5, heightIn: 30 },
    { id: "2", name: "2 Sheet", widthFt: 3.33, widthIn: 40, heightFt: 2.5, heightIn: 30 },
  ]);

  const [materials, setMaterials] = useState<MaterialItem[]>([
    { id: "1", name: "Standard Art (130 GSM)", price: 4 },
    { id: "2", name: "Premium (170 GSM)", price: 8 },
  ]);

  const [finishes, setFinishes] = useState<FinishItem[]>([
    { id: "1", name: "No Lamination", extraCost: 0 },
    { id: "2", name: "Gloss Lamination", extraCost: 5 },
  ]);

  const [discounts, setDiscounts] = useState<DiscountTier[]>([
    { id: "1", minQty: 50, maxQty: 99,  discount: 5  },
    { id: "2", minQty: 100, maxQty: 499, discount: 10 },
    { id: "3", minQty: 500, maxQty: 0,   discount: 15 },
  ]);

  const [gstRate, setGstRate]       = useState("18%");
  const [customGstRate, setCustomGstRate] = useState(18);
  const [minConstraintEnabled, setMinConstraintEnabled] = useState(true);
  const [minQuantity, setMinQuantity] = useState(1);
  const [deliveryOptions, setDeliveryOptions] = useState<DeliveryOpt[]>([]);

  // ── Live preview state ────────────────────────────────────────────────────
  const [selectedFormat, setSelectedFormat]   = useState("1");
  const [selectedMaterial, setSelectedMaterial] = useState("Standard Art (130 GSM)");
  const [selectedFinish, setSelectedFinish]   = useState("Gloss Lamination");
  const [selectedDelivery, setSelectedDelivery] = useState("Standard Delivery");
  const [quantity, setQuantity]               = useState(50);

  // ── Load delivery options ─────────────────────────────────────────────────
  useEffect(() => {
    getDeliveryOptions()
      .then((opts) => {
        setDeliveryOptions(
          opts.map((o) => ({
            id: o.id,
            name: o.name ?? "",
            surcharge: 25,
            enabled: false,
          }))
        );
      })
      .catch(() => toast.error("Could not load delivery options"));
  }, []);

  // ── Load existing record when editing ─────────────────────────────────────
  useEffect(() => {
    if (!editId) return;
    setPageLoading(true);
    getPosterDetails()
      .then((record) => {
        const hydrated = hydrateFromAPI(record);
        setProductTitle(hydrated.title);
        setProductDescription(hydrated.description);
        setFormats(hydrated.formats);
        setMaterials(hydrated.materials);
        setFinishes(hydrated.finishes);
        setDiscounts(hydrated.discounts);
        setCustomGstRate(hydrated.gstRate);
        setMinQuantity(hydrated.minQuantity);
        setRecordId(record.id);
        if (hydrated.formats.length > 0) setSelectedFormat(hydrated.formats[0].id);
        if (hydrated.materials.length > 0) setSelectedMaterial(hydrated.materials[0].name);
      })
      .catch(() => toast.error("Failed to load poster"))
      .finally(() => setPageLoading(false));
  }, [editId]);

  // ── Computed preview data ─────────────────────────────────────────────────
  const previewFormats = formats.map((f) => ({
    id: f.id,
    name: f.name,
    dimensions: `${f.widthFt}x${f.heightFt} ft`,
    sqft: `${(f.widthFt * f.heightFt).toFixed(2)} SqFt`,
  }));

  const previewMaterials = materials.map((m) => ({ name: m.name, price: `₹${m.price}/sqft` }));
  const previewFinishes  = finishes.map((f)  => ({ name: f.name, price: f.extraCost > 0 ? `+₹${f.extraCost}` : "Free" }));

  const previewDeliveryOptions = [
    { name: "Standard Delivery", time: "3-4 Business Days", price: "Free" },
    ...deliveryOptions.filter((d) => d.enabled).map((d) => ({
      name: d.name,
      time: d.name.includes("24") ? "24 Hours" : d.name.includes("12") ? "12 Hours" : "1 Hour",
      price: `+${d.surcharge}%`,
    })),
  ];

  const discountTiers = [
    { range: "50-99 pcs",   discount: "5% OFF",  active: quantity >= 50  && quantity < 100 },
    { range: "100-499 pcs", discount: "10% OFF", active: quantity >= 100 && quantity < 500 },
    { range: "500+ pcs",    discount: "15% OFF", active: quantity >= 500 },
  ];

  const selectedFormatData   = formats.find((f) => f.id === selectedFormat);
  const selectedMaterialData = materials.find((m) => m.name === selectedMaterial);
  const selectedFinishData   = finishes.find((f) => f.name === selectedFinish);

  const sqft             = selectedFormatData ? selectedFormatData.widthFt * selectedFormatData.heightFt : 0;
  const baseMaterialCost = (selectedMaterialData?.price || 0) * sqft;
  const productionCost   = 33;
  const finishingCost    = (selectedFinishData?.extraCost || 0) * sqft;

  let discountPercent = 0;
  if (quantity >= 500) discountPercent = 15;
  else if (quantity >= 100) discountPercent = 10;
  else if (quantity >= 50) discountPercent = 5;

  const subtotal      = (baseMaterialCost + productionCost + finishingCost) * quantity;
  const discountAmt   = (subtotal * discountPercent) / 100;
  const afterDiscount = subtotal - discountAmt;
  const gst           = (afterDiscount * 18) / 100;
  const totalAmount   = Math.round(afterDiscount + gst);
  const pricePerPiece = totalAmount / quantity;
  const savings       = Math.round(discountAmt);

  const breakdown = [
    { label: "Base Material",     value: `₹${Math.round(baseMaterialCost)}` },
    { label: "Production (Inks)", value: `₹${productionCost}` },
    { label: "Finishing",         value: `₹${Math.round(finishingCost)}` },
    { label: "Bulk Discount",     value: `-₹${Math.round(discountAmt / quantity)}`, isDiscount: true },
    { label: "GST (18%)",         value: `₹${Math.round(gst / quantity)}` },
  ];

  // ── Save / Publish ────────────────────────────────────────────────────────
  const handlePublish = async () => {
    if (!productTitle.trim()) { toast.error("Please enter a product title"); return; }
    setSaving(true);
    try {
      const payload = buildPosterFlexPayload({
        type: "poster",
        name: productTitle,
        description: productDescription,
        features: [],
        formats: formats.map((f) => ({ name: f.name, widthFt: f.widthFt, heightFt: f.heightFt })),
        materials: materials.map((m) => ({ name: m.name, price: m.price })),
        finishes: finishes.map((f) => ({ name: f.name, extraCost: f.extraCost })),
        deliveryOptions: deliveryOptions,
        discounts: discounts.map((d) => ({ minQty: d.minQty, discount: d.discount })),
        gstRate: customGstRate,
        minQuantity,
      });

      if (recordId) {
        await updatePosterDetails(recordId, payload);
        toast.success("Poster updated successfully!");
      } else {
        const record = await createPosterDetails(payload);
        setRecordId(record.id);
        // Back-fill _apiId on local state
        setFormats((prev) =>
          prev.map((f, i) => ({ ...f, _apiId: record.ad_format[i]?.id ?? f._apiId }))
        );
        toast.success("Poster published successfully!");
      }
    } catch (e: any) {
      toast.error(e.message ?? "Failed to save poster");
    } finally {
      setSaving(false);
    }
  };

  // ── Individual item operations (real-time save when record exists) ─────────
  const handleAddFormat = async (fmt: FormatItem) => {
    if (!recordId) { setFormats((p) => [...p, fmt]); return; }
    try {
      const rec = await createAdFormat({ name: fmt.name, width: fmt.widthFt, height: fmt.heightFt, type: "poster" });
      const newApiId = rec.ad_format[rec.ad_format.length - 1]?.id ?? fmt.id;
      setFormats((p) => [...p, { ...fmt, _apiId: newApiId }]);
      toast.success("Format added");
    } catch (e: any) { toast.error(e.message); }
  };

  const handleUpdateFormat = async (id: string, updated: Partial<FormatItem>) => {
    setFormats((p) => p.map((f) => (f.id === id ? { ...f, ...updated } : f)));
    const fmt = formats.find((f) => f.id === id);
    if (!fmt?._apiId) return;
    try {
      await updateAdFormat(fmt._apiId, { name: updated.name ?? fmt.name, width: updated.widthFt ?? fmt.widthFt, height: updated.heightFt ?? fmt.heightFt });
    } catch {}
  };

  const handleDeleteFormat = async (id: string) => {
    const fmt = formats.find((f) => f.id === id);
    setFormats((p) => p.filter((f) => f.id !== id));
    if (fmt?._apiId) {
      try { await deleteAdFormat(fmt._apiId); } catch (e: any) { toast.error(e.message); }
    }
  };

  const handleAddMaterial = async (mat: MaterialItem) => {
    if (!recordId) { setMaterials((p) => [...p, mat]); return; }
    try {
      const rec = await createPriceRule({ rule_type: "material", name: mat.name, price_multiplier: mat.price, type: "poster" });
      const newItem = rec.price_rule.material?.find((m) => m.name === mat.name);
      setMaterials((p) => [...p, { ...mat, _apiId: newItem?.id ?? mat.id }]);
      toast.success("Material added");
    } catch (e: any) { toast.error(e.message); }
  };

  const handleDeleteMaterial = async (id: string) => {
    const mat = materials.find((m) => m.id === id);
    setMaterials((p) => p.filter((m) => m.id !== id));
    if (mat?._apiId) {
      try { await deletePriceRule(mat._apiId); } catch {}
    }
  };

  const handleAddFinish = async (fin: FinishItem) => {
    if (!recordId) { setFinishes((p) => [...p, fin]); return; }
    try {
      const rec = await createPriceRule({ rule_type: "addon", name: fin.name, price_multiplier: fin.extraCost, type: "poster" });
      const newItem = rec.price_rule.addon?.find((a) => a.name === fin.name);
      setFinishes((p) => [...p, { ...fin, _apiId: newItem?.id ?? fin.id }]);
      toast.success("Finish added");
    } catch (e: any) { toast.error(e.message); }
  };

  const handleDeleteFinish = async (id: string) => {
    const fin = finishes.find((f) => f.id === id);
    setFinishes((p) => p.filter((f) => f.id !== id));
    if (fin?._apiId) {
      try { await deletePriceRule(fin._apiId); } catch {}
    }
  };

  const handleAddDiscount = async (disc: DiscountTier) => {
    if (!recordId) { setDiscounts((p) => [...p, disc]); return; }
    try {
      const rec = await createDiscount({ quantity: disc.minQty, price_multiplier: disc.discount, type: "poster" });
      const newItem = rec.discount.find((d) => d.quantity === disc.minQty);
      setDiscounts((p) => [...p, { ...disc, _apiId: newItem?.id ?? disc.id }]);
      toast.success("Discount tier added");
    } catch (e: any) { toast.error(e.message); }
  };

  const handleDeleteDiscount = async (id: string) => {
    const disc = discounts.find((d) => d.id === id);
    setDiscounts((p) => p.filter((d) => d.id !== id));
    if (disc?._apiId) {
      try { await deleteDiscount(disc._apiId); } catch {}
    }
  };

  const handleBasicDetailsChange = useCallback(
    async (tax: number, minQty: number) => {
      if (!recordId) return;
      try {
        await updateBasicDetails({ tax, min_quantity: minQty, type: "poster" });
      } catch {}
    },
    [recordId]
  );

  const handleCancel = () => { router.push("/marketing/flex-posters"); };

  if (pageLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <TooltipProvider>
      <Sonner />
      <div className="fixed top-0 left-64 right-0 z-50">
        <SocialMediaTopbar />
      </div>

      {saving && (
        <div className="fixed inset-0 bg-black/50 z-[80] flex items-center justify-center">
          <div className="bg-card p-6 rounded-xl shadow-2xl text-center">
            <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-3" />
            <p className="text-foreground font-medium">{recordId ? "Updating" : "Publishing"} poster...</p>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto pt-16">
        <ProductBuilderHeader productType={productType} onCancel={handleCancel} onPublish={handlePublish} />

        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left: Config */}
            <div className="flex-1 space-y-6 min-w-0">
              <WorkflowConfiguration selectedType={productType} onTypeChange={setProductType} />

              <ProductInformation
                title={productTitle}
                description={productDescription}
                onTitleChange={setProductTitle}
                onDescriptionChange={setProductDescription}
              />

              <PricingLogic productType={productType} />

              {/* ProductFormat with real-time API hooks */}
              <ProductFormat
                formats={formats}
                onFormatsChange={(newFormats) => {
                  // Detect adds / removes
                  const added   = newFormats.filter((f) => !formats.find((old) => old.id === f.id));
                  const removed = formats.filter((f) => !newFormats.find((n) => n.id === f.id));
                  removed.forEach((f) => handleDeleteFormat(f.id));
                  added.forEach((f) => handleAddFormat(f));
                  if (!added.length && !removed.length) setFormats(newFormats);
                }}
              />

              <FabricMaterial
                materials={materials}
                onMaterialsChange={(newMats) => {
                  const added   = newMats.filter((m) => !materials.find((old) => old.id === m.id));
                  const removed = materials.filter((m) => !newMats.find((n) => n.id === m.id));
                  removed.forEach((m) => handleDeleteMaterial(m.id));
                  added.forEach((m) => handleAddMaterial(m));
                  if (!added.length && !removed.length) setMaterials(newMats);
                }}
              />

              <FinishesAddons
                finishes={finishes}
                onFinishesChange={(newFins) => {
                  const added   = newFins.filter((f) => !finishes.find((old) => old.id === f.id));
                  const removed = finishes.filter((f) => !newFins.find((n) => n.id === f.id));
                  removed.forEach((f) => handleDeleteFinish(f.id));
                  added.forEach((f) => handleAddFinish(f));
                  if (!added.length && !removed.length) setFinishes(newFins);
                }}
              />

              <QuantityDiscounts
                discounts={discounts}
                onDiscountsChange={(newDiscs) => {
                  const added   = newDiscs.filter((d) => !discounts.find((old) => old.id === d.id));
                  const removed = discounts.filter((d) => !newDiscs.find((n) => n.id === d.id));
                  removed.forEach((d) => handleDeleteDiscount(d.id));
                  added.forEach((d) => handleAddDiscount(d));
                  if (!added.length && !removed.length) setDiscounts(newDiscs);
                }}
              />

              <GstSettings
                selectedRate={gstRate}
                customRate={customGstRate}
                onRateChange={setGstRate}
                onCustomRateChange={(rate) => {
                  setCustomGstRate(rate);
                  handleBasicDetailsChange(rate, minQuantity);
                }}
              />

              <MinimumConstraints
                enabled={minConstraintEnabled}
                minQuantity={minQuantity}
                onEnabledChange={setMinConstraintEnabled}
                onMinQuantityChange={(qty) => {
                  setMinQuantity(qty);
                  handleBasicDetailsChange(customGstRate, qty);
                }}
              />

              <DeliveryOptions options={deliveryOptions} onOptionsChange={setDeliveryOptions} />
            </div>

            {/* Right: Live Preview */}
            <div className="w-full lg:w-[400px] xl:w-[440px] flex-shrink-0">
              <LiveQuotePreview
                formats={previewFormats}
                selectedFormat={selectedFormat}
                onFormatChange={setSelectedFormat}
                materials={previewMaterials}
                selectedMaterial={selectedMaterial}
                onMaterialChange={setSelectedMaterial}
                finishes={previewFinishes}
                selectedFinish={selectedFinish}
                onFinishChange={setSelectedFinish}
                deliveryOptions={previewDeliveryOptions}
                selectedDelivery={selectedDelivery}
                onDeliveryChange={setSelectedDelivery}
                discountTiers={discountTiers}
                quantity={quantity}
                onQuantityChange={setQuantity}
                breakdown={breakdown}
                totalAmount={totalAmount}
                savings={savings}
                pricePerPiece={pricePerPiece}
              />
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

export default function SuspenseWrapper(props: any) {
  return (
    <Suspense fallback={null}>
      <PosterBuilder {...props} />
    </Suspense>
  );
}
