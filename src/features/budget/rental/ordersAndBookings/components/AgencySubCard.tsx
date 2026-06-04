import { PaymentMode, SubBooking } from "@/store/useOrders";
import { useState } from "react";
import { PAY_STATUS_PILL, SUB_STATUS_CFG } from "../config";
import { toast } from "sonner";
import {
  Activity,
  AlertCircle,
  Banknote,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Eye,
  EyeOff,
  Key,
  Lock,
  Mail,
  Megaphone,
  MessageCircle,
  Phone,
  PlayCircle,
  RotateCcw,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ITEM_TYPE_CFG, PAYMODE_CFG } from "./ProducerBookings";
import { Button } from "@/components/ui/button";

export function AgencySubCard({
  sub,
  paymentMode,
  onUpdateSub,
}: {
  sub: SubBooking;
  paymentMode: PaymentMode;
  onUpdateSub: (subId: string, changes: Partial<SubBooking>) => void;
}) {
  const [showIndividualCode, setShowIndividualCode] = useState(false);
  const [showHandoverOTP, setShowHandoverOTP] = useState(false);
  const [showCloseOTP, setShowCloseOTP] = useState(false);
  const sCfg = SUB_STATUS_CFG[sub.status];

  const handleStartSession = () => {
    onUpdateSub(sub.subId, { status: "In Progress", handoverVerified: true });
    toast.success(`Session started with ${sub.agencyName}`);
  };

  const handleComplete = () => {
    onUpdateSub(sub.subId, {
      status: "Completed",
      closeVerified: true,
      paymentStatus: "Fully Paid",
    });
    toast.success(`${sub.agencyName} — booking closed successfully!`);
  };

  return (
    <div className="rounded-xl border border-[#e8e8f0] bg-white overflow-hidden">
      {/* Agency Header */}
      <div className="flex items-center justify-between px-4 py-3.5 bg-[#fafafc] border-b border-[#f0f0f8]">
        <div className="flex items-center gap-3">
          <div
            className="h-9 w-9 bg-gradient-to-br from-[#1a1a2e] to-[#2a2a44] rounded-lg flex items-center justify-center text-white text-[13px]"
            style={{ fontWeight: 700 }}
          >
            {sub.agencyName.substring(0, 1)}
          </div>
          <div>
            <p
              className="text-[13px] text-[#1a1a2e]"
              style={{ fontWeight: 600 }}
            >
              {sub.agencyName}
            </p>
            <div className="flex items-center gap-3 mt-0.5">
              <span className="text-[10px] text-[#9b9bac] flex items-center gap-1">
                <Phone className="h-2.5 w-2.5" />
                {sub.agencyPhone}
              </span>
              <a
                href={`mailto:${sub.agencyEmail}`}
                className="text-[10px] text-[#6688cc] hover:underline flex items-center gap-1"
              >
                <Mail className="h-2.5 w-2.5" />
                {sub.agencyEmail}
              </a>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] border",
              sCfg.badge,
              sCfg.text,
            )}
            style={{ fontWeight: 500 }}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", sCfg.dot)} />
            {sCfg.label}
          </span>
          <span
            className={cn(
              "text-[10px] px-2 py-1 rounded-lg border",
              PAY_STATUS_PILL[sub.paymentStatus] ||
                "bg-zinc-50 border-zinc-200 text-zinc-600",
            )}
            style={{ fontWeight: 500 }}
          >
            {sub.paymentStatus}
          </span>
          <span
            className={cn(
              "inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] border",
              PAYMODE_CFG[paymentMode]?.badge,
              PAYMODE_CFG[paymentMode]?.text,
            )}
            style={{ fontWeight: 500 }}
          >
            {paymentMode === "Online" ? (
              <CreditCard className="h-3 w-3" />
            ) : (
              <Banknote className="h-3 w-3" />
            )}
            {paymentMode}
          </span>
        </div>
      </div>

      {/* Items Table */}
      <div className="px-4 pt-3 pb-2">
        <table className="w-full">
          <thead>
            <tr>
              {[
                { label: "Item", align: "left" },
                { label: "Type", align: "left" },
                { label: "Date Range", align: "left" },
                { label: "Days", align: "right" },
                { label: "Rate/Day", align: "right" },
                { label: "Amount", align: "right" },
              ].map((h) => (
                <th
                  key={h.label}
                  className={cn(
                    "pb-2 text-[9px] text-[#9b9bac] uppercase tracking-wider",
                    h.align === "right" ? "text-right" : "text-left",
                  )}
                  style={{ fontWeight: 600 }}
                >
                  {h.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sub.items.map((item) => {
              const itCfg =
                ITEM_TYPE_CFG[item.type] || ITEM_TYPE_CFG["Equipment"];
              return (
                <tr key={item.id} className="border-t border-[#f5f5fa]">
                  <td className="py-2.5 pr-4">
                    <div className="flex items-center gap-2">
                      <div
                        className={cn(
                          "h-6 w-6 rounded-md flex items-center justify-center shrink-0",
                          itCfg.bg,
                          itCfg.text,
                        )}
                      >
                        {itCfg.icon}
                      </div>
                      <p
                        className="text-[12px] text-[#1a1a2e]"
                        style={{ fontWeight: 500 }}
                      >
                        {item.name}
                      </p>
                    </div>
                  </td>
                  <td className="py-2.5 pr-4">
                    <span
                      className={cn(
                        "text-[9px] px-1.5 py-0.5 rounded border",
                        itCfg.bg,
                        itCfg.text,
                        itCfg.border,
                      )}
                      style={{ fontWeight: 500 }}
                    >
                      {item.type}
                    </span>
                  </td>
                  <td className="py-2.5 pr-4">
                    <p className="text-[11px] text-[#555]">{item.dateFrom}</p>
                    {item.dateFrom !== item.dateTo && (
                      <p className="text-[10px] text-[#9b9bac]">
                        → {item.dateTo}
                      </p>
                    )}
                  </td>
                  <td className="py-2.5 pr-4 text-right">
                    <p
                      className="text-[11px] text-[#1a1a2e]"
                      style={{ fontWeight: 500 }}
                    >
                      {item.days}d
                    </p>
                  </td>
                  <td className="py-2.5 pr-4 text-right">
                    <p className="text-[11px] text-[#555]">
                      ₹{item.dailyRate.toLocaleString("en-IN")}
                    </p>
                  </td>
                  <td className="py-2.5 text-right">
                    <p
                      className="text-[13px] text-[#1a1a2e]"
                      style={{ fontWeight: 700 }}
                    >
                      ₹{item.amount.toLocaleString("en-IN")}
                    </p>
                    {item.discountPercent > 0 && (
                      <p className="text-[9px] text-green-600">
                        −{item.discountPercent}% off
                      </p>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="border-t border-[#ebebf5]">
              <td colSpan={5} className="pt-2 pb-3 text-right pr-4">
                <span
                  className="text-[10px] text-[#9b9bac]"
                  style={{ fontWeight: 600 }}
                >
                  Sub-total + GST (18%)
                </span>
              </td>
              <td className="pt-2 pb-3 text-right">
                <p
                  className="text-[14px] text-[#1a1a2e]"
                  style={{ fontWeight: 700 }}
                >
                  ₹{sub.agencyTotal.toLocaleString("en-IN")}
                </p>
                <p className="text-[9px] text-[#9b9bac]">
                  incl. ₹{sub.agencyGST.toLocaleString("en-IN")} GST
                </p>
              </td>
            </tr>
          </tfoot>
        </table>
      </div>

      {/* ── Cash: "Covered by Shoot Day Code" compact section ── */}
      {paymentMode === "Cash" && (
        <div className="mx-4 mb-3">
          <div
            className={cn(
              "rounded-xl border px-4 py-3",
              sub.closeVerified
                ? "bg-[#f0fff6] border-[#b8e6c8]"
                : sub.handoverVerified
                  ? "bg-[#fffbf5] border-[#ffd090]"
                  : "bg-[#fafafa] border-[#e8e8f0]",
            )}
          >
            <div className="flex items-center gap-2 mb-2.5">
              <div className="h-5 w-5 bg-[#cc6600]/10 rounded flex items-center justify-center shrink-0">
                <Megaphone className="h-3 w-3 text-[#cc6600]" />
              </div>
              <p
                className="text-[11px] text-[#cc6600]"
                style={{ fontWeight: 600 }}
              >
                Cash — Covered by Shoot Day Broadcast Code
              </p>
              <span className="ml-auto text-[9px] text-[#bbb]">
                Managed from the command panel ↑
              </span>
            </div>
            {/* Compact status row */}
            <div className="grid grid-cols-2 gap-2 mb-2">
              <div
                className={cn(
                  "rounded-lg border px-3 py-2 flex items-center justify-between",
                  sub.handoverVerified
                    ? "bg-[#f0fff6] border-[#b8e6c8]"
                    : "bg-white border-[#e8e8f0]",
                )}
              >
                <div className="flex items-center gap-1.5">
                  <Key
                    className={cn(
                      "h-3 w-3",
                      sub.handoverVerified ? "text-emerald-500" : "text-[#ccc]",
                    )}
                  />
                  <span
                    className="text-[11px] text-[#333]"
                    style={{ fontWeight: 600 }}
                  >
                    Handover
                  </span>
                </div>
                {sub.handoverVerified ? (
                  <span
                    className="inline-flex items-center gap-1 text-[9px] text-emerald-600"
                    style={{ fontWeight: 500 }}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    Confirmed
                  </span>
                ) : (
                  <span className="text-[9px] text-[#aaa]">Awaiting code</span>
                )}
              </div>
              <div
                className={cn(
                  "rounded-lg border px-3 py-2 flex items-center justify-between",
                  sub.closeVerified
                    ? "bg-[#f0fff6] border-[#b8e6c8]"
                    : sub.status === "In Progress"
                      ? "bg-amber-50 border-amber-200"
                      : "bg-white border-[#e8e8f0]",
                )}
              >
                <div className="flex items-center gap-1.5">
                  <Lock
                    className={cn(
                      "h-3 w-3",
                      sub.closeVerified
                        ? "text-emerald-500"
                        : sub.status === "In Progress"
                          ? "text-amber-500"
                          : "text-[#ccc]",
                    )}
                  />
                  <span
                    className="text-[11px] text-[#333]"
                    style={{ fontWeight: 600 }}
                  >
                    Return
                  </span>
                </div>
                {sub.closeVerified ? (
                  <span
                    className="inline-flex items-center gap-1 text-[9px] text-emerald-600"
                    style={{ fontWeight: 500 }}
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    Confirmed
                  </span>
                ) : sub.status === "In Progress" ? (
                  <span
                    className="inline-flex items-center gap-1 text-[9px] text-amber-600"
                    style={{ fontWeight: 500 }}
                  >
                    <AlertCircle className="h-3 w-3" />
                    Active
                  </span>
                ) : (
                  <span className="text-[9px] text-[#aaa]">Locked</span>
                )}
              </div>
            </div>
            {/* Fallback override */}
            {sub.status !== "Completed" && sub.handoverOTP !== "---" && (
              <button
                onClick={() => setShowIndividualCode((p) => !p)}
                className="text-[10px] text-[#7788bb] hover:text-[#3355ff] flex items-center gap-1 transition-colors"
              >
                <ChevronDown
                  className={cn(
                    "h-3 w-3 transition-transform",
                    showIndividualCode && "rotate-180",
                  )}
                />
                {showIndividualCode ? "Hide" : "Show"} individual agency code
                (manual override)
              </button>
            )}
            {showIndividualCode && (
              <div className="mt-3 pt-3 border-t border-[#f0e8d8] grid grid-cols-2 gap-3">
                <div className="bg-white border border-[#ffd580] rounded-lg p-2.5">
                  <p
                    className="text-[9px] text-[#cc8800] uppercase tracking-wider mb-1.5"
                    style={{ fontWeight: 600 }}
                  >
                    Handover Code
                  </p>
                  <div className="flex items-center gap-2">
                    <span
                      className="font-mono text-[14px] tracking-[0.15em]"
                      style={{
                        fontWeight: 700,
                        color: sub.handoverVerified ? "#00aa55" : "#cc8800",
                      }}
                    >
                      {showHandoverOTP ? sub.handoverOTP : "● ● ● ● ● ●"}
                    </span>
                    <button
                      onClick={() => setShowHandoverOTP((p) => !p)}
                      className="text-[#aaa] hover:text-[#555]"
                    >
                      {showHandoverOTP ? (
                        <EyeOff className="h-3 w-3" />
                      ) : (
                        <Eye className="h-3 w-3" />
                      )}
                    </button>
                  </div>
                  {!sub.handoverVerified && (
                    <button
                      onClick={handleStartSession}
                      className="mt-1.5 text-[10px] text-[#6666aa] hover:text-[#3333ff] flex items-center gap-1"
                    >
                      <CheckCircle2 className="h-3 w-3" /> Confirm manually
                    </button>
                  )}
                </div>
                <div
                  className={cn(
                    "rounded-lg p-2.5 border",
                    sub.status === "In Progress"
                      ? "bg-white border-[#ffd580]"
                      : "bg-[#f8f8fc] border-[#e8e8f0]",
                  )}
                >
                  <p
                    className="text-[9px] text-[#cc8800] uppercase tracking-wider mb-1.5"
                    style={{ fontWeight: 600 }}
                  >
                    Close Code
                  </p>
                  {sub.status === "In Progress" ? (
                    <>
                      <div className="flex items-center gap-2">
                        <span
                          className="font-mono text-[14px] tracking-[0.15em] text-[#cc8800]"
                          style={{ fontWeight: 700 }}
                        >
                          {showCloseOTP ? sub.closeOTP : "● ● ● ● ● ●"}
                        </span>
                        <button
                          onClick={() => setShowCloseOTP((p) => !p)}
                          className="text-[#aaa] hover:text-[#555]"
                        >
                          {showCloseOTP ? (
                            <EyeOff className="h-3 w-3" />
                          ) : (
                            <Eye className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                      <button
                        onClick={handleComplete}
                        className="mt-1.5 text-[10px] text-emerald-600 hover:text-emerald-700 flex items-center gap-1"
                      >
                        <CheckCircle2 className="h-3 w-3" /> Close manually
                      </button>
                    </>
                  ) : (
                    <p className="text-[10px] text-[#aaa]">
                      Active after handover
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Online: Minimal session status with pointer to Command Center ── */}
      {paymentMode === "Online" && (
        <div className="mx-4 mb-3">
          {sub.status === "Confirmed" && (
            <div className="bg-[#f5f7ff] border border-[#d8deff] rounded-xl px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CreditCard className="h-3.5 w-3.5 text-[#5566ee]" />
                <div>
                  <p
                    className="text-[11px] text-[#3344cc]"
                    style={{ fontWeight: 600 }}
                  >
                    Online — Advance Secured
                  </p>
                  <p className="text-[9px] text-[#8899cc]">
                    Use "Start All" in the Shoot Day Command Center above, or
                    start individually →
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                className="h-7 text-[10px] rounded-lg bg-[#1a1a2e] hover:bg-[#2a2a3e] text-white gap-1 shrink-0 ml-3"
                onClick={handleStartSession}
              >
                <PlayCircle className="h-3 w-3" /> Start
              </Button>
            </div>
          )}
          {sub.status === "In Progress" && (
            <div className="bg-[#f0fff6] border border-[#a8e6c0] rounded-xl px-4 py-2.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="h-3.5 w-3.5 text-emerald-600" />
                <div>
                  <p
                    className="text-[11px] text-emerald-700"
                    style={{ fontWeight: 600 }}
                  >
                    Session In Progress
                  </p>
                  <p className="text-[9px] text-emerald-600">
                    Use "Close All" in the Shoot Day panel, or close
                    individually →
                  </p>
                </div>
              </div>
              <Button
                size="sm"
                className="h-7 text-[10px] rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white gap-1 shrink-0 ml-3"
                onClick={handleComplete}
              >
                <CheckCircle2 className="h-3 w-3" /> Close
              </Button>
            </div>
          )}
          {sub.status === "Completed" && (
            <div className="bg-[#f0fff6] border border-[#a8e6c0] rounded-xl px-4 py-2.5 flex items-center gap-2">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
              <p
                className="text-[11px] text-emerald-700"
                style={{ fontWeight: 500 }}
              >
                Session completed — items returned & verified.
              </p>
            </div>
          )}
        </div>
      )}

      {/* Action Row */}
      <div className="px-4 pb-4 flex items-center gap-2 flex-wrap">
        <button
          onClick={() => toast.info(`Calling ${sub.agencyName}…`)}
          className="inline-flex items-center gap-1.5 h-7 px-2.5 text-[10px] rounded-lg border border-[#e0e0ec] text-[#555] hover:text-[#1a1a2e] hover:bg-[#f8f8fc] transition-colors"
          style={{ fontWeight: 500 }}
        >
          <Phone className="h-3 w-3" /> Call
        </button>
        <button
          onClick={() => toast.info(`Opening chat with ${sub.agencyName}…`)}
          className="inline-flex items-center gap-1.5 h-7 px-2.5 text-[10px] rounded-lg border border-[#e0e0ec] text-[#555] hover:text-[#1a1a2e] hover:bg-[#f8f8fc] transition-colors"
          style={{ fontWeight: 500 }}
        >
          <MessageCircle className="h-3 w-3" /> Message
        </button>
        {sub.status !== "Completed" && sub.status !== "Rejected" && (
          <button
            onClick={() => toast.info("Reschedule request sent to agency")}
            className="inline-flex items-center gap-1.5 h-7 px-2.5 text-[10px] rounded-lg border border-[#e0e0ec] text-[#555] hover:text-[#1a1a2e] hover:bg-[#f8f8fc] transition-colors"
            style={{ fontWeight: 500 }}
          >
            <RotateCcw className="h-3 w-3" /> Reschedule
          </button>
        )}
        {sub.notes && (
          <span className="text-[10px] text-[#aaa] ml-1 italic truncate max-w-[200px]">
            {sub.notes}
          </span>
        )}
      </div>
    </div>
  );
}
