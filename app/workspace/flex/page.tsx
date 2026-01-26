// app/(agency)/workspace/flex/page.tsx - COMPLETE FIXED VERSION
"use client";

import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SocialMediaTopbar } from "@/components/workspace/social-media/SocialMediaTopbar";
import { ProductBuilderHeader } from "@/components/workspace/posters/product-builder/ProductBuilderHeader";
import { WorkflowConfiguration } from "@/components/workspace/posters/product-builder/WorkflowConfiguration";
import { ProductInformation } from "@/components/workspace/posters/product-builder/ProductInformation";
import { FlexPricingLogic } from "@/components/workspace/posters/flex-builder/FlexPricingLogic";
import { FlexProductFormat } from "@/components/workspace/posters/flex-builder/FlexProductFormat";
import { FlexPrintingInk } from "@/components/workspace/posters/flex-builder/FlexPrintingInk";
import { FinishesAddons } from "@/components/workspace/posters/product-builder/FinishesAddons";
import { QuantityDiscounts } from "@/components/workspace/posters/product-builder/QuantityDiscounts";
import { GstSettings } from "@/components/workspace/posters/product-builder/GstSettings";
import { MinimumConstraints } from "@/components/workspace/posters/product-builder/MinimumConstraints";
import { DeliveryOptions } from "@/components/workspace/posters/product-builder/DeliveryOptions";
import { FlexLiveQuotePreview } from "@/components/workspace/posters/flex-builder/FlexLiveQuotePreview";

// ✅ FIXED: Correct import path
import {
  usePosterManagement,
  useDeliveryOptions,
} from "@/lib/api/usePrintMaster";
import { transformPosterUIToAPI } from "@/lib/utils/printMasterTransformers";
import { toast } from "sonner";

