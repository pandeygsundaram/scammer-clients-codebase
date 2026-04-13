/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
// app/(agency)/marketing/flex/page.tsx
// COMPLETE API-INTEGRATED FLEX BUILDER
"use client";

import {  useState, useEffect, useCallback , Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SocialMediaTopbar } from "@/components/workspace/social-media/SocialMediaTopbar";
import { ProductBuilderHeader } from "@/components/workspace/posters/product-builder/ProductBuilderHeader";
import { WorkflowConfiguration } from "@/components/workspace/posters/product-builder/WorkflowConfiguration";
import { ProductInformation } from "@/components/workspace/posters/product-builder/ProductInformation";
import { QuantityDiscounts } from "@/components/workspace/posters/product-builder/QuantityDiscounts";
import { GstSettings } from "@/components/workspace/posters/product-builder/GstSettings";
import { MinimumConstraints } from "@/components/workspace/posters/product-builder/MinimumConstraints";
import { DeliveryOptions } from "@/components/workspace/posters/product-builder/DeliveryOptions";
import { FlexProductFormat } from "@/components/workspace/posters/flex-builder/FlexProductFormat";
import { FlexPricingLogic } from "@/components/workspace/posters/flex-builder/FlexPricingLogic";
import { FabricMaterial } from "@/components/workspace/posters/product-builder/FabricMaterial";
import { FinishesAddons } from "@/components/workspace/posters/product-builder/FinishesAddons";
import { FlexLiveQuotePreview } from "@/components/workspace/posters/flex-builder/FlexLiveQuotePreview";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import {
  getDeliveryOptions,
  createPosterDetails,
  getPosterDetails,
  updatePosterDetails,
  createAdFormat,
  deleteAdFormat,
  createPriceRule,
  deletePriceRule,
  createDiscount,
  deleteDiscount,
  updateBasicDetails,
  buildPosterFlexPayload,
  type PrintMasterRecord,
} from "@/lib/api/printMaster";

interface FlexFormatItem {
  id: string;
  _apiId?: string;
  name: string;
  width: number;
  height: number;
}

interface MaterialItem { id: string; _apiId?: string; name: string; price: number; }
interface FinishItem   { id: string; _apiId?: string; name: string; extraCost: number; }
interface DiscountTier { id: string; _apiId?: string; minQty: number; maxQty: number; discount: number; }
interface DeliveryOpt  { id: string; name: string; surcharge: number; enabled: boolean; }

function hydrateFromAPI(record: PrintMasterRecord) {
  return {
    formats: record.ad_format.map((f) => ({
      id: f.id, _apiId: f.id, name: f.name,
      width: parseFloat(f.width ?? "0") || 0,
      height: parseFloat(f.height ?? "0") || 0,
    })),
    materials: (record.price_rule.material ?? []).map((m) => ({
      id: m.id, _apiId: m.id, name: m.name ?? "", price: parseFloat(m.price_multiplier) || 0,
    })),
    finishes: (record.price_rule.addon ?? []).map((a) => ({
      id: a.id, _apiId: a.id, name: a.name ?? "", extraCost: parseFloat(a.price_multiplier) || 0,
    })),
    discounts: record.discount.map((d) => ({
      id: d.id, _apiId: d.id, minQty: d.quantity, maxQty: d.quantity,
      discount: parseFloat(d.price_multiplier) || 0,
    })),
    gstRate: record.tax ?? 18,
    minQuantity: record.min_quantity ?? 1,
    title: record.name ?? "",
    description: record.description ?? "",
  };
}

