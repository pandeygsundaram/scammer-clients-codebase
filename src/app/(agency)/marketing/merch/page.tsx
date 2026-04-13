/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
// app/(agency)/marketing/merch/page.tsx
// COMPLETE API-INTEGRATED MERCH BUILDER — Clothing / Awards / ID Card
"use client";

import {  useState, useEffect, useCallback , Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SocialMediaTopbar } from "@/components/workspace/social-media/SocialMediaTopbar";
import { ProductBuilderHeader } from "@/components/workspace/posters/product-builder/ProductBuilderHeader";
import { ProductInformation } from "@/components/workspace/posters/product-builder/ProductInformation";
import { GstSettings } from "@/components/workspace/posters/product-builder/GstSettings";
import { MinimumConstraints } from "@/components/workspace/posters/product-builder/MinimumConstraints";
import { QuantityDiscounts } from "@/components/workspace/posters/product-builder/QuantityDiscounts";
import { MerchWorkflowConfiguration } from "@/components/workspace/posters/merch-builder/MerchWorkflowConfiguration";
import { MerchPricingLogic } from "@/components/workspace/posters/merch-builder/MerchPricingLogic";
import { MerchProductVariants } from "@/components/workspace/posters/merch-builder/MerchProductVariants";
import { MerchGarmentColours } from "@/components/workspace/posters/merch-builder/MerchGarmentColours";
import { MerchPrintingPositions } from "@/components/workspace/posters/merch-builder/MerchPrintingPositions";
import { MerchPrintColour } from "@/components/workspace/posters/merch-builder/MerchPrintColour";
import { MerchAddons } from "@/components/workspace/posters/merch-builder/MerchAddons";
import { MerchLiveQuotePreview } from "@/components/workspace/posters/merch-builder/MerchLiveQuotePreview";
import { AwardsProductVariants } from "@/components/workspace/posters/merch-builder/AwardsProductVariants";
import { AwardsSubstrateMaterial } from "@/components/workspace/posters/merch-builder/AwardsSubstrateMaterial";
import { AwardsAddons } from "@/components/workspace/posters/merch-builder/AwardsAddons";
import { AwardsQuantityDiscounts } from "@/components/workspace/posters/merch-builder/AwardsQuantityDiscounts";
import { AwardsLiveQuotePreview } from "@/components/workspace/posters/merch-builder/AwardsLiveQuotePreview";
import { IDCardProductFormat } from "@/components/workspace/posters/merch-builder/IDCardProductFormat";
import { IDCardSubstrateMaterial } from "@/components/workspace/posters/merch-builder/IDCardSubstrateMaterial";
import { IDCardAddons } from "@/components/workspace/posters/merch-builder/IDCardAddons";
import { IDCardQuantityDiscounts } from "@/components/workspace/posters/merch-builder/IDCardQuantityDiscounts";
import { IDCardLiveQuotePreview } from "@/components/workspace/posters/merch-builder/IDCardLiveQuotePreview";
import { toast } from "sonner";
import { Loader2, Truck } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

import {
  getDeliveryOptions,
  createPosterDetails,
  getPosterDetails,
  updatePosterDetails,
  createAdFormatWithMaterial,
  updateAdFormat,
  deleteAdFormat,
  createPriceRule,
  deletePriceRule,
  createDiscount,
  deleteDiscount,
  createGarmentColor,
  deleteGarmentColor,
  updateBasicDetails,
  buildMerchClothingPayload,
  type PrintMasterRecord,
  type MerchClothingUIState,
} from "@/lib/api/printMaster";

// ─── UI Types ─────────────────────────────────────────────────────────────────

interface DiscountTier  { id: string; _apiId?: string; minQty: number; maxQty: number; discount: number; }
interface DeliveryOpt   { id: string; name: string; surcharge: number; enabled: boolean; }

// ─── Main Page ─────────────────────────────────────────────────────────────────

