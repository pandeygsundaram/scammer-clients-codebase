import { useState } from 'react';
import { Check, ChevronDown, Zap } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Product } from '@/types/product';

interface TShirtConfigurationProps {
  product: Product;
  quantity: number;
  setQuantity: (qty: number) => void;
  rushDelivery: boolean;
  setRushDelivery: (value: boolean) => void;
}

const garmentStyles = [
  { id: 'round', label: 'Round Neck T-Shirt', fit: 'Standard Fit' },
  { id: 'vneck', label: 'V-Neck T-Shirt', fit: 'Slim Fit' },
  { id: 'polo', label: 'Polo Collar', fit: 'Regular Fit' },
  { id: 'hoodie', label: 'Hoodie', fit: 'Unisex' },
];

const fabricOptions = [
  { label: 'Cotton 180 GSM (+₹130)', value: 'cotton180' },
  { label: 'Cotton 200 GSM (+₹180)', value: 'cotton200' },
  { label: 'Polyester Blend (+₹100)', value: 'polyester' },
  { label: 'Premium Cotton 240 GSM (+₹250)', value: 'premium' },
];

const garmentColors = [
  { id: 'white', color: '#FFFFFF', border: true },
  { id: 'black', color: '#1A1A1A' },
  { id: 'navy', color: '#1E3A5F' },
  { id: 'blue', color: '#3B82F6' },
  { id: 'red', color: '#EF4444' },
  { id: 'gray', color: '#9CA3AF' },
  { id: 'yellow', color: '#FBBF24' },
];

const printingPositions = [
  { id: 'chest-left', label: 'Chest Left Side', price: 0 },
  { id: 'middle', label: 'Middle (Center)', price: 15 },
  { id: 'backside', label: 'Backside', price: 15 },
];

const printColors = [
  { id: 'bw', label: 'Black & White', price: 0 },
  { id: 'multi', label: 'Multiple Colours', price: 25 },
];

const addOnOptions = [
  { label: 'Screen Print (+₹20)', value: 'screen' },
  { label: 'HD Rubber Print (+₹40)', value: 'rubber' },
  { label: 'Embroidery (+₹80)', value: 'embroidery' },
  { label: 'DTF Print (+₹60)', value: 'dtf' },
];

const sizeLabels = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL'];

