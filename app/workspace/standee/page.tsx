// app/(agency)/workspace/standee/page.tsx - COMPLETE FIXED VERSION
"use client";

import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SocialMediaTopbar } from "@/components/workspace/social-media/SocialMediaTopbar";
import { ProductBuilderHeader } from "@/components/workspace/posters/product-builder/ProductBuilderHeader";
import { WorkflowConfiguration } from "@/components/workspace/posters/product-builder/WorkflowConfiguration";
import { ProductInformation } from "@/components/workspace/posters/product-builder/ProductInformation";
import { StandeePricingLogic } from "@/components/workspace/posters/standee-builder/StandeePricingLogic";
import { StandeeProductVariants } from "@/components/workspace/posters/standee-builder/StandeeProductVariants";
import { StandeeDimensions } from "@/components/workspace/posters/standee-builder/StandeeDimensions";
import { FabricMaterial } from "@/components/workspace/posters/product-builder/FabricMaterial";
import { FinishesAddons } from "@/components/workspace/posters/product-builder/FinishesAddons";
import { QuantityDiscounts } from "@/components/workspace/posters/product-builder/QuantityDiscounts";
import { GstSettings } from "@/components/workspace/posters/product-builder/GstSettings";
import { MinimumConstraints } from "@/components/workspace/posters/product-builder/MinimumConstraints";
import { DeliveryOptions } from "@/components/workspace/posters/product-builder/DeliveryOptions";
import { StandeeLiveQuotePreview } from "@/components/workspace/posters/standee-builder/StandeeLiveQuotePreview";

import {
  usePosterManagement,
  useDeliveryOptions,
} from "@/lib/api/usePrintMaster";
import { transformStandeeUIToAPI } from "@/lib/utils/printMasterTransformers";
import { toast } from "sonner";

