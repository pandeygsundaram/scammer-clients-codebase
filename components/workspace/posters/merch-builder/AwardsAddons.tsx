import { Package, Plus, Trash2, Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface AwardsAddon { id: string; name: string; extraCost: number; }

interface AwardsAddonsProps {
  addons: AwardsAddon[];
  onAddonsChange: (addons: AwardsAddon[]) => void;
}

export function AwardsAddons({ addons, onAddonsChange }: AwardsAddonsProps) {
  const add = () => onAddonsChange([...addons, { id: `addon-${Date.now()}`, name: "New Add-on", extraCost: 0 }]);
  const del = (id: string) => onAddonsChange(addons.filter((a) => a.id !== id));
  const upd = (id: string, f: "name" | "extraCost", v: string | number) =>
    onAddonsChange(addons.map((a) => (a.id === id ? { ...a, [f]: v } : a)));

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="section-icon"><Package className="w-5 h-5" /></div>
          <div><h2 className="section-title">Add-ons</h2><p className="section-subtitle">Configure additional options</p></div>
        </div>
        <Button variant="outline" size="sm" onClick={add}><Plus className="w-4 h-4 mr-2" />Add New</Button>
      </div>
      <div className="bg-secondary/50 rounded-lg p-3 mb-4 flex items-center gap-2">
        <Info className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Define mutually exclusive options. The user picks exactly <strong>one</strong>.</span>
      </div>
      <div className="space-y-3">
        {addons.map((a) => (
          <div key={a.id} className="bg-card border border-border rounded-lg p-4">
            <div className="grid grid-cols-[1fr_120px_40px] gap-4 items-center">
              <div><label className="text-xs font-medium text-muted-foreground">Add-on Name</label><Input value={a.name} onChange={(e) => upd(a.id, "name", e.target.value)} className="mt-1" /></div>
              <div><label className="text-xs font-medium text-muted-foreground">Extra Cost</label><Input type="number" value={a.extraCost} onChange={(e) => upd(a.id, "extraCost", Number(e.target.value))} className="mt-1" /></div>
              <div className="pt-5"><Button variant="ghost" size="icon" onClick={() => del(a.id)}><Trash2 className="w-4 h-4 text-muted-foreground" /></Button></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}