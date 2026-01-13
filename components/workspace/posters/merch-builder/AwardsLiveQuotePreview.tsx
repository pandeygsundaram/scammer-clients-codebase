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

const awardSizes = [
  { id: "small", name: "Small (6 inch)", subtitle: "6 inch Award", basePrice: 200 },
  { id: "medium", name: "Medium (8 inch)", subtitle: "8 inch Award", basePrice: 300 },
  { id: "large", name: "Large (10 inch)", subtitle: "10 inch Award", basePrice: 400 },
];

const awardMaterials = [
  { id: "metal", name: "Metal", price: 100 },
  { id: "glass", name: "Glass", price: 120 },
  { id: "wood", name: "Wood Only", price: 80 },
  { id: "metal-wood", name: "Metal & Wood Mix", price: 140 },
];

const accessories = [
  { id: "none", name: "None", price: 0 },
  { id: "velvet-box", name: "Velvet Box", price: 100 },
  { id: "stand", name: "Stand", price: 40 },
];

const quantityPresets = [10, 25, 50, 100];

export function AwardsLiveQuotePreview() {
  const [selectedSize, setSelectedSize] = useState("small");
  const [selectedMaterial, setSelectedMaterial] = useState("glass");
  const [selectedAccessory, setSelectedAccessory] = useState("velvet-box");
  const [quantity, setQuantity] = useState(50);

  const sizeData = awardSizes.find(s => s.id === selectedSize);
  const materialData = awardMaterials.find(m => m.id === selectedMaterial);
  const accessoryData = accessories.find(a => a.id === selectedAccessory);

  const baseAward = sizeData?.basePrice || 0;
  const materialCost = materialData?.price || 0;
  const accessoryCost = accessoryData?.price || 0;
  const subtotal = baseAward + materialCost + accessoryCost;
  const gst = Math.round(subtotal * 0.18);
  const unitPrice = subtotal + gst;
  const total = unitPrice * quantity;
  const perPiece = (total / quantity).toFixed(2);

  return (
    <div className="bg-card border border-border rounded-xl p-6 sticky top-6">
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

      {/* Award Size */}
      <div className="mb-6">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3 block">
          Award Size
        </label>
        <div className="grid grid-cols-3 gap-2">
          {awardSizes.map(size => (
            <button
              key={size.id}
              onClick={() => setSelectedSize(size.id)}
              className={cn(
                "p-3 rounded-lg border text-left transition-all",
                selectedSize === size.id
                  ? "border-foreground bg-card shadow-sm"
                  : "border-border hover:border-muted-foreground"
              )}
            >
              <div className="font-medium text-sm text-foreground">
                {size.name}
              </div>
              <div className="text-xs text-muted-foreground mt-1">{size.subtitle}</div>
              <div className="text-xs font-medium mt-2 px-2 py-1 bg-secondary rounded inline-block">
                Base: ₹{size.basePrice}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Award Material */}
      <div className="mb-6">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">
          Award Material
        </label>
        <Select value={selectedMaterial} onValueChange={setSelectedMaterial}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {awardMaterials.map(material => (
              <SelectItem key={material.id} value={material.id}>
                {material.name} (₹{material.price})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Accessories */}
      <div className="mb-6">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">
          Accessories
        </label>
        <Select value={selectedAccessory} onValueChange={setSelectedAccessory}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {accessories.map(accessory => (
              <SelectItem key={accessory.id} value={accessory.id}>
                {accessory.name} {accessory.price > 0 && `(+₹${accessory.price})`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Order Quantity */}
      <div className="mb-6">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">
          Order Quantity
        </label>
        <Input
          type="number"
          value={quantity}
          onChange={e => setQuantity(Number(e.target.value) || 1)}
          className="mb-3"
        />
        <div className="grid grid-cols-4 gap-2">
          {quantityPresets.map(preset => (
            <button
              key={preset}
              onClick={() => setQuantity(preset)}
              className={cn(
                "py-2 rounded-lg border text-sm font-medium transition-all",
                quantity === preset
                  ? "bg-foreground text-card border-foreground"
                  : "border-border text-muted-foreground hover:border-muted-foreground"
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
          <span className="text-muted-foreground">Base Award</span>
          <span className="text-foreground">₹{baseAward}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Material</span>
          <span className="text-foreground">₹{materialCost}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Accessory</span>
          <span className="text-foreground">₹{accessoryCost}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">GST (18%)</span>
          <span className="text-foreground">₹{gst}</span>
        </div>
      </div>

      {/* Total */}
      <div className="flex justify-between items-end mb-2">
        <div>
          <span className="text-sm text-muted-foreground">Total Amount</span>
          <div className="text-sm text-green-600 font-medium">You Save ₹0</div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-bold text-foreground">₹{total}</div>
          <div className="text-sm text-muted-foreground">₹{perPiece} / piece</div>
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
