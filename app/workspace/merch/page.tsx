"use client";

import { useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SocialMediaTopbar } from "@/components/workspace/social-media/SocialMediaTopbar";
import { ProductBuilderHeader } from "@/components/workspace/posters/product-builder/ProductBuilderHeader";
import { MerchWorkflowConfiguration } from "@/components/workspace/posters/merch-builder/MerchWorkflowConfiguration";
import { MerchPricingLogic } from "@/components//workspace/posters/merch-builder/MerchPricingLogic";
import { MerchProductVariants } from "@/components//workspace/posters/merch-builder/MerchProductVariants";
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
import { FileText, Percent, Truck, Info } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

const standardRates = ["0%", "5%", "12%", "18%", "28%"];

export default function MerchBuilder() {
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

  return (
    <TooltipProvider>
      <Toaster />
      <Sonner />

      {/* Fixed Topbar */}
      <div className="fixed top-0 left-64 right-0 z-50">
        <SocialMediaTopbar />
      </div>

      {/* Scrollable content area */}
      <div className="flex-1 overflow-y-auto pt-16">
        <ProductBuilderHeader
          productType={productType}
          onCancel={() => console.log("Cancel")}
          onPublish={() => console.log("Publish")}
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
                    <p className="section-subtitle">Basic details and key features</p>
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
                  <div>
                    <label className="form-label">Key Features</label>
                    <div className="flex gap-2">
                      <input type="text" placeholder="Type feature and press Enter..." className="form-input flex-1" />
                      <button className="px-4 py-2 bg-foreground text-card rounded-lg font-medium">Add</button>
                    </div>
                  </div>
                </div>
              </div>

              <MerchPricingLogic />

              {/* Conditional rendering based on category */}
              {selectedCategory === "clothing" && (
                <>
                  <MerchProductVariants />
                  <MerchGarmentColours />
                  <MerchPrintingPositions />
                  <MerchPrintColour />
                  <MerchAddons />
                </>
              )}

              {selectedCategory === "awards" && (
                <>
                  <AwardsProductVariants />
                  <AwardsSubstrateMaterial />
                  <AwardsAddons />
                  <AwardsQuantityDiscounts />
                </>
              )}

              {selectedCategory === "id-card" && (
                <>
                  <IDCardProductFormat />
                  <IDCardSubstrateMaterial />
                  <IDCardAddons />
                  <IDCardQuantityDiscounts />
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
                    <p className="section-subtitle">Configure applicable tax rates</p>
                  </div>
                </div>

                <div className="p-4 bg-secondary/30 border border-border rounded-xl">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="text-sm font-medium text-foreground">Standard Rates</span>
                    
                    <div className="flex flex-wrap gap-2">
                      {standardRates.map((rate) => (
                        <button
                          key={rate}
                          onClick={() => setSelectedGstRate(rate)}
                          className={cn(
                            "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                            selectedGstRate === rate
                              ? "bg-foreground text-card"
                              : "bg-card border border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground"
                          )}
                        >
                          {rate}
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 ml-auto">
                      <span className="text-sm font-medium text-foreground">Custom</span>
                      <div className="flex items-center">
                        <input
                          type="number"
                          value={customGstRate}
                          onChange={(e) => setCustomGstRate(parseFloat(e.target.value) || 0)}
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
                      <p className="section-subtitle">Set minimum order quantity limits</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground">Enable Limit</span>
                    <Switch checked={minConstraintsEnabled} onCheckedChange={setMinConstraintsEnabled} />
                  </div>
                </div>

                <div className="p-4 bg-secondary/30 border border-border rounded-xl">
                  <label className="form-label">Minimum Quantity</label>
                  <input
                    type="number"
                    value={minQuantity}
                    onChange={(e) => setMinQuantity(parseInt(e.target.value) || 1)}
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
                    <p className="section-subtitle">Configure shipping speeds and surcharges</p>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className={cn(
                    "p-4 border border-border rounded-xl transition-all",
                    rushDeliveryEnabled ? "bg-card" : "bg-secondary/30 opacity-60"
                  )}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center">
                          <Truck className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <span className={cn(
                          "text-sm font-medium",
                          rushDeliveryEnabled ? "text-foreground" : "text-muted-foreground"
                        )}>
                          Rush Delivery (24 hrs)
                        </span>
                      </div>

                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">Surcharge</span>
                          <div className="flex items-center">
                            <input
                              type="number"
                              value={rushDeliverySurcharge}
                              onChange={(e) => setRushDeliverySurcharge(parseFloat(e.target.value) || 0)}
                              disabled={!rushDeliveryEnabled}
                              className="w-16 px-3 py-2 bg-input border border-border rounded-l-lg text-center text-sm focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
                            />
                            <span className="px-3 py-2 bg-secondary border border-l-0 border-border rounded-r-lg text-sm text-muted-foreground">
                              %
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">Enable</span>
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