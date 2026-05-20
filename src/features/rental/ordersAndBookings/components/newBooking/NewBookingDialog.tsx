"use client";

import React, { useState, useMemo } from "react";
import {
  Plus,
  CheckCircle2,
  User,
  Building2,
  Mail,
  Phone,
  Calendar as CalendarIcon,
  Clock,
  FileText,
  IndianRupee,
  CreditCard,
  Banknote,
  Search,
  Sparkles,
  CircleCheck,
  Loader2,
  X,
  UserCog,
  Package,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  BookingLineItem,
  InventoryType,
  OrderBooking,
  PaymentMethod,
} from "../../types";
import {
  CALL_SHIFTS_NEW_BOOKING,
  engineers,
  existingClients,
  inventoryCategories,
  inventoryItemsNewBooking,
  projectSuggestions,
  timeSlotsNewBooking,
} from "../../config";
import { Section1 } from "./Section1";
import { Section2 } from "./Section2";
import { Section3 } from "./Section3";
import { Section4 } from "./Section4";

function parseTo24(t: string) {
  const [time, mod] = t.split(" ");
  let [h, m] = time.split(":").map(Number);
  if (mod === "PM" && h !== 12) h += 12;
  if (mod === "AM" && h === 12) h = 0;
  return h * 60 + m;
}

