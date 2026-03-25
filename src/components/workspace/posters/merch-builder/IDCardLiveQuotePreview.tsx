import { useState } from "react";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Gift } from "lucide-react";

const productFormats = [
  {
    id: "single",
    name: "Single Side",
    subtitle: "Standard Size",
    printingInfo:
      "Standard single-side printing with 1X pricing for all components (material, printing, and accessories).",
  },
  {
    id: "both",
    name: "Both Side (Front & Back)",
    subtitle: "Standard Size",
    printingInfo: "Double-side printing with 2X pricing for printing.",
  },
];

const materials = [
  { id: "standard-pvc", name: "Standard PVC", price: 10 },
  { id: "premium-pvc", name: "Premium PVC (Thicker)", price: 20 },
  { id: "smart", name: "Smart ID Card", price: 100 },
];

const finishes = [
  { id: "holder", name: "ID Card Holder", price: 10 },
  { id: "lanyard", name: "Lanyard", price: 20 },
  { id: "holder-lanyard", name: "Plastic Holder + Lanyard", price: 30 },
  { id: "premium-holder", name: "Premium ID Card Holder", price: 40 },
];

const deliveryOptions = [
  {
    id: "standard",
    name: "Standard Delivery",
    time: "3-4 Business Days",
    extra: "Free",
  },
  { id: "rush", name: "Rush (24 Hours)", time: "24 Hours", extra: "+25%" },
];

const quantityPresets = [100, 500, 1000, 2500];

const bulkDiscounts = [
  { range: "50-99 pcs", discount: "5% OFF", active: true },
  { range: "100-499 pcs", discount: "10% OFF", active: false },
  { range: "500+ pcs", discount: "15% OFF", active: false },
];

