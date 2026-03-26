import { Printer, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export interface PrintColourItem {
  id: string;
  name: string;
  priceAddition: number;
}

interface MerchPrintColourProps {
  enabled: boolean;
  onEnabledChange: (v: boolean) => void;
  printColours: PrintColourItem[];
  onPrintColoursChange: (items: PrintColourItem[]) => void;
}

export function MerchPrintColour({ enabled, onEnabledChange, printColours, onPrintColoursChange }: MerchPrintColourProps) {
  const add = () =>
    onPrintColoursChange([...printColours, { id: `pc-${Date.now()}`, name: "New Print Option", priceAddition: 0 }]);

  const del = (id: string) => onPrintColoursChange(printColours.filter((c) => c.id !== id));

  const upd = (id: string, field: "name" | "priceAddition", value: string | number) =>
    onPrintColoursChange(printColours.map((c) => (c.id === id ? { ...c, [field]: value } : c)));

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Printer className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Print Colour</span>
          <Switch checked={enabled} onCheckedChange={onEnabledChange} />
        </div>
        <Button variant="ghost" size="sm" onClick={add}><Plus className="w-4 h-4 mr-2" /> Add</Button>
      </div>

      {enabled && (
        <>
          <div className="grid grid-cols-[1fr_150px_40px] gap-4 mb-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
            <span>Colour Name</span><span>Price Addition</span><span />
          </div>
          <div className="space-y-3">
            {printColours.map((colour) => (
              <div key={colour.id} className="grid grid-cols-[1fr_150px_40px] gap-4 items-center bg-card border border-border rounded-lg p-3">
                <Input value={colour.name} onChange={(e) => upd(colour.id, "name", e.target.value)} className="border-0 bg-transparent p-0 h-auto" />
                <Input type="number" value={colour.priceAddition} onChange={(e) => upd(colour.id, "priceAddition", Number(e.target.value))} />
                <Button variant="ghost" size="icon" onClick={() => del(colour.id)}><Trash2 className="w-4 h-4 text-muted-foreground" /></Button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}