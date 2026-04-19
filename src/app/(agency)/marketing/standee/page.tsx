// app/(agency)/marketing/standee/page.tsx
// COMPLETE API-INTEGRATED STANDEE BUILDER
"use client";

import {  useState, useEffect, useCallback , Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SocialMediaTopbar } from "@/components/workspace/social-media/SocialMediaTopbar";
import { ProductBuilderHeader } from "@/components/workspace/posters/product-builder/ProductBuilderHeader";
import { WorkflowConfiguration } from "@/components/workspace/posters/product-builder/WorkflowConfiguration";
import { ProductInformation } from "@/components/workspace/posters/product-builder/ProductInformation";
import { FabricMaterial } from "@/components/workspace/posters/product-builder/FabricMaterial";
import { FinishesAddons } from "@/components/workspace/posters/product-builder/FinishesAddons";
import { QuantityDiscounts } from "@/components/workspace/posters/product-builder/QuantityDiscounts";
import { GstSettings } from "@/components/workspace/posters/product-builder/GstSettings";
import { MinimumConstraints } from "@/components/workspace/posters/product-builder/MinimumConstraints";
import { DeliveryOptions } from "@/components/workspace/posters/product-builder/DeliveryOptions";
import { StandeePricingLogic } from "@/components/workspace/posters/standee-builder/StandeePricingLogic";
import { StandeeProductVariants } from "@/components/workspace/posters/standee-builder/StandeeProductVariants";
import { StandeeDimensions } from "@/components/workspace/posters/standee-builder/StandeeDimensions";
import { StandeeLiveQuotePreview } from "@/components/workspace/posters/standee-builder/StandeeLiveQuotePreview";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

import {
  getDeliveryOptions,
  createPosterDetails,
  updatePosterDetails,
  buildStandeePayload,
  type PrintMasterRecord,
} from "@/lib/api/printMaster";

const LISTING_ROUTE = "/marketing/flex-posters"; // Redirect here after cancel/save since this is the unified hub for all print media

interface DeliveryOpt { id: string; name: string; surcharge: number; enabled: boolean; }
interface DiscountTier { id: string; minQty: number; maxQty: number; discount: number; }

