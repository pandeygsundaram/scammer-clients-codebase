import { Plus, Trash2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export interface IDCardFormat {
  id: string;
  name: string;
  printingMultiplier: "1x" | "2x";
}

interface IDCardProductFormatProps {
  formats: IDCardFormat[];
  onFormatsChange: (formats: IDCardFormat[]) => void;
}

export function IDCardProductFormat({ formats, onFormatsChange }: IDCardProductFormatProps) {
  const add = () =>
    onFormatsChange([...formats, { id: `f-${Date.now()}`, name: "New Format", printingMultiplier: "1x" }]);

  const del = (id: string) => {
    if (formats.length > 1) onFormatsChange(formats.filter((f) => f.id !== id));
  };

  const upd = (id: string, field: keyof IDCardFormat, value: string) =>
    onFormatsChange(formats.map((f) => (f.id === id ? { ...f, [field]: value } : f)));

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="section-header mb-0">
          <div className="section-icon">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <div><h2 className="section-title">Product Format</h2><p className="section-subtitle">Configure available sizes and formats</p></div>
        </div>
        <button onClick={add} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-foreground border border-border rounded-lg hover:bg-secondary transition-colors">
          <Plus className="w-4 h-4" />Add New
        </button>
      </div>

      <div className="space-y-4">
        {formats.map((format) => (
          <div key={format.id} className="p-4 bg-secondary/30 border border-border rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <label className="form-label mb-0">Name</label>
              <button onClick={() => del(format.id)} className="p-2 text-muted-foreground hover:text-red-500 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <input type="text" value={format.name} onChange={(e) => upd(format.id, "name", e.target.value)} className="form-input mb-4" />

            <div className="flex items-center justify-between p-3 bg-card border border-border rounded-lg">
              <div className="flex items-center gap-2 text-primary">
                <Info className="w-4 h-4" />
                <span className="text-sm font-medium">Printing Cost Multiplier</span>
              </div>
              <div className="flex gap-2">
                {(["1x", "2x"] as const).map((m) => (
                  <button key={m} onClick={() => upd(format.id, "printingMultiplier", m)}
                    className={cn("px-4 py-2 rounded-lg text-sm font-medium transition-all",
                      format.printingMultiplier === m ? "bg-teal text-white" : "bg-secondary border border-border text-muted-foreground hover:text-foreground")}>
                    {m === "1x" ? "1x (Single)" : "2x (Both Sides)"}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <label className="form-label">Product Images</label>
              <div className="w-24 h-24 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center text-muted-foreground hover:border-muted-foreground cursor-pointer transition-colors">
                <svg className="w-8 h-8 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span className="text-xs">Upload</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}