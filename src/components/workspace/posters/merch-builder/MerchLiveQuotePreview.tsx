import { useState } from "react";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";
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

const garmentStyles = [
  { id: "round-neck", name: "Round Neck T-Shirt", subtitle: "Standard Fit", price: 0 },
  { id: "v-neck", name: "V-Neck T-Shirt", subtitle: "Slim Fit", price: 20 },
  { id: "polo", name: "Polo Collar", subtitle: "Regular Fit", price: 50 },
  { id: "hoodie", name: "Hoodie", subtitle: "Unisex", price: 0 },
];

const materials = [
  { id: "cotton180", name: "Cotton 180 GSM", price: 100 },
  { id: "polyester", name: "Polyester Blend", price: 80 },
  { id: "cotton240", name: "Cotton 240 GSM", price: 150 },
];

const garmentColours = [
  { id: "white", hex: "#FFFFFF", name: "White" },
  { id: "black", hex: "#000000", name: "Black" },
  { id: "navy", hex: "#1E3A8A", name: "Navy Blue" },
  { id: "royal", hex: "#2563EB", name: "Royal Blue" },
  { id: "red", hex: "#DC2626", name: "Red" },
  { id: "grey", hex: "#9CA3AF", name: "Grey" },
  { id: "yellow", hex: "#FACC15", name: "Yellow" },
];

const printingPositions = [
  { id: "chest-left", name: "Chest Left Side", price: 0 },
  { id: "middle", name: "Middle (Center)", price: 15 },
  { id: "backside", name: "Backside", price: 15 },
];

const printColours = [
  { id: "bw", name: "Black & White", price: 0 },
  { id: "multi", name: "Multiple Colours", price: 25 },
];

const finishTechniques = [
  { id: "screen", name: "Screen Print", price: 20 },
  { id: "dtg", name: "DTG", price: 100 },
  { id: "embroidery", name: "Embroidery", price: 80 },
];

const sizes = [
  { id: "s", name: "S", price: 0 },
  { id: "m", name: "M", price: 0 },
  { id: "l", name: "L", price: 10 },
  { id: "xl", name: "XL", price: 20 },
  { id: "2xl", name: "2XL", price: 40 },
];