function calcDuration(start: string, end: string): string {
  const s = parseTo24(start);
  let e = parseTo24(end);
  if (e < s) e += 24 * 60; // cross-midnight (e.g. Night 07PM→02AM)
  if (e === s) return "—";
  const diff = e - s;
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours} hrs`;
}

function calcDurationHours(start: string, end: string): number {
  const s = parseTo24(start);
  let e = parseTo24(end);
  if (e < s) e += 24 * 60; // cross-midnight
  if (e === s) return 0;
  return (e - s) / 60;
}

// ── Main Component ─────────────────────────────────────────

interface NewBookingDialogProps {
  onBookingCreated: (booking: OrderBooking) => void;
  bookingCount: number;
}

export function NewBookingDialog({
  onBookingCreated,
  bookingCount,
}: NewBookingDialogProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 1: Category
  const [selectedCategory, setSelectedCategory] =
    useState<InventoryType | null>(null);

  // Step 2: Items (multi-select)
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);
  const [itemSearch, setItemSearch] = useState("");

  // Step 3: Client
  const [clientMode, setClientMode] = useState<"existing" | "new">("existing");
  const [selectedClientIdx, setSelectedClientIdx] = useState<number | null>(
    null,
  );
  const [clientSearch, setClientSearch] = useState("");
  const [newClient, setNewClient] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
  });

  // Step 4: Schedule
  const [bookingDate, setBookingDate] = useState<Date | undefined>(undefined);
  const [bookingEndDate, setBookingEndDate] = useState<Date | undefined>(
    undefined,
  );
  const [isMultiDay, setIsMultiDay] = useState(false);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [projectName, setProjectName] = useState("");
  const [engineer, setEngineer] = useState("");
  const [notes, setNotes] = useState("");
  // Equipment call-sheet / operator
  const [withOperator, setWithOperator] = useState(false);
  const [operatorShift, setOperatorShift] = useState("");

  // Step 5: Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Online");
  const [customAmount, setCustomAmount] = useState("");
  const [useAutoCalc, setUseAutoCalc] = useState(true);
  const [discountPct, setDiscountPct] = useState<number | "">(0);

  // Derived data
  const selectedItems = selectedItemIds
    .map((id) => inventoryItemsNewBooking.find((i) => i.id === id)!)
    .filter(Boolean);
  const selectedItem = selectedItems[0] ?? null;
  const filteredItems = useMemo(() => {
    if (!selectedCategory) return [];
    let items = inventoryItemsNewBooking.filter(
      (i) => i.type === selectedCategory,
    );
    if (itemSearch) {
      const q = itemSearch.toLowerCase();
      items = items.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.id.toLowerCase().includes(q) ||
          i.location.toLowerCase().includes(q),
      );
    }
    return items;
  }, [selectedCategory, itemSearch]);

  const clientData =
    clientMode === "existing" && selectedClientIdx !== null
      ? existingClients[selectedClientIdx]
      : clientMode === "new"
        ? newClient
        : null;

  const multiDayCount =
    isMultiDay && bookingDate && bookingEndDate
      ? Math.ceil(
          (bookingEndDate.getTime() - bookingDate.getTime()) /
            (1000 * 60 * 60 * 24),
        ) + 1
      : 0;
  // Equipment is billed per-day (flat); all other types are billed hourly
  const isEquipment = selectedCategory === "Equipment";
  // Equipment has no time picker — duration is expressed in days only
  const duration = isEquipment
    ? isMultiDay && multiDayCount > 0
      ? `${multiDayCount} day${multiDayCount > 1 ? "s" : ""}`
      : "1 day"
    : isMultiDay
      ? multiDayCount > 0
        ? `${multiDayCount} days`
        : ""
      : startTime && endTime
        ? calcDuration(startTime, endTime)
        : "";
  const durationHours =
    startTime && endTime ? calcDurationHours(startTime, endTime) : 0;

  const totalRateNum = selectedItems.reduce((s, si) => s + si.rateNum, 0);
  const autoAmount = isEquipment
    ? totalRateNum * (isMultiDay && multiDayCount > 0 ? multiDayCount : 1)
    : isMultiDay
      ? selectedItems.length > 0 && multiDayCount > 0
        ? Math.round(
            totalRateNum *
              multiDayCount *
              (durationHours > 0 ? durationHours : 1),
          )
        : totalRateNum
      : selectedItems.length > 0 && durationHours > 0
        ? Math.round(totalRateNum * durationHours)
        : totalRateNum;

  const baseAmount = useAutoCalc
    ? autoAmount
    : parseInt(customAmount.replace(/[^0-9]/g, "")) || 0;
  const discountAmount = discountPct
    ? Math.round(baseAmount * (Number(discountPct) / 100))
    : 0;
  const finalAmount = baseAmount - discountAmount;

  // Validation per step
  const canNext = (s: number): boolean => {
    switch (s) {
      case 1:
        return !!selectedCategory;
      case 2:
        return selectedItemIds.length > 0;
      case 3:
        if (clientMode === "existing") return selectedClientIdx !== null;
        return !!(newClient.name && newClient.phone);
      case 4:
        return isEquipment
          ? !!(
              bookingDate &&
              projectName &&
              operatorShift &&
              (isMultiDay ? bookingEndDate && multiDayCount > 0 : true)
            )
          : !!(
              bookingDate &&
              startTime &&
              endTime &&
              projectName &&
              (isMultiDay
                ? bookingEndDate && multiDayCount > 0
                : durationHours > 0)
            );
      case 5:
        return finalAmount > 0;
      default:
        return true;
    }
  };

  const resetForm = () => {
    setStep(1);
    setSelectedCategory(null);
    setSelectedItemIds([]);
    setItemSearch("");
    setClientMode("existing");
    setSelectedClientIdx(null);
    setClientSearch("");
    setNewClient({ name: "", email: "", phone: "", company: "" });
    setBookingDate(undefined);
    setBookingEndDate(undefined);
    setIsMultiDay(false);
    setStartTime("");
    setEndTime("");
    setProjectName("");
    setEngineer("");
    setNotes("");
    setPaymentMethod("Online");
    setCustomAmount("");
    setUseAutoCalc(true);
    setDiscountPct(0);
    setWithOperator(false);
    setOperatorShift("");
    setIsSubmitting(false);
  };

  const handleSubmit = () => {
    if (!selectedItems.length || !clientData || !bookingDate) return;
    setIsSubmitting(true);

    setTimeout(() => {
      const dateStr = bookingDate.toISOString().split("T")[0];
      const genOTP = () => String(100000 + Math.floor(Math.random() * 900000));
      const isCash = paymentMethod === "Cash";

      // Build line items for multi-item orders
      const orderLineItems: BookingLineItem[] = selectedItems.map((si) => ({
        id: si.id,
        type: si.type,
        name: si.name,
        location: si.location,
        rate: si.rate,
        rateNum: si.rateNum,
      }));

      const newBooking: OrderBooking = {
        id: `ORD-${String(bookingCount + 1).padStart(4, "0")}`,
        clientName: clientData.name,
        clientEmail: clientData.email,
        clientPhone: clientData.phone,
        clientCompany: clientData.company,
        projectName,
        inventoryType: selectedItem!.type,
        inventoryId: selectedItem!.id,
        inventoryName: selectedItem!.name,
        inventoryLocation: selectedItem!.location,
        date: dateStr,
        endDate:
          isMultiDay && bookingEndDate
            ? bookingEndDate.toISOString().split("T")[0]
            : undefined,
        startTime,
        endTime,
        duration,
        amount: `₹${finalAmount.toLocaleString("en-IN")}`,
        amountNum: finalAmount,
        status: "Pending",
        paymentStatus: "Pending",
        paymentMethod,
        bookingOTP: isCash ? genOTP() : "",
        closeOTP: isCash ? genOTP() : "",
        bookingOTPVerified: false,
        closeOTPVerified: false,
        notes:
          notes +
          (isEquipment && operatorShift
            ? `${notes ? "\n" : ""}Call Sheet: ${CALL_SHIFTS_NEW_BOOKING.find((s) => s.id === operatorShift)?.label ?? ""} (${CALL_SHIFTS_NEW_BOOKING.find((s) => s.id === operatorShift)?.time ?? ""})${withOperator ? " — With Operator" : ""}`
            : withOperator && operatorShift
              ? `${notes ? "\n" : ""}Operator shift: ${CALL_SHIFTS_NEW_BOOKING.find((s) => s.id === operatorShift)?.label ?? ""} (${CALL_SHIFTS_NEW_BOOKING.find((s) => s.id === operatorShift)?.time ?? ""})`
              : ""),
        createdAt: new Date().toISOString().split("T")[0],
        engineer: engineer || undefined,
        source: "manual",
        callShift: isEquipment && operatorShift ? operatorShift : undefined,
        items: orderLineItems.length > 1 ? orderLineItems : undefined,
      };

      onBookingCreated(newBooking);
      setIsSubmitting(false);
      setOpen(false);
      resetForm();

      toast.success("Booking Created Successfully!", {
        description: `${newBooking.id} — ${selectedItems.map((si) => si.name).join(", ")} for ${clientData.name} ${isMultiDay && bookingEndDate ? `from ${bookingDate.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} – ${bookingEndDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} (${multiDayCount} days)` : `on ${bookingDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`}`,
      });

      if (paymentMethod === "Online") {
        setTimeout(() => {
          toast.info("Invoice auto-generating…", {
            description: `An invoice for ${newBooking.id} will appear in Financials with a payment link ready to send.`,
            duration: 4000,
          });
        }, 800);
      }
    }, 1500);
  };

  const catConf = selectedCategory
    ? inventoryCategories.find((c) => c.type === selectedCategory)
    : null;

  // ── Render Steps ───────────────────────────────────────────

  return (
    <>
      <Button
        className="h-9 text-[12px] gap-1.5 rounded-xl bg-[#007FFF] hover:bg-[#0066CC]"
        onClick={() => {
          resetForm();
          setOpen(true);
        }}
      >
        <Plus className="h-3.5 w-3.5" />
        New Booking
      </Button>

      <Dialog
        open={open}
        onOpenChange={(o) => {
          if (!o) resetForm();
          setOpen(o);
        }}
      >
        <DialogContent className="sm:max-w-[720px] p-0 rounded-2xl overflow-hidden gap-0 border-zinc-200 max-h-[92vh] flex flex-col">
          {/* ── Header ─── */}
          <div className="bg-[#007FFF]/[0.04] px-6 pt-5 pb-4 border-b border-zinc-100 shrink-0">
            <DialogHeader className="space-y-2.5">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <DialogTitle
                    className="text-[16px] text-zinc-900"
                    style={{ fontWeight: 700 }}
                  >
                    <CalendarIcon className="h-4.5 w-4.5 inline -mt-0.5 mr-2 text-[#007FFF]" />
                    New Booking
                  </DialogTitle>
                  <DialogDescription className="text-[12px] text-zinc-500">
                    Fill in all details below to create a new booking order
                  </DialogDescription>
                </div>
                <div className="bg-white border border-[#007FFF]/20 rounded-lg px-3 py-1.5 shrink-0 shadow-sm mr-10">
                  <p
                    className="text-zinc-400 uppercase tracking-wider mb-0.5 text-[10px]"
                    style={{ fontWeight: 600 }}
                  >
                    Booking No.
                  </p>
                  <p
                    className="text-[#007FFF] font-mono text-[12px]"
                    style={{ fontWeight: 700 }}
                  >{`ORD-${String(bookingCount + 1).padStart(4, "0")}`}</p>
                </div>
              </div>
            </DialogHeader>
          </div>

          {/* ── Scrollable Body ─── */}
          <div className="flex-1 overflow-y-auto min-h-0 px-6 py-5 space-y-5">
            {/* ═══ SECTION 1: CATEGORY & ITEM ═══ */}
            <Section1
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              selectedItemIds={selectedItemIds}
              setSelectedItemIds={setSelectedItemIds}
              itemSearch={itemSearch}
              setItemSearch={setItemSearch}
              filteredItems={filteredItems}
              selectedItems={selectedItems}
            />

            <Separator />

            {/* ═══ SECTION 2: CLIENT ═══ */}
            <Section2
              setClientMode={setClientMode}
              clientMode={clientMode}
              selectedClientIdx={selectedClientIdx}
              clientSearch={clientSearch}
              setSelectedClientIdx={setSelectedClientIdx}
              setClientSearch={setClientSearch}
              newClient={newClient}
              setNewClient={setNewClient}
            />

            <Separator />

            {/* ═══ SECTION 3: SCHEDULE ═══ */}
            <Section3
              isMultiDay={isMultiDay}
              setIsMultiDay={setIsMultiDay}
              setBookingEndDate={setBookingDate}
              isEquipment={isEquipment}
              bookingDate={bookingDate}
              bookingEndDate={bookingEndDate}
              setBookingDate={setBookingDate}
              operatorShift={operatorShift}
              setOperatorShift={setOperatorShift}
              setStartTime={setStartTime}
              setEndTime={setEndTime}
              withOperator={withOperator}
              setWithOperator={setWithOperator}
              notes={notes}
              setNotes={setNotes}
              startTime={startTime}
              endTime={endTime}
              parseTo24={parseTo24}
              selectedItems={selectedItems}
              multiDayCount={multiDayCount}
              totalRateNum={totalRateNum}
              durationHours={durationHours}
              duration={duration}
              autoAmount={autoAmount}
              projectName={projectName}
              setProjectName={setProjectName}
              engineer={engineer}
              setEngineer={setEngineer}
            />

            <Separator />

            {/* ═══ SECTION 4: PAYMENT ═══ */}
            <Section4
              setPaymentMethod={setPaymentMethod}
              paymentMethod={paymentMethod}
              useAutoCalc={useAutoCalc}
              setUseAutoCalc={setUseAutoCalc}
              selectedItems={selectedItems}
              isEquipment={isEquipment}
              isMultiDay={isMultiDay}
              multiDayCount={multiDayCount}
              durationHours={durationHours}
              duration={duration}
              autoAmount={autoAmount}
              selectedItem={selectedItem}
              discountPct={discountPct}
              setDiscountPct={setDiscountPct}
              discountAmount={discountAmount}
              finalAmount={finalAmount}
              customAmount={customAmount}
              setCustomAmount={setCustomAmount}
            />
          </div>

          {/* ── Footer ─── */}
          <div className="border-t border-zinc-100 bg-zinc-50/50 shrink-0">
            {/* Cart summary bar — shown when 2+ items selected */}
            {selectedItemIds.length > 1 && (
              <div className="flex items-center gap-3 px-6 py-2 bg-[#007FFF]/[0.04] border-b border-[#007FFF]/10">
                <div className="flex items-center gap-1.5 shrink-0">
                  <Package className="h-3.5 w-3.5 text-[#007FFF]" />
                  <span
                    className="text-[11px] text-[#007FFF]"
                    style={{ fontWeight: 600 }}
                  >
                    {selectedItemIds.length} items in cart
                  </span>
                </div>
                <div className="flex items-center gap-1 flex-wrap flex-1 min-w-0 overflow-hidden">
                  {selectedItems.slice(0, 3).map((si) => {
                    const sConf = inventoryCategories.find(
                      (c) => c.type === si.type,
                    )!;
                    const SIcon = sConf.icon;
                    return (
                      <span
                        key={si.id}
                        className={cn(
                          "inline-flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-md border shrink-0",
                          sConf.bg,
                          sConf.color,
                          sConf.border,
                        )}
                        style={{ fontWeight: 500 }}
                      >
                        <SIcon className="h-2.5 w-2.5" />
                        {si.name.split(" ").slice(0, 2).join(" ")}
                      </span>
                    );
                  })}
                  {selectedItems.length > 3 && (
                    <span className="text-[9px] text-zinc-400 shrink-0">
                      +{selectedItems.length - 3} more
                    </span>
                  )}
                </div>
                <span
                  className="text-[12px] text-[#007FFF] shrink-0"
                  style={{ fontWeight: 700 }}
                >
                  ₹{autoAmount.toLocaleString("en-IN")}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between px-6 py-3">
              <div className="min-w-0">
                {(() => {
                  const missing: string[] = [];
                  if (!selectedCategory || selectedItemIds.length === 0)
                    missing.push("Inventory");
                  if (
                    clientMode === "existing"
                      ? selectedClientIdx === null
                      : !(newClient.name && newClient.phone)
                  )
                    missing.push("Client");
                  const scheduleOk = isEquipment
                    ? !!bookingDate &&
                      !!projectName &&
                      (isMultiDay
                        ? !!bookingEndDate && multiDayCount > 0
                        : true)
                    : !!bookingDate &&
                      !!startTime &&
                      !!endTime &&
                      !!projectName &&
                      (isMultiDay
                        ? !!bookingEndDate && multiDayCount > 0
                        : durationHours > 0);
                  if (!scheduleOk) missing.push("Schedule");
                  if (finalAmount <= 0) missing.push("Amount");
                  return missing.length > 0 && !isSubmitting ? (
                    <p className="text-[10px] text-zinc-400 truncate">
                      Missing:{" "}
                      <span className="text-amber-600">
                        {missing.join(", ")}
                      </span>
                    </p>
                  ) : null;
                })()}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-lg text-[12px] border-zinc-200"
                  onClick={() => {
                    setOpen(false);
                    resetForm();
                  }}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  className="h-8 text-[12px] rounded-lg gap-1.5 bg-[#007FFF] hover:bg-[#0066CC]"
                  disabled={
                    isSubmitting ||
                    !(
                      canNext(1) &&
                      canNext(2) &&
                      canNext(3) &&
                      canNext(4) &&
                      canNext(5)
                    )
                  }
                  onClick={handleSubmit}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Create Booking
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
