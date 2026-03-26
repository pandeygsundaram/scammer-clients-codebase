import { Package, Plus, Trash2, Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface MerchAddon {
  id: string;
  name: string;
  extraCost: number;
}

interface MerchAddonsProps {
  addons: MerchAddon[];
  onAddonsChange: (addons: MerchAddon[]) => void;
}

export function MerchAddons({ addons, onAddonsChange }: MerchAddonsProps) {
  const add = () =>
    onAddonsChange([...addons, { id: `addon-${Date.now()}`, name: "New Add-on", extraCost: 0 }]);

  const del = (id: string) => onAddonsChange(addons.filter((a) => a.id !== id));

  const upd = (id: string, field: "name" | "extraCost", value: string | number) =>
    onAddonsChange(addons.map((a) => (a.id === id ? { ...a, [field]: value } : a)));

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="section-icon"><Package className="w-5 h-5" /></div>
          <div>
            <h2 className="section-title">Add-ons</h2>
            <p className="section-subtitle">Configure additional options and costs</p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={add}><Plus className="w-4 h-4 mr-2" /> Add New</Button>
      </div>

      <div className="bg-secondary/50 rounded-lg p-3 mb-4 flex items-center gap-2">
        <Info className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">
          Define mutually exclusive options. The user will pick exactly <strong>one</strong>.
        </span>
      </div>

      <div className="space-y-3">
        {addons.map((addon) => (
          <div key={addon.id} className="bg-card border border-border rounded-lg p-4">
            <div className="grid grid-cols-[1fr_120px_40px] gap-4 items-center">
              <div>
                <label className="text-xs font-medium text-muted-foreground">Add-on Name</label>
                <Input value={addon.name} onChange={(e) => upd(addon.id, "name", e.target.value)} className="mt-1" />
              </div>
              <div>
                <label className="text-xs font-medium text-muted-foreground">Extra Cost</label>
                <Input type="number" value={addon.extraCost} onChange={(e) => upd(addon.id, "extraCost", Number(e.target.value))} className="mt-1" />
              </div>
              <div className="pt-5">
                <Button variant="ghost" size="icon" onClick={() => del(addon.id)}><Trash2 className="w-4 h-4 text-muted-foreground" /></Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}