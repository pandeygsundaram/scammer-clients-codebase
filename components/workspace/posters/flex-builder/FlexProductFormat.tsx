import { Box, Plus, Trash2, ImageIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface FlexFormat {
  id: string;
  name: string;
  width: number;
  height: number;
}

interface FlexProductFormatProps {
  formats: FlexFormat[];
  onFormatsChange: (formats: FlexFormat[]) => void;
}

export function FlexProductFormat({ formats, onFormatsChange }: FlexProductFormatProps) {
  const addFormat = () => {
    const newFormat: FlexFormat = {
      id: Date.now().toString(),
      name: "New Format",
      width: 10,
      height: 5,
    };
    onFormatsChange([...formats, newFormat]);
  };

  const updateFormat = (id: string, field: keyof FlexFormat, value: string | number) => {
    onFormatsChange(
      formats.map((f) =>
        f.id === id ? { ...f, [field]: value } : f
      )
    );
  };

  const removeFormat = (id: string) => {
    onFormatsChange(formats.filter((f) => f.id !== id));
  };

  const calculateArea = (width: number, height: number) => {
    const sqIn = width * height * 144; // Convert to sq inches
    const sqFt = width * height;
    return { sqIn, sqFt };
  };

  return (
    <div className="section-card">
      <div className="section-header">
        <div className="section-icon">
          <Box className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h2 className="section-title">Product Format</h2>
          <p className="section-subtitle">Configure available sizes and formats</p>
        </div>
        <Button variant="outline" size="sm" onClick={addFormat} className="gap-2">
          <Plus className="w-4 h-4" />
          Add New
        </Button>
      </div>

      <div className="space-y-6">
        {formats.map((format) => {
          const { sqIn, sqFt } = calculateArea(format.width, format.height);
          
          return (
            <div key={format.id} className="p-4 bg-muted/30 rounded-xl border border-border space-y-4">
              {/* Name Row */}
              <div>
                <label className="form-label">Name</label>
                <div className="flex items-center gap-3">
                  <Input
                    value={format.name}
                    onChange={(e) => updateFormat(format.id, "name", e.target.value)}
                    className="flex-1"
                  />
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeFormat(format.id)}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Dimensions Row */}
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="form-label">Width</label>
                  <Input
                    type="number"
                    value={format.width}
                    onChange={(e) => updateFormat(format.id, "width", parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <label className="form-label">Height</label>
                  <Input
                    type="number"
                    value={format.height}
                    onChange={(e) => updateFormat(format.id, "height", parseFloat(e.target.value) || 0)}
                  />
                </div>
                <div>
                  <label className="form-label flex items-center justify-between">
                    <span>Total Area</span>
                    <span className="font-semibold text-foreground">{sqIn.toLocaleString()} sq in</span>
                  </label>
                  <div className="h-10 px-3 bg-muted rounded-lg border border-border flex items-center justify-center">
                    <span className="text-sm font-medium text-foreground">{sqFt.toFixed(2)} sqft</span>
                  </div>
                </div>
              </div>

              {/* Product Images */}
              <div>
                <label className="form-label">Product Images</label>
                <div className="w-24 h-24 border-2 border-dashed border-border rounded-lg flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-muted-foreground transition-colors bg-card">
                  <ImageIcon className="w-6 h-6 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Upload</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
