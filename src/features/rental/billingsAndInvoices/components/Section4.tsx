"us eclient";

import { CreditCard, Layers, Receipt } from "lucide-react";
import { SectionLabel } from "./SectionLabel";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Textarea } from "@/components/ui/textarea";
import { Dispatch, SetStateAction } from "react";
import { InvoiceStatus, PaymentMethod } from "../types";
import { formatFullCurrency } from "../utils";

type Section4Props = {
  taxRate: string;
  setTaxRate: Dispatch<SetStateAction<string>>;
  setDiscountPercent: Dispatch<SetStateAction<string>>;
  discountPercent: string;
  setInvoiceStatus: Dispatch<SetStateAction<InvoiceStatus>>;
  paymentMethod: PaymentMethod;
  setPaymentMethod: (paymentMethod: PaymentMethod) => void;
  setInitialStatus: Dispatch<SetStateAction<"Pending" | "Draft">>;
  initialStatus: "Pending" | "Draft";
  setPaymentMode: Dispatch<SetStateAction<"instalment" | "full">>;
  setCustomInstalmentAmounts: Dispatch<SetStateAction<number[]>>;
  setCustomInstalmentDates: Dispatch<SetStateAction<string[]>>;
  paymentMode: "instalment" | "full";
  setInstalmentCount: Dispatch<SetStateAction<2 | 3>>;
  instalmentCount: 2 | 3;
  computedInstalments: {
    label: string;
    amount: number;
    dueDate: string;
    status: "Unpaid";
  }[];
  customInstalmentAmounts: number[];
  customInstalmentDates: string[];
  setNotes: React.Dispatch<React.SetStateAction<string>>;
  notes: string;
  grandTotal: number;
  instalmentMismatch: boolean;
  instalmentAmountSum: number;
};

