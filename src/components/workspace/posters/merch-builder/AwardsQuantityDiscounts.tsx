import { useState } from "react";
import { Percent, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DiscountTier {
  id: string;
  minQty: number;
  maxQty: number;
  discount: number;
}

const defaultDiscounts: DiscountTier[] = [
  { id: "1", minQty: 50, maxQty: 50, discount: 5 },
  { id: "2", minQty: 100, maxQty: 50, discount: 10 },
  { id: "3", minQty: 500, maxQty: 50, discount: 15 },
];

export function AwardsQuantityDiscounts() {
  const [discounts, setDiscounts] = useState<DiscountTier[]>(defaultDiscounts);

  const addDiscount = () => {
    const newDiscount: DiscountTier = {
      id: Date.now().toString(),
      minQty: 0,
      maxQty: 0,
      discount: 0,
    };
    setDiscounts([...discounts, newDiscount]);
  };

  const updateDiscount = (id: string, field: keyof DiscountTier, value: number) => {
    setDiscounts(
      discounts.map((d) => (d.id === id ? { ...d, [field]: value } : d))
    );
  };

  const removeDiscount = (id: string) => {
    setDiscounts(discounts.filter((d) => d.id !== id));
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
        <Button variant="outline" size="sm" onClick={addDiscount}>
          <Plus className="w-4 h-4 mr-2" />
          Add New
        </Button>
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
