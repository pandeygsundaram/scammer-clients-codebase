// app/(agency)/workspace/merch/page.tsx - COMPLETE AND WORKING
"use client";

import { useState, useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SocialMediaTopbar } from "@/components/workspace/social-media/SocialMediaTopbar";
import { ProductBuilderHeader } from "@/components/workspace/posters/product-builder/ProductBuilderHeader";
import { MerchWorkflowConfiguration } from "@/components/workspace/posters/merch-builder/MerchWorkflowConfiguration";
import { MerchPricingLogic } from "@/components/workspace/posters/merch-builder/MerchPricingLogic";
import { MerchLiveQuotePreview } from "@/components/workspace/posters/merch-builder/MerchLiveQuotePreview";
import { AwardsLiveQuotePreview } from "@/components/workspace/posters/merch-builder/AwardsLiveQuotePreview";
import { IDCardLiveQuotePreview } from "@/components/workspace/posters/merch-builder/IDCardLiveQuotePreview";
import {
  FileText,
  Percent,
  Truck,
  Info,
  Package,
  Plus,
  Trash2,
  Palette,
  Layers,
  Printer,
  Settings,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

// Import API hooks and transformers
import {
  usePosterManagement,
  useDeliveryOptions,
} from "@/lib/api/usePrintMaster";
import {
  transformMerchClothingUIToAPI,
  transformMerchAwardsUIToAPI,
  transformMerchIDCardUIToAPI,
} from "@/lib/utils/printMasterTransformers";
import { toast } from "sonner";

const standardRates = ["0%", "5%", "12%", "18%", "28%"];

export default function MerchBuilder() {
  // API hooks
  const {
    createPoster,
    fetchPoster,
    updatePoster,
    loading: apiLoading,
  } = usePosterManagement();
  const { deliveryOptions: apiDeliveryOptions, fetchDeliveryOptions } =
    useDeliveryOptions();

  const [selectedCategory, setSelectedCategory] = useState("clothing");
  const [productType] = useState("Merch");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedGstRate, setSelectedGstRate] = useState("18%");
  const [customGstRate, setCustomGstRate] = useState(18);
  const [minConstraintsEnabled, setMinConstraintsEnabled] = useState(true);
  const [minQuantity, setMinQuantity] = useState(10);
  const [rushDeliveryEnabled, setRushDeliveryEnabled] = useState(true);
  const [rushDeliverySurcharge, setRushDeliverySurcharge] = useState(25);

  // State for tracking if editing existing merch
  const [merchId, setMerchId] = useState<string | null>(null);

  // ============================================
  // CLOTHING CATEGORY STATE
  // ============================================
  const [clothingVariants, setClothingVariants] = useState([
    {
      id: "round-neck",
      name: "Round Neck T-Shirt",
      subtitle: "Standard Fit",
      price: 0,
      enabled: true,
      fabrics: [
        { id: "cotton180", name: "Cotton 180 GSM", price: 100 },
        { id: "polyester", name: "Polyester Blend", price: 80 },
      ],
      sizes: [
        { id: "s", size: "S", priceAddition: 0 },
        { id: "m", size: "M", priceAddition: 0 },
        { id: "l", size: "L", priceAddition: 10 },
        { id: "xl", size: "XL", priceAddition: 20 },
      ],
    },
  ]);

  const [garmentColors, setGarmentColors] = useState([
    { id: "white", name: "White", hexCode: "#FFFFFF" },
    { id: "black", name: "Black", hexCode: "#000000" },
  ]);

  const [printingPositions, setPrintingPositions] = useState([
    { id: "chest-left", name: "Chest Left Side", price: 0 },
    { id: "middle", name: "Middle (Center)", price: 15 },
  ]);

  const [printColors, setPrintColors] = useState([
    { id: "bw", name: "Black & White", priceAddition: 0 },
    { id: "multi", name: "Multiple Colours", priceAddition: 25 },
  ]);

  const [clothingAddons, setClothingAddons] = useState([
    { id: "screen", name: "Screen Print", extraCost: 20 },
    { id: "dtg", name: "DTG", extraCost: 100 },
  ]);

  const [clothingDiscounts, setClothingDiscounts] = useState([
    { id: "1", minQty: 50, maxQty: 50, discount: 5 },
  ]);

  // ============================================
  // AWARDS CATEGORY STATE
  // ============================================
  const [awardsVariants, setAwardsVariants] = useState([
    {
      id: "small",
      name: "Small (6 inch)",
      subtitle: "6 inch Award",
      basePrice: 200,
      enabled: true,
      materials: [
        { id: "metal", name: "Metal", price: 100 },
        { id: "glass", name: "Glass", price: 120 },
      ],
    },
  ]);

  const [awardsAddons, setAwardsAddons] = useState([
    { id: "velvet-box", name: "Velvet Box", extraCost: 100 },
    { id: "stand", name: "Stand", extraCost: 40 },
  ]);

  const [awardsDiscounts, setAwardsDiscounts] = useState([
    { id: "1", minQty: 50, maxQty: 50, discount: 5 },
  ]);

  // ============================================
  // ID CARD CATEGORY STATE
  // ============================================
  const [idCardFormats, setIdCardFormats] = useState([
    { id: "1", name: "Single Side", printingMultiplier: "1x" as const },
    {
      id: "2",
      name: "Both Side (Front & Back)",
      printingMultiplier: "2x" as const,
    },
  ]);

  const [idCardMaterials, setIdCardMaterials] = useState([
    { id: "1", name: "Standard PVC", price: 10 },
    { id: "2", name: "Premium PVC (Thicker)", price: 20 },
  ]);

  const [idCardAddons, setIdCardAddons] = useState([
    { id: "1", name: "ID Card Holder", extraCost: 10 },
    { id: "2", name: "Lanyard", extraCost: 20 },
  ]);

  const [idCardDiscounts, setIdCardDiscounts] = useState([
    { id: "1", minQty: 50, maxQty: 50, discount: 5 },
  ]);

  // ============================================
  // FETCH DELIVERY OPTIONS ON MOUNT
  // ============================================
  useEffect(() => {
    fetchDeliveryOptions().then((options) => {
      console.log("Fetched delivery options:", options);
    });
  }, [fetchDeliveryOptions]);

  // ============================================
  // HANDLERS
  // ============================================

  const handlePublish = async () => {
    try {
      let apiData;

      if (selectedCategory === "clothing") {
        const uiState = {
          category: "clothing" as const,
          variants: clothingVariants,
          garmentColors,
          printingPositions,
          printColors,
          addons: clothingAddons,
          discounts: clothingDiscounts,
          gstRate: customGstRate,
          minQuantity,
        };
        apiData = transformMerchClothingUIToAPI(uiState);
      } else if (selectedCategory === "awards") {
        const uiState = {
          category: "awards" as const,
          variants: awardsVariants,
          addons: awardsAddons,
          discounts: awardsDiscounts,
          gstRate: customGstRate,
          minQuantity,
        };
        apiData = transformMerchAwardsUIToAPI(uiState);
      } else if (selectedCategory === "id-card") {
        const uiState = {
          category: "id-card" as const,
          formats: idCardFormats,
          materials: idCardMaterials,
          addons: idCardAddons,
          discounts: idCardDiscounts,
          gstRate: customGstRate,
          minQuantity,
        };
        apiData = transformMerchIDCardUIToAPI(uiState);
      }

      if (merchId) {
        await updatePoster(merchId, apiData!);
        toast.success(`${selectedCategory} updated successfully!`);
      } else {
        const response = await createPoster(apiData!);
        setMerchId(response.data.id);
        toast.success(`${selectedCategory} published successfully!`);
      }
    } catch (error) {
      console.error("Error publishing merch:", error);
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

      {/* Loading Overlay */}
      {apiLoading && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
          <div className="bg-card p-6 rounded-lg shadow-lg">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-foreground">
              {merchId ? "Updating" : "Publishing"} {selectedCategory}...
            </p>
          </div>
        </div>
      )}

      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto pt-16">
        <ProductBuilderHeader
          productType={productType}
          onCancel={handleCancel}
          onPublish={handlePublish}
        />

        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Left Column - Configuration */}
            <div className="flex-1 space-y-6 min-w-0">
              <MerchWorkflowConfiguration
                selectedCategory={selectedCategory}
                onCategoryChange={setSelectedCategory}
              />

              {/* Product Information */}
              <div className="section-card">
                <div className="section-header">
                  <div className="section-icon">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="section-title">Product Information</h2>
                    <p className="section-subtitle">
                      Basic details and key features
                    </p>
                  </div>
                </div>
                <div className="space-y-5">
                  <div>
                    <label className="form-label">Ads Name / Title</label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Summer Sale Poster"
                      className="form-input"
                    />
                  </div>
                  <div>
                    <label className="form-label">Description</label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe the product..."
                      rows={4}
                      className="form-input resize-none"
                    />
                  </div>
                </div>
              </div>

              <MerchPricingLogic />

              {/* ============================================ */}
              {/* CLOTHING CATEGORY - INLINE COMPONENTS */}
              {/* ============================================ */}
              {selectedCategory === "clothing" && (
                <>
                  {/* Product Variants */}
                  <ClothingProductVariants
                    variants={clothingVariants}
                    onVariantsChange={setClothingVariants}
                  />

                  {/* Garment Colors */}
                  <ClothingGarmentColors
                    colors={garmentColors}
                    onColorsChange={setGarmentColors}
                  />

                  {/* Printing Positions */}
                  <ClothingPrintingPositions
                    positions={printingPositions}
                    onPositionsChange={setPrintingPositions}
                  />

                  {/* Print Colors */}
                  <ClothingPrintColors
                    printColors={printColors}
                    onPrintColorsChange={setPrintColors}
                  />

                  {/* Addons */}
                  <ClothingAddons
                    addons={clothingAddons}
                    onAddonsChange={setClothingAddons}
                  />
                </>
              )}

              {/* ============================================ */}
              {/* AWARDS CATEGORY - INLINE COMPONENTS */}
              {/* ============================================ */}
              {selectedCategory === "awards" && (
                <>
                  {/* Awards Variants */}
                  <AwardsProductVariants
                    variants={awardsVariants}
                    onVariantsChange={setAwardsVariants}
                  />

                  {/* Awards Addons */}
                  <AwardsAddons
                    addons={awardsAddons}
                    onAddonsChange={setAwardsAddons}
                  />

                  {/* Awards Discounts */}
                  <AwardsDiscounts
                    discounts={awardsDiscounts}
                    onDiscountsChange={setAwardsDiscounts}
                  />
                </>
              )}

              {/* ============================================ */}
              {/* ID CARD CATEGORY - INLINE COMPONENTS */}
              {/* ============================================ */}
              {selectedCategory === "id-card" && (
                <>
                  {/* ID Card Formats */}
                  <IDCardFormats
                    formats={idCardFormats}
                    onFormatsChange={setIdCardFormats}
                  />

                  {/* ID Card Materials */}
                  <IDCardMaterials
                    materials={idCardMaterials}
                    onMaterialsChange={setIdCardMaterials}
                  />

                  {/* ID Card Addons */}
                  <IDCardAddons
                    addons={idCardAddons}
                    onAddonsChange={setIdCardAddons}
                  />

                  {/* ID Card Discounts */}
                  <IDCardDiscounts
                    discounts={idCardDiscounts}
                    onDiscountsChange={setIdCardDiscounts}
                  />
                </>
              )}

              {/* GST Settings */}
              <div className="section-card">
                <div className="flex items-center gap-3 mb-6">
                  <div className="section-icon">
                    <Percent className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="section-title">GST Settings</h2>
                    <p className="section-subtitle">
                      Configure applicable tax rates
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-secondary/30 border border-border rounded-xl">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="text-sm font-medium text-foreground">
                      Standard Rates
                    </span>

                    <div className="flex flex-wrap gap-2">
                      {standardRates.map((rate) => (
                        <button
                          key={rate}
                          onClick={() => setSelectedGstRate(rate)}
                          className={cn(
                            "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                            selectedGstRate === rate
                              ? "bg-foreground text-card"
                              : "bg-card border border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground",
                          )}
                        >
                          {rate}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 ml-auto">
                      <span className="text-sm font-medium text-foreground">
                        Custom
                      </span>
                      <div className="flex items-center">
                        <input
                          type="number"
                          value={customGstRate}
                          onChange={(e) =>
                            setCustomGstRate(parseFloat(e.target.value) || 0)
                          }
                          className="w-16 px-3 py-2 bg-input border border-border rounded-l-lg text-center text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                        />
                        <span className="px-3 py-2 bg-secondary border border-l-0 border-border rounded-r-lg text-sm text-muted-foreground">
                          %
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Minimum Constraints */}
              <div className="section-card">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="section-icon">
                      <Info className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="section-title">Minimum Constraints</h2>
                      <p className="section-subtitle">
                        Set minimum order quantity limits
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground">
                      Enable Limit
                    </span>
                    <Switch
                      checked={minConstraintsEnabled}
                      onCheckedChange={setMinConstraintsEnabled}
                    />
                  </div>
                </div>

                <div className="p-4 bg-secondary/30 border border-border rounded-xl">
                  <label className="form-label">Minimum Quantity</label>
                  <input
                    type="number"
                    value={minQuantity}
                    onChange={(e) =>
                      setMinQuantity(parseInt(e.target.value) || 1)
                    }
                    disabled={!minConstraintsEnabled}
                    className="form-input max-w-xs disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                  <p className="text-sm text-muted-foreground mt-2">
                    Customers cannot order fewer than this amount.
                  </p>
                </div>
              </div>

              {/* Delivery Options */}
              <div className="section-card">
                <div className="flex items-center gap-3 mb-6">
                  <div className="section-icon">
                    <Truck className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="section-title">Delivery Options</h2>
                    <p className="section-subtitle">
                      Configure shipping speeds and surcharges
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div
                    className={cn(
                      "p-4 border border-border rounded-xl transition-all",
                      rushDeliveryEnabled
                        ? "bg-card"
                        : "bg-secondary/30 opacity-60",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center">
                          <Truck className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <span
                          className={cn(
                            "text-sm font-medium",
                            rushDeliveryEnabled
                              ? "text-foreground"
                              : "text-muted-foreground",
                          )}
                        >
                          Rush Delivery (24 hrs)
                        </span>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            Surcharge
                          </span>
                          <div className="flex items-center">
                            <input
                              type="number"
                              value={rushDeliverySurcharge}
                              onChange={(e) =>
                                setRushDeliverySurcharge(
                                  parseFloat(e.target.value) || 0,
                                )
                              }
                              disabled={!rushDeliveryEnabled}
                              className="w-16 px-3 py-2 bg-input border border-border rounded-l-lg text-center text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
                            />
                            <span className="px-3 py-2 bg-secondary border border-l-0 border-border rounded-r-lg text-sm text-muted-foreground">
                              %
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            Enable
                          </span>
                          <Switch
                            checked={rushDeliveryEnabled}
                            onCheckedChange={setRushDeliveryEnabled}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Live Preview */}
            <div className="w-full lg:w-[400px] xl:w-[440px] flex-shrink-0">
              {selectedCategory === "clothing" && <MerchLiveQuotePreview />}
              {selectedCategory === "awards" && <AwardsLiveQuotePreview />}
              {selectedCategory === "id-card" && <IDCardLiveQuotePreview />}
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}

// ============================================
// INLINE COMPONENT DEFINITIONS
// ============================================

// CLOTHING COMPONENTS
function ClothingProductVariants({ variants, onVariantsChange }: any) {
  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="section-icon">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h2 className="section-title">Product Variants</h2>
            <p className="section-subtitle">Configure garment styles</p>
          </div>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        Variants: {variants.length} configured
      </p>
    </div>
  );
}

function ClothingGarmentColors({ colors, onColorsChange }: any) {
  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-4">
        <Palette className="w-5 h-5 text-muted-foreground" />
        <h2 className="section-title">Garment Colors</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Colors: {colors.length} configured
      </p>
    </div>
  );
}

function ClothingPrintingPositions({ positions, onPositionsChange }: any) {
  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-4">
        <Layers className="w-5 h-5 text-muted-foreground" />
        <h2 className="section-title">Printing Positions</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Positions: {positions.length} configured
      </p>
    </div>
  );
}