export const Section4 = ({
  taxRate,
  setTaxRate,
  setDiscountPercent,
  discountPercent,
  paymentMethod,
  setPaymentMethod,
  initialStatus,
  setInitialStatus,
  setPaymentMode,
  paymentMode,
  setCustomInstalmentAmounts,
  setCustomInstalmentDates,
  setInstalmentCount,
  instalmentCount,
  computedInstalments,
  customInstalmentAmounts,
  customInstalmentDates,
  setNotes,
  notes,
  grandTotal,
  instalmentAmountSum,
  instalmentMismatch,
}: Section4Props) => {
  return (
    <section>
      <SectionLabel icon={Receipt} label="Tax, Discount & Payment" number={4} />

      <div className="grid grid-cols-3 gap-2.5 mb-3">
        <div className="space-y-1">
          <Label className="text-[10px] text-zinc-400">Tax Rate (GST)</Label>
          <Select value={taxRate} onValueChange={setTaxRate}>
            <SelectTrigger className="h-8 rounded-lg text-[12px] border-zinc-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-lg z-[300]">
              <SelectItem value="0" className="text-[12px]">
                No Tax (0%)
              </SelectItem>
              <SelectItem value="5" className="text-[12px]">
                GST 5%
              </SelectItem>
              <SelectItem value="12" className="text-[12px]">
                GST 12%
              </SelectItem>
              <SelectItem value="18" className="text-[12px]">
                GST 18%
              </SelectItem>
              <SelectItem value="28" className="text-[12px]">
                GST 28%
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] text-zinc-400">Discount (%)</Label>
          <Select value={discountPercent} onValueChange={setDiscountPercent}>
            <SelectTrigger className="h-8 rounded-lg text-[12px] border-zinc-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-lg z-[300]">
              <SelectItem value="0" className="text-[12px]">
                No Discount
              </SelectItem>
              <SelectItem value="5" className="text-[12px]">
                5% Off
              </SelectItem>
              <SelectItem value="10" className="text-[12px]">
                10% Off
              </SelectItem>
              <SelectItem value="15" className="text-[12px]">
                15% Off
              </SelectItem>
              <SelectItem value="20" className="text-[12px]">
                20% Off
              </SelectItem>
              <SelectItem value="25" className="text-[12px]">
                25% Off
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-[10px] text-zinc-400">Payment Method</Label>
          <Select value={paymentMethod} onValueChange={setPaymentMethod}>
            <SelectTrigger className="h-8 rounded-lg text-[12px] border-zinc-200">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="rounded-lg z-[300]">
              <SelectItem value="bank" className="text-[12px]">
                Bank Transfer
              </SelectItem>
              <SelectItem value="upi" className="text-[12px]">
                UPI
              </SelectItem>
              <SelectItem value="cash" className="text-[12px]">
                Cash
              </SelectItem>
              <SelectItem value="cheque" className="text-[12px]">
                Cheque
              </SelectItem>
              <SelectItem value="card" className="text-[12px]">
                Credit/Debit Card
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="space-y-1 mb-3">
        <Label className="text-[10px] text-zinc-400">Status</Label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInitialStatus("Draft")}
            className={cn(
              "flex-1 h-8 rounded-lg border text-[11px] transition-all",
              initialStatus === "Draft"
                ? "border-zinc-400 bg-zinc-100 text-zinc-700 ring-1 ring-zinc-300"
                : "border-zinc-200 text-zinc-400 hover:border-zinc-300",
            )}
            style={{ fontWeight: 500 }}
          >
            Draft
          </button>
          <button
            type="button"
            onClick={() => setInitialStatus("Pending")}
            className={cn(
              "flex-1 h-8 rounded-lg border text-[11px] transition-all",
              initialStatus === "Pending"
                ? "border-amber-400 bg-amber-50 text-amber-700 ring-1 ring-amber-200"
                : "border-zinc-200 text-zinc-400 hover:border-zinc-300",
            )}
            style={{ fontWeight: 500 }}
          >
            Pending
          </button>
        </div>
      </div>

      {/* ── Payment Mode: Full vs Instalments ────── */}
      <div className="space-y-1 mb-3">
        <Label className="text-[10px] text-zinc-400">Payment Mode</Label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setPaymentMode("full");
              setCustomInstalmentAmounts([]);
              setCustomInstalmentDates([]);
            }}
            className={cn(
              "flex-1 h-8 rounded-lg border text-[11px] transition-all flex items-center justify-center gap-1.5",
              paymentMode === "full"
                ? "border-[#007FFF] bg-[#007FFF]/[0.06] text-[#007FFF] ring-1 ring-[#007FFF]/20"
                : "border-zinc-200 text-zinc-400 hover:border-zinc-300",
            )}
            style={{ fontWeight: 500 }}
          >
            <CreditCard className="h-3 w-3" />
            Full Payment
          </button>
          <button
            type="button"
            onClick={() => setPaymentMode("instalment")}
            className={cn(
              "flex-1 h-8 rounded-lg border text-[11px] transition-all flex items-center justify-center gap-1.5",
              paymentMode === "instalment"
                ? "border-[#007FFF] bg-[#007FFF]/[0.06] text-[#007FFF] ring-1 ring-[#007FFF]/20"
                : "border-zinc-200 text-zinc-400 hover:border-zinc-300",
            )}
            style={{ fontWeight: 500 }}
          >
            <Layers className="h-3 w-3" />
            Instalments
          </button>
        </div>
      </div>

      {/* ── Instalment Schedule ─────────────────── */}
      {paymentMode === "instalment" && (
        <div className="mb-3 rounded-lg border border-[#007FFF]/20 bg-[#007FFF]/[0.02] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between px-3 py-2 border-b border-[#007FFF]/10 bg-[#007FFF]/[0.04]">
            <div className="flex items-center gap-1.5">
              <Layers className="h-3 w-3 text-[#007FFF]" />
              <span
                className="text-[10px] text-[#007FFF] uppercase tracking-wider"
                style={{ fontWeight: 600 }}
              >
                Instalment Schedule
              </span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setInstalmentCount(2);
                  setCustomInstalmentAmounts([]);
                  setCustomInstalmentDates([]);
                }}
                className={cn(
                  "h-6 px-2 rounded-md text-[10px] border transition-all",
                  instalmentCount === 2
                    ? "border-[#007FFF] bg-[#007FFF] text-white"
                    : "border-zinc-200 text-zinc-500 hover:border-zinc-300",
                )}
                style={{ fontWeight: 500 }}
              >
                2 Parts
              </button>
              <button
                type="button"
                onClick={() => {
                  setInstalmentCount(3);
                  setCustomInstalmentAmounts([]);
                  setCustomInstalmentDates([]);
                }}
                className={cn(
                  "h-6 px-2 rounded-md text-[10px] border transition-all",
                  instalmentCount === 3
                    ? "border-[#007FFF] bg-[#007FFF] text-white"
                    : "border-zinc-200 text-zinc-500 hover:border-zinc-300",
                )}
                style={{ fontWeight: 500 }}
              >
                3 Parts
              </button>
            </div>
          </div>

          {/* Instalment rows */}
          <div className="divide-y divide-zinc-100">
            {computedInstalments.map((inst, i) => (
              <div
                key={i}
                className="px-3 py-2.5 grid grid-cols-[auto_1fr_1fr] gap-3 items-center"
              >
                {/* Label badge */}
                <div className="flex items-center gap-2">
                  <div
                    className="h-5 w-5 rounded-md bg-[#007FFF]/10 text-[#007FFF] flex items-center justify-center text-[9px]"
                    style={{ fontWeight: 700 }}
                  >
                    {i + 1}
                  </div>
                  <span
                    className="text-[11px] text-zinc-700 whitespace-nowrap"
                    style={{ fontWeight: 500 }}
                  >
                    {inst.label}
                  </span>
                </div>
                {/* Amount */}
                <div className="space-y-0.5">
                  <p
                    className="text-[9px] text-zinc-400 uppercase tracking-wider"
                    style={{ fontWeight: 600 }}
                  >
                    Amount (&#8377;)
                  </p>
                  <input
                    type="number"
                    min={0}
                    value={customInstalmentAmounts[i] ?? inst.amount}
                    onChange={(e) => {
                      const val = parseFloat(e.target.value) || 0;
                      setCustomInstalmentAmounts((prev) => {
                        const next = [...prev];
                        while (next.length < instalmentCount) next.push(0);
                        next[i] = val;
                        return next;
                      });
                    }}
                    className="w-full h-7 px-2 text-[11px] text-zinc-800 rounded-md border border-zinc-200 hover:border-zinc-300 focus:border-[#007FFF]/40 focus:ring-1 focus:ring-[#007FFF]/20 outline-none bg-white transition-colors"
                  />
                </div>
                {/* Due date */}
                <div className="space-y-0.5">
                  <p
                    className="text-[9px] text-zinc-400 uppercase tracking-wider"
                    style={{ fontWeight: 600 }}
                  >
                    Due Date
                  </p>
                  <input
                    type="date"
                    value={customInstalmentDates[i] || inst.dueDate}
                    onChange={(e) => {
                      setCustomInstalmentDates((prev) => {
                        const next = [...prev];
                        while (next.length < instalmentCount) next.push("");
                        next[i] = e.target.value;
                        return next;
                      });
                    }}
                    className="w-full h-7 px-2 text-[11px] text-zinc-700 rounded-md border border-zinc-200 hover:border-zinc-300 focus:border-[#007FFF]/40 focus:ring-1 focus:ring-[#007FFF]/20 outline-none bg-white transition-colors"
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Mismatch warning / summary */}
          <div className="px-3 py-2 border-t border-zinc-100 bg-white/60">
            {instalmentMismatch ? (
              <p
                className="text-[10px] text-amber-600"
                style={{ fontWeight: 500 }}
              >
                &#9888; Instalment total (
                {formatFullCurrency(instalmentAmountSum)}) does not match Grand
                Total ({formatFullCurrency(grandTotal)}). Adjust amounts to
                match.
              </p>
            ) : grandTotal > 0 ? (
              <p className="text-[10px] text-zinc-500">
                <span className="text-[#007FFF]" style={{ fontWeight: 600 }}>
                  {formatFullCurrency(grandTotal)}
                </span>{" "}
                split into{" "}
                <span style={{ fontWeight: 600 }}>{instalmentCount}</span>{" "}
                instalments &#8212; GST applied on full invoice as per Indian
                billing standards.
              </p>
            ) : (
              <p className="text-[10px] text-zinc-400 italic">
                Add line items to see the instalment breakdown.
              </p>
            )}
          </div>
        </div>
      )}

      <div className="space-y-1">
        <Label className="text-[10px] text-zinc-400">
          Notes / Payment Terms (optional)
        </Label>
        <Textarea
          placeholder="e.g., Payment due within 15 days. Late fee of 2% per month applicable."
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="min-h-[56px] rounded-lg text-[11px] border-zinc-200 resize-none"
        />
      </div>
    </section>
  );
};
