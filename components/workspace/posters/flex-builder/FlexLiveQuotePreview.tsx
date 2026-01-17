import { Check, ShoppingCart, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Format {
  id: string;
  name: string;
  dimensions: string;
  sqft: string;
}

interface Material {
  name: string;
  price: string;
}

interface Finish {
  name: string;
  price: string;
}

interface DeliveryOption {
  name: string;
  time: string;
  price: string;
}

interface DiscountTier {
  range: string;
  discount: string;
  active: boolean;
}

interface BreakdownItem {
  label: string;
  value: string;
  isDiscount?: boolean;
}

interface FlexLiveQuotePreviewProps {
  formats: Format[];
  selectedFormat: string;
  onFormatChange: (format: string) => void;
  materials: Material[];
  selectedMaterial: string;
  onMaterialChange: (material: string) => void;
  finishes: Finish[];
  selectedFinish: string;
  onFinishChange: (finish: string) => void;
  deliveryOptions: DeliveryOption[];
  selectedDelivery: string;
  onDeliveryChange: (delivery: string) => void;
  discountTiers: DiscountTier[];
  quantity: number;
  onQuantityChange: (qty: number) => void;
  breakdown: BreakdownItem[];
  totalAmount: number;
  savings: number;
  pricePerPiece: number;
}

export function FlexLiveQuotePreview({
  formats,
  selectedFormat,
  onFormatChange,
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
}: FlexLiveQuotePreviewProps) {
  const quickQuantities = [100, 500, 1000, 2500];

  return (
    <div className="sticky top-24">
      <div className="bg-card rounded-2xl border border-border p-6 shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse" />
            <span className="text-sm font-bold text-green-600 uppercase tracking-wider">
              LIVE QUOTE PREVIEW
            </span>
          </div>
          <button className="text-sm text-muted-foreground hover:text-foreground border border-border rounded-lg px-3 py-1.5">
            Client View
          </button>
        </div>

        {/* Product Format */}
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            PRODUCT FORMAT
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {formats.map((format) => (
              <button
                key={format.id}
                onClick={() => onFormatChange(format.id)}
                className={cn(
                  "p-3 rounded-xl border-2 text-left transition-all relative",
                  selectedFormat === format.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-muted-foreground"
                )}
              >
                {selectedFormat === format.id && (
                  <div className="absolute top-2 right-2 w-5 h-5 bg-primary rounded-full flex items-center justify-center">
                    <Check className="w-3 h-3 text-primary-foreground" />
                  </div>
                )}
                <div className="font-medium text-sm text-foreground">{format.name}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{format.dimensions}</div>
                <div className="mt-2 inline-block px-2 py-0.5 bg-muted rounded text-xs text-muted-foreground">
                  {format.sqft}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Material / Fabric */}
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            MATERIAL / FABRIC
          </h3>
          <Select value={selectedMaterial} onValueChange={onMaterialChange}>
            <SelectTrigger className="w-full bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card">
              {materials.map((material) => (
                <SelectItem key={material.name} value={material.name}>
                  <div className="flex items-center justify-between w-full gap-4">
                    <span>{material.name}</span>
                    <span className="text-muted-foreground">({material.price})</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Finish / Print */}
        <div className="mb-4">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            FINISH / PRINT
          </h3>
          <Select value={selectedFinish} onValueChange={onFinishChange}>
            <SelectTrigger className="w-full bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="bg-card">
              {finishes.map((finish) => (
                <SelectItem key={finish.name} value={finish.name}>
                  <div className="flex items-center justify-between w-full gap-4">
                    <span>{finish.name}</span>
                    <span className="text-muted-foreground">({finish.price})</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Delivery Speed */}
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            DELIVERY SPEED
          </h3>
          <div className="space-y-2">
            {deliveryOptions.map((option) => (
              <button
                key={option.name}
                onClick={() => onDeliveryChange(option.name)}
                className={cn(
                  "w-full flex items-center justify-between p-3 rounded-xl border transition-all",
                  selectedDelivery === option.name
                    ? "border-foreground bg-foreground text-background"
                    : "border-border hover:border-muted-foreground"
                )}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={cn(
                      "w-4 h-4 rounded-full border-2 flex items-center justify-center",
                      selectedDelivery === option.name
                        ? "border-background"
                        : "border-muted-foreground"
                    )}
                  >
                    {selectedDelivery === option.name && (
                      <div className="w-2 h-2 rounded-full bg-background" />
                    )}
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-sm">{option.name}</div>
                    <div
                      className={cn(
                        "text-xs",
                        selectedDelivery === option.name
                          ? "text-background/70"
                          : "text-muted-foreground"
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
                      ? "text-background"
                      : option.price === "Free"
                      ? "text-green-600"
                      : "text-muted-foreground"
                  )}
                >
                  {option.price}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Bulk Order Discounts */}
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-green-600 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <span className="text-green-600">%</span>
            Bulk Order Discounts
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {discountTiers.map((tier) => (
              <div
                key={tier.range}
                className={cn(
                  "p-2.5 rounded-lg border",
                  tier.active
                    ? "border-green-500 bg-green-50"
                    : "border-border"
                )}
              >
                <div className="text-xs text-muted-foreground">{tier.range}</div>
                <div
                  className={cn(
                    "text-sm font-semibold",
                    tier.active ? "text-green-600" : "text-muted-foreground"
                  )}
                >
                  {tier.discount}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Order Quantity */}
        <div className="mb-6">
          <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            ORDER QUANTITY
          </h3>
          <Input
            type="number"
            value={quantity}
            onChange={(e) => onQuantityChange(parseInt(e.target.value) || 1)}
            className="text-lg font-semibold mb-3"
          />
          <div className="grid grid-cols-4 gap-2">
            {quickQuantities.map((qty) => (
              <button
                key={qty}
                onClick={() => onQuantityChange(qty)}
                className={cn(
                  "py-2 rounded-lg border text-sm font-medium transition-colors",
                  quantity === qty
                    ? "border-foreground bg-foreground text-background"
                    : "border-border hover:border-muted-foreground"
                )}
              >
                {qty}
              </button>
            ))}
          </div>
        </div>

        {/* Price Breakdown */}
        <div className="mb-6 p-4 bg-muted/30 rounded-xl space-y-2">
          {breakdown.map((item) => (
            <div key={item.label} className="flex items-center justify-between">
              <span
                className={cn(
                  "text-sm",
                  item.isDiscount ? "text-green-600 font-medium" : "text-muted-foreground"
                )}
              >
                {item.label}
              </span>
              <span
                className={cn(
                  "text-sm font-medium",
                  item.isDiscount ? "text-green-600" : "text-foreground"
                )}
              >
                {item.value}
              </span>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="mb-6">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-sm text-muted-foreground">Total Amount</div>
              {savings > 0 && (
                <span className="inline-block mt-1 px-2 py-0.5 bg-green-100 text-green-600 text-xs font-semibold rounded">
                  You Save ₹{savings.toLocaleString()}
                </span>
              )}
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

        {/* Actions */}
        <div className="flex items-center gap-3">
          <Button className="flex-1 bg-orange-500 hover:bg-orange-600 text-white h-12 text-base font-semibold">
            <ShoppingCart className="w-5 h-5 mr-2" />
            Add to Cart
          </Button>
          <Button variant="outline" size="icon" className="h-12 w-12">
            <Layers className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