export function TShirtConfiguration({
  product,
  quantity,
  setQuantity,
  rushDelivery,
  setRushDelivery,
}: TShirtConfigurationProps) {
  const [selectedStyle, setSelectedStyle] = useState('round');
  const [selectedFabric, setSelectedFabric] = useState('cotton180');
  const [selectedColor, setSelectedColor] = useState('white');
  const [selectedPosition, setSelectedPosition] = useState('chest-left');
  const [selectedPrintColor, setSelectedPrintColor] = useState('bw');
  const [selectedAddOn, setSelectedAddOn] = useState('screen');
  const [sizeBreakdown, setSizeBreakdown] = useState<Record<string, number>>({
    XS: 0,
    S: 0,
    M: 100,
    L: 0,
    XL: 0,
    XXL: 0,
    '3XL': 0,
  });

  const quantityPresets = [100, 500, 1000, 2500];
  const quantityDiscounts = product.quantityDiscounts || [
    { range: '1-249 units', discount: 'Base Rate' },
    { range: '250-499 units', discount: '5% OFF' },
    { range: '500-999 units', discount: '11% OFF' },
    { range: '1,000-2,499 units', discount: '22% OFF' },
    { range: '2,500+ units', discount: '33% OFF' },
  ];

  // Calculate pricing
  const baseMaterial = 130 * quantity; // ₹130 per piece base
  const productionCost = 50 * quantity;
  const finishingCost = 40 * quantity;
  const subtotal = baseMaterial + productionCost + finishingCost;
  const gst = subtotal * 0.05;
  const totalAmount = subtotal + gst;
  const perPiece = totalAmount / quantity;

  const priceBreakdown = [
    { label: 'Base Material', price: baseMaterial },
    { label: 'Production Cost', price: productionCost },
    { label: 'Finishing / Technique', price: finishingCost },
    { label: 'GST (5%)', price: gst },
  ];

  const handleSizeChange = (size: string, value: number) => {
    setSizeBreakdown(prev => ({ ...prev, [size]: value }));
  };

  const totalDistributed = Object.values(sizeBreakdown).reduce((sum, val) => sum + val, 0);

  const colorName = garmentColors.find(c => c.id === selectedColor)?.id || 'White';

  return (
    <div className="space-y-5">
      {/* Commercial Quote Header */}
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-bold text-foreground">Commercial Quote</h3>
          <p className="text-sm text-muted-foreground flex items-center gap-2">
            <span className="inline-block w-4 h-4 bg-muted rounded" />
            Customize your service configuration
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-live" />
          <span className="text-sm font-medium text-live">LIVE</span>
        </div>
      </div>

      {/* Garment Style */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">GARMENT STYLE</span>
          <button className="text-sm font-medium text-primary">↗ GUIDE</button>
        </div>
        <div className="grid grid-cols-2 gap-2">
          {garmentStyles.map((style) => (
            <button
              key={style.id}
              onClick={() => setSelectedStyle(style.id)}
              className={cn(
                "p-3 rounded-xl border text-left transition-all",
                selectedStyle === style.id
                  ? "border-primary bg-sidebar-accent"
                  : "border-border hover:border-muted-foreground"
              )}
            >
              <div className="text-sm font-semibold text-foreground">{style.label}</div>
              <div className="text-xs text-muted-foreground">{style.fit}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Material / Fabric */}
      <div>
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">MATERIAL / FABRIC</span>
        <div className="relative">
          <select
            value={selectedFabric}
            onChange={(e) => setSelectedFabric(e.target.value)}
            className="w-full h-11 px-3 pr-10 bg-card border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none"
          >
            {fabricOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>
      </div>

      {/* Garment Colour */}
      <div>
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">GARMENT COLOUR</span>
        <div className="flex gap-2 mb-2">
          {garmentColors.map((gc) => (
            <button
              key={gc.id}
              onClick={() => setSelectedColor(gc.id)}
              className={cn(
                "w-10 h-10 rounded-full flex items-center justify-center transition-all",
                gc.border ? "border border-border" : "",
                selectedColor === gc.id ? "ring-2 ring-primary ring-offset-2" : ""
              )}
              style={{ backgroundColor: gc.color }}
            >
              {selectedColor === gc.id && (
                <Check className={cn(
                  "w-5 h-5",
                  gc.id === 'white' || gc.id === 'yellow' ? "text-foreground" : "text-white"
                )} />
              )}
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">Selected: {colorName.charAt(0).toUpperCase() + colorName.slice(1)}</p>
      </div>

      {/* Printing Position */}
      <div>
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">PRINTING POSITION</span>
        <div className="flex gap-2">
          {printingPositions.map((pos) => (
            <button
              key={pos.id}
              onClick={() => setSelectedPosition(pos.id)}
              className={cn(
                "flex-1 py-3 px-3 rounded-xl border text-center transition-all",
                selectedPosition === pos.id
                  ? "border-primary bg-sidebar-accent text-primary"
                  : "border-border hover:border-muted-foreground text-foreground"
              )}
            >
              <div className="text-sm font-medium">{pos.label}</div>
              {pos.price > 0 && (
                <div className="text-xs text-muted-foreground">+₹{pos.price}</div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Print Color */}
      <div>
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">PRINT COLOR</span>
        <div className="flex gap-2">
          {printColors.map((pc) => (
            <button
              key={pc.id}
              onClick={() => setSelectedPrintColor(pc.id)}
              className={cn(
                "flex-1 py-3 px-4 rounded-xl border text-center transition-all",
                selectedPrintColor === pc.id
                  ? "border-primary bg-sidebar-accent text-primary"
                  : "border-border hover:border-muted-foreground text-foreground"
              )}
            >
              <div className="text-sm font-medium">{pc.label}</div>
              {pc.price > 0 && (
                <div className="text-xs text-muted-foreground">+₹{pc.price}</div>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Add On */}
      <div>
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide block mb-2">ADD ON</span>
        <div className="relative">
          <select
            value={selectedAddOn}
            onChange={(e) => setSelectedAddOn(e.target.value)}
            className="w-full h-11 px-3 pr-10 bg-card border border-border rounded-xl text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent appearance-none"
          >
            {addOnOptions.map((option) => (
              <option key={option.value} value={option.value}>{option.label}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground pointer-events-none" />
        </div>
      </div>

      {/* Rush Delivery */}
      <button
        onClick={() => setRushDelivery(!rushDelivery)}
        className={cn(
          "w-full flex items-center justify-between p-4 rounded-xl border transition-all",
          rushDelivery
            ? "border-warning bg-badge-orange/30"
            : "border-warning/50 bg-badge-orange/10"
        )}
      >
        <div className="flex items-center gap-3">
          <div className={cn(
            "w-5 h-5 rounded border-2 flex items-center justify-center transition-colors",
            rushDelivery ? "border-warning bg-warning" : "border-warning/50"
          )}>
            {rushDelivery && <Check className="w-3 h-3 text-primary-foreground" />}
          </div>
          <span className="text-sm font-semibold text-warning">Rush Delivery (24 hrs)</span>
        </div>
        <span className="text-sm font-semibold text-warning">+25%</span>
      </button>

      {/* Quantity Discounts */}
      <div className="border border-border rounded-xl overflow-hidden">
        <div className="flex items-center gap-2 p-4 border-b border-border">
          <Zap className="w-5 h-5 text-star" />
          <span className="text-base font-semibold text-foreground">Quantity Discounts</span>
        </div>
        <div className="divide-y divide-border">
          {quantityDiscounts.map((discount, index) => (
            <div
              key={index}
              className={cn(
                "flex items-center justify-between px-4 py-3",
                index === 0 ? "bg-success/10" : ""
              )}
            >
              <span className={cn(
                "text-sm",
                index === 0 ? "text-success font-medium" : "text-muted-foreground"
              )}>
                {discount.range}
              </span>
              <span className={cn(
                "text-sm font-semibold",
                index === 0 ? "text-success" : "text-foreground"
              )}>
                {discount.discount}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Order Quantity */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-semibold text-foreground">Order Quantity</span>
          <span className="text-sm font-medium text-warning">Min Order: {product.minQuantity} pcs</span>
        </div>
        <input
          type="number"
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          min={product.minQuantity}
          className="w-full h-12 px-4 bg-card border border-border rounded-xl text-lg font-semibold text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent mb-3"
        />
        <div className="flex gap-2">
          {quantityPresets.map((preset) => (
            <button
              key={preset}
              onClick={() => setQuantity(preset)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                quantity === preset
                  ? "bg-primary text-primary-foreground"
                  : "bg-card border border-border text-foreground hover:bg-muted"
              )}
            >
              {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Size Breakdown */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-semibold text-foreground">Size Breakdown</span>
          <span className="text-sm text-muted-foreground">Distribute {quantity} items</span>
        </div>
        <div className="grid grid-cols-4 gap-2 mb-2">
          {sizeLabels.slice(0, 4).map((size) => (
            <div key={size}>
              <label className="text-xs text-muted-foreground text-center block mb-1">{size}</label>
              <input
                type="number"
                value={sizeBreakdown[size]}
                onChange={(e) => handleSizeChange(size, Number(e.target.value))}
                min={0}
                className={cn(
                  "w-full h-10 px-3 bg-card border rounded-lg text-sm text-center font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent",
                  sizeBreakdown[size] > 0 ? "border-primary bg-sidebar-accent" : "border-border"
                )}
              />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-3 gap-2">
          {sizeLabels.slice(4).map((size) => (
            <div key={size}>
              <label className="text-xs text-muted-foreground text-center block mb-1">{size}</label>
              <input
                type="number"
                value={sizeBreakdown[size]}
                onChange={(e) => handleSizeChange(size, Number(e.target.value))}
                min={0}
                className={cn(
                  "w-full h-10 px-3 bg-card border rounded-lg text-sm text-center font-medium text-foreground focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent",
                  sizeBreakdown[size] > 0 ? "border-primary bg-sidebar-accent" : "border-border"
                )}
              />
            </div>
          ))}
        </div>
        {totalDistributed !== quantity && (
          <p className="text-xs text-warning mt-2">
            Distributed: {totalDistributed} / {quantity} items
          </p>
        )}
      </div>

      {/* Price Breakdown */}
      <div className="border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <span className="text-base font-semibold text-foreground">Price Breakdown</span>
        </div>
        <div className="p-4 space-y-3">
          {priceBreakdown.map((item, index) => (
            <div key={index} className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{item.label}</span>
              <span className="font-medium text-foreground">₹{Math.round(item.price).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Total */}
      <div className="flex items-center justify-between p-4 bg-muted/50 rounded-xl">
        <div>
          <div className="text-sm text-muted-foreground">Total Amount</div>
          <span className="inline-block mt-1 px-2 py-0.5 bg-success/10 text-success text-xs font-medium rounded">
            You Save ₹0
          </span>
        </div>
        <div className="text-right">
          <div className="text-2xl font-bold text-foreground">₹{Math.round(totalAmount).toLocaleString()}</div>
          <div className="text-sm text-muted-foreground">₹{perPiece.toFixed(2)} / piece</div>
        </div>
      </div>
    </div>
  );
}