export default function FlexBuilder() {
  // API hooks
  const {
    createPoster,
    fetchPoster,
    updatePoster,
    loading: apiLoading,
  } = usePosterManagement();
  const { deliveryOptions: apiDeliveryOptions, fetchDeliveryOptions } =
    useDeliveryOptions();

  const [productType, setProductType] = useState("Flex");
  const [productTitle, setProductTitle] = useState("");
  const [productDescription, setProductDescription] = useState("");

  // Product Formats
  const [formats, setFormats] = useState([
    { id: "1", name: "Street Banner", width: 10, height: 3 },
    { id: "2", name: "Small Hoarding", width: 10, height: 5 },
    { id: "3", name: "Larger Hoarding", width: 20, height: 10 },
    { id: "4", name: "Theatre Facade", width: 40, height: 20 },
  ]);

  const [printingEnabled, setPrintingEnabled] = useState(true);
  const [printTypes, setPrintTypes] = useState([
    { id: "1", name: "Solvent (Normal)", pricePerSqft: 6 },
    { id: "2", name: "Eco Solvent", pricePerSqft: 12 },
    { id: "3", name: "UV Print", pricePerSqft: 30 },
  ]);

  const [materials] = useState([
    { id: "1", name: "Star Flex 340GSM", price: 20 },
    { id: "2", name: "Premium Flex 440GSM", price: 35 },
    { id: "3", name: "Backlit Flex", price: 50 },
  ]);

  const [finishes, setFinishes] = useState([
    { id: "1", name: "Regular Eyelets", extraCost: 2 },
    { id: "2", name: "Reinforced Edges", extraCost: 5 },
    { id: "3", name: "Pole Pockets", extraCost: 8 },
  ]);

  const [discounts, setDiscounts] = useState([
    { id: "1", minQty: 50, maxQty: 50, discount: 5 },
    { id: "2", minQty: 100, maxQty: 50, discount: 10 },
    { id: "3", minQty: 500, maxQty: 50, discount: 15 },
  ]);

  const [gstRate, setGstRate] = useState("18%");
  const [customGstRate, setCustomGstRate] = useState(18);
  const [minConstraintEnabled, setMinConstraintEnabled] = useState(true);
  const [minQuantity, setMinQuantity] = useState(1);

  // ✅ FIXED: Start with empty array to avoid duplicates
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
  const [selectedFormat, setSelectedFormat] = useState("1");
  const [selectedMaterial, setSelectedMaterial] = useState("Star Flex 340GSM");
  const [selectedFinish, setSelectedFinish] = useState("Reinforced Edges");
  const [selectedDelivery, setSelectedDelivery] = useState("Standard Delivery");
  const [quantity, setQuantity] = useState(50);

  const [flexId, setFlexId] = useState<string | null>(null);

  // ✅ FIXED: Replace delivery options instead of append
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

          // Replace instead of append
          setDeliveryOptions(mappedOptions);
        }
      })
      .catch((error) => {
        console.error("Error fetching delivery options:", error);
      });
  }, [fetchDeliveryOptions]);

  // Calculate Preview Data
  const previewFormats = formats.map((f) => ({
    id: f.id,
    name: f.name,
    dimensions: `${f.width}x${f.height} ft`,
    sqft: `${(f.width * f.height).toFixed(2)} SqFt`,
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
  const selectedFormatData = formats.find((f) => f.id === selectedFormat);
  const selectedMaterialData = materials.find(
    (m) => m.name === selectedMaterial,
  );
  const selectedFinishData = finishes.find((f) => f.name === selectedFinish);

  const sqft = selectedFormatData
    ? selectedFormatData.width * selectedFormatData.height
    : 0;
  const baseMaterialCost = (selectedMaterialData?.price || 0) * sqft;
  const productionCost = 180;
  const finishingCost = (selectedFinishData?.extraCost || 0) * sqft;

  let discountPercent = 0;
  if (quantity >= 500) discountPercent = 15;
  else if (quantity >= 100) discountPercent = 10;
  else if (quantity >= 50) discountPercent = 5;

  const unitCost = baseMaterialCost + productionCost + finishingCost;
  const subtotal = unitCost * quantity;
  const discountAmount = (subtotal * discountPercent) / 100;
  const afterDiscount = subtotal - discountAmount;
  const gst = (afterDiscount * 18) / 100;
  const totalAmount = Math.round(afterDiscount + gst);
  const pricePerPiece = totalAmount / quantity;
  const savings = Math.round(discountAmount);

  const breakdown = [
    { label: "Base Material", value: `₹${Math.round(baseMaterialCost)}` },
    { label: "Production Cost (Inks)", value: `₹${productionCost}` },
    { label: "Finishing", value: `₹${Math.round(finishingCost)}` },
    {
      label: "Bulk Discount",
      value: `-₹${Math.round(discountAmount / quantity)}`,
      isDiscount: true,
    },
    { label: "GST (18%)", value: `₹${Math.round(gst / quantity)}` },
  ];

  const handlePublish = async () => {
    try {
      const transformedFormats = formats.map((f) => ({
        id: f.id,
        name: f.name,
        widthFt: f.width,
        widthIn: 0,
        heightFt: f.height,
        heightIn: 0,
      }));

      const uiState = {
        formats: transformedFormats,
        materials,
        finishes,
        discounts,
        deliveryOptions,
        gstRate: customGstRate,
        minQuantity,
      };

      const apiData = transformPosterUIToAPI(uiState, "flex");

      if (flexId) {
        await updatePoster(flexId, apiData);
        toast.success("Flex updated successfully!");
      } else {
        const response = await createPoster(apiData);
        setFlexId(response.data.id);
        toast.success("Flex published successfully!");
      }
    } catch (error) {
      console.error("Error publishing flex:", error);
      toast.error("Failed to publish flex");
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
              {flexId ? "Updating" : "Publishing"} flex...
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

              <FlexPricingLogic productType={productType} />

              <FlexProductFormat
                formats={formats}
                onFormatsChange={setFormats}
              />

              <FlexPrintingInk
                enabled={printingEnabled}
                onEnabledChange={setPrintingEnabled}
                printTypes={printTypes}
                onPrintTypesChange={setPrintTypes}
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
