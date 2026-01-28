import {
  ChevronDown,
  ShoppingCart,
  Settings,
  Image as ImageIcon,
  Check,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface ProductVariant {
  id: string;
  name: string;
  subtitle: string;
  baseCost: number;
}

interface Dimension {
  id: string;
  displayName: string;
  width: number;
  height: number;
}

interface DiscountTier {
  range: string;
  discount: string;
  active?: boolean;
}

interface StandeeLiveQuotePreviewProps {
  variants: ProductVariant[];
  selectedVariant: string;
  onVariantChange: (id: string) => void;
  dimensions: Dimension[];
  selectedDimension: string;
  onDimensionChange: (id: string) => void;
  materials: { name: string; price: string }[];
  selectedMaterial: string;
  onMaterialChange: (name: string) => void;
  finishes: { name: string; price: string }[];
  selectedFinish: string;
  onFinishChange: (name: string) => void;
  deliveryOptions: { name: string; time: string; price: string }[];
  selectedDelivery: string;
  onDeliveryChange: (name: string) => void;
  discountTiers: DiscountTier[];
  quantity: number;
  onQuantityChange: (qty: number) => void;
  breakdown: { label: string; value: string; isDiscount?: boolean }[];
  totalAmount: number;
  savings: number;
  pricePerPiece: number;
}

export function StandeeLiveQuotePreview({
  variants,
  selectedVariant,
  onVariantChange,
  dimensions,
  selectedDimension,
  onDimensionChange,
  materials,
  selectedMaterial,
  onMaterialChange,
  finishes,
  selectedFinish,
  onFinishChange,
  deliveryOptions,
  selectedDelivery,
  onDeliveryChange,
  discountTiers,
  quantity,
  onQuantityChange,
  breakdown,
  totalAmount,
  savings,
  pricePerPiece,
}: StandeeLiveQuotePreviewProps) {
  const quickQuantities = [100, 500, 1000, 2500];

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden sticky top-20">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 bg-success rounded-full animate-pulse" />
          <span className="text-sm font-semibold text-foreground">
            LIVE QUOTE PREVIEW
          </span>
        </div>
        <button className="px-3 py-1.5 border border-border rounded-lg text-xs font-medium text-muted-foreground hover:text-foreground transition-colors">
          Client View
        </button>
      </div>

      <div className="p-4 space-y-5 max-h-[calc(100vh-200px)] overflow-y-auto scrollbar-hide">
        {/* Select Product */}
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 block">
            SELECT PRODUCT
          </label>
          <div className="grid grid-cols-2 gap-3">
            {variants.slice(0, 4).map((variant) => (
              <button
                key={variant.id}
                onClick={() => onVariantChange(variant.id)}
                className={cn(
                  "p-3 border rounded-xl text-left transition-all relative",
                  selectedVariant === variant.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground",
                )}
              >
                {selectedVariant === variant.id && (
                  <div className="absolute top-2 right-2 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3 text-primary-foreground" />
                  </div>
                )}
                <div className="w-full h-16 bg-secondary rounded-lg flex items-center justify-center mb-2">
                  <ImageIcon className="w-8 h-8 text-muted-foreground" />
                </div>
                <div className="font-medium text-sm text-foreground">
                  {variant.name}
                </div>
                <div className="text-xs text-muted-foreground">
                  {variant.subtitle}
                </div>
                <span className="text-xs text-primary hover:underline mt-1 inline-block cursor-pointer">
                  View Sizes
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Select Size */}
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 block">
            SELECT SIZE
          </label>
          <div className="grid grid-cols-2 gap-3">
            {dimensions.map((dim) => (
              <button
                key={dim.id}
                onClick={() => onDimensionChange(dim.id)}
                className={cn(
                  "p-3 border rounded-lg text-left transition-all",
                  selectedDimension === dim.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground",
                )}
              >
                <div className="font-medium text-sm text-foreground">
                  {dim.displayName}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  {dim.width} × {dim.height} ft |{" "}
                  {(dim.width * dim.height).toFixed(2)} sqft
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Material / Fabric */}
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
            MATERIAL / FABRIC
          </label>
          <div className="relative">
            <select
              value={selectedMaterial}
              onChange={(e) => onMaterialChange(e.target.value)}
              className="w-full px-4 py-3 bg-input border border-border rounded-lg text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Select Material</option>
              {materials.map((m) => (
                <option key={m.name} value={m.name}>
                  {m.name} ({m.price})
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        {/* Finish / Print */}
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
            FINISH / PRINT
          </label>
          <div className="relative">
            <select
              value={selectedFinish}
              onChange={(e) => onFinishChange(e.target.value)}
              className="w-full px-4 py-3 bg-input border border-border rounded-lg text-sm text-foreground appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-ring"
            >
              <option value="">Select Finish</option>
              {finishes.map((f) => (
                <option key={f.name} value={f.name}>
                  {f.name} ({f.price})
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>

        {/* Delivery Speed */}
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 block">
            DELIVERY SPEED
          </label>
          <div className="space-y-2">
            {deliveryOptions.map((option) => (
              <button
                key={option.name}
                onClick={() => onDeliveryChange(option.name)}
                className={cn(
                  "w-full p-3 rounded-lg flex items-center justify-between transition-all",
                  selectedDelivery === option.name
                    ? "bg-foreground text-card"
                    : "bg-card border border-border hover:border-muted-foreground",
                )}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "w-4 h-4 rounded-full border-2",
                      selectedDelivery === option.name
                        ? "border-card bg-card"
                        : "border-muted-foreground",
                    )}
                  >
                    {selectedDelivery === option.name && (
                      <div className="w-full h-full rounded-full bg-foreground scale-50" />
                    )}
                  </div>
                  <div className="text-left">
                    <div className="text-sm font-medium">{option.name}</div>
                    <div
                      className={cn(
                        "text-xs",
                        selectedDelivery === option.name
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
                    selectedDelivery === option.name
                      ? "text-card"
                      : "text-foreground",
                  )}
                >
                  {option.price}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Bulk Order Discounts */}
        <div>
          <label className="text-xs font-semibold text-success uppercase tracking-wider mb-3 flex items-center gap-2">
            <span className="text-success">%</span> Bulk Order Discounts
          </label>
          <div className="grid grid-cols-2 gap-2">
            {discountTiers.map((tier, idx) => (
              <div
                key={idx}
                className={cn(
                  "p-3 border rounded-lg",
                  tier.active ? "border-success bg-success/5" : "border-border",
                )}
              >
                <div
                  className={cn(
                    "text-sm",
                    tier.active ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {tier.range}
                </div>
                <div
                  className={cn(
                    "text-sm font-semibold",
                    tier.active ? "text-success" : "text-muted-foreground",
                  )}
                >
                  {tier.discount}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Quantity */}
        <div>
          <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 block">
            ORDER QUANTITY
          </label>
          <input
            type="number"
            value={quantity}
            onChange={(e) => onQuantityChange(parseInt(e.target.value) || 1)}
            className="w-full px-4 py-3 bg-input border border-border rounded-lg text-lg font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
          <div className="grid grid-cols-4 gap-2 mt-2">
            {quickQuantities.map((q) => (
              <button
                key={q}
                onClick={() => onQuantityChange(q)}
                className={cn(
                  "py-2 border rounded-lg text-sm font-medium transition-colors",
                  quantity === q
                    ? "border-primary bg-primary/5 text-primary"
                    : "border-border text-muted-foreground hover:border-muted-foreground hover:text-foreground",
                )}
              >
                {q}
              </button>
            ))}
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="space-y-2 pt-2 border-t border-border">
          {breakdown.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between text-sm"
            >
              <span
                className={
                  item.isDiscount ? "text-success" : "text-muted-foreground"
                }
              >
                {item.label}
              </span>
              <span
                className={
                  item.isDiscount
                    ? "text-success font-medium"
                    : "text-foreground"
                }
              >
                {item.value}
              </span>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="pt-3 border-t border-border">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-muted-foreground">Total Amount</div>
              <div className="inline-block mt-1 px-2.5 py-1 bg-success/10 text-success text-xs font-semibold rounded">
                You Save ₹{savings.toLocaleString()}
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-foreground">
                ₹{totalAmount.toLocaleString()}
              </div>
              <div className="text-sm text-muted-foreground">
                ₹{pricePerPiece.toFixed(2)} / piece
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="p-4 border-t border-border flex gap-2">
        <button className="flex-1 py-3.5 bg-orange text-orange-foreground rounded-lg font-semibold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2">
          <ShoppingCart className="w-4 h-4" />
          Add to Cart
        </button>
        <button className="p-3.5 border border-border rounded-lg hover:bg-secondary transition-colors">
          <Settings className="w-5 h-5 text-muted-foreground" />
        </button>
      </div>
    </div>
  );
}
