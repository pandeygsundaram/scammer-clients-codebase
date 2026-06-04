import { cn } from "@/lib/utils";
import { ProductionOrder } from "@/store/useOrders";
import {
  Banknote,
  CheckCircle2,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  Megaphone,
  Smartphone,
  X,
  Zap,
} from "lucide-react";
import { Fragment, useState } from "react";
import { toast } from "sonner";
import { PAYMODE_CFG } from "./ProducerBookings";

export function ShootDayCommandCenter({
  orders,
  onBulkStart,
  onBulkClose,
}: {
  orders: ProductionOrder[];
  onBulkStart: (orderId: string) => void;
  onBulkClose: (orderId: string) => void;
}) {
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [showHandoverCode, setShowHandoverCode] = useState<
    Record<string, boolean>
  >({});
  const [showCloseCode, setShowCloseCode] = useState<Record<string, boolean>>(
    {},
  );
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const activeOrders = orders.filter(
    (o) =>
      ["Confirmed", "In Progress", "Partial"].includes(o.overallStatus) &&
      !dismissed.includes(o.orderId),
  );
  if (activeOrders.length === 0) return null;

  const totalItems = activeOrders.reduce((s, o) => s + o.totalItems, 0);
  const totalAgencies = activeOrders.reduce((s, o) => s + o.totalAgencies, 0);

  const copyCode = (code: string, key: string) => {
    navigator.clipboard.writeText(code).catch(() => {});
    setCopiedKey(key);
    toast.success("Code copied — paste in your WhatsApp shoot group!");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const shareWhatsApp = (
    order: ProductionOrder,
    code: string,
    type: string,
  ) => {
    const msg = `🎬 *${order.project}* — ${type} Code\n\nOrder: ${order.orderId}\nCode: *${code}*\n\nAll agencies in this order use the same code.\n— FilmCraft`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank");
  };

  return (
    <div className="border-b border-[#e8eaf5] bg-[#f7f8fc] overflow-hidden">
      {/* ── Panel Header ── */}
      <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-[#ebebf5]">
        <div className="flex items-center gap-3">
          <div className="h-9 w-9 bg-amber-50 border border-amber-200 rounded-xl flex items-center justify-center">
            <Zap className="h-4 w-4 text-amber-600" />
          </div>
          <div>
            <p
              className="text-[14px] text-[#1a1a2e]"
              style={{ fontWeight: 700 }}
            >
              Shoot Day Command Center
            </p>
            <p className="text-[11px] text-[#8888aa] mt-0.5">
              {activeOrders.length} active order
              {activeOrders.length > 1 ? "s" : ""} &nbsp;·&nbsp; {totalItems}{" "}
              items &nbsp;·&nbsp; {totalAgencies} agencies — manage everything
              from here
            </p>
          </div>
        </div>
        {/* Workflow steps */}
        <div className="hidden lg:flex items-center gap-2 text-[10px]">
          {[
            {
              n: "1",
              label: "Morning briefing",
              color: "text-amber-700 bg-amber-50 border-amber-200",
            },
            {
              n: "2",
              label: "Share code / Start All",
              color: "text-blue-700 bg-blue-50 border-blue-200",
            },
            {
              n: "3",
              label: "Wrap: Close All",
              color: "text-emerald-700 bg-emerald-50 border-emerald-200",
            },
          ].map((s, i) => (
            <Fragment key={s.n}>
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 px-2 py-1 rounded-lg border",
                  s.color,
                )}
                style={{ fontWeight: 500 }}
              >
                <span className="text-[9px]" style={{ fontWeight: 700 }}>
                  {s.n}
                </span>
                {s.label}
              </span>
              {i < 2 && <span className="text-[#d0d0e0] mx-0.5">→</span>}
            </Fragment>
          ))}
        </div>
      </div>

      {/* ── Order Cards ── */}
      <div className="px-4 py-4 space-y-3">
        {activeOrders.map((order) => {
          const confirmedSubs = order.subBookings.filter(
            (s) => s.status === "Confirmed" || s.status === "Pending",
          );
          const inProgressSubs = order.subBookings.filter(
            (s) => s.status === "In Progress",
          );
          const completedSubs = order.subBookings.filter(
            (s) => s.status === "Completed",
          );
          const isCash = order.paymentMode === "Cash";

          // Broadcast code = first unverified sub's OTP (the one producer hasn't shared yet)
          const hSub =
            order.subBookings.find(
              (s) => !s.handoverVerified && s.handoverOTP !== "---",
            ) || order.subBookings.find((s) => s.handoverOTP !== "---");
          const cSub =
            order.subBookings.find(
              (s) => s.status === "In Progress" && s.closeOTP !== "---",
            ) || order.subBookings.find((s) => s.closeOTP !== "---");
          const hCode = hSub?.handoverOTP || "------";
          const cCode = cSub?.closeOTP || "------";
          const showH = showHandoverCode[order.orderId];
          const showC = showCloseCode[order.orderId];
          const copiedH = copiedKey === `${order.orderId}-h`;
          const copiedC = copiedKey === `${order.orderId}-c`;

          return (
            <div
              key={order.orderId}
              className="bg-white border border-[#e8eaf0] rounded-xl overflow-hidden shadow-sm"
            >
              {/* Order mini-header */}
              <div className="flex items-center justify-between px-4 py-2.5 bg-[#fafafc] border-b border-[#f0f0f8]">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span
                    className="text-[10px] text-[#007FFF] font-mono"
                    style={{ fontWeight: 600 }}
                  >
                    {order.orderId}
                  </span>
                  <span className="text-[#d8d8e8]">·</span>
                  <span
                    className="text-[12px] text-[#1a1a2e] truncate max-w-[240px]"
                    style={{ fontWeight: 600 }}
                  >
                    {order.project}
                  </span>
                  <span
                    className={cn(
                      "text-[9px] px-1.5 py-0.5 rounded border",
                      PAYMODE_CFG[order.paymentMode]?.badge,
                      PAYMODE_CFG[order.paymentMode]?.text,
                    )}
                    style={{ fontWeight: 500 }}
                  >
                    {isCash ? (
                      <Banknote className="h-2.5 w-2.5 inline mr-0.5" />
                    ) : (
                      <CreditCard className="h-2.5 w-2.5 inline mr-0.5" />
                    )}
                    {order.paymentMode}
                  </span>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  {confirmedSubs.length > 0 && (
                    <span className="text-[10px] text-blue-600">
                      <span style={{ fontWeight: 700 }}>
                        {confirmedSubs.length}
                      </span>{" "}
                      confirmed
                    </span>
                  )}
                  {inProgressSubs.length > 0 && (
                    <span className="text-[10px] text-violet-600">
                      <span style={{ fontWeight: 700 }}>
                        {inProgressSubs.length}
                      </span>{" "}
                      active
                    </span>
                  )}
                  {completedSubs.length > 0 && (
                    <span className="text-[10px] text-emerald-600">
                      <span style={{ fontWeight: 700 }}>
                        {completedSubs.length}
                      </span>{" "}
                      done
                    </span>
                  )}
                  <button
                    onClick={() => setDismissed((p) => [...p, order.orderId])}
                    className="text-[#ccc] hover:text-[#999] ml-1 transition-colors"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="p-4 grid grid-cols-2 gap-3">
                {/* LEFT: Broadcast Code (Cash) or Secured notice (Online) */}
                {isCash ? (
                  <div className="bg-[#fff8ee] border border-[#ffd580] rounded-xl p-3.5">
                    <div className="flex items-center gap-1.5 mb-2">
                      <Megaphone className="h-3.5 w-3.5 text-amber-600" />
                      <p
                        className="text-[12px] text-amber-800"
                        style={{ fontWeight: 700 }}
                      >
                        Broadcast Code
                      </p>
                      <span className="text-[9px] text-amber-600 ml-1">
                        — all {order.totalAgencies} agencies use this
                      </span>
                    </div>
                    <p className="text-[10px] text-amber-700 mb-3 leading-relaxed">
                      Share this ONE code in your shoot group chat. Every agency
                      confirms using the same code — no separate phone calls.
                    </p>

                    {/* Handover code */}
                    <div className="mb-1">
                      <p
                        className="text-[9px] text-amber-700 uppercase tracking-wider mb-2"
                        style={{ fontWeight: 600 }}
                      >
                        🔑 Morning Handover Code
                      </p>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span
                          className="font-mono text-[22px] tracking-[0.22em] text-amber-800"
                          style={{ fontWeight: 700 }}
                        >
                          {showH ? hCode : "● ● ● ● ● ●"}
                        </span>
                        <button
                          onClick={() =>
                            setShowHandoverCode((p) => ({
                              ...p,
                              [order.orderId]: !p[order.orderId],
                            }))
                          }
                          className="text-amber-500 hover:text-amber-700 transition-colors"
                        >
                          {showH ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => copyCode(hCode, `${order.orderId}-h`)}
                          className={cn(
                            "h-6 px-2.5 rounded-md text-[9px] border transition-all",
                            copiedH
                              ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                              : "bg-white border-[#e8d8a0] text-amber-700 hover:border-amber-400 hover:bg-amber-50",
                          )}
                          style={{ fontWeight: 600 }}
                        >
                          {copiedH ? (
                            "✓ Copied!"
                          ) : (
                            <>
                              <Copy className="h-3 w-3 inline mr-1" />
                              Copy
                            </>
                          )}
                        </button>
                        <button
                          onClick={() =>
                            shareWhatsApp(order, hCode, "Morning Handover")
                          }
                          className="h-6 px-2.5 rounded-md text-[9px] bg-[#e8faf0] border border-[#a8ddc0] text-[#128c4a] hover:bg-[#d4f5e4] transition-all flex items-center gap-1"
                          style={{ fontWeight: 600 }}
                        >
                          <Smartphone className="h-3 w-3" /> WhatsApp
                        </button>
                      </div>
                    </div>

                    {/* Close code — only when sessions are active */}
                    {inProgressSubs.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-amber-200">
                        <p
                          className="text-[9px] text-amber-700 uppercase tracking-wider mb-2"
                          style={{ fontWeight: 600 }}
                        >
                          🔒 Evening Return / Close Code
                        </p>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className="font-mono text-[22px] tracking-[0.22em] text-amber-800"
                            style={{ fontWeight: 700 }}
                          >
                            {showC ? cCode : "● ● ● ● ● ●"}
                          </span>
                          <button
                            onClick={() =>
                              setShowCloseCode((p) => ({
                                ...p,
                                [order.orderId]: !p[order.orderId],
                              }))
                            }
                            className="text-amber-500 hover:text-amber-700 transition-colors"
                          >
                            {showC ? (
                              <EyeOff className="h-3.5 w-3.5" />
                            ) : (
                              <Eye className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                        <div className="flex items-center gap-2 mt-2">
                          <button
                            onClick={() =>
                              copyCode(cCode, `${order.orderId}-c`)
                            }
                            className={cn(
                              "h-6 px-2.5 rounded-md text-[9px] border transition-all",
                              copiedC
                                ? "bg-emerald-50 border-emerald-300 text-emerald-700"
                                : "bg-white border-[#e8d8a0] text-amber-700 hover:border-amber-400 hover:bg-amber-50",
                            )}
                            style={{ fontWeight: 600 }}
                          >
                            {copiedC ? (
                              "✓ Copied!"
                            ) : (
                              <>
                                <Copy className="h-3 w-3 inline mr-1" />
                                Copy
                              </>
                            )}
                          </button>
                          <button
                            onClick={() =>
                              shareWhatsApp(order, cCode, "Evening Return")
                            }
                            className="h-6 px-2.5 rounded-md text-[9px] bg-[#e8faf0] border border-[#a8ddc0] text-[#128c4a] hover:bg-[#d4f5e4] transition-all flex items-center gap-1"
                            style={{ fontWeight: 600 }}
                          >
                            <Smartphone className="h-3 w-3" /> WhatsApp
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="bg-[#f0f4ff] border border-[#d0d8ff] rounded-xl p-3.5">
                    <div className="flex items-center gap-1.5 mb-2">
                      <CreditCard className="h-3.5 w-3.5 text-[#3355cc]" />
                      <p
                        className="text-[12px] text-[#2233aa]"
                        style={{ fontWeight: 700 }}
                      >
                        Online — No Code Needed
                      </p>
                    </div>
                    <p className="text-[10px] text-[#5566aa] leading-relaxed mb-3">
                      Advance secured. No OTP or code sharing required. Use the
                      bulk controls to start and close all sessions
                      simultaneously.
                    </p>
                    <div className="flex items-center gap-2 bg-white border border-[#c8d4f8] rounded-lg px-3 py-2">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#3355cc] shrink-0" />
                      <span
                        className="text-[10px] text-[#3355cc]"
                        style={{ fontWeight: 500 }}
                      >
                        ₹{order.advancePaid.toLocaleString("en-IN")} advance
                        received across {order.totalAgencies} agencies
                      </span>
                    </div>
                  </div>
                )}

                {/* RIGHT: Bulk Session Controls */}
                <div className="bg-[#fafafa] border border-[#ebebf5] rounded-xl p-3.5 flex flex-col gap-2.5">
                  <p
                    className="text-[11px] text-[#1a1a2e]"
                    style={{ fontWeight: 600 }}
                  >
                    Bulk Session Control
                  </p>
                  <p className="text-[9px] text-[#9b9bac] leading-relaxed">
                    One click manages all {order.totalAgencies} agencies at once
                    — no individual confirmation needed.
                  </p>

                  {/* Start All */}
                  <button
                    disabled={confirmedSubs.length === 0}
                    onClick={() => onBulkStart(order.orderId)}
                    className={cn(
                      "w-full h-10 rounded-xl flex items-center justify-center gap-2 text-[12px] transition-all border",
                      confirmedSubs.length > 0
                        ? "bg-[#1a1a2e] border-[#1a1a2e] text-white hover:bg-[#2a2a40] active:scale-[0.98] shadow-sm"
                        : "bg-[#f5f5fa] border-[#e8e8f5] text-[#bbbbc8] cursor-not-allowed",
                    )}
                    style={{ fontWeight: confirmedSubs.length > 0 ? 600 : 400 }}
                  >
                    <Zap
                      className={cn(
                        "h-4 w-4",
                        confirmedSubs.length > 0
                          ? "text-white"
                          : "text-[#bbbbc8]",
                      )}
                    />
                    <span>
                      {confirmedSubs.length > 0
                        ? `Start All ${confirmedSubs.length} Session${confirmedSubs.length > 1 ? "s" : ""}`
                        : "No sessions to start"}
                    </span>
                    {confirmedSubs.length > 0 && (
                      <span
                        className="ml-auto text-[9px] text-white/70 bg-white/15 px-1.5 py-0.5 rounded"
                        style={{ fontWeight: 500 }}
                      >
                        {order.totalAgencies} agenc
                        {order.totalAgencies > 1 ? "ies" : "y"}
                      </span>
                    )}
                  </button>

                  {/* Close All */}
                  <button
                    disabled={inProgressSubs.length === 0}
                    onClick={() => onBulkClose(order.orderId)}
                    className={cn(
                      "w-full h-10 rounded-xl flex items-center justify-center gap-2 text-[12px] transition-all border",
                      inProgressSubs.length > 0
                        ? "bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700 active:scale-[0.98] shadow-sm"
                        : "bg-[#f5f5fa] border-[#e8e8f5] text-[#bbbbc8] cursor-not-allowed",
                    )}
                    style={{
                      fontWeight: inProgressSubs.length > 0 ? 600 : 400,
                    }}
                  >
                    <CheckCircle2
                      className={cn(
                        "h-4 w-4",
                        inProgressSubs.length > 0
                          ? "text-white"
                          : "text-[#bbbbc8]",
                      )}
                    />
                    <span>
                      {inProgressSubs.length > 0
                        ? `Close All ${inProgressSubs.length} Session${inProgressSubs.length > 1 ? "s" : ""} — Wrap`
                        : "No active sessions yet"}
                    </span>
                  </button>

                  {completedSubs.length > 0 && (
                    <div className="flex items-center gap-1.5 pt-1.5 border-t border-[#ebebf5]">
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      <span className="text-[10px] text-emerald-600">
                        {completedSubs.length}/{order.subBookings.length}{" "}
                        agencies completed
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Bottom tip bar */}
      <div className="mx-4 mb-4 flex items-start gap-2.5 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2.5">
        <span className="text-[12px] mt-0.5 shrink-0">💡</span>
        <p className="text-[10px] text-amber-800 leading-relaxed">
          <span style={{ fontWeight: 600 }}>Zero phone calls needed.</span> For
          cash orders — copy the broadcast code and send it once in your
          WhatsApp shoot group. All {totalAgencies} agencies use the same code
          to confirm handover and return. For online orders — one click starts
          or closes all sessions at once.
        </p>
      </div>
    </div>
  );
}
