import { Settings, Plus, Trash2, Info } from "lucide-react";

export interface IDCardAddon { id: string; name: string; extraCost: number; }

interface IDCardAddonsProps {
  addons: IDCardAddon[];
  onAddonsChange: (a: IDCardAddon[]) => void;
}

export function IDCardAddons({ addons, onAddonsChange }: IDCardAddonsProps) {
  const add = () => onAddonsChange([...addons, { id: `a-${Date.now()}`, name: "New Add-on", extraCost: 0 }]);
  const del = (id: string) => onAddonsChange(addons.filter((a) => a.id !== id));
  const upd = (id: string, f: "name" | "extraCost", v: string | number) =>
    onAddonsChange(addons.map((a) => (a.id === id ? { ...a, [f]: v } : a)));

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="section-header mb-0">
          <div className="section-icon"><Settings className="w-5 h-5" /></div>
          <div><h2 className="section-title">Add-ons</h2><p className="section-subtitle">Configure additional options and costs</p></div>
        </div>
        <button onClick={add} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-foreground border border-border rounded-lg hover:bg-secondary transition-colors"><Plus className="w-4 h-4" />Add New</button>
      </div>
      <div className="p-4 bg-secondary/30 border border-border rounded-lg mb-4 flex items-center gap-2 text-muted-foreground">
        <Info className="w-4 h-4" /><span className="text-sm">Define mutually exclusive options. The user picks exactly <strong className="text-foreground">one</strong>.</span>
      </div>
      <div className="space-y-4">
        {addons.map((a) => (
          <div key={a.id} className="p-4 bg-secondary/30 border border-border rounded-xl">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="form-label">Add-on Name</label><input type="text" value={a.name} onChange={(e) => upd(a.id, "name", e.target.value)} className="form-input" /></div>
              <div className="flex items-end gap-2">
                <div className="flex-1"><label className="form-label">Extra Cost</label><input type="number" value={a.extraCost} onChange={(e) => upd(a.id, "extraCost", parseFloat(e.target.value)||0)} className="form-input" /></div>
                <button onClick={() => del(a.id)} className="p-3 text-muted-foreground hover:text-red-500 transition-colors"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}