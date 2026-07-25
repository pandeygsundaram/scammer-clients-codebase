"use client";

import { useEffect, useMemo, useState } from "react";
import type { DateRange } from "react-day-picker";
import { differenceInDays, format } from "date-fns";
import { CreditCard, Wallet, CheckCircle2, Loader2 } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Calendar } from "@/components/ui/calendar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { Booking, BookingResourceType } from "../../lib/utils/types";
import { CATEGORY_RESOURCE_TYPES, type BookingCategory } from "../../lib/roles";
import { USE_MOCK } from "../../lib/api/booking";
import { appendMockBooking } from "../../lib/api/mock";
import {
  checkoutService,
  loadRazorpay,
  type CheckoutPurpose,
  type CreatePaymentResult,
} from "../../lib/api/checkout";
import { resolveRazorpayKey } from "@/lib/scripts/razorPay";

const ALL_TYPES: BookingResourceType[] = [
  "cast", "crew", "location", "equipment", "vehicle", "prop", "costume", "studio", "agency", "marketing",
];

const inr = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;

type Step = "form" | "otp" | "success";
type Method = "online" | "offline";

/**
 * Reusable booking checkout dialog. Runs the confirmed BE flow:
 *   online:  create-payment(order_payment) -> verify-payment -> booking/
 *   offline: create-payment(platform_fee)  -> verify-payment -> booking/ -> booking/verify-otp/
 * Behind USE_MOCK the network + Razorpay steps are simulated so it is fully
 * clickable; the created booking is appended to the mock store.
 */
/** Optional pre-filled resource (e.g. a talent from the Talent DB). When
 *  `lock` is set, the type/name/rate fields are read-only. */
export interface BookingResourcePrefill {
  type?: BookingResourceType;
  name?: string;
  rate?: number;
  lock?: boolean;
}

