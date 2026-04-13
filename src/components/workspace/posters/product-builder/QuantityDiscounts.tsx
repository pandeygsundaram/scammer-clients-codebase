// components/workspace/posters/product-builder/QuantityDiscounts.tsx

import { Percent, Plus, Trash2 } from "lucide-react";

interface DiscountTier {
  id: string;
  minQty: number;
  maxQty: number;
  discount: number;
}

interface QuantityDiscountsProps {
  discounts: DiscountTier[];
  onDiscountsChange: (discounts: DiscountTier[]) => void;
}

export function QuantityDiscounts({ discounts, onDiscountsChange }: QuantityDiscountsProps) {
  const addDiscount = () => {
    const newDiscount: DiscountTier = {
      id: Date.now().toString(),
      minQty: 0,
      maxQty: 0,
      discount: 0,
    };
    onDiscountsChange([...discounts, newDiscount]);
  };

  const updateDiscount = (id: string, field: keyof DiscountTier, value: number) => {
    onDiscountsChange(
      discounts.map((d) => (d.id === id ? { ...d, [field]: value } : d))
    );
  };

  const removeDiscount = (id: string) => {
    onDiscountsChange(discounts.filter((d) => d.id !== id));
  };

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="section-icon">
            <Percent className="w-5 h-5" />
          </div>
          <div>
            <h2 className="section-title">Quantity Discounts</h2>
            <p className="section-subtitle">Set volume-based pricing tiers</p>
          </div>
        </div>
        <button
          onClick={addDiscount}
          className="flex items-center gap-2 px-4 py-2 text-primary hover:bg-primary/5 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="text-sm font-medium">Add New</span>
        </button>
      </div>

      <div className="space-y-4">
        {discounts.map((discount) => (
          <div key={discount.id} className="p-4 bg-secondary/30 border border-border rounded-xl">
            <div className="grid grid-cols-3 md:grid-cols-7 gap-4 items-end">
              <div className="md:col-span-2">
                <label className="form-label">Min Qty</label>
                <input
                  type="number"
                  value={discount.minQty}
                  onChange={(e) => updateDiscount(discount.id, "minQty", parseInt(e.target.value) || 0)}
                  placeholder="0"
                  className="form-input"
                />
              </div>
              
              <div className="flex items-center justify-center pb-3">
                <span className="text-muted-foreground">–</span>
              </div>
              
              <div className="md:col-span-2">
                <label className="form-label">Max Qty</label>
                <input
                  type="number"
                  value={discount.maxQty}
                  onChange={(e) => updateDiscount(discount.id, "maxQty", parseInt(e.target.value) || 0)}
                  placeholder="0"
                  className="form-input"
                />
              </div>
              
              <div className="md:col-span-1">
                <label className="form-label">Discount (%)</label>
                <div className="flex items-center gap-2">
                  <span className="text-muted-foreground">%</span>
                  <input
                    type="number"
                    value={discount.discount}
                    onChange={(e) => updateDiscount(discount.id, "discount", parseFloat(e.target.value) || 0)}
                    placeholder="0"
                    className="form-input"
                  />
                </div>
              </div>
              
              <div className="flex justify-end">
                <button
                  onClick={() => removeDiscount(discount.id)}
                  className="p-2.5 bg-secondary hover:bg-destructive/10 text-muted-foreground hover:text-destructive rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
