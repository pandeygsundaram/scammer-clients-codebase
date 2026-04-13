// components/workspace/posters/product-builder/ProductFormat.tsx
import { Box, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

interface FormatItem {
  id: string;
  name: string;
  widthFt: number;
  widthIn: number;
  heightFt: number;
  heightIn: number;
}

interface ProductFormatProps {
  formats: FormatItem[];
  onFormatsChange: (formats: FormatItem[]) => void;
}

export function ProductFormat({ formats, onFormatsChange }: ProductFormatProps) {
  const calculateArea = (widthFt: number, widthIn: number, heightFt: number, heightIn: number) => {
    const totalWidthIn = widthFt * 12 + widthIn;
    const totalHeightIn = heightFt * 12 + heightIn;
    const sqIn = totalWidthIn * totalHeightIn;
    const sqFt = sqIn / 144;
    return { sqIn, sqFt: sqFt.toFixed(2) };
  };

  const addFormat = () => {
    const newFormat: FormatItem = {
      id: Date.now().toString(),
      name: "",
      widthFt: 2,
      widthIn: 0,
      heightFt: 3,
      heightIn: 0,
    };
    onFormatsChange([...formats, newFormat]);
  };

  const updateFormat = (id: string, field: keyof FormatItem, value: string | number) => {
    onFormatsChange(
      formats.map((f) => (f.id === id ? { ...f, [field]: value } : f))
    );
  };

  const removeFormat = (id: string) => {
    onFormatsChange(formats.filter((f) => f.id !== id));
  };

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="section-icon">
            <Box className="w-5 h-5" />
          </div>
          <div>
            <h2 className="section-title">Product Format</h2>
            <p className="section-subtitle">Configure available sizes and formats</p>
          </div>
        </div>
        <button
          onClick={addFormat}
          className="flex items-center gap-2 px-4 py-2 text-primary hover:bg-primary/5 rounded-lg transition-colors"
        >
          <Plus className="w-4 h-4" />
          <span className="text-sm font-medium">Add New</span>
        </button>
      </div>

      <div className="space-y-6">
        {formats.map((format) => {
          const { sqIn, sqFt } = calculateArea(
            format.widthFt,
            format.widthIn,
            format.heightFt,
            format.heightIn
          );

          return (
            <div key={format.id} className="p-5 bg-secondary/30 border border-border rounded-xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex-1 mr-4">
                  <label className="form-label">Name</label>
                  <input
                    type="text"
                    value={format.name}
                    onChange={(e) => updateFormat(format.id, "name", e.target.value)}
                    placeholder="e.g. 1 Sheet"
                    className="form-input"
                  />
                </div>
                <button
                  onClick={() => removeFormat(format.id)}
                  className="p-2.5 bg-destructive/10 text-destructive rounded-lg hover:bg-destructive/20 transition-colors mt-6"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div>
                  <label className="form-label flex items-center gap-2">
                    Width (ft)
                    <span className="text-xs text-muted-foreground font-normal">
                      {format.widthIn} in
                    </span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={format.widthFt}
                      onChange={(e) => updateFormat(format.id, "widthFt", parseFloat(e.target.value) || 0)}
                      className="form-input"
                      step="0.01"
                    />
                    <span className="px-3 py-3 bg-secondary border border-border rounded-lg text-sm text-muted-foreground">
                      ft
                    </span>
                  </div>
                </div>

                <div>
                  <label className="form-label flex items-center gap-2">
                    Height (ft)
                    <span className="text-xs text-muted-foreground font-normal">
                      {format.heightIn} in
                    </span>
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      value={format.heightFt}
                      onChange={(e) => updateFormat(format.id, "heightFt", parseFloat(e.target.value) || 0)}
                      className="form-input"
                      step="0.01"
                    />
                    <span className="px-3 py-3 bg-secondary border border-border rounded-lg text-sm text-muted-foreground">
                      ft
                    </span>
                  </div>
                </div>

                <div>
                  <label className="form-label">Total Area</label>
                  <div className="px-4 py-3 bg-card border border-border rounded-lg text-right">
                    <span className="text-sm font-semibold text-foreground">{sqIn} sq in</span>
                  </div>
                </div>

                <div className="lg:col-span-2">
                  <label className="form-label">&nbsp;</label>
                  <div className="px-4 py-3 bg-teal/10 border border-teal/20 rounded-lg text-center">
                    <span className="text-sm font-semibold text-teal">{sqFt} sqft</span>
                  </div>
                </div>
              </div>

              {/* Product Images */}
              <div className="mt-5">
                <label className="form-label">Product Images</label>
                <div className="grid grid-cols-3 gap-3">
                  {[1, 2, 3].map((img) => (
                    <div
                      key={img}
                      className="aspect-square bg-secondary/50 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-muted-foreground transition-colors"
                    >
                      <Plus className="w-5 h-5 text-muted-foreground" />
                      <span className="text-xs text-muted-foreground">IMG {img}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
