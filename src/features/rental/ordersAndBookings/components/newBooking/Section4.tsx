import { cn } from "@/lib/utils";
import { InventoryType, PaymentMethod } from "../../types";
import { Banknote, CreditCard, IndianRupee, Sparkles } from "lucide-react";
import { Label } from "@/components/ui/label";
import { inventoryCategories } from "../../config";
import { Input } from "@/components/ui/input";

type Section4Props = {
  setPaymentMethod: (method: PaymentMethod) => void;
  paymentMethod: PaymentMethod;
  useAutoCalc: boolean;
  setUseAutoCalc: (useAutoCalc: boolean) => void;
  selectedItems: {
    type: InventoryType;
    id: string;
    name: string;
    location: string;
    rate: string;
    rateNum: number;
  }[];
  isEquipment: boolean;
  isMultiDay: boolean;
  multiDayCount: number;
  durationHours: number;
  duration: string;
  autoAmount: number;
  selectedItem: {
    type: InventoryType;
    id: string;
    name: string;
    location: string;
    rate: string;
    rateNum: number;
  };
  discountPct: number | "";
  setDiscountPct: (pct: number | "") => void;
  discountAmount: number;
  finalAmount: number;
  customAmount: string;
  setCustomAmount: (amount: string) => void;
};

export const Section4 = ({
  paymentMethod,
  setPaymentMethod,
  useAutoCalc,
  setUseAutoCalc,
  selectedItems,
  isEquipment,
  isMultiDay,
  multiDayCount,
  durationHours,
  duration,
  autoAmount,
  selectedItem,
  discountPct,
  discountAmount,
  setDiscountPct,
  customAmount,
  setCustomAmount,
  finalAmount,
}: Section4Props) => {
  return (
    <section>
      <div className="flex items-center gap-2 mb-3">
        <div className="text-zinc-900 text-[12px]" style={{ fontWeight: 700 }}>
          4.
        </div>
        <span
          className="text-[12px] text-zinc-800 uppercase tracking-wider"
          style={{ fontWeight: 600 }}
        >
          Payment
        </span>
      </div>

      <div className="space-y-2.5">
        {/* Payment Method — compact inline */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPaymentMethod("Online")}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-xl border-2 transition-all flex-1",
              paymentMethod === "Online"
                ? "border-[#007FFF] bg-blue-50/50 shadow-sm shadow-blue-100"
                : "border-zinc-200 hover:border-zinc-300",
            )}
          >
            <div
              className={cn(
                "h-7 w-7 rounded-lg flex items-center justify-center",
                paymentMethod === "Online"
                  ? "bg-[#007FFF] text-white"
                  : "bg-zinc-100 text-zinc-500",
              )}
            >
              <CreditCard className="h-3.5 w-3.5" />
            </div>
            <div>
              <p
                className={cn(
                  "text-[11px]",
                  paymentMethod === "Online"
                    ? "text-[#007FFF]"
                    : "text-zinc-700",
                )}
                style={{ fontWeight: 600 }}
              >
                Online
              </p>
              <p className="text-[9px] text-zinc-400">
                UPI / Card / Net Banking
              </p>
            </div>
          </button>
          <button
            onClick={() => setPaymentMethod("Cash")}
            className={cn(
              "flex items-center gap-2 px-3 py-2 rounded-xl border-2 transition-all flex-1",
              paymentMethod === "Cash"
                ? "border-orange-400 bg-orange-50/50 shadow-sm shadow-orange-100"
                : "border-zinc-200 hover:border-zinc-300",
            )}
          >
            <div
              className={cn(
                "h-7 w-7 rounded-lg flex items-center justify-center",
                paymentMethod === "Cash"
                  ? "bg-orange-500 text-white"
                  : "bg-zinc-100 text-zinc-500",
              )}
            >
              <Banknote className="h-3.5 w-3.5" />
            </div>
            <div>
              <p
                className={cn(
                  "text-[11px]",
                  paymentMethod === "Cash"
                    ? "text-orange-600"
                    : "text-zinc-700",
                )}
                style={{ fontWeight: 600 }}
              >
                Cash
              </p>
              <p className="text-[9px] text-zinc-400">OTP verified flow</p>
            </div>
          </button>
        </div>

        {/* Amount */}
        <div className="flex items-center justify-between">
          <Label className="text-[10px] text-zinc-400">Booking Amount</Label>
          <button
            onClick={() => setUseAutoCalc(!useAutoCalc)}
            className={cn(
              "text-[9px] px-2 py-0.5 rounded-md transition-colors",
              useAutoCalc
                ? "bg-emerald-50 text-emerald-600"
                : "bg-zinc-100 text-zinc-500",
            )}
            style={{ fontWeight: 500 }}
          >
            {useAutoCalc ? "Auto-calculated" : "Custom"}
          </button>
        </div>

        {useAutoCalc ? (
          <div className="rounded-xl border border-zinc-200/80 overflow-hidden">
            {/* Per-item breakdown for multi-item orders */}
            {selectedItems.length > 1 ? (
              <>
                <div className="divide-y divide-zinc-100">
                  {selectedItems.map((si, idx) => {
                    const sConf = inventoryCategories.find(
                      (c) => c.type === si.type,
                    )!;
                    const SIcon = sConf.icon;
                    const days = isEquipment
                      ? isMultiDay && multiDayCount > 0
                        ? multiDayCount
                        : 1
                      : 1;
                    const lineTotal = isEquipment
                      ? si.rateNum * days
                      : durationHours > 0
                        ? Math.round(si.rateNum * durationHours)
                        : si.rateNum;
                    return (
                      <div
                        key={si.id}
                        className="flex items-center gap-2.5 px-3 py-2 bg-zinc-50/60"
                      >
                        <div
                          className={cn(
                            "h-6 w-6 rounded-md flex items-center justify-center shrink-0",
                            sConf.bg,
                            sConf.color,
                          )}
                        >
                          <SIcon className="h-3 w-3" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className="text-[11px] text-zinc-800 truncate"
                            style={{ fontWeight: 500 }}
                          >
                            {si.name}
                          </p>
                          <p className="text-[10px] text-zinc-400">{si.rate}</p>
                        </div>
                        <p
                          className="text-[11px] text-zinc-700 shrink-0"
                          style={{ fontWeight: 600 }}
                        >
                          ₹{lineTotal.toLocaleString("en-IN")}
                        </p>
                      </div>
                    );
                  })}
                </div>
                <div className="flex items-center justify-between px-3 py-2 bg-[#007FFF]/[0.05] border-t border-[#007FFF]/15">
                  <span
                    className="text-[11px] text-zinc-500"
                    style={{ fontWeight: 500 }}
                  >
                    {selectedItems.length} items ×{" "}
                    {isEquipment
                      ? isMultiDay && multiDayCount > 0
                        ? `${multiDayCount} days`
                        : "1 day"
                      : duration || "—"}
                  </span>
                  <p
                    className="text-[16px] text-zinc-900"
                    style={{ fontWeight: 700 }}
                  >
                    ₹{autoAmount.toLocaleString("en-IN")}
                  </p>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-between p-2.5 bg-zinc-50">
                <div>
                  <p className="text-[#151517] text-[12px]">
                    {selectedItem?.rate || "—"}
                    {" × "}
                    {isEquipment
                      ? isMultiDay && multiDayCount > 0
                        ? `${multiDayCount} day${multiDayCount > 1 ? "s" : ""}`
                        : "1 day"
                      : isMultiDay && multiDayCount > 0
                        ? `${durationHours > 0 ? `${durationHours} hrs × ` : ""}${multiDayCount} days`
                        : duration || "—"}
                  </p>
                  <p className="mt-0.5 text-[#141414] text-[12px]">
                    {selectedItems.length > 0
                      ? selectedItem?.name
                      : "Select items"}
                  </p>
                </div>
                <p
                  className="text-[16px] text-zinc-900"
                  style={{ fontWeight: 700 }}
                >
                  ₹{autoAmount.toLocaleString("en-IN")}
                </p>
              </div>
            )}
          </div>
        ) : (
          <div className="relative">
            <IndianRupee className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
            <Input
              placeholder="Enter amount"
              className="h-8 pl-8 text-[12px] rounded-lg border-zinc-200"
              style={{ fontWeight: 600 }}
              value={customAmount}
              onChange={(e) => setCustomAmount(e.target.value)}
            />
          </div>
        )}

        {/* Discount row */}
        <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl border border-dashed border-zinc-200 bg-zinc-50/60">
          <div className="flex items-center gap-1.5 flex-1">
            <div className="h-6 w-6 rounded-lg bg-violet-100 flex items-center justify-center shrink-0">
              <span
                className="text-[10px] text-violet-600"
                style={{ fontWeight: 700 }}
              >
                %
              </span>
            </div>
            <span
              className="text-[11px] text-zinc-600"
              style={{ fontWeight: 500 }}
            >
              Discount
            </span>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative w-[72px]">
              <Input
                type="number"
                min={0}
                max={100}
                placeholder="0"
                className="h-7 pr-5 pl-2 text-[12px] rounded-lg border-zinc-200 text-right"
                style={{ fontWeight: 600 }}
                value={discountPct === "" ? "" : discountPct}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v === "") {
                    setDiscountPct("");
                    return;
                  }
                  const n = Math.min(100, Math.max(0, Number(v)));
                  setDiscountPct(n);
                }}
              />
              <span
                className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-zinc-400"
                style={{ fontWeight: 500 }}
              >
                %
              </span>
            </div>
            {discountAmount > 0 && (
              <span
                className="text-[11px] text-violet-600 shrink-0"
                style={{ fontWeight: 600 }}
              >
                −₹{discountAmount.toLocaleString("en-IN")}
              </span>
            )}
          </div>
        </div>

        {/* Final total after discount */}
        {discountAmount > 0 && (
          <div className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-[#007FFF]/[0.05] border border-[#007FFF]/20">
            <span
              className="text-[11px] text-zinc-500"
              style={{ fontWeight: 500 }}
            >
              Final Total
            </span>
            <span
              className="text-[16px] text-[#007FFF]"
              style={{ fontWeight: 700 }}
            >
              ₹{finalAmount.toLocaleString("en-IN")}
            </span>
          </div>
        )}

        {paymentMethod === "Cash" && (
          <div className="p-2.5 bg-orange-50/60 rounded-xl border border-orange-100 flex items-start gap-2">
            <Sparkles className="h-3.5 w-3.5 text-orange-500 shrink-0 mt-0.5" />
            <p className="text-[10px] text-orange-600">
              <span style={{ fontWeight: 600 }}>Cash OTP Flow:</span> Booking
              OTP + Close OTP will be generated for verification.
            </p>
          </div>
        )}

        {paymentMethod === "Online" && (
          <div className="p-2.5 bg-blue-50/60 rounded-xl border border-blue-100 flex items-start gap-2">
            <CreditCard className="h-3.5 w-3.5 text-[#007FFF] shrink-0 mt-0.5" />
            <p className="text-[10px] text-blue-600">
              <span style={{ fontWeight: 600 }}>Online Payment:</span> A payment
              link will be sent to the client via UPI/Card/Net Banking.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};
