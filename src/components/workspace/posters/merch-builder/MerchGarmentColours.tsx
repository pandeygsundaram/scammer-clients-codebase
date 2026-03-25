import { useState } from "react";
import { Palette, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

interface GarmentColour {
  id: string;
  name: string;
  hexCode: string;
}

const defaultColours: GarmentColour[] = [
  { id: "white", name: "White", hexCode: "#FFFFFF" },
  { id: "black", name: "Black", hexCode: "#000000" },
  { id: "navy", name: "Navy Blue", hexCode: "#1E3A8A" },
  { id: "royal", name: "Royal Blue", hexCode: "#2563EB" },
  { id: "red", name: "Red", hexCode: "#DC2626" },
  { id: "grey", name: "Grey", hexCode: "#9CA3AF" },
  { id: "yellow", name: "Yellow", hexCode: "#FACC15" },
];

export function MerchGarmentColours() {
  const [colours, setColours] = useState<GarmentColour[]>(defaultColours);

  const addColour = () => {
    setColours(prev => [
      ...prev,
      { id: `colour-${Date.now()}`, name: "New Colour", hexCode: "#CCCCCC" },
    ]);
  };

  const deleteColour = (colourId: string) => {
    setColours(prev => prev.filter(c => c.id !== colourId));
  };

  const updateColour = (colourId: string, field: "name" | "hexCode", value: string) => {
    setColours(prev =>
      prev.map(c => (c.id === colourId ? { ...c, [field]: value } : c))
    );
  };

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-pink-400"></div>
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            Garment Colours
          </span>
        </div>
        <Button variant="ghost" size="sm" onClick={addColour}>
          <Plus className="w-4 h-4 mr-2" />
          Add
        </Button>
      </div>

      <div className="grid grid-cols-[1fr_60px_120px_40px] gap-4 mb-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
        <span>Colour Name</span>
        <span></span>
        <span>Hex Code</span>
        <span></span>
      </div>

      <div className="space-y-3">
        {colours.map(colour => (
          <div
            key={colour.id}
            className="grid grid-cols-[1fr_60px_120px_40px] gap-4 items-center bg-card border border-border rounded-lg p-3"
          >
            <Input
              value={colour.name}
              onChange={e => updateColour(colour.id, "name", e.target.value)}
              className="border-0 bg-transparent p-0 h-auto"
            />
            <div
              className="w-10 h-10 rounded-lg border border-border"
              style={{ backgroundColor: colour.hexCode }}
            />
            <Input
              value={colour.hexCode}
              onChange={e => updateColour(colour.id, "hexCode", e.target.value)}
              className="font-mono text-sm"
            />
            <Button variant="ghost" size="icon" onClick={() => deleteColour(colour.id)}>
              <Trash2 className="w-4 h-4 text-muted-foreground" />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