export function IDCardLiveQuotePreview() {
  const [selectedFormat, setSelectedFormat] = useState("single");
  const [selectedMaterial, setSelectedMaterial] = useState("standard-pvc");
  const [selectedFinish, setSelectedFinish] = useState("holder");
  const [selectedDelivery, setSelectedDelivery] = useState("standard");
  const [quantity, setQuantity] = useState(50);

  const formatData = productFormats.find((f) => f.id === selectedFormat);
  const materialData = materials.find((m) => m.id === selectedMaterial);
  const finishData = finishes.find((f) => f.id === selectedFinish);
  const deliveryData = deliveryOptions.find((d) => d.id === selectedDelivery);

  const baseMaterial = materialData?.price || 10;
  const productionCost = 15; // Fixed production cost
  const finishing = finishData?.price || 10;

  // Calculate bulk discount
  let discountPercent = 0;
  if (quantity >= 500) discountPercent = 15;
  else if (quantity >= 100) discountPercent = 10;
  else if (quantity >= 50) discountPercent = 5;

  const subtotal = baseMaterial + productionCost + finishing;
  const bulkDiscount = Math.round((subtotal * discountPercent) / 100);
  const afterDiscount = subtotal - bulkDiscount;
  const gst = Math.round(afterDiscount * 0.18);
  const unitPrice = afterDiscount + gst;

  // Apply rush delivery surcharge if selected
  const rushMultiplier = selectedDelivery === "rush" ? 1.25 : 1;
  const finalUnitPrice = Math.round(unitPrice * rushMultiplier);

  const total = finalUnitPrice * quantity;
  const totalSavings = bulkDiscount * quantity;
  const perPiece = (total / quantity).toFixed(2);

  return (
    <div className="bg-card border border-border rounded-xl p-6 sticky top-36">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
          <span className="text-sm font-medium text-foreground uppercase tracking-wide">
            Live Quote Preview
          </span>
        </div>
        <button className="text-sm text-muted-foreground hover:text-foreground border border-border rounded-lg px-3 py-1">
          Client View
        </button>
      </div>

      {/* Product Format */}
      <div className="mb-6">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3 block">
          Product Format
        </label>
        <div className="grid grid-cols-2 gap-2 mb-4">
          {productFormats.map((format) => (
            <button
              key={format.id}
              onClick={() => setSelectedFormat(format.id)}
              className={cn(
                "p-3 rounded-lg border text-left transition-all relative",
                selectedFormat === format.id
                  ? "border-primary bg-primary/5"
                  : "border-border hover:border-muted-foreground",
              )}
            >
              {selectedFormat === format.id && (
                <div className="absolute top-2 right-2 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                  <svg
                    className="w-3 h-3 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={3}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                </div>
              )}
              <div className="font-medium text-sm text-foreground">
                {format.name}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {format.subtitle}
              </div>
            </button>
          ))}
        </div>

        {formatData && (
          <div className="p-3 bg-secondary/30 border border-border rounded-lg flex items-start gap-2">
            <svg
              className="w-4 h-4 text-muted-foreground mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <div className="text-sm font-medium text-foreground">
                {formatData.name === "Single Side"
                  ? "Single Side Pricing"
                  : "Both Sides Pricing"}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {formatData.printingInfo}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Material / Fabric */}
      <div className="mb-6">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">
          Material / Fabric
        </label>
        <Select value={selectedMaterial} onValueChange={setSelectedMaterial}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {materials.map((material) => (
              <SelectItem key={material.id} value={material.id}>
                {material.name} (₹{material.price}/unit)
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Finish / Print */}
      <div className="mb-6">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">
          Finish / Print
        </label>
        <Select value={selectedFinish} onValueChange={setSelectedFinish}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {finishes.map((finish) => (
              <SelectItem key={finish.id} value={finish.id}>
                {finish.name} (+₹{finish.price})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Delivery Speed */}
      <div className="mb-6">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">
          Delivery Speed
        </label>
        <div className="space-y-2">
          {deliveryOptions.map((option) => (
            <button
              key={option.id}
              onClick={() => setSelectedDelivery(option.id)}
              className={cn(
                "w-full p-3 rounded-lg border text-left flex items-center justify-between transition-all",
                selectedDelivery === option.id
                  ? "bg-foreground text-card border-foreground"
                  : "border-border hover:border-muted-foreground",
              )}
            >
              <div className="flex items-center gap-3">
                <div
                  className={cn(
                    "w-4 h-4 rounded-full border-2 flex items-center justify-center",
                    selectedDelivery === option.id
                      ? "border-card"
                      : "border-muted-foreground",
                  )}
                >
                  {selectedDelivery === option.id && (
                    <div className="w-2 h-2 rounded-full bg-card" />
                  )}
                </div>
                <div>
                  <div className="font-medium text-sm">{option.name}</div>
                  <div
                    className={cn(
                      "text-xs",
                      selectedDelivery === option.id
                        ? "text-card/70"
                        : "text-muted-foreground",
                    )}
                  >
                    {option.time}
                  </div>
                </div>
              </div>
              <span
                className={cn(
                  "text-sm font-medium",
                  selectedDelivery === option.id
                    ? "text-card"
                    : "text-muted-foreground",
                )}
              >
                {option.extra}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Bulk Order Discounts */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-teal font-bold">%</span>
          <span className="text-sm font-medium text-teal">
            Bulk Order Discounts
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {bulkDiscounts.map((discount, index) => (
            <div
              key={index}
              className={cn(
                "p-3 rounded-lg border",
                (quantity >= 50 &&
                  quantity < 100 &&
                  discount.range === "50-99 pcs") ||
                  (quantity >= 100 &&
                    quantity < 500 &&
                    discount.range === "100-499 pcs") ||
                  (quantity >= 500 && discount.range === "500+ pcs")
                  ? "border-teal bg-teal/5"
                  : "border-border",
              )}
            >
              <div className="text-sm text-muted-foreground">
                {discount.range}
              </div>
              <div
                className={cn(
                  "text-sm font-medium",
                  (quantity >= 50 &&
                    quantity < 100 &&
                    discount.range === "50-99 pcs") ||
                    (quantity >= 100 &&
                      quantity < 500 &&
                      discount.range === "100-499 pcs") ||
                    (quantity >= 500 && discount.range === "500+ pcs")
                    ? "text-teal"
                    : "text-muted-foreground",
                )}
              >
                {discount.discount}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Order Quantity */}
      <div className="mb-6">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">
          Order Quantity
        </label>
        <Input
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value) || 1)}
          className="mb-3"
        />
        <div className="grid grid-cols-4 gap-2">
          {quantityPresets.map((preset) => (
            <button
              key={preset}
              onClick={() => setQuantity(preset)}
              className={cn(
                "py-2 rounded-lg border text-sm font-medium transition-all",
                quantity === preset
                  ? "bg-foreground text-card border-foreground"
                  : "border-border text-muted-foreground hover:border-muted-foreground",
              )}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Pricing Breakdown */}
      <div className="space-y-2 mb-4 pt-4 border-t border-border">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Base Material</span>
          <span className="text-foreground">₹{baseMaterial}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Production Cost (Inks)</span>
          <span className="text-foreground">₹{productionCost}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Finishing</span>
          <span className="text-foreground">₹{finishing}</span>
        </div>
        {bulkDiscount > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-teal font-medium">Bulk Discount</span>
            <span className="text-teal font-medium">-₹{bulkDiscount}</span>
          </div>
        )}
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">GST (18%)</span>
          <span className="text-foreground">₹{gst}</span>
        </div>
      </div>

      {/* Total */}
      <div className="flex justify-between items-end mb-2">
        <div>
          <span className="text-sm text-muted-foreground">Total Amount</span>
          {totalSavings > 0 && (
            <div className="inline-block ml-2 px-2 py-0.5 bg-green-100 text-green-700 text-xs font-medium rounded">
              You Save ₹{totalSavings}
            </div>
          )}
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-foreground">
            ₹{total.toLocaleString()}
          </div>
          <div className="text-sm text-muted-foreground">
            ₹{perPiece} / piece
          </div>
        </div>
      </div>

      {/* Add to Cart Button */}
      <div className="flex gap-2 mt-4">
        <Button className="flex-1 bg-orange hover:bg-orange/90 text-white py-6 text-lg">
          Add to Cart
        </Button>
        <Button variant="outline" size="icon" className="h-14 w-14">
          <Gift className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}
