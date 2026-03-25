import { useState } from "react";
import { Plus, Trash2, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface Format {
  id: string;
  name: string;
  printingMultiplier: "1x" | "2x";
}

export function IDCardProductFormat() {
  const [formats, setFormats] = useState<Format[]>([
    { id: "1", name: "Single Side", printingMultiplier: "1x" },
    { id: "2", name: "Both Side (Front & Back)", printingMultiplier: "2x" },
  ]);

  const addFormat = () => {
    const newFormat: Format = {
      id: Date.now().toString(),
      name: "New Format",
      printingMultiplier: "1x",
    };
    setFormats([...formats, newFormat]);
  };

  const updateFormat = (id: string, field: keyof Format, value: string) => {
    setFormats(formats.map(f => 
      f.id === id ? { ...f, [field]: value } : f
    ));
  };

  const removeFormat = (id: string) => {
    if (formats.length > 1) {
      setFormats(formats.filter(f => f.id !== id));
    }
  };

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="section-header mb-0">
          <div className="section-icon">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <div>
            <h2 className="section-title">Product Format</h2>
            <p className="section-subtitle">Configure available sizes and formats</p>
          </div>
        </div>
        <button
          onClick={addFormat}
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-foreground border border-border rounded-lg hover:bg-secondary transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add New
        </button>
      </div>

      <div className="space-y-4">
        {formats.map((format) => (
          <div key={format.id} className="p-4 bg-secondary/30 border border-border rounded-xl">
            <div className="flex items-center justify-between mb-4">
              <label className="form-label mb-0">Name</label>
              <button
                onClick={() => removeFormat(format.id)}
                className="p-2 text-muted-foreground hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
            <input
              type="text"
              value={format.name}
              onChange={(e) => updateFormat(format.id, "name", e.target.value)}
              className="form-input mb-4"
            />

            <div className="flex items-center justify-between p-3 bg-card border border-border rounded-lg">
              <div className="flex items-center gap-2 text-primary">
                <Info className="w-4 h-4" />
                <span className="text-sm font-medium">Printing Cost Multiplier</span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => updateFormat(format.id, "printingMultiplier", "1x")}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                    format.printingMultiplier === "1x"
                      ? "bg-teal text-white"
                      : "bg-secondary border border-border text-muted-foreground hover:text-foreground"
                  )}
                >
                  1x (Single)
                </button>
                <button
                  onClick={() => updateFormat(format.id, "printingMultiplier", "2x")}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium transition-all",
                    format.printingMultiplier === "2x"
                      ? "bg-teal text-white"
                      : "bg-secondary border border-border text-muted-foreground hover:text-foreground"
                  )}
                >
                  2x (Both Sides)
                </button>
              </div>
            </div>

            <div className="mt-4">
              <label className="form-label">Product Images</label>
              <div className="w-24 h-24 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center text-muted-foreground hover:border-muted-foreground hover:text-foreground cursor-pointer transition-colors">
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
