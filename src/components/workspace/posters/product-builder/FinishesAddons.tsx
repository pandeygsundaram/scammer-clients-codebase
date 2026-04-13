// components/workspace/posters/product-builder/FinishesAddons.tsx

import { Settings, Plus, Trash2, Info } from "lucide-react";

interface FinishItem {
  id: string;
  name: string;
  extraCost: number;
}

interface FinishesAddonsProps {
  finishes: FinishItem[];
  onFinishesChange: (finishes: FinishItem[]) => void;
}

export function FinishesAddons({ finishes, onFinishesChange }: FinishesAddonsProps) {
  const addFinish = () => {
    const newFinish: FinishItem = {
      id: Date.now().toString(),
      name: "",
      extraCost: 0,
    };
    onFinishesChange([...finishes, newFinish]);
  };

  const updateFinish = (id: string, field: keyof FinishItem, value: string | number) => {
    onFinishesChange(
      finishes.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
  };

  const removeFinish = (id: string) => {
    onFinishesChange(finishes.filter((f) => f.id !== id));
  };

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="section-icon">
            <Settings className="w-5 h-5" />
          </div>
          <div>
            <h2 className="section-title">Finishes & Add-ons</h2>
            <p className="section-subtitle">Configure additional options and costs</p>
          </div>
        </div>
        <button
          onClick={addFinish}
          className="flex items-center gap-2 px-4 py-2 text-primary hover:bg-primary/5 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="text-sm font-medium">Add New</span>
        </button>
      </div>

      {/* Info Banner */}
      <div className="flex items-start gap-3 p-4 bg-secondary/50 border border-border rounded-xl mb-5">
        <Info className="w-5 h-5 text-muted-foreground flex-shrink-0 mt-0.5" />
        <p className="text-sm text-muted-foreground">
          Define mutually exclusive options (e.g., Matte vs Gloss). The user will pick exactly <strong className="text-foreground">one</strong>.
        </p>
      </div>

      <div className="space-y-4">
        {finishes.map((finish) => (
          <div key={finish.id} className="p-4 bg-secondary/30 border border-border rounded-xl">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-7">
                <label className="form-label">Finish Name</label>
                <input
                  type="text"
                  value={finish.name}
                  onChange={(e) => updateFinish(finish.id, "name", e.target.value)}
                  placeholder="e.g. Gloss Lamination"
                  className="form-input"
                />
              </div>
              <div className="md:col-span-4">
                <label className="form-label">Extra Cost</label>
                <input
                  type="number"
                  value={finish.extraCost}
                  onChange={(e) => updateFinish(finish.id, "extraCost", parseFloat(e.target.value) || 0)}
                  placeholder="0"
                  className="form-input"
                />
              </div>
              <div className="md:col-span-1 flex justify-end">
                <button
                  onClick={() => removeFinish(finish.id)}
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
