import { Layers, Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface PrintingPosition {
  id: string;
  name: string;
  price: number;
}

interface MerchPrintingPositionsProps {
  positions: PrintingPosition[];
  onPositionsChange: (positions: PrintingPosition[]) => void;
}

export function MerchPrintingPositions({ positions, onPositionsChange }: MerchPrintingPositionsProps) {
  const add = () =>
    onPositionsChange([...positions, { id: `pos-${Date.now()}`, name: "New Position", price: 0 }]);

  const del = (id: string) => onPositionsChange(positions.filter((p) => p.id !== id));

  const upd = (id: string, field: "name" | "price", value: string | number) =>
    onPositionsChange(positions.map((p) => (p.id === id ? { ...p, [field]: value } : p)));

  return (
    <div className="section-card">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <Layers className="w-5 h-5 text-muted-foreground" />
          <span className="text-sm font-medium text-muted-foreground uppercase tracking-wide">Printing Positions</span>
        </div>
        <Button variant="ghost" size="sm" onClick={add}><Plus className="w-4 h-4 mr-2" /> Add</Button>
      </div>

      <div className="grid grid-cols-[1fr_120px_40px] gap-4 mb-3 text-xs font-medium text-muted-foreground uppercase tracking-wide">
        <span>Position Name</span><span>Price (Sell)</span><span />
      </div>

      <div className="space-y-3">
        {positions.map((pos) => (
          <div key={pos.id} className="grid grid-cols-[1fr_120px_40px] gap-4 items-center bg-card border border-border rounded-lg p-3">
            <Input value={pos.name} onChange={(e) => upd(pos.id, "name", e.target.value)} className="border-0 bg-transparent p-0 h-auto" />
            <Input type="number" value={pos.price} onChange={(e) => upd(pos.id, "price", Number(e.target.value))} />
            <Button variant="ghost" size="icon" onClick={() => del(pos.id)}><Trash2 className="w-4 h-4 text-muted-foreground" /></Button>
          </div>
        ))}
      </div>
    </div>
  );
}