function StandeeBuilder() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const editId = searchParams.get("id");

  const [saving, setSaving]         = useState(false);
  const [recordId, setRecordId]     = useState<string | null>(editId);
  const [productType, setProductType] = useState("Standee");
  const [productTitle, setProductTitle] = useState("");
  const [productDescription, setProductDescription] = useState("");

  const [variants, setVariants] = useState([
    { id: "1", name: "Roll Up Standee",   subtitle: "Premium Aluminum Base", baseCost: 850,  enabled: true },
    { id: "2", name: "Sunboard",           subtitle: "Rigid Foam Board",      baseCost: 0,    enabled: true },
    { id: "3", name: "Iron Frame",         subtitle: "Heavy Duty Frame",      baseCost: 600,  enabled: true },
    { id: "4", name: "Life-size Die-Cut",  subtitle: "Custom Shape Cutout",   baseCost: 1500, enabled: true },
  ]);

  const [dimensions, setDimensions] = useState([
    { id: "1", displayName: "2 x 3 ft",   width: 2,   height: 3 },
    { id: "2", displayName: "2.5 x 6 ft", width: 2.5, height: 6 },
    { id: "3", displayName: "3 x 6 ft",   width: 3,   height: 6 },
    { id: "4", displayName: "4 x 6 ft",   width: 4,   height: 6 },
  ]);

  const [materials, setMaterials] = useState([
    { id: "1", name: "Star Flex",            price: 10 },
    { id: "2", name: "Non-Tearable Media",   price: 30 },
    { id: "3", name: "Vinyl on Sunboard",    price: 80 },
  ]);

  const [finishes, setFinishes] = useState([
    { id: "1", name: "Matte Finish", extraCost: 0 },
    { id: "2", name: "Gloss Finish", extraCost: 5 },
  ]);

  const [discounts, setDiscounts] = useState<DiscountTier[]>([
    { id: "1", minQty: 50,  maxQty: 99,  discount: 5  },
    { id: "2", minQty: 100, maxQty: 499, discount: 10 },
    { id: "3", minQty: 500, maxQty: 999, discount: 15 },
  ]);

  const [gstRate, setGstRate]             = useState("18%");
  const [customGstRate, setCustomGstRate] = useState(18);
  const [minConstraintEnabled, setMinConstraintEnabled] = useState(true);
  const [minQuantity, setMinQuantity]     = useState(1);
  const [deliveryOptions, setDeliveryOptions] = useState<DeliveryOpt[]>([]);

  // Live preview
  const [selectedVariant, setSelectedVariant]       = useState("1");
  const [selectedDimension, setSelectedDimension]   = useState("1");
  const [selectedMaterial, setSelectedMaterial]     = useState("Star Flex");
  const [selectedFinish, setSelectedFinish]         = useState("");
  const [selectedDelivery, setSelectedDelivery]     = useState("Standard Delivery");
  const [quantity, setQuantity]                     = useState(50);

  useEffect(() => {
    getDeliveryOptions().then((opts) => {
      setDeliveryOptions(opts.map((o) => ({ id: o.id, name: o.name ?? "", surcharge: 25, enabled: false })));
    }).catch(() => {});
  }, []);

  // Preview calc
  const previewVariants   = variants.filter((v) => v.enabled).map((v) => ({ id: v.id, name: v.name, subtitle: v.subtitle, baseCost: v.baseCost }));
  const previewDimensions = dimensions.map((d) => ({ id: d.id, displayName: d.displayName, width: d.width, height: d.height }));
  const previewMaterials  = materials.map((m) => ({ name: m.name, price: `₹${m.price}/sqft` }));
  const previewFinishes   = finishes.map((f) => ({ name: f.name, price: f.extraCost > 0 ? `+₹${f.extraCost}` : "Free" }));
  const previewDelivery   = [{ name: "Standard Delivery", time: "3-4 Business Days", price: "Free" }, ...deliveryOptions.filter((d) => d.enabled).map((d) => ({ name: d.name, time: "24 Hours", price: `+${d.surcharge}%` }))];
  const discountTiers     = [{ range: "50-99 pcs", discount: "5% OFF", active: quantity >= 50 && quantity < 100 }, { range: "100-499 pcs", discount: "10% OFF", active: quantity >= 100 && quantity < 500 }, { range: "500+ pcs", discount: "15% OFF", active: quantity >= 500 }];

  const selDim  = dimensions.find((d) => d.id === selectedDimension);
  const selVar  = variants.find((v) => v.id === selectedVariant);
  const selMat  = materials.find((m) => m.name === selectedMaterial);
  const selFin  = finishes.find((f) => f.name === selectedFinish);
  const sqft    = selDim ? selDim.width * selDim.height : 0;
  const matCost = (selMat?.price || 0) * sqft;
  const standCost = selVar?.baseCost || 0;
  const finCost = (selFin?.extraCost || 0) * sqft;
  const   discPct = quantity >= 500 ? 15 : quantity >= 100 ? 10 : quantity >= 50 ? 5 : 0;
  const subtotal    = (matCost + standCost + finCost) * quantity;
  const discAmt     = subtotal * discPct / 100;
  const afterDisc   = subtotal - discAmt;
  const gstAmt      = afterDisc * 0.18;
  const totalAmount = Math.round(afterDisc + gstAmt);
  const breakdown   = [
    { label: "Base Material",  value: `₹${Math.round(matCost)}` },
    { label: "Finishing",      value: `₹${Math.round(finCost)}` },
    { label: "Stand/Structure",value: `₹${standCost}` },
    { label: "Bulk Discount",  value: `-₹${Math.round(discAmt / (quantity || 1))}`, isDiscount: true },
    { label: "GST (18%)",      value: `₹${Math.round(gstAmt / (quantity || 1))}` },
  ];

  const handlePublish = async () => {
    setSaving(true);
    try {
      const payload = buildStandeePayload({
        variants: variants.filter((v) => v.enabled).map((v) => ({
          name: v.name, baseCost: v.baseCost, subtitle: v.subtitle,
          enabled: v.enabled,
          materials: materials.map((m) => ({ name: m.name, price: m.price })),
        })),
        finishes: finishes.map((f) => ({ name: f.name, extraCost: f.extraCost })),
        dimensions: dimensions.map((d) => ({ name: d.displayName, width: d.width, height: d.height })),
        deliveryOptions: deliveryOptions,
        discounts: discounts.map((d) => ({ minQty: d.minQty, discount: d.discount })),
        gstRate: customGstRate,
        minQuantity,
      });

      if (recordId) {
        await updatePosterDetails(recordId, payload);
        toast.success("Standee updated successfully!");
      } else {
        const record = await createPosterDetails(payload);
        setRecordId(record.id);
        toast.success("Standee published successfully!");
      }
    } catch (e: any) {
      toast.error(e.message ?? "Failed to save standee");
    } finally {
      setSaving(false);
    }
  };

  return (
    <TooltipProvider>
      <Sonner />
      <div className="fixed top-0 left-64 right-0 z-50"><SocialMediaTopbar /></div>

      {saving && (
        <div className="fixed inset-0 bg-black/50 z-[80] flex items-center justify-center">
          <div className="bg-card p-6 rounded-xl shadow-2xl text-center">
            <Loader2 className="w-10 h-10 animate-spin text-primary mx-auto mb-3" />
            <p className="text-foreground font-medium">{recordId ? "Updating" : "Publishing"} standee...</p>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto pt-16">
        <ProductBuilderHeader
          productType={productType}
          onCancel={() => router.push(LISTING_ROUTE)}
          onPublish={handlePublish}
        />

        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 space-y-6 min-w-0">
              <WorkflowConfiguration selectedType={productType} onTypeChange={setProductType} />
              <ProductInformation title={productTitle} description={productDescription} onTitleChange={setProductTitle} onDescriptionChange={setProductDescription} />
              <StandeePricingLogic productType={productType} />
              <StandeeProductVariants variants={variants} onVariantsChange={setVariants} />
              <StandeeDimensions dimensions={dimensions} onDimensionsChange={setDimensions} />
              <FabricMaterial materials={materials} onMaterialsChange={setMaterials} />
              <FinishesAddons finishes={finishes} onFinishesChange={setFinishes} />
              <QuantityDiscounts discounts={discounts} onDiscountsChange={setDiscounts} />
              <GstSettings selectedRate={gstRate} customRate={customGstRate} onRateChange={setGstRate} onCustomRateChange={setCustomGstRate} />
              <MinimumConstraints enabled={minConstraintEnabled} minQuantity={minQuantity} onEnabledChange={setMinConstraintEnabled} onMinQuantityChange={setMinQuantity} />
              <DeliveryOptions options={deliveryOptions} onOptionsChange={setDeliveryOptions} />
            </div>

            <div className="w-full lg:w-[400px] xl:w-[440px] flex-shrink-0">
              <StandeeLiveQuotePreview
                variants={previewVariants}
                selectedVariant={selectedVariant}
                onVariantChange={setSelectedVariant}
                dimensions={previewDimensions}
                selectedDimension={selectedDimension}
                onDimensionChange={setSelectedDimension}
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
                pricePerPiece={totalAmount / (quantity || 1)}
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
      <StandeeBuilder {...props} />
    </Suspense>
  );
}
