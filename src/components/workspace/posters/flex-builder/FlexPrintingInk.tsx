import { Printer, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

interface PrintType {
  id: string;
  name: string;
  pricePerSqft: number;
}

interface FlexPrintingInkProps {
  enabled: boolean;
  onEnabledChange: (enabled: boolean) => void;
  printTypes: PrintType[];
  onPrintTypesChange: (printTypes: PrintType[]) => void;
}

export function FlexPrintingInk({
  enabled,
  onEnabledChange,
  printTypes,
  onPrintTypesChange,
}: FlexPrintingInkProps) {
  const addPrintType = () => {
    const newPrintType: PrintType = {
      id: Date.now().toString(),
      name: "New Print Type",
      pricePerSqft: 10,
    };
    onPrintTypesChange([...printTypes, newPrintType]);
  };

  const updatePrintType = (id: string, field: keyof PrintType, value: string | number) => {
    onPrintTypesChange(
      printTypes.map((p) =>
        p.id === id ? { ...p, [field]: value } : p
      )
    );
  };

  const removePrintType = (id: string) => {
    onPrintTypesChange(printTypes.filter((p) => p.id !== id));
  };

  return (
    <div className="section-card">
      <div className="section-header">
        <div className="section-icon">
          <Printer className="w-5 h-5" />
        </div>
        <div className="flex items-center gap-3">
          <h2 className="section-title">PRINTING / INK</h2>
          <Switch checked={enabled} onCheckedChange={onEnabledChange} />
        </div>
        <div className="flex-1" />
        <Button variant="outline" size="sm" onClick={addPrintType} className="gap-2">
          <Plus className="w-4 h-4" />
          Add
        </Button>
      </div>

      {enabled && (
        <div className="space-y-4">
          {/* Header */}
          <div className="grid grid-cols-2 gap-4">
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              PRINT TYPE
            </div>
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              PRICE / SQFT (SELL)
            </div>
          </div>

          {/* Print Types */}
          {printTypes.map((printType) => (
            <div key={printType.id} className="grid grid-cols-2 gap-4 items-center">
              <Input
                value={printType.name}
                onChange={(e) => updatePrintType(printType.id, "name", e.target.value)}
                className="bg-card"
              />
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  value={printType.pricePerSqft}
                  onChange={(e) =>
                    updatePrintType(printType.id, "pricePerSqft", parseFloat(e.target.value) || 0)
                  }
                  className="bg-card"
                />
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removePrintType(printType.id)}
                  className="text-muted-foreground hover:text-destructive flex-shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