export function BookingCreateDialog({
  open,
  onOpenChange,
  category,
  projectId,
  resource,
  title = "New Booking",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  category: BookingCategory;
  projectId: string;
  resource?: BookingResourcePrefill;
  title?: string;
}) {
  const qc = useQueryClient();
  const typeOptions = CATEGORY_RESOURCE_TYPES[category] ?? ALL_TYPES;
  const locked = !!resource?.lock;

  const [step, setStep] = useState<Step>("form");
  const [type, setType] = useState<BookingResourceType>(resource?.type ?? typeOptions[0]);
  const [name, setName] = useState(resource?.name ?? "");
  const [rate, setRate] = useState<number>(resource?.rate ?? 0);
  const [dateRange, setDateRange] = useState<DateRange | undefined>();
  const [method, setMethod] = useState<Method>("online");
  const [otp, setOtp] = useState("");
  const [orderId, setOrderId] = useState("");
  const [processing, setProcessing] = useState(false);

  const days = useMemo(() => {
    if (!dateRange?.from) return 0;
    if (!dateRange.to) return 1;
    return differenceInDays(dateRange.to, dateRange.from) + 1;
  }, [dateRange]);

  const base = rate * (days || 0);
  const gst = base * 0.18;
  const total = base + gst;
  const advance = total * 0.3;

  const valid = name.trim() !== "" && rate > 0 && !!dateRange?.from;

  const reset = () => {
    setStep("form");
    setType(resource?.type ?? typeOptions[0]);
    setName(resource?.name ?? "");
    setRate(resource?.rate ?? 0);
    setDateRange(undefined);
    setMethod("online");
    setOtp("");
    setOrderId("");
    setProcessing(false);
  };

  // Re-seed from the prefill each time the dialog opens (e.g. a new talent).
  useEffect(() => {
    if (open) {
      setType(resource?.type ?? typeOptions[0]);
      setName(resource?.name ?? "");
      setRate(resource?.rate ?? 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, resource?.type, resource?.name, resource?.rate]);

  const close = (o: boolean) => {
    onOpenChange(o);
    if (!o) setTimeout(reset, 200);
  };

  const iso = (d?: Date) => (d ? format(d, "yyyy-MM-dd") : "");

  // Resource-specific payload for create-payment. TODO: confirm the exact
  // `items[]` shape per media type with BE (cast_crew_items, rental items, ...).
  const buildBookingData = () => ({
    movie_id: projectId,
    payment_method: method === "online" ? "online" : "offline",
    items: [
      {
        media_type: type,
        media_name: name.trim(),
        from_date: iso(dateRange?.from),
        to_date: iso(dateRange?.to ?? dateRange?.from),
        rate,
      },
    ],
  });

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["bookings"] });
    qc.invalidateQueries({ queryKey: ["orders"] });
  };

  const finishSuccess = () => {
    if (USE_MOCK) {
      const newBooking: Omit<Booking, "id" | "created_at" | "updated_at"> = {
        project_id: projectId,
        type,
        resource_name: name.trim(),
        start_date: iso(dateRange?.from),
        end_date: iso(dateRange?.to ?? dateRange?.from),
        status: "confirmed",
        amount: base,
        payment_status: "paid",
        pay_mode: method === "online" ? "online" : "cash",
        ordered_date: dateRange?.from ? format(new Date(), "dd MMM yyyy") : undefined,
        session_time: undefined,
      };
      appendMockBooking(newBooking);
    }
    invalidate();
    setProcessing(false);
    setStep("success");
  };

  const openRazorpay = (pay: CreatePaymentResult, onPaid: (resp: Record<string, string>) => void) => {
    const key = resolveRazorpayKey(pay);
    const options = {
      key,
      amount: pay.amount,
      currency: pay.currency || "INR",
      name: "CineArtery",
      description: method === "online" ? "Booking payment" : "Booking platform fee",
      order_id: pay.razorpay_order_id,
      handler: onPaid,
      theme: { color: "#4880FF" },
    };
    const rzp = new (window as unknown as { Razorpay: new (o: unknown) => { open: () => void } }).Razorpay(options);
    rzp.open();
  };

  const afterPayment = async (transaction: string, resp: Record<string, string>) => {
    await checkoutService.verifyPayment({
      razorpay_order_id: resp.razorpay_order_id ?? "",
      razorpay_payment_id: resp.razorpay_payment_id ?? "",
      razorpay_signature: resp.razorpay_signature ?? "",
    });
    const { order } = await checkoutService.completeBooking(transaction);
    setOrderId(order);
    if (method === "online") finishSuccess();
    else {
      setProcessing(false);
      setStep("otp");
    }
  };

  const runCheckout = async () => {
    if (!valid) return;
    setProcessing(true);
    try {
      const purpose: CheckoutPurpose = method === "online" ? "order_payment" : "platform_fee";
      const pay = await checkoutService.createPayment({ purpose, booking_data: buildBookingData() });

      if (!USE_MOCK && pay.razorpay_order_id) {
        const ok = await loadRazorpay();
        if (!ok) throw new Error("Razorpay failed to load");
        openRazorpay(pay, (resp) => {
          afterPayment(pay.transaction, resp).catch((e) => {
            toast.error(e?.message || "Could not finalize booking");
            setProcessing(false);
          });
        });
        return; // Razorpay handler continues the flow
      }

      // Mock path: skip Razorpay.
      await afterPayment(pay.transaction, {});
    } catch (e) {
      toast.error((e as Error)?.message || "Checkout failed");
      setProcessing(false);
    }
  };

  const verifyOtp = async () => {
    if (otp.length !== 6) return;
    setProcessing(true);
    try {
      await checkoutService.verifyOtp(orderId, otp);
      finishSuccess();
    } catch (e) {
      toast.error((e as Error)?.message || "OTP verification failed");
      setProcessing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>Select dates, review the summary and pay to confirm.</DialogDescription>
        </DialogHeader>

        {step === "form" && (
          <div className="grid gap-6 md:grid-cols-2">
            {/* Left: resource + dates */}
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Type</Label>
                  <Select value={type} onValueChange={(v) => setType(v as BookingResourceType)} disabled={locked}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {typeOptions.map((t) => (
                        <SelectItem key={t} value={t} className="capitalize">
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="rate">Rate / day (₹)</Label>
                  <Input
                    id="rate"
                    type="number"
                    min={0}
                    value={rate || ""}
                    disabled={locked}
                    onChange={(e) => setRate(Number(e.target.value) || 0)}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="name">Name</Label>
                <Input id="name" value={name} disabled={locked} onChange={(e) => setName(e.target.value)} placeholder="e.g. ARRI Alexa Mini LF" />
              </div>
              <div className="rounded-xl border border-gray-200 p-2">
                <Calendar
                  mode="range"
                  selected={dateRange}
                  onSelect={setDateRange}
                  numberOfMonths={1}
                  className="mx-auto"
                />
              </div>
            </div>

            {/* Right: summary + payment */}
            <div className="flex flex-col rounded-xl border border-gray-200 bg-gray-50/50 p-4">
              <h3 className="mb-3 text-sm font-semibold text-[#202224]">Booking Summary</h3>
              <div className="space-y-2 text-sm">
                <Row label="Start" value={dateRange?.from ? format(dateRange.from, "MMM dd, yyyy") : "-"} />
                <Row label="End" value={dateRange?.to ? format(dateRange.to, "MMM dd, yyyy") : dateRange?.from ? format(dateRange.from, "MMM dd, yyyy") : "-"} />
                <Row label="Duration" value={days ? `${days} ${days === 1 ? "day" : "days"}` : "-"} />
                <div className="my-2 border-t border-gray-200" />
                <Row label="Base" value={inr(base)} />
                <Row label="GST (18%)" value={inr(gst)} />
                <div className="my-2 border-t border-gray-200" />
                <Row label="Total Payable" value={inr(total)} strong />
                <Row label="Advance (30%)" value={inr(advance)} muted />
              </div>

              <div className="mt-4">
                <Label className="mb-1.5 block">Payment</Label>
                <div className="grid grid-cols-2 gap-2">
                  <MethodCard active={method === "online"} onClick={() => setMethod("online")} icon={CreditCard} label="Online" sub="Pay in full" />
                  <MethodCard active={method === "offline"} onClick={() => setMethod("offline")} icon={Wallet} label="Cash" sub="Platform fee + OTP" />
                </div>
              </div>

              <Button variant="brand" className="mt-4 w-full" disabled={!valid || processing} onClick={runCheckout}>
                {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                {method === "online" ? `Pay ${inr(total)}` : "Pay platform fee"}
              </Button>
            </div>
          </div>
        )}

        {step === "otp" && (
          <div className="mx-auto max-w-sm py-4 text-center">
            <div className="mb-2 text-sm font-semibold text-orange-600">Verify Booking OTP</div>
            <p className="mb-4 text-sm text-gray-500">
              Client shares the Close OTP after service. Enter it to confirm and close the booking.
            </p>
            <Input
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="Enter 6-digit OTP"
              className="text-center tracking-[0.4em]"
            />
            <Button variant="brand" className="mt-4 w-full" disabled={otp.length !== 6 || processing} onClick={verifyOtp}>
              {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              Verify &amp; Confirm
            </Button>
          </div>
        )}

        {step === "success" && (
          <div className="flex flex-col items-center py-8 text-center">
            <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-green-50 text-green-500">
              <CheckCircle2 className="h-7 w-7" />
            </span>
            <h3 className="text-lg font-semibold text-[#202224]">Booking confirmed</h3>
            <p className="mt-1 text-sm text-gray-500">{name} has been booked{orderId ? ` (order ${orderId})` : ""}.</p>
            <Button variant="brand" className="mt-5" onClick={() => close(false)}>
              Done
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value, strong, muted }: { label: string; value: string; strong?: boolean; muted?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className={muted ? "text-gray-400" : "text-gray-500"}>{label}</span>
      <span className={strong ? "text-base font-bold text-[#202224]" : muted ? "text-gray-500" : "font-medium text-[#202224]"}>
        {value}
      </span>
    </div>
  );
}

function MethodCard({
  active,
  onClick,
  icon: Icon,
  label,
  sub,
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof CreditCard;
  label: string;
  sub: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
        active ? "border-blue-300 bg-blue-50" : "border-gray-200 hover:bg-gray-50"
      }`}
    >
      <Icon className={`h-4 w-4 ${active ? "text-blue-600" : "text-gray-400"}`} />
      <span className={`mt-1 text-sm font-medium ${active ? "text-blue-700" : "text-[#202224]"}`}>{label}</span>
      <span className="text-xs text-gray-400">{sub}</span>
    </button>
  );
}
