import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Plus,
  Trash2,
  CheckCircle2,
  Calendar as CalendarIcon,
  Sparkles,
  Loader2,
  Search,
  Receipt,
  ChevronDown,
  X,
  CreditCard,
  Layers,
  Link2,
  ExternalLink,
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
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { BookingSummary } from "@/store/useCrossView";
import { InvoiceItem, NewInvoiceData, NewInvoiceDialogProps } from "../types";
import { clients, serviceTemplates } from "../config";
import { SectionLabel } from "./SectionLabel";
import { Section1 } from "./Section1";
import { Section2 } from "./Section2";
import { Section3 } from "./Section3";

// ── Helpers ───────────────────────────────────────────────

function formatFullCurrency(v: number) {
  return `\u20B9${v.toLocaleString("en-IN")}`;
}
function todayStr() {
  return new Date().toISOString().split("T")[0];
}
function addDays(dateStr: string, days: number) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}
function formatDate(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function NewInvoiceDialog({
  open,
  onOpenChange,
  onInvoiceCreated,
  existingInvoiceCount,
  prefillData,
  onPrefillConsumed,
  availableBookings = [],
  existingBookingLinks = {},
}: NewInvoiceDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [linkedBookingId, setLinkedBookingId] = useState<string | null>(null);

  // Booking link picker state
  const [bookingPickerOpen, setBookingPickerOpen] = useState(false);
  const [bookingSearch, setBookingSearch] = useState("");

  // Client
  const [clientSearch, setClientSearch] = useState("");
  const [selectedClient, setSelectedClient] = useState<
    (typeof clients)[0] | null
  >(null);
  const [customClient, setCustomClient] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    gstin: "",
    street: "",
    city: "",
    state: "",
    pinCode: "",
  });
  const [useCustomClient, setUseCustomClient] = useState(false);
  const [clientDropdownOpen, setClientDropdownOpen] = useState(false);

  // Items
  const [items, setItems] = useState<InvoiceItem[]>([
    { id: "item-1", description: "", qty: 1, unit: "unit", rate: 0, total: 0 },
  ]);
  const [showTemplates, setShowTemplates] = useState(false);

  // Details
  const [projectName, setProjectName] = useState("");
  const [poNumber, setPoNumber] = useState("");
  const [issueDate, setIssueDate] = useState(todayStr());
  const [dueDateDays, setDueDateDays] = useState("15");
  const [taxRate, setTaxRate] = useState("18");
  const [discountPercent, setDiscountPercent] = useState("0");
  const [paymentMethod, setPaymentMethod] = useState("bank");
  const [initialStatus, setInitialStatus] = useState<"Draft" | "Pending">(
    "Pending",
  );
  const [notes, setNotes] = useState("");

  // Instalment payment
  const [paymentMode, setPaymentMode] = useState<"full" | "instalment">("full");
  const [instalmentCount, setInstalmentCount] = useState<2 | 3>(2);
  const [customInstalmentAmounts, setCustomInstalmentAmounts] = useState<
    number[]
  >([]);
  const [customInstalmentDates, setCustomInstalmentDates] = useState<string[]>(
    [],
  );

  // ── Prefill from booking ────────────────────────────
  useEffect(() => {
    if (prefillData && open) {
      // Find matching client
      const matchedClient = clients.find(
        (c) =>
          c.email === prefillData.clientEmail ||
          c.name === prefillData.clientName,
      );
      if (matchedClient) {
        setSelectedClient(matchedClient);
        setUseCustomClient(false);
      } else {
        setUseCustomClient(true);
        setCustomClient({
          name: prefillData.clientName,
          company: prefillData.clientCompany,
          email: prefillData.clientEmail,
          phone: prefillData.clientPhone,
          gstin: "",
          street: "",
          city: "",
          state: "",
          pinCode: "",
        });
      }
      setProjectName(prefillData.projectName);
      setIssueDate(todayStr());
      setLinkedBookingId(prefillData.bookingId);
      // Pre-fill line item from booking
      setItems([
        {
          id: `item-prefill-${Date.now()}`,
          description: `${prefillData.inventoryName} — ${prefillData.duration}`,
          qty: 1,
          unit: "fixed",
          rate: prefillData.amount,
          total: prefillData.amount,
        },
      ]);
      onPrefillConsumed?.();
    }
  }, [prefillData, open]);

  // ── Computed ──────────────────────────────────────────

  const dueDate = addDays(issueDate, parseInt(dueDateDays) || 15);
  const subtotal = items.reduce((s, it) => s + it.total, 0);
  const discountAmount = Math.round(
    (subtotal * (parseFloat(discountPercent) || 0)) / 100,
  );
  const taxableAmount = subtotal - discountAmount;
  const taxAmount = Math.round(
    (taxableAmount * (parseFloat(taxRate) || 0)) / 100,
  );
  const grandTotal = taxableAmount + taxAmount;

  // ── Instalment schedule (computed) ────────────────────
  const instalmentLabels = [
    "1st Instalment",
    "2nd Instalment",
    "3rd Instalment",
  ];
  const computedInstalments = useMemo(() => {
    if (paymentMode === "full" || grandTotal <= 0) return [];
    const count = instalmentCount;
    const dueDays = parseInt(dueDateDays) || 15;
    return Array.from({ length: count }, (_, i) => {
      // Default: equal split; last instalment absorbs rounding
      const equalAmt = Math.floor(grandTotal / count);
      const defaultAmt =
        i < count - 1 ? equalAmt : grandTotal - equalAmt * (count - 1);
      const amt = customInstalmentAmounts[i] ?? defaultAmt;
      // Stagger due dates: 1st at issue+dueDays, 2nd at +2×dueDays, etc.
      const defaultDate = addDays(issueDate, dueDays * (i + 1));
      const date = customInstalmentDates[i] || defaultDate;
      return {
        label: instalmentLabels[i],
        amount: amt,
        dueDate: date,
        status: "Unpaid" as const,
      };
    });
  }, [
    paymentMode,
    grandTotal,
    instalmentCount,
    customInstalmentAmounts,
    customInstalmentDates,
    issueDate,
    dueDateDays,
  ]);

  // Check if custom amounts add up correctly
  const instalmentAmountSum = computedInstalments.reduce(
    (s, inst) => s + inst.amount,
    0,
  );
  const instalmentMismatch =
    paymentMode === "instalment" &&
    grandTotal > 0 &&
    instalmentAmountSum !== grandTotal;

  // Bookings available for linking (exclude already-linked ones)
  const linkableBookings = useMemo(() => {
    return availableBookings.filter(
      (b) => !existingBookingLinks[b.id] && b.status !== "Cancelled",
    );
  }, [availableBookings, existingBookingLinks]);

  const filteredBookings = useMemo(() => {
    if (!bookingSearch) return linkableBookings;
    const q = bookingSearch.toLowerCase();
    return linkableBookings.filter(
      (b) =>
        b.id.toLowerCase().includes(q) ||
        b.clientName.toLowerCase().includes(q) ||
        b.clientCompany.toLowerCase().includes(q) ||
        b.projectName.toLowerCase().includes(q) ||
        b.inventoryName.toLowerCase().includes(q),
    );
  }, [bookingSearch, linkableBookings]);

  // When a booking is selected from the picker, auto-fill fields
  const handleLinkBooking = (booking: BookingSummary) => {
    setLinkedBookingId(booking.id);
    setBookingPickerOpen(false);
    setBookingSearch("");
    // Auto-fill client
    const matchedClient = clients.find(
      (c) => c.email === booking.clientEmail || c.name === booking.clientName,
    );
    if (matchedClient) {
      setSelectedClient(matchedClient);
      setUseCustomClient(false);
    } else {
      setUseCustomClient(true);
      setCustomClient({
        name: booking.clientName,
        company: booking.clientCompany,
        email: booking.clientEmail,
        phone: booking.clientPhone,
        gstin: "",
        street: "",
        city: "",
        state: "",
        pinCode: "",
      });
    }
    // Auto-fill project
    setProjectName(booking.projectName);
    // Auto-fill line item
    setItems([
      {
        id: `item-link-${Date.now()}`,
        description: `${booking.inventoryName} — ${booking.duration}`,
        qty: 1,
        unit: "fixed",
        rate: booking.amount,
        total: booking.amount,
      },
    ]);
    toast.info(`Linked to ${booking.id}`, {
      description: `Auto-filled from ${booking.clientName} — ${booking.inventoryName}`,
    });
  };

  const handleUnlinkBooking = () => {
    setLinkedBookingId(null);
  };

  const activeClient = useCustomClient ? customClient : selectedClient;
  const invoiceNo = `INV-2026${String(existingInvoiceCount + 1).padStart(4, "0")}`;

  // ── Validation ───────────────────────────────────────

  const clientValid = useCustomClient
    ? customClient.name.trim() !== "" && customClient.email.trim() !== ""
    : selectedClient !== null;
  const itemsValid =
    items.length > 0 &&
    items.every(
      (it) => it.description.trim() !== "" && it.qty > 0 && it.rate > 0,
    );
  const detailsValid = projectName.trim() !== "" && issueDate !== "";
  const canSubmit = clientValid && itemsValid && detailsValid;

  // ── Item Management ───────────────────────────────────

  // ── Reset ─────────────────────────────────────────────

  const resetForm = () => {
    setIsSubmitting(false);
    setClientSearch("");
    setSelectedClient(null);
    setCustomClient({
      name: "",
      company: "",
      email: "",
      phone: "",
      gstin: "",
      street: "",
      city: "",
      state: "",
      pinCode: "",
    });
    setUseCustomClient(false);
    setClientDropdownOpen(false);
    setItems([
      {
        id: "item-1",
        description: "",
        qty: 1,
        unit: "unit",
        rate: 0,
        total: 0,
      },
    ]);
    setShowTemplates(false);
    setProjectName("");
    setPoNumber("");
    setIssueDate(todayStr());
    setDueDateDays("15");
    setTaxRate("18");
    setDiscountPercent("0");
    setPaymentMethod("bank");
    setInitialStatus("Pending");
    setNotes("");
    setPaymentMode("full");
    setInstalmentCount(2);
    setCustomInstalmentAmounts([]);
    setCustomInstalmentDates([]);
    setLinkedBookingId(null);
    setBookingPickerOpen(false);
    setBookingSearch("");
  };

  // ── Submit ─────────────────────���──────────────────────

  const handleSubmit = () => {
    if (!activeClient || !canSubmit) return;
    setIsSubmitting(true);

    setTimeout(() => {
      const newInvoice: NewInvoiceData = {
        id: `inv-new-${Date.now()}`,
        invoiceNo,
        clientName: activeClient.name,
        clientCompany: activeClient.company,
        clientEmail: activeClient.email,
        clientPhone: activeClient.phone || "",
        clientGstin: activeClient.gstin || "",
        clientAddress:
          [
            activeClient.street,
            activeClient.city,
            activeClient.state,
            activeClient.pinCode,
          ]
            .filter(Boolean)
            .join(", ") || "",
        projectName,
        issueDate,
        dueDate,
        amount: grandTotal,
        paidAmount: 0,
        taxAmount,
        status: initialStatus,
        items: items.map((it) => ({
          description: it.description,
          qty: it.qty,
          rate: it.rate,
          total: it.total,
        })),
        notes,
        paymentMode,
        instalments:
          paymentMode === "instalment" ? computedInstalments : undefined,
        linkedBookingId,
      };

      onInvoiceCreated(newInvoice);
      setIsSubmitting(false);
      resetForm();
      onOpenChange(false);

      toast.success(`Invoice ${invoiceNo} created!`, {
        description: `${formatFullCurrency(grandTotal)} \u2022 ${activeClient.name} \u2022 ${activeClient.company}`,
      });
    }, 1200);
  };

  // ── Validation hints ──────────────────────────────────

  const missingFields: string[] = [];
  if (!clientValid) missingFields.push("Client");
  if (!itemsValid) missingFields.push("Line items");
  if (!detailsValid) missingFields.push("Project");

  // ── Render ────────────────────────────────────────────

  return (
    <Dialog
      open={open}
      onOpenChange={(v) => {
        if (!v) resetForm();
        onOpenChange(v);
      }}
    >
      <DialogContent className="max-w-[720px] rounded-xl p-0 gap-0 overflow-hidden max-h-[92vh] flex flex-col">
        {/* ── Header ─────────────────────────────────────── */}
        <div className="bg-[#007FFF]/[0.04] px-6 pt-5 pb-4 border-b border-zinc-100 shrink-0">
          <DialogHeader className="space-y-2.5">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <DialogTitle
                  className="text-[16px] text-zinc-900"
                  style={{ fontWeight: 700 }}
                >
                  <Receipt className="h-4.5 w-4.5 inline -mt-0.5 mr-2 text-[#007FFF]" />
                  New Invoice
                </DialogTitle>
                <DialogDescription className="text-[12px] text-zinc-500">
                  {linkedBookingId ? (
                    <>
                      Generating invoice from booking{" "}
                      <span
                        className="font-mono text-[#007FFF]"
                        style={{ fontWeight: 600 }}
                      >
                        {linkedBookingId}
                      </span>
                    </>
                  ) : (
                    "Fill in client, line items, and details — then create your invoice."
                  )}
                </DialogDescription>
              </div>
              <div className="bg-white border border-[#007FFF]/20 rounded-lg px-3 py-1.5 shrink-0 shadow-sm mr-10">
                <p
                  className="text-zinc-400 uppercase tracking-wider mb-0.5 text-[10px]"
                  style={{ fontWeight: 600 }}
                >
                  Invoice No.
                </p>
                <p
                  className="text-[#007FFF] font-mono text-[12px]"
                  style={{ fontWeight: 700 }}
                >
                  {invoiceNo}
                </p>
              </div>
            </div>
          </DialogHeader>
        </div>

        {/* ── Scrollable Body ────────────────────────────── */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto min-h-0 px-6 py-5 space-y-6"
        >
          {/* ═══ LINK TO BOOKING (optional) ═══════════════ */}
          {linkableBookings.length > 0 && (
            <section className="relative">
              <div className="flex items-center gap-2 mb-2">
                <Link2 className="h-3.5 w-3.5 text-violet-500" />
                <span
                  className="text-[13px] text-zinc-800 uppercase tracking-wider"
                  style={{ fontWeight: 600 }}
                >
                  Link to Booking
                </span>
                <span className="text-[11px] text-zinc-400">(optional)</span>
              </div>

              {linkedBookingId ? (
                /* ── Selected booking badge ─── */
                (() => {
                  const linked = availableBookings.find(
                    (b) => b.id === linkedBookingId,
                  );
                  return (
                    <div className="flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50/60 px-3 py-2">
                      <div
                        className="h-6 w-6 rounded-md bg-violet-500 text-white flex items-center justify-center text-[9px] shrink-0"
                        style={{ fontWeight: 700 }}
                      >
                        <Link2 className="h-3 w-3" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p
                          className="text-[13px] text-violet-800 truncate"
                          style={{ fontWeight: 600 }}
                        >
                          <span className="font-mono">{linkedBookingId}</span>
                          {linked && (
                            <span
                              className="text-zinc-500 ml-1.5"
                              style={{ fontWeight: 400 }}
                            >
                              — {linked.clientName}
                            </span>
                          )}
                        </p>
                        {linked && (
                          <p className="text-[11px] text-zinc-500 truncate">
                            {linked.inventoryName} • {linked.duration} • ₹
                            {linked.amount.toLocaleString("en-IN")}
                          </p>
                        )}
                      </div>
                      {!prefillData && (
                        <button
                          type="button"
                          onClick={handleUnlinkBooking}
                          className="text-violet-400 hover:text-violet-600 transition-colors shrink-0"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  );
                })()
              ) : (
                /* ── Booking picker ─── */
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setBookingPickerOpen(!bookingPickerOpen)}
                    className={cn(
                      "w-full flex items-center gap-2 h-9 px-3 rounded-lg border transition-colors text-left",
                      bookingPickerOpen
                        ? "border-violet-300 ring-1 ring-violet-200 bg-violet-50/30"
                        : "border-zinc-200 hover:border-zinc-300 bg-white",
                    )}
                  >
                    <Search className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                    <span className="text-[13px] text-zinc-400 flex-1">
                      Search bookings to link...
                    </span>
                    <ChevronDown
                      className={cn(
                        "h-3.5 w-3.5 text-zinc-400 shrink-0 transition-transform",
                        bookingPickerOpen && "rotate-180",
                      )}
                    />
                  </button>

                  {bookingPickerOpen && (
                    <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-50 bg-white rounded-lg border border-zinc-200 shadow-lg overflow-hidden">
                      <div className="p-2 border-b border-zinc-100">
                        <div className="relative">
                          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-400" />
                          <input
                            type="text"
                            placeholder="Search by ID, client, project, inventory..."
                            value={bookingSearch}
                            onChange={(e) => setBookingSearch(e.target.value)}
                            className="w-full h-7 pl-7 pr-2 text-[12px] rounded-md border border-zinc-200 outline-none focus:border-violet-400 focus:ring-1 focus:ring-violet-200"
                            autoFocus
                          />
                        </div>
                      </div>
                      <div className="max-h-[200px] overflow-y-auto p-1">
                        {filteredBookings.map((booking) => (
                          <button
                            key={booking.id}
                            type="button"
                            onClick={() => handleLinkBooking(booking)}
                            className="w-full text-left rounded-md px-2.5 py-2 flex items-center gap-2.5 transition-colors hover:bg-violet-50"
                          >
                            <div
                              className="h-6 w-6 rounded-md bg-zinc-100 text-zinc-500 flex items-center justify-center text-[9px] shrink-0"
                              style={{ fontWeight: 600 }}
                            >
                              <ExternalLink className="h-2.5 w-2.5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className="text-[12px] font-mono text-zinc-900"
                                  style={{ fontWeight: 600 }}
                                >
                                  {booking.id}
                                </span>
                                <span
                                  className={cn(
                                    "text-[10px] px-1.5 py-0.5 rounded-full",
                                    booking.status === "Confirmed"
                                      ? "bg-emerald-100 text-emerald-700"
                                      : booking.status === "Pending"
                                        ? "bg-amber-100 text-amber-700"
                                        : booking.status === "Completed"
                                          ? "bg-blue-100 text-blue-700"
                                          : "bg-zinc-100 text-zinc-600",
                                  )}
                                  style={{ fontWeight: 500 }}
                                >
                                  {booking.status}
                                </span>
                              </div>
                              <p className="text-[11px] text-zinc-500 truncate">
                                {booking.clientName} — {booking.inventoryName} •
                                ₹{booking.amount.toLocaleString("en-IN")}
                              </p>
                            </div>
                          </button>
                        ))}
                        {filteredBookings.length === 0 && (
                          <p className="text-center text-[12px] text-zinc-400 py-4">
                            {bookingSearch
                              ? "No matching bookings found"
                              : "No linkable bookings available"}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          {linkableBookings.length > 0 && <Separator />}

          {/* ═══ SECTION 1: CLIENT ══════════════════════ */}
          <Section1
            clientSearch={clientSearch}
            setClientSearch={setClientSearch}
            setUseCustomClient={setUseCustomClient}
            useCustomClient={useCustomClient}
            setSelectedClient={setSelectedClient}
            selectedClient={selectedClient}
            setClientDropdownOpen={setClientDropdownOpen}
            clientDropdownOpen={clientDropdownOpen}
            customClient={customClient}
            setCustomClient={setCustomClient}
          />

          <Separator />

          {/* ═══ SECTION 2: PROJECT & DATES ══════════════ */}

          <Section2
            projectName={projectName}
            setProjectName={setProjectName}
            issueDate={issueDate}
            formatDate={formatDate}
            setIssueDate={setIssueDate}
            poNumber={poNumber}
            setPoNumber={setPoNumber}
            setDueDateDays={setDueDateDays}
            dueDateDays={dueDateDays}
            dueDate={dueDate}
          />

          <Separator />

          {/* ═══ SECTION 3: LINE ITEMS ═══════════════════ */}

          <Section3
            items={items}
            setItems={setItems}
            setShowTemplates={setShowTemplates}
            showTemplates={showTemplates}
          />

          <Separator />

          {/* ═══ SECTION 4: TAX, DISCOUNT & PAYMENT ══════════ */}
        </div>

        {/* ── Sticky Footer with Totals & Actions ────────── */}
        <div className="shrink-0 border-t border-zinc-200 bg-white">
          {/* Totals bar */}
          <div
            className={cn(
              "px-6 py-3 bg-zinc-50/80 border-b border-zinc-100 grid grid-cols-4 gap-3",
            )}
          >
            <div>
              <p
                className="text-[9px] text-zinc-400 uppercase tracking-wider"
                style={{ fontWeight: 600 }}
              >
                Subtotal
              </p>
              <p
                className="text-[13px] text-zinc-700 mt-0.5"
                style={{ fontWeight: 600 }}
              >
                {formatFullCurrency(subtotal)}
              </p>
            </div>
            <div>
              <p
                className="text-[9px] text-green-600 uppercase tracking-wider"
                style={{ fontWeight: 600 }}
              >
                Discount ({discountPercent}%)
              </p>
              <p
                className="text-[13px] text-green-600 mt-0.5"
                style={{ fontWeight: 500 }}
              >
                {discountAmount > 0
                  ? `-${formatFullCurrency(discountAmount)}`
                  : formatFullCurrency(0)}
              </p>
            </div>
            <div>
              <p
                className="text-[9px] text-zinc-400 uppercase tracking-wider"
                style={{ fontWeight: 600 }}
              >
                GST ({taxRate}%)
              </p>
              <p
                className="text-[13px] text-zinc-500 mt-0.5"
                style={{ fontWeight: 500 }}
              >
                {formatFullCurrency(taxAmount)}
              </p>
            </div>
            <div>
              <p
                className="text-[9px] text-[#007FFF] uppercase tracking-wider"
                style={{ fontWeight: 600 }}
              >
                Grand Total
              </p>
              <p
                className="text-[16px] text-[#007FFF] mt-0.5"
                style={{ fontWeight: 700 }}
              >
                {formatFullCurrency(grandTotal)}
              </p>
            </div>
          </div>

          {/* Instalment summary in footer */}
          {paymentMode === "instalment" &&
            computedInstalments.length > 0 &&
            grandTotal > 0 && (
              <div className="px-6 py-2 bg-[#007FFF]/[0.03] border-b border-zinc-100 flex items-center gap-3">
                <Layers className="h-3 w-3 text-[#007FFF] shrink-0" />
                <div className="flex items-center gap-2 flex-1 overflow-x-auto">
                  {computedInstalments.map((inst, i) => (
                    <div key={i} className="flex items-center gap-1.5 shrink-0">
                      <div
                        className="h-4 w-4 rounded bg-[#007FFF]/10 text-[#007FFF] flex items-center justify-center text-[8px]"
                        style={{ fontWeight: 700 }}
                      >
                        {i + 1}
                      </div>
                      <span
                        className="text-[10px] text-zinc-700"
                        style={{ fontWeight: 500 }}
                      >
                        {formatFullCurrency(inst.amount)}
                      </span>
                      <span className="text-[9px] text-zinc-400">
                        due {formatDate(inst.dueDate)}
                      </span>
                      {i < computedInstalments.length - 1 && (
                        <span className="text-zinc-300 mx-0.5">|</span>
                      )}
                    </div>
                  ))}
                </div>
                {instalmentMismatch && (
                  <span
                    className="text-[9px] text-amber-600 shrink-0"
                    style={{ fontWeight: 600 }}
                  >
                    &#9888; Mismatch
                  </span>
                )}
              </div>
            )}

          {/* Action buttons */}
          <div className="flex items-center justify-between px-6 py-3">
            <div className="min-w-0">
              {missingFields.length > 0 && !isSubmitting && (
                <p className="text-[10px] text-zinc-400 truncate">
                  Missing:{" "}
                  <span className="text-amber-600">
                    {missingFields.join(", ")}
                  </span>
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 rounded-lg text-[12px] border-zinc-200"
                onClick={() => {
                  resetForm();
                  onOpenChange(false);
                }}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="button"
                size="sm"
                className="h-8 rounded-lg text-[12px] gap-1.5 bg-[#007FFF] hover:bg-[#006FEF]"
                onClick={handleSubmit}
                disabled={!canSubmit || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" /> Creating...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" /> Create Invoice
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
