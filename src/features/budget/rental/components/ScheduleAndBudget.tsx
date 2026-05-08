import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CalendarDays } from "lucide-react";

export const ScheduleAndBudget = () => {
  return (
    <>
      <div className="space-y-1 pt-1">
        <h4 className="text-[10px] tracking-widest text-zinc-400 uppercase flex items-center gap-1.5 font-semibold">
          <CalendarDays className="h-3 w-3" /> Schedule &amp; Budget
        </h4>
        <div className="h-px bg-zinc-100" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <Label htmlFor="cq-start" className="text-xs">
            Preferred Start Date
          </Label>
          <Input id="cq-start" type="date" className="h-8 text-sm" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="cq-delivery" className="text-xs">
            Expected Delivery
          </Label>
          <Input id="cq-delivery" type="date" className="h-8 text-sm" />
        </div>
        <div className="space-y-1">
          <Label htmlFor="cq-urgency" className="text-xs">
            Urgency
          </Label>
          <select
            id="cq-urgency"
            className="flex h-8 w-full rounded-md border border-zinc-200 bg-transparent px-2.5 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950"
            defaultValue="standard"
          >
            <option value="standard">Standard</option>
            <option value="priority">Priority (+15%)</option>
            <option value="rush">Rush / Urgent (+30%)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <Label htmlFor="cq-budget" className="text-xs">
            Budget Range (₹)
          </Label>
          <select
            id="cq-budget"
            className="flex h-8 w-full rounded-md border border-zinc-200 bg-transparent px-2.5 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950"
            defaultValue=""
          >
            <option value="" disabled>
              Select range…
            </option>
            <option value="under_5l">Under ₹5 Lakhs</option>
            <option value="5l_15l">₹5 – 15 Lakhs</option>
            <option value="15l_50l">₹15 – 50 Lakhs</option>
            <option value="50l_1cr">₹50 Lakhs – 1 Crore</option>
            <option value="1cr_5cr">₹1 – 5 Crores</option>
            <option value="above_5cr">Above ₹5 Crores</option>
            <option value="flexible">Flexible / Open</option>
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="cq-shifts" className="text-xs">
            Estimated Days / Shifts
          </Label>
          <Input
            id="cq-shifts"
            type="number"
            placeholder="e.g. 10"
            min={1}
            className="h-8 text-sm"
          />
        </div>
      </div>
    </>
  );
};
