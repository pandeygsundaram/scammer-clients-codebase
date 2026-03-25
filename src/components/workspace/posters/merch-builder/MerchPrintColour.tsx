import { useState } from "react";
import { Printer, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

interface PrintColour {
  id: string;
  name: string;
  priceAddition: number;
}

const defaultPrintColours: PrintColour[] = [
  { id: "bw", name: "Black & White", priceAddition: 0 },
  { id: "multi", name: "Multiple Colours", priceAddition: 25 },
];

export function MerchPrintColour() {
  const [enabled, setEnabled] = useState(true);
  const [printColours, setPrintColours] = useState<PrintColour[]>(defaultPrintColours);

  const addPrintColour = () => {
    setPrintColours(prev => [
      ...prev,
      { id: `print-${Date.now()}`, name: "New Print Option", priceAddition: 0 },
    ]);
  };

  const deletePrintColour = (colourId: string) => {
    setPrintColours(prev => prev.filter(c => c.id !== colourId));
  };

  const updatePrintColour = (colourId: string, field: "name" | "priceAddition", value: string | number) => {
    setPrintColours(prev =>
      prev.map(c => (c.id === colourId ? { ...c, [field]: value } : c))
    );
  };

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Printer className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">
            Print Colour
          </span>
          <Switch checked={enabled} onCheckedChange={setEnabled} />
        </div>
        <Button variant="ghost" size="sm" onClick={addPrintColour}>
          <Plus className="w-4 h-4 mr-2" />
          Add
        </Button>
      </div>

      {enabled && (
        <>
          <div className="grid grid-cols-[1fr_150px_40px] gap-4 mb-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
            <span>Colour Name</span>
            <span>Price Addition (Sell)</span>
            <span></span>
          </div>

          <div className="space-y-3">
            {printColours.map(colour => (
              <div
                key={colour.id}
                className="grid grid-cols-[1fr_150px_40px] gap-4 items-center bg-card border border-border rounded-lg p-3"
              >
                <Input
                  value={colour.name}
                  onChange={e => updatePrintColour(colour.id, "name", e.target.value)}
                  className="border-0 bg-transparent p-0 h-auto"
                />
                <Input
                  type="number"
                  value={colour.priceAddition}
                  onChange={e => updatePrintColour(colour.id, "priceAddition", Number(e.target.value))}
                />
                <Button variant="ghost" size="icon" onClick={() => deletePrintColour(colour.id)}>
                  <Trash2 className="w-4 h-4 text-muted-foreground" />
                </Button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
