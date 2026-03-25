import { useState } from "react";
import { Plus, Trash2, Settings, Info } from "lucide-react";

interface Addon {
  id: string;
  name: string;
  extraCost: number;
}

export function IDCardAddons() {
  const [addons, setAddons] = useState<Addon[]>([
    { id: "1", name: "ID Card Holder", extraCost: 10 },
    { id: "2", name: "Lanyard", extraCost: 20 },
    { id: "3", name: "Plastic Holder + Lanyard", extraCost: 30 },
    { id: "4", name: "Premium ID Card Holder", extraCost: 40 },
  ]);

  const addAddon = () => {
    const newAddon: Addon = {
      id: Date.now().toString(),
      name: "New Add-on",
      extraCost: 0,
    };
    setAddons([...addons, newAddon]);
  };

  const updateAddon = (id: string, field: keyof Addon, value: string | number) => {
    setAddons(addons.map(a => 
      a.id === id ? { ...a, [field]: value } : a
    ));
  };

  const removeAddon = (id: string) => {
    if (addons.length > 1) {
      setAddons(addons.filter(a => a.id !== id));
    }
  };

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="section-header mb-0">
          <div className="section-icon">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 className="section-title">Add-ons</h2>
            <p className="section-subtitle">Configure additional options and costs</p>
          </div>
        </div>
        <button
          onClick={addAddon}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-foreground border border-border rounded-lg hover:bg-secondary transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add New
        </button>
      </div>

      <div className="p-4 bg-secondary/30 border border-border rounded-lg mb-4 flex items-center gap-2 text-muted-foreground">
        <Info className="w-4 h-4" />
        <span className="text-sm">Define mutually exclusive options (e.g., Matte vs Gloss). The user will pick exactly <strong className="text-foreground">one</strong>.</span>
      </div>

      <div className="space-y-4">
        {addons.map((addon) => (
          <div key={addon.id} className="p-4 bg-secondary/30 border border-border rounded-xl">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="form-label">Add-on Name</label>
                <input
                  type="text"
                  value={addon.name}
                  onChange={(e) => updateAddon(addon.id, "name", e.target.value)}
                  className="form-input"
                />
              </div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <label className="form-label">Extra Cost</label>
                  <input
                    type="number"
                    value={addon.extraCost}
                    onChange={(e) => updateAddon(addon.id, "extraCost", parseFloat(e.target.value) || 0)}
                    className="form-input"
                  />
                </div>
                <button
                  onClick={() => removeAddon(addon.id)}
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