function MerchBuilder() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");

  const [pageLoading, setPageLoading]   = useState(!!editId);
  const [saving, setSaving]             = useState(false);
  const [recordId, setRecordId]         = useState<string | null>(editId);

  const [selectedCategory, setSelectedCategory] = useState("clothing");
  const [productTitle, setProductTitle]           = useState("");
  const [productDescription, setProductDescription] = useState("");

  const [gstRate, setGstRate]             = useState("18%");
  const [customGstRate, setCustomGstRate] = useState(18);
  const [minConstraintEnabled, setMinConstraintEnabled] = useState(true);
  const [minQuantity, setMinQuantity]     = useState(10);
  const [deliveryOptions, setDeliveryOptions] = useState<DeliveryOpt[]>([]);

  // ── CLOTHING state ────────────────────────────────────────────────────────
  const [clothingVariants, setClothingVariants] = useState([
    {
      id: "round-neck", name: "Round Neck T-Shirt", subtitle: "Standard Fit", price: 0, enabled: true,
      fabrics: [
        { id: "cotton180", name: "Cotton 180 GSM", price: 100 },
        { id: "polyester", name: "Polyester Blend", price: 80  },
      ],
      sizes: [
        { id: "s", size: "S", priceAddition: 0  },
        { id: "m", size: "M", priceAddition: 0  },
        { id: "l", size: "L", priceAddition: 10 },
        { id: "xl", size: "XL", priceAddition: 20 },
      ],
    },
  ]);

  const [garmentColors, setGarmentColors] = useState([
    { id: "white", name: "White", hexCode: "#FFFFFF" },
    { id: "black", name: "Black", hexCode: "#000000" },
    { id: "navy",  name: "Navy Blue",  hexCode: "#1E3A8A" },
    { id: "royal", name: "Royal Blue", hexCode: "#2563EB" },
    { id: "red",   name: "Red",        hexCode: "#DC2626" },
  ]);

  const [printingPositions, setPrintingPositions] = useState([
    { id: "chest-left", name: "Chest Left Side", price: 0  },
    { id: "middle",     name: "Middle (Center)", price: 15 },
    { id: "backside",   name: "Backside",         price: 15 },
  ]);

  const [printColourEnabled, setPrintColourEnabled] = useState(true);
  const [printColors, setPrintColors] = useState([
    { id: "bw",    name: "Black & White",   priceAddition: 0  },
    { id: "multi", name: "Multiple Colours", priceAddition: 25 },
  ]);

  const [clothingAddons, setClothingAddons] = useState([
    { id: "screen",     name: "Screen Print", extraCost: 20  },
    { id: "dtg",        name: "DTG",           extraCost: 100 },
    { id: "embroidery", name: "Embroidery",    extraCost: 80  },
  ]);

  const [clothingDiscounts, setClothingDiscounts] = useState<DiscountTier[]>([
    { id: "1", minQty: 50,  maxQty: 99,  discount: 5  },
    { id: "2", minQty: 100, maxQty: 499, discount: 10 },
    { id: "3", minQty: 500, maxQty: 0,   discount: 15 },
  ]);

  // ── AWARDS state ──────────────────────────────────────────────────────────
  const [awardsVariants, setAwardsVariants] = useState([
    {
      id: "small",  name: "Small (6 inch)",  subtitle: "6 inch Award",  basePrice: 200, enabled: true,
      materials: [{ id: "metal", name: "Metal", price: 100 }, { id: "glass", name: "Glass", price: 120 }],
    },
    {
      id: "medium", name: "Medium (8 inch)", subtitle: "8 inch Award", basePrice: 300, enabled: true,
      materials: [{ id: "metal", name: "Metal", price: 160 }, { id: "glass", name: "Glass", price: 200 }],
    },
    {
      id: "large",  name: "Large (10 inch)", subtitle: "10 inch Award", basePrice: 400, enabled: true,
      materials: [{ id: "metal", name: "Metal", price: 240 }, { id: "glass", name: "Glass", price: 300 }],
    },
  ]);

  const [awardsAddons, setAwardsAddons] = useState([
    { id: "velvet", name: "Velvet Box", extraCost: 100 },
    { id: "stand",  name: "Stand",      extraCost: 40  },
  ]);

  const [awardsDiscounts, setAwardsDiscounts] = useState<DiscountTier[]>([
    { id: "1", minQty: 10,  maxQty: 49,  discount: 5  },
    { id: "2", minQty: 50,  maxQty: 99,  discount: 10 },
    { id: "3", minQty: 100, maxQty: 0,   discount: 15 },
  ]);

  // ── ID CARD state ─────────────────────────────────────────────────────────
  const [idCardFormats, setIdCardFormats] = useState([
    { id: "1", name: "Single Side",           printingMultiplier: "1x" as const },
    { id: "2", name: "Both Side (Front & Back)", printingMultiplier: "2x" as const },
  ]);

  const [idCardMaterials, setIdCardMaterials] = useState([
    { id: "1", name: "Standard PVC",          price: 10  },
    { id: "2", name: "Premium PVC (Thicker)", price: 20  },
    { id: "3", name: "Smart ID Card",         price: 100 },
  ]);

  const [idCardAddons, setIdCardAddons] = useState([
    { id: "1", name: "ID Card Holder",          extraCost: 10 },
    { id: "2", name: "Lanyard",                  extraCost: 20 },
    { id: "3", name: "Plastic Holder + Lanyard", extraCost: 30 },
  ]);

  const [idCardDiscounts, setIdCardDiscounts] = useState<DiscountTier[]>([
    { id: "1", minQty: 50,  maxQty: 99,  discount: 5  },
    { id: "2", minQty: 100, maxQty: 499, discount: 10 },
    { id: "3", minQty: 500, maxQty: 0,   discount: 15 },
  ]);

  // ── Load delivery options ─────────────────────────────────────────────────
  useEffect(() => {
    getDeliveryOptions().then((opts) => {
      setDeliveryOptions(opts.map((o) => ({ id: o.id, name: o.name ?? "", surcharge: 25, enabled: false })));
    }).catch(() => {});
  }, []);

  // ── Helpers ───────────────────────────────────────────────────────────────
  const handleBasicDetails = useCallback(async (tax: number, minQty: number) => {
    if (!recordId) return;
    try { await updateBasicDetails({ tax, min_quantity: minQty, type: "merch", category: selectedCategory as any }); } catch {}
  }, [recordId, selectedCategory]);

  // ── Publish / Save ────────────────────────────────────────────────────────
  const handlePublish = async () => {
    setSaving(true);
    try {
      let payload;

      if (selectedCategory === "clothing") {
        payload = buildMerchClothingPayload({
          variants: clothingVariants,
          garmentColors,
          printingPositions,
          printColors,
          addons: clothingAddons,
          deliveryOptions,
          discounts: clothingDiscounts.map((d) => ({ minQty: d.minQty, discount: d.discount })),
          gstRate: customGstRate,
          minQuantity,
        });
      } else if (selectedCategory === "awards") {
        // Awards: ad_format per variant, materials as price_rule, addons as addon price_rule
        payload = {
          type: "merch" as const,
          category: "awards" as const,
          ad_format: awardsVariants.filter((v) => v.enabled).map((v) => ({
            name: v.name,
            base_cost: v.basePrice,
            description: v.subtitle,
            material: v.materials.map((m) => ({ name: m.name, price_multiplier: m.price })),
          })),
          price_rule: awardsAddons.map((a) => ({ rule_type: "addon" as const, name: a.name, price_multiplier: a.extraCost })),
          discount: awardsDiscounts.map((d) => ({ quantity: d.minQty, price_multiplier: d.discount })),
          tax: customGstRate,
          min_quantity: minQuantity,
        };
      } else {
        // ID Card
        payload = {
          type: "merch" as const,
          category: "id-card" as const,
          ad_format: idCardFormats.map((f) => ({
            name: f.name,
            description: `Printing: ${f.printingMultiplier}`,
            material: idCardMaterials.map((m) => ({ name: m.name, price_multiplier: m.price })),
          })),
          price_rule: idCardAddons.map((a) => ({ rule_type: "addon" as const, name: a.name, price_multiplier: a.extraCost })),
          discount: idCardDiscounts.map((d) => ({ quantity: d.minQty, price_multiplier: d.discount })),
          tax: customGstRate,
          min_quantity: minQuantity,
        };
      }

      if (recordId) {
        await updatePosterDetails(recordId, payload as any);
        toast.success(`${selectedCategory} updated!`);
      } else {
        const record = await createPosterDetails(payload as any);
        setRecordId(record.id);
        // Sync garment colors separately for clothing
        if (selectedCategory === "clothing") {
          for (const c of garmentColors) {
            try { await createGarmentColor({ name: c.name, hex_code: c.hexCode }); } catch {}
          }
        }
        toast.success(`${selectedCategory} published!`);
      }
    } catch (e: any) {
      toast.error(e.message ?? "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setRecordId(null); // reset record when switching category
  };

  const activeDiscounts = selectedCategory === "clothing" ? clothingDiscounts :
                          selectedCategory === "awards"   ? awardsDiscounts : idCardDiscounts;

  const setActiveDiscounts = (fn: (prev: DiscountTier[]) => DiscountTier[] | DiscountTier[]) => {
    const newVal = typeof fn === "function" ? fn(activeDiscounts) : fn;
    if (selectedCategory === "clothing") setClothingDiscounts(newVal);
    else if (selectedCategory === "awards") setAwardsDiscounts(newVal);
    else setIdCardDiscounts(newVal);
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
            <p className="text-foreground font-medium">{recordId ? "Updating" : "Publishing"} {selectedCategory}...</p>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto pt-16">
        <ProductBuilderHeader productType="Merch" onCancel={() => router.push("/marketing/flex-posters")} onPublish={handlePublish} />

        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex flex-col lg:flex-row gap-6">

            {/* ── Left config ───────────────────────────────────────────── */}
            <div className="flex-1 space-y-6 min-w-0">
              <MerchWorkflowConfiguration selectedCategory={selectedCategory} onCategoryChange={handleCategoryChange} />
              <ProductInformation title={productTitle} description={productDescription} onTitleChange={setProductTitle} onDescriptionChange={setProductDescription} />
              <MerchPricingLogic />

              {/* ── Clothing ── */}
              {selectedCategory === "clothing" && (
                <>
                  <MerchProductVariants variants={clothingVariants} onVariantsChange={setClothingVariants} />
                  <MerchGarmentColours colours={garmentColors} onColoursChange={setGarmentColors} />
                  <MerchPrintingPositions positions={printingPositions} onPositionsChange={setPrintingPositions} />
                  <MerchPrintColour
                    enabled={printColourEnabled}
                    onEnabledChange={setPrintColourEnabled}
                    printColours={printColors}
                    onPrintColoursChange={setPrintColors}
                  />
                  <MerchAddons addons={clothingAddons} onAddonsChange={setClothingAddons} />
                </>
              )}

              {/* ── Awards ── */}
              {selectedCategory === "awards" && (
                <>
                  <AwardsProductVariants variants={awardsVariants} onVariantsChange={setAwardsVariants} />
                  <AwardsAddons addons={awardsAddons} onAddonsChange={setAwardsAddons} />
                  <AwardsQuantityDiscounts discounts={awardsDiscounts} onDiscountsChange={setAwardsDiscounts} />
                </>
              )}

              {/* ── ID Card ── */}
              {selectedCategory === "id-card" && (
                <>
                  <IDCardProductFormat formats={idCardFormats} onFormatsChange={setIdCardFormats} />
                  <IDCardSubstrateMaterial materials={idCardMaterials} onMaterialsChange={setIdCardMaterials} />
                  <IDCardAddons addons={idCardAddons} onAddonsChange={setIdCardAddons} />
                  <IDCardQuantityDiscounts discounts={idCardDiscounts} onDiscountsChange={setIdCardDiscounts} />
                </>
              )}

              {/* GST + Min + Delivery — shared for all categories */}
              <GstSettings
                selectedRate={gstRate}
                customRate={customGstRate}
                onRateChange={setGstRate}
                onCustomRateChange={(r) => { setCustomGstRate(r); handleBasicDetails(r, minQuantity); }}
              />

              <MinimumConstraints
                enabled={minConstraintEnabled}
                minQuantity={minQuantity}
                onEnabledChange={setMinConstraintEnabled}
                onMinQuantityChange={(q) => { setMinQuantity(q); handleBasicDetails(customGstRate, q); }}
              />

              {/* Delivery Options */}
              <div className="section-card">
                <div className="flex items-center gap-3 mb-6">
                  <div className="section-icon"><Truck className="w-5 h-5" /></div>
                  <div>
                    <h2 className="section-title">Delivery Options</h2>
                    <p className="section-subtitle">Configure shipping speeds and surcharges</p>
                  </div>
                </div>
                <div className="space-y-3">
                  {deliveryOptions.map((opt) => (
                    <div key={opt.id} className={cn("p-4 border border-border rounded-xl transition-all", opt.enabled ? "bg-card" : "bg-secondary/30 opacity-60")}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center"><Truck className="w-4 h-4 text-muted-foreground" /></div>
                          <span className={cn("text-sm font-medium", opt.enabled ? "text-foreground" : "text-muted-foreground")}>{opt.name}</span>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">Surcharge</span>
                            <div className="flex items-center">
                              <input type="number" value={opt.surcharge} disabled={!opt.enabled}
                                onChange={(e) => setDeliveryOptions((p) => p.map((o) => o.id === opt.id ? { ...o, surcharge: parseFloat(e.target.value) || 0 } : o))}
                                className="w-16 px-3 py-2 bg-input border border-border rounded-l-lg text-center text-sm focus:outline-none disabled:opacity-50" />
                              <span className="px-3 py-2 bg-secondary border border-l-0 border-border rounded-r-lg text-sm text-muted-foreground">%</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-muted-foreground">Enable</span>
                            <Switch checked={opt.enabled} onCheckedChange={(v) => setDeliveryOptions((p) => p.map((o) => o.id === opt.id ? { ...o, enabled: v } : o))} />
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ── Right: Live Preview ───────────────────────────────────── */}
            <div className="w-full lg:w-[400px] xl:w-[440px] flex-shrink-0">
              {selectedCategory === "clothing" && <MerchLiveQuotePreview />}
              {selectedCategory === "awards"   && <AwardsLiveQuotePreview />}
              {selectedCategory === "id-card"  && <IDCardLiveQuotePreview />}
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
      <MerchBuilder {...props} />
    </Suspense>
  );
}
