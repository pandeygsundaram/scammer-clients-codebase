import { useState } from "react";
import { OrderBooking } from "../types";
import {
  CalendarClock,
  CheckCircle2,
  CircleCheck,
  ClipboardCheck,
  Copy,
  CreditCard,
  Eye,
  Landmark,
  Link2,
  Loader2,
  Mail,
  MessageCircle,
  Pencil,
  QrCode,
  Send,
  Smartphone,
  Timer,
} from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";

type RequestStep = "compose" | "review" | "sending" | "sent";
type PaymentMethodOption = "upi" | "card" | "netbanking";

export function PaymentGatewayModal({
  open,
  onOpenChange,
  booking,
  onPaymentComplete,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  booking: OrderBooking | null;
  onPaymentComplete: (id: string) => void;
}) {
  const [step, setStep] = useState<RequestStep>("compose");
  const [progress, setProgress] = useState(0);
  const [allowedMethods, setAllowedMethods] = useState<PaymentMethodOption[]>([
    "upi",
    "card",
    "netbanking",
  ]);
  const [dueDate, setDueDate] = useState("");
  const [noteToClient, setNoteToClient] = useState("");
  const [sendVia, setSendVia] = useState<"whatsapp" | "email" | "sms">(
    "whatsapp",
  );
  const [linkCopied, setLinkCopied] = useState(false);
  const [generatedLink, setGeneratedLink] = useState("");
  const [requestId, setRequestId] = useState("");

  const resetState = () => {
    setStep("compose");
    setProgress(0);
    setAllowedMethods(["upi", "card", "netbanking"]);
    setDueDate("");
    setNoteToClient("");
    setSendVia("whatsapp");
    setLinkCopied(false);
    setGeneratedLink("");
    setRequestId("");
  };

  const handleClose = (open: boolean) => {
    if (!open) resetState();
    onOpenChange(open);
  };

  const toggleMethod = (method: PaymentMethodOption) => {
    setAllowedMethods((prev) =>
      prev.includes(method)
        ? prev.filter((m) => m !== method)
        : [...prev, method],
    );
  };

  const handleSendRequest = () => {
    if (!booking) return;
    setStep("sending");
    setProgress(0);

    const reqId = "PR-" + Date.now().toString(36).toUpperCase().slice(-8);
    const link = `https://pay.cineartery.in/${reqId.toLowerCase()}`;
    setRequestId(reqId);
    setGeneratedLink(link);

    const steps = [15, 30, 50, 70, 85, 95, 100];
    let i = 0;
    const interval = setInterval(() => {
      if (i < steps.length) {
        setProgress(steps[i]);
        i++;
      } else {
        clearInterval(interval);
        setStep("sent");
        onPaymentComplete(booking.id);
      }
    }, 350);
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(generatedLink).catch(() => {});
    setLinkCopied(true);
    setTimeout(() => setLinkCopied(false), 2000);
  };

  const canSend = allowedMethods.length > 0;

  const methodOptions: {
    key: PaymentMethodOption;
    label: string;
    icon: typeof QrCode;
    desc: string;
  }[] = [
    {
      key: "upi",
      label: "UPI",
      icon: QrCode,
      desc: "GPay, PhonePe, Paytm",
    },
    {
      key: "card",
      label: "Card",
      icon: CreditCard,
      desc: "Credit / Debit",
    },
    {
      key: "netbanking",
      label: "Net Banking",
      icon: Landmark,
      desc: "All Banks",
    },
  ];

  const deliveryChannels: {
    key: "whatsapp" | "email" | "sms";
    label: string;
    icon: typeof MessageCircle;
    color: string;
  }[] = [
    {
      key: "whatsapp",
      label: "WhatsApp",
      icon: MessageCircle,
      color: "bg-green-500",
    },
    {
      key: "email",
      label: "Email",
      icon: Mail,
      color: "bg-blue-500",
    },
    {
      key: "sms",
      label: "SMS",
      icon: Smartphone,
      color: "bg-purple-500",
    },
  ];

  if (!booking) return null;

  const defaultDue = new Date();
  defaultDue.setDate(defaultDue.getDate() + 3);
  const displayDue = dueDate || defaultDue.toISOString().split("T")[0];

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[480px] rounded-xl p-0 overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#007FFF] to-[#0066CC] px-6 py-4 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-white/20 flex items-center justify-center">
                <Send className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[13px]" style={{ fontWeight: 600 }}>
                  {step === "sent" ? "Request Sent" : "Send Payment Request"}
                </p>
                <p className="text-[10px] text-white/70">
                  {step === "sent"
                    ? "Awaiting producer payment"
                    : "Request payment from producer"}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[18px]" style={{ fontWeight: 700 }}>
                {booking.amount}
              </p>
              <p className="text-[10px] text-white/70">{booking.id}</p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4">
          {/* ── Step 1: Compose Request ── */}
          {step === "compose" && (
            <div className="space-y-4">
              {/* Recipient & Order Summary */}
              <div className="bg-zinc-50 rounded-lg p-3 space-y-1.5">
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-500">Send to (Producer)</span>
                  <span className="text-zinc-800" style={{ fontWeight: 500 }}>
                    {booking.clientName}
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-500">Booking Item</span>
                  <span className="text-zinc-800" style={{ fontWeight: 500 }}>
                    {booking.inventoryName}
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-500">Booking Date</span>
                  <span className="text-zinc-800" style={{ fontWeight: 500 }}>
                    {new Date(booking.date).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <div className="border-t border-zinc-200 pt-1.5 mt-1.5 flex justify-between text-[11px]">
                  <span className="text-zinc-500" style={{ fontWeight: 500 }}>
                    Amount Requested
                  </span>
                  <span className="text-[#007FFF]" style={{ fontWeight: 700 }}>
                    {booking.amount}
                  </span>
                </div>
              </div>

              {/* Allowed Payment Methods (checkboxes) */}
              <div>
                <p
                  className="text-[11px] text-zinc-500 uppercase tracking-wider mb-2"
                  style={{ fontWeight: 500 }}
                >
                  Accepted Payment Methods
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {methodOptions.map((m) => {
                    const isSelected = allowedMethods.includes(m.key);
                    return (
                      <button
                        key={m.key}
                        className={cn(
                          "flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all cursor-pointer relative",
                          isSelected
                            ? "border-[#007FFF] bg-[#007FFF]/5 shadow-sm"
                            : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50",
                        )}
                        onClick={() => toggleMethod(m.key)}
                      >
                        {isSelected && (
                          <div className="absolute top-1.5 right-1.5 h-4 w-4 rounded-full bg-[#007FFF] flex items-center justify-center">
                            <CircleCheck className="h-3 w-3 text-white" />
                          </div>
                        )}
                        <div
                          className={cn(
                            "h-9 w-9 rounded-lg flex items-center justify-center",
                            isSelected ? "bg-[#007FFF]/10" : "bg-zinc-100",
                          )}
                        >
                          <m.icon
                            className={cn(
                              "h-4 w-4",
                              isSelected ? "text-[#007FFF]" : "text-zinc-500",
                            )}
                          />
                        </div>
                        <span
                          className="text-[11px] text-zinc-800"
                          style={{ fontWeight: 500 }}
                        >
                          {m.label}
                        </span>
                        <span className="text-[9px] text-zinc-400">
                          {m.desc}
                        </span>
                      </button>
                    );
                  })}
                </div>
                {allowedMethods.length === 0 && (
                  <p className="text-[10px] text-red-500 mt-1">
                    Select at least one payment method
                  </p>
                )}
              </div>

              {/* Due Date */}
              <div>
                <p
                  className="text-[11px] text-zinc-500 uppercase tracking-wider mb-1.5"
                  style={{ fontWeight: 500 }}
                >
                  Payment Due Date
                </p>
                <div className="relative">
                  <CalendarClock className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                  <Input
                    type="date"
                    className="h-8 pl-8 text-[12px] rounded-lg"
                    value={displayDue}
                    onChange={(e) => setDueDate(e.target.value)}
                    min={new Date().toISOString().split("T")[0]}
                  />
                </div>
              </div>

              {/* Note to Producer */}
              <div>
                <p
                  className="text-[11px] text-zinc-500 uppercase tracking-wider mb-1.5"
                  style={{ fontWeight: 500 }}
                >
                  Note to Producer{" "}
                  <span className="normal-case text-zinc-400">(optional)</span>
                </p>
                <Textarea
                  placeholder="e.g. Please complete payment before the shoot date to confirm your booking."
                  className="text-[12px] rounded-lg resize-none min-h-[60px]"
                  rows={2}
                  value={noteToClient}
                  onChange={(e) => setNoteToClient(e.target.value)}
                />
              </div>

              {/* Send Via Channel */}
              <div>
                <p
                  className="text-[11px] text-zinc-500 uppercase tracking-wider mb-2"
                  style={{ fontWeight: 500 }}
                >
                  Send Request Via
                </p>
                <div className="flex gap-2">
                  {deliveryChannels.map((ch) => (
                    <button
                      key={ch.key}
                      className={cn(
                        "flex items-center gap-2 px-3 py-2 rounded-lg border-2 transition-all cursor-pointer flex-1",
                        sendVia === ch.key
                          ? "border-[#007FFF] bg-[#007FFF]/5"
                          : "border-zinc-200 hover:border-zinc-300",
                      )}
                      onClick={() => setSendVia(ch.key)}
                    >
                      <div
                        className={cn(
                          "h-6 w-6 rounded-md flex items-center justify-center text-white",
                          ch.color,
                        )}
                      >
                        <ch.icon className="h-3 w-3" />
                      </div>
                      <span
                        className="text-[11px] text-zinc-700"
                        style={{ fontWeight: 500 }}
                      >
                        {ch.label}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview & Send */}
              <Button
                className="w-full h-10 text-[13px] gap-2 bg-[#007FFF] hover:bg-[#0066CC] rounded-xl"
                disabled={!canSend}
                onClick={() => setStep("review")}
              >
                <Eye className="h-4 w-4" />
                Preview & Continue
              </Button>
              <p className="text-[9px] text-zinc-400 text-center">
                A secure payment link will be generated and sent to the
                producer.
              </p>
            </div>
          )}

          {/* ── Step 2: Review Before Sending ── */}
          {step === "review" && (
            <div className="space-y-4 animate-in fade-in duration-200">
              <div className="text-center mb-1">
                <p
                  className="text-[13px] text-zinc-800"
                  style={{ fontWeight: 600 }}
                >
                  Review Payment Request
                </p>
                <p className="text-[11px] text-zinc-400 mt-0.5">
                  Confirm the details before sending
                </p>
              </div>

              <div className="bg-zinc-50 rounded-xl p-4 space-y-2.5 border border-zinc-100">
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-500">To</span>
                  <span className="text-zinc-800" style={{ fontWeight: 600 }}>
                    {booking.clientName}
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-500">Amount</span>
                  <span className="text-[#007FFF]" style={{ fontWeight: 700 }}>
                    {booking.amount}
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-500">For</span>
                  <span className="text-zinc-800" style={{ fontWeight: 500 }}>
                    {booking.inventoryName}
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-500">Due Date</span>
                  <span className="text-zinc-800" style={{ fontWeight: 500 }}>
                    {new Date(displayDue).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-500">Payment Options</span>
                  <span className="text-zinc-800" style={{ fontWeight: 500 }}>
                    {allowedMethods
                      .map((m) =>
                        m === "upi"
                          ? "UPI"
                          : m === "card"
                            ? "Card"
                            : "Net Banking",
                      )
                      .join(", ")}
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-500">Send Via</span>
                  <span className="text-zinc-800" style={{ fontWeight: 500 }}>
                    {sendVia === "whatsapp"
                      ? "WhatsApp"
                      : sendVia === "email"
                        ? "Email"
                        : "SMS"}
                  </span>
                </div>
                {noteToClient && (
                  <div className="border-t border-zinc-200 pt-2">
                    <p className="text-[10px] text-zinc-400 mb-0.5">Note</p>
                    <p className="text-[11px] text-zinc-700 italic">
                      "{noteToClient}"
                    </p>
                  </div>
                )}
              </div>

              {/* What the producer will see */}
              <div className="border border-dashed border-zinc-300 rounded-xl p-3 bg-white">
                <p
                  className="text-[9px] text-zinc-400 uppercase tracking-wider mb-2"
                  style={{ fontWeight: 500 }}
                >
                  Producer will receive
                </p>
                <div className="bg-gradient-to-r from-[#007FFF]/5 to-[#007FFF]/10 rounded-lg p-3 border border-[#007FFF]/20">
                  <p className="text-[11px] text-zinc-700">
                    <span style={{ fontWeight: 600 }}>CineArtery</span> has
                    requested a payment of{" "}
                    <span
                      className="text-[#007FFF]"
                      style={{ fontWeight: 700 }}
                    >
                      {booking.amount}
                    </span>{" "}
                    for{" "}
                    <span style={{ fontWeight: 500 }}>
                      {booking.inventoryName}
                    </span>
                    .
                  </p>
                  <p className="text-[10px] text-zinc-500 mt-1">
                    Tap the link to pay securely via{" "}
                    {allowedMethods
                      .map((m) =>
                        m === "upi"
                          ? "UPI"
                          : m === "card"
                            ? "Card"
                            : "Net Banking",
                      )
                      .join(" / ")}
                    .
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 h-9 text-[12px] rounded-xl gap-1.5"
                  onClick={() => setStep("compose")}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </Button>
                <Button
                  className="flex-[2] h-9 text-[12px] bg-[#007FFF] hover:bg-[#0066CC] rounded-xl gap-1.5"
                  onClick={handleSendRequest}
                >
                  <Send className="h-3.5 w-3.5" />
                  Send to {booking.clientName.split(" ")[0]}
                </Button>
              </div>
            </div>
          )}

          {/* ── Step 3: Sending ── */}
          {step === "sending" && (
            <div className="py-8 flex flex-col items-center gap-4 animate-in fade-in duration-300">
              <div className="h-14 w-14 rounded-2xl bg-[#007FFF]/10 flex items-center justify-center">
                <Loader2 className="h-7 w-7 text-[#007FFF] animate-spin" />
              </div>
              <div className="text-center">
                <p
                  className="text-[14px] text-zinc-800"
                  style={{ fontWeight: 600 }}
                >
                  Sending Payment Request
                </p>
                <p className="text-[11px] text-zinc-400 mt-1">
                  {progress < 25
                    ? "Generating secure payment link..."
                    : progress < 50
                      ? "Preparing payment request details..."
                      : progress < 75
                        ? `Sending via ${sendVia === "whatsapp" ? "WhatsApp" : sendVia === "email" ? "Email" : "SMS"}...`
                        : progress < 95
                          ? `Delivering to ${booking.clientName}...`
                          : "Finalizing..."}
                </p>
              </div>
              <div className="w-full max-w-xs">
                <Progress value={progress} className="h-2 rounded-full" />
                <p className="text-[10px] text-zinc-400 text-center mt-1.5">
                  {progress}%
                </p>
              </div>
              <p className="text-[10px] text-zinc-400">
                Request ID: {requestId}
              </p>
            </div>
          )}

          {/* ── Step 4: Sent Successfully ── */}
          {step === "sent" && (
            <div className="py-6 flex flex-col items-center gap-4 animate-in fade-in zoom-in-95 duration-300">
              <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center">
                <CircleCheck className="h-8 w-8 text-emerald-600" />
              </div>
              <div className="text-center">
                <p
                  className="text-[16px] text-emerald-800"
                  style={{ fontWeight: 700 }}
                >
                  Payment Request Sent!
                </p>
                <p className="text-[12px] text-zinc-500 mt-1">
                  {booking.amount} requested from {booking.clientName}
                </p>
              </div>

              {/* Request Details */}
              <div className="w-full bg-zinc-50 rounded-xl p-3 space-y-2 border border-zinc-100">
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-500">Request ID</span>
                  <span
                    className="font-mono text-zinc-800"
                    style={{ fontWeight: 600 }}
                  >
                    {requestId}
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-500">Sent Via</span>
                  <span className="text-zinc-800" style={{ fontWeight: 500 }}>
                    {sendVia === "whatsapp"
                      ? "WhatsApp"
                      : sendVia === "email"
                        ? "Email"
                        : "SMS"}
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-500">Due Date</span>
                  <span className="text-zinc-800" style={{ fontWeight: 500 }}>
                    {new Date(displayDue).toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span className="text-zinc-500">Status</span>
                  <span
                    className="flex items-center gap-1 text-amber-600"
                    style={{ fontWeight: 500 }}
                  >
                    <Timer className="h-3 w-3" />
                    Awaiting Payment
                  </span>
                </div>
              </div>

              {/* Payment Link */}
              <div className="w-full">
                <p className="text-[10px] text-zinc-400 mb-1.5 text-center">
                  Payment Link
                </p>
                <div className="flex items-center gap-1.5 bg-zinc-50 rounded-lg border border-zinc-200 p-1.5">
                  <div className="flex-1 flex items-center gap-1.5 px-2 min-w-0">
                    <Link2 className="h-3 w-3 text-[#007FFF] shrink-0" />
                    <span className="text-[11px] text-zinc-600 font-mono truncate">
                      {generatedLink}
                    </span>
                  </div>
                  <Button
                    size="sm"
                    variant={linkCopied ? "default" : "outline"}
                    className={cn(
                      "h-7 text-[10px] gap-1 px-2.5 rounded-md shrink-0",
                      linkCopied && "bg-emerald-600 hover:bg-emerald-700",
                    )}
                    onClick={handleCopyLink}
                  >
                    {linkCopied ? (
                      <ClipboardCheck className="h-3 w-3" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {linkCopied ? "Copied!" : "Copy"}
                  </Button>
                </div>
              </div>

              {/* Actions */}
              <div className="w-full flex gap-2">
                <Button
                  variant="outline"
                  className="flex-1 h-9 text-[12px] rounded-xl gap-1.5"
                  onClick={handleCopyLink}
                >
                  <Link2 className="h-3.5 w-3.5" />
                  Share Link
                </Button>
                <Button
                  className="flex-1 h-9 text-[12px] bg-emerald-600 hover:bg-emerald-700 rounded-xl gap-1.5"
                  onClick={() => handleClose(false)}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Done
                </Button>
              </div>

              <p className="text-[9px] text-zinc-400 text-center">
                Producer will receive a secure link to complete payment. You'll
                be notified once paid.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