export function MerchLiveQuotePreview() {
  const [selectedStyle, setSelectedStyle] = useState("round-neck");
  const [selectedMaterial, setSelectedMaterial] = useState("cotton180");
  const [selectedColour, setSelectedColour] = useState<string | null>(null);
  const [selectedPosition, setSelectedPosition] = useState("chest-left");
  const [selectedPrintColour, setSelectedPrintColour] = useState("bw");
  const [selectedFinish, setSelectedFinish] = useState("screen");
  const [rushDelivery, setRushDelivery] = useState(false);
  const [sizeQuantities, setSizeQuantities] = useState<Record<string, number>>({
    s: 0,
    m: 2,
    l: 0,
    xl: 0,
    "2xl": 0,
  });

  const totalQuantity = Object.values(sizeQuantities).reduce((a, b) => a + b, 0);

  const stylePrice = garmentStyles.find(s => s.id === selectedStyle)?.price || 0;
  const materialPrice = materials.find(m => m.id === selectedMaterial)?.price || 0;
  const positionPrice = printingPositions.find(p => p.id === selectedPosition)?.price || 0;
  const printColourPrice = printColours.find(p => p.id === selectedPrintColour)?.price || 0;
  const finishPrice = finishTechniques.find(f => f.id === selectedFinish)?.price || 0;

  const baseMaterial = materialPrice;
  const productionCost = positionPrice + printColourPrice;
  const finishingCost = finishPrice;
  const subtotal = baseMaterial + productionCost + finishingCost + stylePrice;
  const gst = Math.round(subtotal * 0.18);
  const rushCharge = rushDelivery ? Math.round(subtotal * 0.25) : 0;
  const total = (subtotal + gst + rushCharge) * (totalQuantity || 1);
  const perPiece = totalQuantity > 0 ? (total / totalQuantity).toFixed(2) : "0.00";

  const selectedColourName = garmentColours.find(c => c.id === selectedColour)?.name || "None";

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

      {/* Garment Style */}
      <div className="mb-6">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3 block">
          Garment Style
        </label>
        <div className="grid grid-cols-2 gap-2">
          {garmentStyles.map(style => (
            <button
              key={style.id}
              onClick={() => setSelectedStyle(style.id)}
              className={cn(
                "p-3 rounded-lg border text-left transition-all",
                selectedStyle === style.id
                  ? "border-teal bg-teal/5"
                  : "border-border hover:border-muted-foreground"
              )}
            >
              <div className={cn(
                "font-medium text-sm",
                selectedStyle === style.id ? "text-teal" : "text-foreground"
              )}>
                {style.name}
              </div>
              <div className="flex justify-between items-center mt-1">
                <span className="text-xs text-muted-foreground">{style.subtitle}</span>
                <span className="text-xs font-medium">From ₹{style.price}</span>
              </div>
            </button>
          ))}
        </div>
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
            {materials.map(material => (
              <SelectItem key={material.id} value={material.id}>
                {material.name} (+₹{material.price})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Garment Colour */}
      <div className="mb-6">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3 block">
          Garment Colour
        </label>
        <div className="flex gap-2 flex-wrap">
          {garmentColours.map(colour => (
            <button
              key={colour.id}
              onClick={() => setSelectedColour(colour.id)}
              className={cn(
                "w-10 h-10 rounded-full border-2 transition-all flex items-center justify-center",
                selectedColour === colour.id
                  ? "border-foreground ring-2 ring-offset-2 ring-foreground"
                  : "border-border hover:border-muted-foreground"
              )}
              style={{ backgroundColor: colour.hex }}
            >
              {selectedColour === colour.id && colour.id !== "white" && (
                <span className="text-white text-lg">✓</span>
              )}
              {selectedColour === colour.id && colour.id === "white" && (
                <span className="text-foreground text-lg">✓</span>
              )}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground mt-2">Selected: {selectedColourName}</p>
      </div>

      {/* Printing Position */}
      <div className="mb-6">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3 block">
          Printing Position
        </label>
        <div className="grid grid-cols-3 gap-2">
          {printingPositions.map(position => (
            <button
              key={position.id}
              onClick={() => setSelectedPosition(position.id)}
              className={cn(
                "p-3 rounded-lg border text-center transition-all",
                selectedPosition === position.id
                  ? "border-teal bg-teal/5"
                  : "border-border hover:border-muted-foreground"
              )}
            >
              <div className={cn(
                "font-medium text-sm",
                selectedPosition === position.id ? "text-teal" : "text-foreground"
              )}>
                {position.name}
              </div>
              {position.price > 0 && (
                <div className="text-xs text-muted-foreground mt-1">+₹{position.price}</div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Print Color */}
      <div className="mb-6">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3 block">
          Print Color
        </label>
        <div className="grid grid-cols-2 gap-2">
          {printColours.map(colour => (
            <button
              key={colour.id}
              onClick={() => setSelectedPrintColour(colour.id)}
              className={cn(
                "p-3 rounded-lg border text-center transition-all",
                selectedPrintColour === colour.id
                  ? "border-teal bg-teal/5"
                  : "border-border hover:border-muted-foreground"
              )}
            >
              <div className={cn(
                "font-medium text-sm",
                selectedPrintColour === colour.id ? "text-teal" : "text-foreground"
              )}>
                {colour.name}
              </div>
              {colour.price > 0 && (
                <div className="text-xs text-muted-foreground mt-1">+₹{colour.price}</div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Finish / Technique */}
      <div className="mb-6">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2 block">
          Finish / Technique
        </label>
        <Select value={selectedFinish} onValueChange={setSelectedFinish}>
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {finishTechniques.map(technique => (
              <SelectItem key={technique.id} value={technique.id}>
                {technique.name} (+₹{technique.price})
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Rush Delivery */}
      <div className="mb-6 bg-orange/10 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Checkbox
              checked={rushDelivery}
              onCheckedChange={(checked) => setRushDelivery(checked as boolean)}
            />
            <span className="text-sm font-medium text-orange">Rush Delivery (24 hrs)</span>
          </div>
          <span className="text-sm font-medium text-orange">+25%</span>
        </div>
      </div>

      {/* Bulk Order Discounts */}
      <div className="mb-6 border border-border rounded-lg p-4">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-orange">%</span>
          <span className="text-sm font-medium text-teal">Bulk Order Discounts</span>
        </div>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">50+ pcs</span>
            <div className="text-green-600 font-medium">5% OFF</div>
          </div>
          <div>
            <span className="text-muted-foreground">100+ pcs</span>
            <div className="text-green-600 font-medium">10% OFF</div>
          </div>
          <div>
            <span className="text-muted-foreground">500+ pcs</span>
            <div className="text-green-600 font-medium">15% OFF</div>
          </div>
        </div>
      </div>

      {/* Size Distribution */}
      <div className="mb-6">
        <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3 block">
          Size Distribution
        </label>
        <div className="grid grid-cols-5 gap-2">
          {sizes.map(size => (
            <div key={size.id} className="text-center">
              <label className="text-sm font-medium text-foreground block mb-1">
                {size.name}
              </label>
              {size.price > 0 && (
                <span className="text-xs text-green-600">+₹{size.price}</span>
              )}
              <Input
                type="number"
                min={0}
                value={sizeQuantities[size.id]}
                onChange={e =>
                  setSizeQuantities(prev => ({
                    ...prev,
                    [size.id]: Number(e.target.value) || 0,
                  }))
                }
                className="text-center mt-1"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Total Quantity */}
      <div className="flex justify-between items-center py-3 border-t border-b border-border mb-4">
        <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
          Total Quantity
        </span>
        <span className="text-xl font-bold text-foreground">{totalQuantity} pcs</span>
      </div>

      {/* Pricing Breakdown */}
      <div className="space-y-2 mb-4">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Base Material</span>
          <span className="text-foreground">₹{baseMaterial}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Production Cost</span>
          <span className="text-foreground">₹{productionCost}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Finishing / Technique</span>
          <span className="text-foreground">₹{finishingCost}</span>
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
