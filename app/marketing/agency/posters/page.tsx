// app/(agency)/workspace/posters/page.tsx - UPDATED WITH API INTEGRATION
"use client";

import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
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

// Import API hooks and transformers
import {
  usePosterManagement,
  useDeliveryOptions,
} from "@/lib/api/usePrintMaster";
import {
  transformPosterUIToAPI,
  transformPosterAPIToUI,
} from "@/lib/utils/printMasterTransformers";
import { toast } from "sonner";

export default function PosterBuilder() {
  // API hooks
  const {
    createPoster,
    fetchPoster,
    updatePoster,
    loading: apiLoading,
  } = usePosterManagement();
  const { deliveryOptions: apiDeliveryOptions, fetchDeliveryOptions } =
    useDeliveryOptions();

  // Product Type
  const [productType, setProductType] = useState("Poster");

  // Product Information
  const [productTitle, setProductTitle] = useState("");
  const [productDescription, setProductDescription] = useState("");

  // Product Formats
  const [formats, setFormats] = useState([
    {
      id: "1",
      name: "1 Sheet",
      widthFt: 1.67,
      widthIn: 20,
      heightFt: 2.5,
      heightIn: 30,
    },
    {
      id: "2",
      name: "2 Sheet",
      widthFt: 3.33,
      widthIn: 40,
      heightFt: 2.5,
      heightIn: 30,
    },
  ]);

  // Materials
  const [materials, setMaterials] = useState([
    { id: "1", name: "Standard Art (130 GSM)", price: 4 },
    { id: "2", name: "Premium (170 GSM)", price: 8 },
  ]);

  // Finishes
  const [finishes, setFinishes] = useState([
    { id: "1", name: "No Lamination", extraCost: 0 },
    { id: "2", name: "Gloss Lamination", extraCost: 5 },
  ]);

  // Quantity Discounts
  const [discounts, setDiscounts] = useState([
    { id: "1", minQty: 50, maxQty: 50, discount: 5 },
    { id: "2", minQty: 100, maxQty: 50, discount: 10 },
    { id: "3", minQty: 500, maxQty: 50, discount: 15 },
  ]);

  // GST Settings
  const [gstRate, setGstRate] = useState("18%");
  const [customGstRate, setCustomGstRate] = useState(18);

  // Minimum Constraints
  const [minConstraintEnabled, setMinConstraintEnabled] = useState(true);
  const [minQuantity, setMinQuantity] = useState(1);

  // Delivery Options
  const [deliveryOptions, setDeliveryOptions] = useState([
    { id: "1", name: "Rush (24 Hours)", surcharge: 25, enabled: true },
    { id: "2", name: "Super Rush (12 Hours)", surcharge: 50, enabled: false },
    { id: "3", name: "Urgent (1 Hour)", surcharge: 100, enabled: false },
  ]);

  // Live Preview State
  const [selectedFormat, setSelectedFormat] = useState("1");
  const [selectedMaterial, setSelectedMaterial] = useState(
    "Standard Art (130 GSM)",
  );
  const [selectedFinish, setSelectedFinish] = useState("Gloss Lamination");
  const [selectedDelivery, setSelectedDelivery] = useState("Standard Delivery");
  const [quantity, setQuantity] = useState(50);

  // State for tracking if editing existing poster
  const [posterId, setPosterId] = useState<string | null>(null);

  // ============================================
  // FETCH DELIVERY OPTIONS ON MOUNT
  // ============================================
  useEffect(() => {
    fetchDeliveryOptions().then((options) => {
      if (options && options.length > 0) {
        const mappedOptions = options
          .filter((opt) => opt.code && opt.name)
          .map((opt) => ({
            id: opt.id,
            name: opt.name || "",
            surcharge: 25,
            enabled: false,
          }));

        // ✅ Replace instead of append to avoid duplicates
        setDeliveryOptions(mappedOptions);
      }
    });
  }, [fetchDeliveryOptions]);

  // ============================================
  // CALCULATE PREVIEW DATA
  // ============================================
  const previewFormats = formats.map((f) => ({
    id: f.id,
    name: f.name,
    dimensions: `${f.widthFt}x${f.heightFt} ft`,
    sqft: `${(f.widthFt * f.heightFt).toFixed(2)} SqFt`,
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
    ? selectedFormatData.widthFt * selectedFormatData.heightFt
    : 0;
  const baseMaterialCost = (selectedMaterialData?.price || 0) * sqft;
  const productionCost = 33;
  const finishingCost = (selectedFinishData?.extraCost || 0) * sqft;

  let discountPercent = 0;
  if (quantity >= 500) discountPercent = 15;
  else if (quantity >= 100) discountPercent = 10;
  else if (quantity >= 50) discountPercent = 5;

  const subtotal =
    (baseMaterialCost + productionCost + finishingCost) * quantity;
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

  // ============================================
  // HANDLERS
  // ============================================

  const handlePublish = async () => {
    try {
      const uiState = {
        formats,
        materials,
        finishes,
        discounts,
        deliveryOptions,
        gstRate: customGstRate,
        minQuantity,
      };

      const apiData = transformPosterUIToAPI(uiState, "poster");

      if (posterId) {
        // Update existing poster
        await updatePoster(posterId, apiData);
        toast.success("Poster updated successfully!");
      } else {
        // Create new poster
        const response = await createPoster(apiData);
        setPosterId(response.data.id);
        toast.success("Poster published successfully!");
      }
    } catch (error) {
      console.error("Error publishing poster:", error);
      // Error toast is already shown by the hook
    }
  };

  const handleCancel = () => {
    // Reset to initial state or navigate away
    if (
      window.confirm(
        "Are you sure you want to cancel? All unsaved changes will be lost.",
      )
    ) {
      window.location.reload();
    }
  };

  // ============================================
  // RENDER
  // ============================================
  return (
    <TooltipProvider>
      <Toaster />
      <Sonner />

      {/* Topbar */}
      <div className="fixed top-0 left-64 right-0 z-50">
        <SocialMediaTopbar />
      </div>

      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto pt-16">
        <ProductBuilderHeader
          productType={productType}
          onCancel={handleCancel}
          onPublish={handlePublish}
        />

        {apiLoading && (
          <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
            <div className="bg-card p-6 rounded-lg shadow-lg">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
              <p className="mt-4 text-foreground">Publishing poster...</p>
            </div>
          </div>
        )}

        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left Column - Configuration */}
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

              <PricingLogic productType={productType} />

              <ProductFormat formats={formats} onFormatsChange={setFormats} />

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

            {/* Right Column - Live Preview */}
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