function FlexBuilder() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");

  const [pageLoading, setPageLoading] = useState(!!editId);
  const [saving, setSaving]           = useState(false);
  const [recordId, setRecordId]       = useState<string | null>(editId);

  const [productType, setProductType] = useState("Flex");
  const [productTitle, setProductTitle] = useState("");
  const [productDescription, setProductDescription] = useState("");

  const [formats, setFormats] = useState<FlexFormatItem[]>([
    { id: "1", name: "Standard Flex",     width: 10, height: 5  },
    { id: "2", name: "Large Format Flex", width: 20, height: 10 },
  ]);

  const [materials, setMaterials] = useState<MaterialItem[]>([
    { id: "1", name: "Frontlit Flex 280gsm",  price: 12 },
    { id: "2", name: "Backlit Flex 510gsm",   price: 18 },
    { id: "3", name: "Blockout Flex 440gsm",  price: 20 },
  ]);

  const [finishes, setFinishes] = useState<FinishItem[]>([
    { id: "1", name: "Gloss",  extraCost: 0 },
    { id: "2", name: "Matte",  extraCost: 3 },
    { id: "3", name: "Eyelets", extraCost: 5 },
  ]);

  const [discounts, setDiscounts] = useState<DiscountTier[]>([
    { id: "1", minQty: 50,  maxQty: 99,  discount: 5  },
    { id: "2", minQty: 100, maxQty: 499, discount: 10 },
    { id: "3", minQty: 500, maxQty: 0,   discount: 15 },
  ]);

  const [gstRate, setGstRate]             = useState("18%");
  const [customGstRate, setCustomGstRate] = useState(18);
  const [minConstraintEnabled, setMinConstraintEnabled] = useState(true);
  const [minQuantity, setMinQuantity]     = useState(1);
  const [deliveryOptions, setDeliveryOptions] = useState<DeliveryOpt[]>([]);

  const [selectedFormat, setSelectedFormat]     = useState("1");
  const [selectedMaterial, setSelectedMaterial] = useState("Frontlit Flex 280gsm");
  const [selectedFinish, setSelectedFinish]     = useState("Gloss");
  const [selectedDelivery, setSelectedDelivery] = useState("Standard Delivery");
  const [quantity, setQuantity]                 = useState(50);

  useEffect(() => {
    getDeliveryOptions().then((opts) => {
      setDeliveryOptions(opts.map((o) => ({ id: o.id, name: o.name ?? "", surcharge: 25, enabled: false })));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!editId) return;
    setPageLoading(true);
    getPosterDetails()
      .then((record) => {
        const h = hydrateFromAPI(record);
        setProductTitle(h.title);
        setProductDescription(h.description);
        setFormats(h.formats.map((f: any) => ({ ...f, width: f.widthFt ?? f.width, height: f.heightFt ?? f.height })));
        setMaterials(h.materials);
        setFinishes(h.finishes);
        setDiscounts(h.discounts);
        setCustomGstRate(h.gstRate);
        setMinQuantity(h.minQuantity);
        setRecordId(record.id);
      })
      .catch(() => toast.error("Failed to load flex"))
      .finally(() => setPageLoading(false));
  }, [editId]);

  // Preview calculations
  const previewFormats   = formats.map((f) => ({ id: f.id, name: f.name, dimensions: `${f.width}x${f.height} ft`, sqft: `${(f.width * f.height).toFixed(2)} SqFt` }));
  const previewMaterials = materials.map((m) => ({ name: m.name, price: `₹${m.price}/sqft` }));
  const previewFinishes  = finishes.map((f) => ({ name: f.name, price: f.extraCost > 0 ? `+₹${f.extraCost}` : "Free" }));
  const previewDelivery  = [{ name: "Standard Delivery", time: "3-4 Business Days", price: "Free" }, ...deliveryOptions.filter((d) => d.enabled).map((d) => ({ name: d.name, time: "24 Hours", price: `+${d.surcharge}%` }))];
  const discountTiers    = [{ range: "50-99 pcs", discount: "5% OFF", active: quantity >= 50 && quantity < 100 }, { range: "100-499 pcs", discount: "10% OFF", active: quantity >= 100 && quantity < 500 }, { range: "500+ pcs", discount: "15% OFF", active: quantity >= 500 }];

  const selFmt  = formats.find((f) => f.id === selectedFormat);
  const selMat  = materials.find((m) => m.name === selectedMaterial);
  const selFin  = finishes.find((f) => f.name === selectedFinish);
  const sqft    = selFmt ? selFmt.width * selFmt.height : 0;
  const matCost = (selMat?.price || 0) * sqft;
  const finCost = (selFin?.extraCost || 0) * sqft;
  const   discPct = quantity >= 500 ? 15 : quantity >= 100 ? 10 : quantity >= 50 ? 5 : 0;
  const subtotal    = (matCost + finCost) * quantity;
  const discAmt     = subtotal * discPct / 100;
  const afterDisc   = subtotal - discAmt;
  const gstAmt      = afterDisc * 0.18;
  const totalAmount = Math.round(afterDisc + gstAmt);
  const breakdown   = [
    { label: "Material",      value: `₹${Math.round(matCost)}` },
    { label: "Finishing",     value: `₹${Math.round(finCost)}` },
    { label: "Bulk Discount", value: `-₹${Math.round(discAmt / quantity)}`, isDiscount: true },
    { label: "GST (18%)",     value: `₹${Math.round(gstAmt / quantity)}` },
  ];

  const handlePublish = async () => {
    if (!productTitle.trim()) { toast.error("Please enter a product title"); return; }
    setSaving(true);
    try {
      const payload = buildPosterFlexPayload({
        type: "flex",
        name: productTitle,
        description: productDescription,
        features: [],
        formats: formats.map((f) => ({ name: f.name, widthFt: f.width, heightFt: f.height })),
        materials: materials.map((m) => ({ name: m.name, price: m.price })),
        finishes: finishes.map((f) => ({ name: f.name, extraCost: f.extraCost })),
        deliveryOptions,
        discounts: discounts.map((d) => ({ minQty: d.minQty, discount: d.discount })),
        gstRate: customGstRate,
        minQuantity,
      });

      if (recordId) {
        await updatePosterDetails(recordId, payload);
        toast.success("Flex updated!");
      } else {
        const record = await createPosterDetails(payload);
        setRecordId(record.id);
        toast.success("Flex published!");
      }
    } catch (e: any) {
      toast.error(e.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleBasicDetailsChange = useCallback(async (tax: number, minQty: number) => {
    if (!recordId) return;
    try { await updateBasicDetails({ tax, min_quantity: minQty, type: "flex" }); } catch {}
  }, [recordId]);

  const handleFmtChange = async (newFmts: FlexFormatItem[]) => {
    const added   = newFmts.filter((f) => !formats.find((o) => o.id === f.id));
    const removed = formats.filter((f) => !newFmts.find((n) => n.id === f.id));
    removed.forEach(async (f) => { setFormats((p) => p.filter((x) => x.id !== f.id)); if (f._apiId) try { await deleteAdFormat(f._apiId); } catch {} });
    added.forEach(async (f) => { if (recordId) { try { const rec = await createAdFormat({ name: f.name, width: f.width, height: f.height, type: "flex" }); const newApiId = rec.ad_format.at(-1)?.id; setFormats((p) => [...p, { ...f, _apiId: newApiId }]); } catch {} } else setFormats((p) => [...p, f]); });
    if (!added.length && !removed.length) setFormats(newFmts);
  };

  const handleMatChange = async (newMats: MaterialItem[]) => {
    const added   = newMats.filter((m) => !materials.find((o) => o.id === m.id));
    const removed = materials.filter((m) => !newMats.find((n) => n.id === m.id));
    removed.forEach(async (m) => { setMaterials((p) => p.filter((x) => x.id !== m.id)); if (m._apiId) try { await deletePriceRule(m._apiId); } catch {} });
    added.forEach(async (m) => { if (recordId) { try { const rec = await createPriceRule({ rule_type: "material", name: m.name, price_multiplier: m.price, type: "flex" }); const newItem = rec.price_rule.material?.at(-1); setMaterials((p) => [...p, { ...m, _apiId: newItem?.id }]); } catch {} } else setMaterials((p) => [...p, m]); });
    if (!added.length && !removed.length) setMaterials(newMats);
  };

  const handleFinChange = async (newFins: FinishItem[]) => {
    const added   = newFins.filter((f) => !finishes.find((o) => o.id === f.id));
    const removed = finishes.filter((f) => !newFins.find((n) => n.id === f.id));
    removed.forEach(async (f) => { setFinishes((p) => p.filter((x) => x.id !== f.id)); if (f._apiId) try { await deletePriceRule(f._apiId); } catch {} });
    added.forEach(async (f) => { if (recordId) { try { const rec = await createPriceRule({ rule_type: "addon", name: f.name, price_multiplier: f.extraCost, type: "flex" }); const newItem = rec.price_rule.addon?.at(-1); setFinishes((p) => [...p, { ...f, _apiId: newItem?.id }]); } catch {} } else setFinishes((p) => [...p, f]); });
    if (!added.length && !removed.length) setFinishes(newFins);
  };

  const handleDiscChange = async (newDiscs: DiscountTier[]) => {
    const added   = newDiscs.filter((d) => !discounts.find((o) => o.id === d.id));
    const removed = discounts.filter((d) => !newDiscs.find((n) => n.id === d.id));
    removed.forEach(async (d) => { setDiscounts((p) => p.filter((x) => x.id !== d.id)); if (d._apiId) try { await deleteDiscount(d._apiId); } catch {} });
    added.forEach(async (d) => { if (recordId) { try { const rec = await createDiscount({ quantity: d.minQty, price_multiplier: d.discount, type: "flex" }); const newItem = rec.discount.at(-1); setDiscounts((p) => [...p, { ...d, _apiId: newItem?.id }]); } catch {} } else setDiscounts((p) => [...p, d]); });
    if (!added.length && !removed.length) setDiscounts(newDiscs);
  };

  if (pageLoading) return <div className="flex items-center justify-center min-h-screen"><Loader2 className="w-10 h-10 animate-spin text-primary" /></div>;

  return (
    <TooltipProvider>
      <Sonner />
      <div className="fixed top-0 left-64 right-0 z-50"><SocialMediaTopbar /></div>

      {saving && (
        <div className="fixed inset-0 bg-black/50 z-[80] flex items-center justify-center">
          <div className="bg-card p-6 rounded-xl shadow-2xl text-center">
            <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-3" />
            <p className="text-foreground font-medium">{recordId ? "Updating" : "Publishing"} flex...</p>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto pt-16">
        <ProductBuilderHeader productType={productType} onCancel={() => router.push("/marketing/flex-posters")} onPublish={handlePublish} />

        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 space-y-6 min-w-0">
              <WorkflowConfiguration selectedType={productType} onTypeChange={setProductType} />
              <ProductInformation title={productTitle} description={productDescription} onTitleChange={setProductTitle} onDescriptionChange={setProductDescription} />
              <FlexPricingLogic productType={productType} />
              <FlexProductFormat formats={formats} onFormatsChange={handleFmtChange} />
              <FabricMaterial materials={materials} onMaterialsChange={handleMatChange} />
              <FinishesAddons finishes={finishes} onFinishesChange={handleFinChange} />
              <QuantityDiscounts discounts={discounts} onDiscountsChange={handleDiscChange} />
              <GstSettings selectedRate={gstRate} customRate={customGstRate} onRateChange={setGstRate} onCustomRateChange={(r) => { setCustomGstRate(r); handleBasicDetailsChange(r, minQuantity); }} />
              <MinimumConstraints enabled={minConstraintEnabled} minQuantity={minQuantity} onEnabledChange={setMinConstraintEnabled} onMinQuantityChange={(q) => { setMinQuantity(q); handleBasicDetailsChange(customGstRate, q); }} />
              <DeliveryOptions options={deliveryOptions} onOptionsChange={setDeliveryOptions} />
            </div>

            <div className="w-full lg:w-[400px] xl:w-[440px] flex-shrink-0">
              <FlexLiveQuotePreview
                formats={previewFormats}
                selectedFormat={selectedFormat}
                onFormatChange={setSelectedFormat}
                materials={previewMaterials}
                selectedMaterial={selectedMaterial}
                onMaterialChange={setSelectedMaterial}
                finishes={previewFinishes}
                selectedFinish={selectedFinish}
                onFinishChange={setSelectedFinish}
                deliveryOptions={previewDelivery}
                selectedDelivery={selectedDelivery}
                onDeliveryChange={setSelectedDelivery}
                discountTiers={discountTiers}
                quantity={quantity}
                onQuantityChange={setQuantity}
                breakdown={breakdown}
                totalAmount={totalAmount}
                savings={Math.round(discAmt)}
                pricePerPiece={totalAmount / quantity}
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
      <FlexBuilder {...props} />
    </Suspense>
  );
}
