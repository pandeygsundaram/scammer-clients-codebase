import { useState } from "react";
import { Plus, Trash2, Percent } from "lucide-react";

interface QuantityTier {
  id: string;
  minQty: number;
  maxQty: number;
  discount: number;
}

export function IDCardQuantityDiscounts() {
  const [tiers, setTiers] = useState<QuantityTier[]>([
    { id: "1", minQty: 50, maxQty: 50, discount: 5 },
    { id: "2", minQty: 100, maxQty: 50, discount: 10 },
    { id: "3", minQty: 500, maxQty: 50, discount: 15 },
  ]);

  const addTier = () => {
    const newTier: QuantityTier = {
      id: Date.now().toString(),
      minQty: 0,
      maxQty: 0,
      discount: 0,
    };
    setTiers([...tiers, newTier]);
  };

  const updateTier = (id: string, field: keyof QuantityTier, value: number) => {
    setTiers(tiers.map(t => 
      t.id === id ? { ...t, [field]: value } : t
    ));
  };

  const removeTier = (id: string) => {
    if (tiers.length > 1) {
      setTiers(tiers.filter(t => t.id !== id));
    }
  };

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="section-header mb-0">
          <div className="section-icon">
            <Percent className="w-5 h-5" />
          </div>
          <div>
            <h2 className="section-title">Quantity Discounts</h2>
            <p className="section-subtitle">Set volume-based pricing tiers</p>
          </div>
        </div>
        <button
          onClick={addTier}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-foreground border border-border rounded-lg hover:bg-secondary transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add New
        </button>
      </div>

      <div className="space-y-4">
        {tiers.map((tier) => (
          <div key={tier.id} className="p-4 bg-secondary/30 border border-border rounded-xl">
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="form-label">Min Qty</label>
                <input
                  type="number"
                  value={tier.minQty}
                  onChange={(e) => updateTier(tier.id, "minQty", parseInt(e.target.value) || 0)}
                  className="form-input"
                />
              </div>
              <div className="flex items-center">
                <span className="text-muted-foreground mr-2">–</span>
                <div className="flex-1">
                  <label className="form-label">Max Qty</label>
                  <input
                    type="number"
                    value={tier.maxQty}
                    onChange={(e) => updateTier(tier.id, "maxQty", parseInt(e.target.value) || 0)}
                    className="form-input"
                  />
                </div>
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="form-label">Discount (%)</label>
                  <div className="flex items-center">
                    <span className="px-3 py-2 bg-secondary border border-r-0 border-border rounded-l-lg text-sm text-muted-foreground">
                      %
                    </span>
                    <input
                      type="number"
                      value={tier.discount}
                      onChange={(e) => updateTier(tier.id, "discount", parseFloat(e.target.value) || 0)}
                      className="form-input rounded-l-none"
                    />
                  </div>
                </div>
                <button
                  onClick={() => removeTier(tier.id)}
                  className="p-3 text-muted-foreground hover:text-red-500 transition-colors"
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
