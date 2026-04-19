import { Percent, Plus, Trash2 } from "lucide-react";

export interface IDCardDiscount { id: string; minQty: number; maxQty: number; discount: number; }

interface IDCardQuantityDiscountsProps {
  discounts: IDCardDiscount[];
  onDiscountsChange: (d: IDCardDiscount[]) => void;
}

export function IDCardQuantityDiscounts({ discounts, onDiscountsChange }: IDCardQuantityDiscountsProps) {
  const add = () => onDiscountsChange([...discounts, { id: `d-${Date.now()}`, minQty: 0, maxQty: 0, discount: 0 }]);
  const del = (id: string) => onDiscountsChange(discounts.filter((d) => d.id !== id));
  const upd = (id: string, f: keyof IDCardDiscount, v: number) =>
    onDiscountsChange(discounts.map((d) => (d.id === id ? { ...d, [f]: v } : d)));

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="section-header mb-0">
          <div className="section-icon"><Percent className="w-5 h-5" /></div>
          <div><h2 className="section-title">Quantity Discounts</h2><p className="section-subtitle">Set volume-based pricing tiers</p></div>
        </div>
        <button onClick={add} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-foreground border border-border rounded-lg hover:bg-secondary transition-colors"><Plus className="w-4 h-4" />Add New</button>
      </div>
      <div className="space-y-4">
        {discounts.map((d) => (
          <div key={d.id} className="p-4 bg-secondary/30 border border-border rounded-xl">
            <div className="grid grid-cols-3 gap-4">
              <div><label className="form-label">Min Qty</label><input type="number" value={d.minQty} onChange={(e) => upd(d.id, "minQty", parseInt(e.target.value)||0)} className="form-input" /></div>
              <div className="flex items-center"><span className="text-muted-foreground mr-2">–</span><div className="flex-1"><label className="form-label">Max Qty</label><input type="number" value={d.maxQty} onChange={(e) => upd(d.id, "maxQty", parseInt(e.target.value)||0)} className="form-input" /></div></div>
              <div className="flex items-end gap-2"><div className="flex-1"><label className="form-label">Discount (%)</label><div className="flex items-center"><span className="px-3 py-2 bg-secondary border border-r-0 border-border rounded-l-lg text-sm text-muted-foreground">%</span><input type="number" value={d.discount} onChange={(e) => upd(d.id, "discount", parseFloat(e.target.value)||0)} className="form-input rounded-l-none" /></div></div><button onClick={() => del(d.id)} className="p-3 text-muted-foreground hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}