export default function StandeeBuilder() {
  const {
    createPoster,
    fetchPoster,
    updatePoster,
    loading: apiLoading,
  } = usePosterManagement();
  const { deliveryOptions: apiDeliveryOptions, fetchDeliveryOptions } =
    useDeliveryOptions();

  const [productType, setProductType] = useState("Standee");
  const [productTitle, setProductTitle] = useState("");
  const [productDescription, setProductDescription] = useState("");

  const [variants, setVariants] = useState([
    {
      id: "1",
      name: "Roll Up Standee",
      subtitle: "Premium Aluminum Base",
      baseCost: 850,
      enabled: true,
    },
    {
      id: "2",
      name: "Sunboard",
      subtitle: "Rigid Foam Board",
      baseCost: 0,
      enabled: true,
    },
    {
      id: "3",
      name: "Iron Frame",
      subtitle: "Heavy Duty Frame",
      baseCost: 600,
      enabled: true,
    },
    {
      id: "4",
      name: "Life-size Die-Cut",
      subtitle: "Custom Shape Cutout",
      baseCost: 1500,
      enabled: true,
    },
  ]);

  const [dimensions, setDimensions] = useState([
    { id: "1", displayName: "2 x 3 ft", width: 2, height: 3 },
    { id: "2", displayName: "2.5 x 6 ft", width: 2.5, height: 6 },
    { id: "3", displayName: "3 x 6 ft", width: 3, height: 6 },
    { id: "4", displayName: "4 x 6 ft", width: 4, height: 6 },
  ]);

  const [materials, setMaterials] = useState([
    { id: "1", name: "Star Flex", price: 10 },
    { id: "2", name: "Non-Tearable Media", price: 30 },
    { id: "3", name: "Vinyl on Sunboard", price: 80 },
  ]);

  const [finishes, setFinishes] = useState([
    { id: "1", name: "Matte Finish", extraCost: 0 },
    { id: "2", name: "Gloss Finish", extraCost: 5 },
  ]);

  const [discounts, setDiscounts] = useState([
    { id: "1", minQty: 50, maxQty: 99, discount: 5 },
    { id: "2", minQty: 100, maxQty: 499, discount: 10 },
    { id: "3", minQty: 500, maxQty: 999, discount: 15 },
  ]);

  const [gstRate, setGstRate] = useState("18%");
  const [customGstRate, setCustomGstRate] = useState(18);
  const [minConstraintEnabled, setMinConstraintEnabled] = useState(true);
  const [minQuantity, setMinQuantity] = useState(1);

  // ✅ FIXED: Start with default options
  const [deliveryOptions, setDeliveryOptions] = useState([
    { id: "default-1", name: "Rush (24 Hours)", surcharge: 25, enabled: true },
    {
      id: "default-2",
      name: "Super Rush (12 Hours)",
      surcharge: 50,
      enabled: false,
    },
  ]);

  // Live Preview State
  const [selectedVariant, setSelectedVariant] = useState("1");
  const [selectedDimension, setSelectedDimension] = useState("1");
  const [selectedMaterial, setSelectedMaterial] = useState("Star Flex");
  const [selectedFinish, setSelectedFinish] = useState("");
  const [selectedDelivery, setSelectedDelivery] = useState("Standard Delivery");
  const [quantity, setQuantity] = useState(50);

  const [standeeId, setStandeeId] = useState<string | null>(null);

  // ✅ FIXED: Replace instead of append
  useEffect(() => {
    fetchDeliveryOptions()
      .then((options) => {
        if (options && options.length > 0) {
          const mappedOptions = options
            .filter((opt) => opt.code && opt.name)
            .map((opt) => ({
              id: opt.id || `api-${Date.now()}-${Math.random()}`,
              name: opt.name || "",
              surcharge: 25,
              enabled: false,
            }));

          setDeliveryOptions(mappedOptions);
        }
      })
      .catch((error) => {
        console.error("Error fetching delivery options:", error);
      });
  }, [fetchDeliveryOptions]);

  // Calculate Preview Data
  const previewVariants = variants
    .filter((v) => v.enabled)
    .map((v) => ({
      id: v.id,
      name: v.name,
      subtitle: v.subtitle,
      baseCost: v.baseCost,
    }));

  const previewDimensions = dimensions.map((d) => ({
    id: d.id,
    displayName: d.displayName,
    width: d.width,
    height: d.height,
  }));

  const previewMaterials = materials.map((m) => ({
    name: m.name,
    price: `₹${m.price}/sqft`,
  }));

  const previewFinishes = finishes.map((f) => ({
    name: f.name,
    price: f.extraCost > 0 ? `+₹${f.extraCost}` : "Free",
  }));

  const previewDeliveryOptions = [
    { name: "Standard Delivery", time: "3-4 Business Days", price: "Free" },
    ...deliveryOptions
      .filter((d) => d.enabled)
      .map((d) => ({
        name: d.name,
        time: d.name.includes("24")
          ? "24 Hours"
          : d.name.includes("12")
            ? "12 Hours"
            : "1 Hour",
        price: `+${d.surcharge}%`,
      })),
  ];

  const discountTiers = [
    {
      range: "50-99 pcs",
      discount: "5% OFF",
      active: quantity >= 50 && quantity <= 99,
    },
    {
      range: "100-499 pcs",
      discount: "10% OFF",
      active: quantity >= 100 && quantity <= 499,
    },
    { range: "500+ pcs", discount: "15% OFF", active: quantity >= 500 },
  ];

  // Calculate pricing
  const selectedDimensionData = dimensions.find(
    (d) => d.id === selectedDimension,
  );
  const selectedVariantData = variants.find((v) => v.id === selectedVariant);
  const selectedMaterialData = materials.find(
    (m) => m.name === selectedMaterial,
  );
  const selectedFinishData = finishes.find((f) => f.name === selectedFinish);

  const sqft = selectedDimensionData
    ? selectedDimensionData.width * selectedDimensionData.height
    : 0;
  const baseMaterialCost = (selectedMaterialData?.price || 0) * sqft;
  const standCost = selectedVariantData?.baseCost || 0;
  const finishingCost = (selectedFinishData?.extraCost || 0) * sqft;

  let discountPercent = 0;
  if (quantity >= 500) discountPercent = 15;
  else if (quantity >= 100) discountPercent = 10;
  else if (quantity >= 50) discountPercent = 5;

  const unitCost = baseMaterialCost + standCost + finishingCost;
  const subtotal = unitCost * quantity;
  const discountAmount = (subtotal * discountPercent) / 100;
  const afterDiscount = subtotal - discountAmount;
  const gst = (afterDiscount * 18) / 100;
  const totalAmount = Math.round(afterDiscount + gst);
  const pricePerPiece = totalAmount / quantity;
  const savings = Math.round(discountAmount);

  const breakdown = [
    { label: "Base Material", value: `₹${Math.round(baseMaterialCost)}` },
    { label: "Finishing", value: `₹${Math.round(finishingCost)}` },
    { label: "Stand/Structure", value: `₹${standCost}` },
    {
      label: "Bulk Discount",
      value: `-₹${Math.round(discountAmount / quantity)}`,
      isDiscount: true,
    },
    { label: "GST (18%)", value: `₹${Math.round(gst / quantity)}` },
  ];

  const handlePublish = async () => {
    try {
      const uiState = {
        variants,
        dimensions,
        materials,
        finishes,
        discounts,
        gstRate: customGstRate,
        minQuantity,
      };

      const apiData = transformStandeeUIToAPI(uiState);

      if (standeeId) {
        await updatePoster(standeeId, apiData);
        toast.success("Standee updated successfully!");
      } else {
        const response = await createPoster(apiData);
        setStandeeId(response.data.id);
        toast.success("Standee published successfully!");
      }
    } catch (error) {
      console.error("Error publishing standee:", error);
      toast.error("Failed to publish standee");
    }
  };

  const handleCancel = () => {
    if (
      window.confirm(
        "Are you sure you want to cancel? All unsaved changes will be lost.",
      )
    ) {
      window.location.reload();
    }
  };

  return (
    <TooltipProvider>
      <Toaster />
      <Sonner />

      <div className="fixed top-0 left-64 right-0 z-50">
        <SocialMediaTopbar />
      </div>

      {apiLoading && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-card p-6 rounded-lg shadow-lg">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-foreground">
              {standeeId ? "Updating" : "Publishing"} standee...
            </p>
          </div>
        </div>
      )}

      <div className="flex-1 overflow-y-auto pt-16">
        <ProductBuilderHeader
          productType={productType}
          onCancel={handleCancel}
          onPublish={handlePublish}
        />

        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="flex-1 space-y-6 min-w-0">
              <WorkflowConfiguration
                selectedType={productType}
                onTypeChange={setProductType}
              />

              <ProductInformation
                title={productTitle}
                description={productDescription}
                onTitleChange={setProductTitle}
                onDescriptionChange={setProductDescription}
              />

              <StandeePricingLogic productType={productType} />

              <StandeeProductVariants
                variants={variants}
                onVariantsChange={setVariants}
              />

              <StandeeDimensions
                dimensions={dimensions}
                onDimensionsChange={setDimensions}
              />

              <FabricMaterial
                materials={materials}
                onMaterialsChange={setMaterials}
              />

              <FinishesAddons
                finishes={finishes}
                onFinishesChange={setFinishes}
              />

              <QuantityDiscounts
                discounts={discounts}
                onDiscountsChange={setDiscounts}
              />

              <GstSettings
                selectedRate={gstRate}
                customRate={customGstRate}
                onRateChange={setGstRate}
                onCustomRateChange={setCustomGstRate}
              />

              <MinimumConstraints
                enabled={minConstraintEnabled}
                minQuantity={minQuantity}
                onEnabledChange={setMinConstraintEnabled}
                onMinQuantityChange={setMinQuantity}
              />

              <DeliveryOptions
                options={deliveryOptions}
                onOptionsChange={setDeliveryOptions}
              />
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