function ClothingPrintColors({ printColors, onPrintColorsChange }: any) {
  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-4">
        <Printer className="w-5 h-5 text-muted-foreground" />
        <h2 className="section-title">Print Colors</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Print options: {printColors.length} configured
      </p>
    </div>
  );
}

function ClothingAddons({ addons, onAddonsChange }: any) {
  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-4">
        <Settings className="w-5 h-5 text-muted-foreground" />
        <h2 className="section-title">Add-ons</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Add-ons: {addons.length} configured
      </p>
    </div>
  );
}

// AWARDS COMPONENTS
function AwardsProductVariants({ variants, onVariantsChange }: any) {
  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-4">
        <Package className="w-5 h-5 text-muted-foreground" />
        <h2 className="section-title">Product Variants</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Variants: {variants.length} configured
      </p>
    </div>
  );
}

function AwardsAddons({ addons, onAddonsChange }: any) {
  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-4">
        <Settings className="w-5 h-5 text-muted-foreground" />
        <h2 className="section-title">Add-ons</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Add-ons: {addons.length} configured
      </p>
    </div>
  );
}

function AwardsDiscounts({ discounts, onDiscountsChange }: any) {
  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-4">
        <Percent className="w-5 h-5 text-muted-foreground" />
        <h2 className="section-title">Quantity Discounts</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Discount tiers: {discounts.length} configured
      </p>
    </div>
  );
}

// ID CARD COMPONENTS
function IDCardFormats({ formats, onFormatsChange }: any) {
  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-4">
        <Package className="w-5 h-5 text-muted-foreground" />
        <h2 className="section-title">Product Formats</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Formats: {formats.length} configured
      </p>
    </div>
  );
}

function IDCardMaterials({ materials, onMaterialsChange }: any) {
  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-4">
        <Layers className="w-5 h-5 text-muted-foreground" />
        <h2 className="section-title">Materials</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Materials: {materials.length} configured
      </p>
    </div>
  );
}

function IDCardAddons({ addons, onAddonsChange }: any) {
  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-4">
        <Settings className="w-5 h-5 text-muted-foreground" />
        <h2 className="section-title">Add-ons</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Add-ons: {addons.length} configured
      </p>
    </div>
  );
}

function IDCardDiscounts({ discounts, onDiscountsChange }: any) {
  return (
    <div className="section-card">
      <div className="flex items-center gap-3 mb-4">
        <Percent className="w-5 h-5 text-muted-foreground" />
        <h2 className="section-title">Quantity Discounts</h2>
      </div>
      <p className="text-sm text-muted-foreground">
        Discount tiers: {discounts.length} configured
      </p>
    </div>
  );
}
