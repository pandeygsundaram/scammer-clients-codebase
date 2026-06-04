import { ProductionOrder, SubBooking, useOrders } from "@/store/useOrders";
import { cloneElement, Fragment, ReactElement, useState } from "react";
import { ORDER_STATUS_CFG, SUB_STATUS_CFG } from "../config";
import { ITEM_TYPE_CFG, PAYMODE_CFG } from "./ProducerBookings";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  ExternalLink,
  FileText,
  ShoppingBag,
  X,
} from "lucide-react";
import { formatINR } from "./ProducerBookings";
import { Button } from "@/components/ui/button";
import { AgencySubCard } from "./AgencySubCard";

export function OrderRow({
  order,
  onUpdate,
}: {
  order: ProductionOrder;
  onUpdate: (orderId: string, changes: Partial<ProductionOrder>) => void;
}) {
  const { updateSubBooking } = useOrders();
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const statusCfg = ORDER_STATUS_CFG[order.overallStatus];
  const payModeCfg = PAYMODE_CFG[order.paymentMode];

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(order.orderId).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
    toast.success("Order ID copied!");
  };

  const handleUpdateSub = (subId: string, changes: Partial<SubBooking>) => {
    updateSubBooking(order.orderId, subId, changes);
  };

  // Derive compact date range label from all items
  const allDates = order.subBookings.flatMap((s) =>
    s.items.flatMap((i) => [i.dateFrom, i.dateTo]),
  );
  const firstDate = allDates[0] || "N/A";
  const lastDate = allDates[allDates.length - 1] || "";
  const dateLabel =
    firstDate === lastDate || !lastDate
      ? firstDate
      : `${firstDate.split(" ").slice(0, 2).join(" ")} – ${lastDate}`;

  const overallPayment = order.subBookings.every(
    (s) => s.paymentStatus === "Fully Paid",
  )
    ? { label: "Fully Paid", cls: "text-emerald-600" }
    : order.paymentMode === "Online"
      ? { label: "Advance Paid", cls: "text-amber-700" }
      : { label: "Cash — Pending", cls: "text-orange-600" };

  return (
    <>
      {/* ── Collapsed Row ── */}
      <tr
        onClick={() => setExpanded((p) => !p)}
        className={cn(
          "border-b border-[#f0f0f4] cursor-pointer transition-all",
          expanded ? "bg-[#f4f4fa]" : "bg-white hover:bg-[#fafafd]",
        )}
      >
        <td className="pl-4 pr-1 py-3.5 w-8">
          <div
            className={cn(
              "h-6 w-6 rounded-md flex items-center justify-center transition-all",
              expanded
                ? "bg-[#1a1a2e] text-white"
                : "text-[#bbb] hover:text-[#666]",
            )}
          >
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </div>
        </td>

        <td className="px-3 py-3.5">
          <p className="text-[12px] text-[#1a1a2e]" style={{ fontWeight: 600 }}>
            {order.orderId}
          </p>
          <span
            className="text-[9px] bg-[#e8ecff] text-[#4455cc] px-1.5 py-0.5 rounded mt-1 inline-block"
            style={{ fontWeight: 500 }}
          >
            {order.orderType}
          </span>
        </td>

        <td className="px-3 py-3.5 max-w-[180px]">
          <p
            className="text-[12px] text-[#1a1a2e] truncate"
            style={{ fontWeight: 500 }}
          >
            {order.project}
          </p>
          <p className="text-[10px] text-[#9b9bac] mt-0.5">{order.orderDate}</p>
        </td>

        <td className="px-3 py-3.5">
          <div className="flex items-center">
            {order.subBookings.slice(0, 4).map((sub, i) => (
              <div
                key={sub.subId}
                title={sub.agencyName}
                className="h-6 w-6 rounded-full bg-gradient-to-br from-[#2a2a44] to-[#4455aa] border-2 border-white flex items-center justify-center text-[8px] text-white"
                style={{
                  fontWeight: 700,
                  marginLeft: i > 0 ? "-6px" : "0",
                  zIndex: 10 - i,
                }}
              >
                {sub.agencyName.substring(0, 1)}
              </div>
            ))}
          </div>
          <p className="text-[10px] text-[#9b9bac] mt-1">
            {order.totalAgencies} agenc{order.totalAgencies === 1 ? "y" : "ies"}
          </p>
        </td>

        <td className="px-3 py-3.5">
          <div className="flex items-center gap-1.5">
            {[
              ...new Set(
                order.subBookings.flatMap((s) => s.items.map((i) => i.type)),
              ),
            ]
              .slice(0, 3)
              .map((type) => {
                const cfg = ITEM_TYPE_CFG[type] || ITEM_TYPE_CFG["Equipment"];
                return (
                  <div
                    key={type}
                    title={type}
                    className={cn(
                      "h-5 w-5 rounded-md flex items-center justify-center",
                      cfg.bg,
                      cfg.text,
                    )}
                  >
                    {cloneElement(
                      cfg.icon as ReactElement<{ className?: string }>,
                      {
                        className: "h-3 w-3",
                      },
                    )}
                  </div>
                );
              })}
          </div>
          <p className="text-[10px] text-[#9b9bac] mt-1">
            {order.totalItems} item{order.totalItems !== 1 ? "s" : ""}
          </p>
        </td>

        <td className="px-3 py-3.5 max-w-[120px]">
          <p className="text-[10px] text-[#555] leading-relaxed">{dateLabel}</p>
        </td>

        <td className="px-3 py-3.5">
          <p className="text-[13px] text-[#1a1a2e]" style={{ fontWeight: 700 }}>
            {formatINR(order.grandTotal)}
          </p>
          <p className="text-[9px] text-amber-600 mt-0.5">
            Adv: {formatINR(order.advancePaid)}
          </p>
        </td>

        <td className="px-3 py-3.5">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] border",
              statusCfg.badge,
              statusCfg.text,
            )}
            style={{ fontWeight: 500 }}
          >
            <span className={cn("h-1.5 w-1.5 rounded-full", statusCfg.dot)} />
            {statusCfg.label}
          </span>
        </td>

        <td className="px-3 py-3.5">
          <span
            className={cn("text-[10px]", overallPayment.cls)}
            style={{ fontWeight: 500 }}
          >
            {overallPayment.label}
          </span>
        </td>

        <td className="px-3 py-3.5 pr-4">
          <span
            className={cn(
              "inline-flex items-center gap-1 px-2 py-1 rounded-md text-[10px] border",
              payModeCfg?.badge,
              payModeCfg?.text,
            )}
            style={{ fontWeight: 500 }}
          >
            {payModeCfg?.icon}
            {order.paymentMode}
          </span>
        </td>
      </tr>

      {/* ── Expanded Panel ── */}
      {expanded && (
        <tr className="bg-[#f4f4fa]">
          <td colSpan={10} className="px-5 pb-6 pt-3">
            <div className="space-y-4">
              {/* Financial Summary Banner */}
              <div className="bg-white rounded-xl border border-[#e8e8f0] overflow-hidden">
                <div className="flex items-center gap-2 px-5 py-3 border-b border-[#f0f0f8]">
                  <ShoppingBag className="h-3.5 w-3.5 text-[#8888aa]" />
                  <span
                    className="text-[10px] text-[#8888aa] uppercase tracking-wider"
                    style={{ fontWeight: 600 }}
                  >
                    Order Summary — {order.orderId}
                  </span>
                  <span className="text-[9px] text-[#bbbbc8] ml-auto">
                    Placed {order.orderDate} · {order.totalAgencies} agencies ·{" "}
                    {order.totalItems} items
                  </span>
                </div>
                <div className="grid grid-cols-5 divide-x divide-[#f0f0f8]">
                  {[
                    {
                      label: "Subtotal",
                      val: `₹${order.cartSubtotal.toLocaleString("en-IN")}`,
                      sub: `${order.totalItems} items`,
                      color: "",
                    },
                    {
                      label: "Platform (2%)",
                      val: `₹${order.platformFee.toLocaleString("en-IN")}`,
                      sub: "",
                      color: "",
                    },
                    {
                      label: "GST (18%)",
                      val: `₹${order.gst.toLocaleString("en-IN")}`,
                      sub: "",
                      color: "",
                    },
                    {
                      label: "Grand Total",
                      val: `₹${order.grandTotal.toLocaleString("en-IN")}`,
                      sub: "",
                      color: "text-[#3355ff]",
                      highlight: true,
                    },
                    {
                      label:
                        order.paymentMode === "Online"
                          ? "Advance Paid (30%)"
                          : "Cash Advance Due",
                      val: `₹${order.advancePaid.toLocaleString("en-IN")}`,
                      sub: `Bal due: ₹${order.balanceDue.toLocaleString("en-IN")}`,
                      color: "text-amber-800",
                      amber: true,
                    },
                  ].map((col: any) => (
                    <div
                      key={col.label}
                      className={cn(
                        "px-5 py-4",
                        col.amber
                          ? "bg-amber-50"
                          : col.highlight
                            ? "bg-[#f4f6ff]"
                            : "",
                      )}
                    >
                      <p
                        className="text-[9px] text-[#9b9bac] uppercase tracking-wide mb-1"
                        style={{ fontWeight: 600 }}
                      >
                        {col.label}
                      </p>
                      <p
                        className={cn(
                          "text-[16px]",
                          col.color || "text-[#1a1a2e]",
                        )}
                        style={{ fontWeight: 700 }}
                      >
                        {col.val}
                      </p>
                      {col.sub && (
                        <p className="text-[9px] text-[#9b9bac] mt-0.5">
                          {col.sub}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Progress Tracker */}
              <div className="bg-white rounded-xl border border-[#e8e8f0] px-5 py-4">
                <p
                  className="text-[10px] text-[#8888aa] uppercase tracking-wider mb-3"
                  style={{ fontWeight: 600 }}
                >
                  Agency Confirmation Progress
                </p>
                <div className="flex items-center gap-3">
                  {order.subBookings.map((sub, idx) => {
                    const cfg = SUB_STATUS_CFG[sub.status];
                    return (
                      <Fragment key={sub.subId}>
                        <div className="flex items-center gap-2">
                          <div
                            className={cn(
                              "h-7 w-7 rounded-full flex items-center justify-center text-[9px] border-2",
                              cfg.badge,
                              cfg.text,
                            )}
                            style={{ fontWeight: 700 }}
                          >
                            {idx + 1}
                          </div>
                          <div>
                            <p
                              className="text-[10px] text-[#1a1a2e]"
                              style={{ fontWeight: 600 }}
                            >
                              {sub.agencyName.split(" ")[0]}
                            </p>
                            <span
                              className={cn("text-[9px]", cfg.text)}
                              style={{ fontWeight: 500 }}
                            >
                              {cfg.label}
                            </span>
                          </div>
                        </div>
                        {idx < order.subBookings.length - 1 && (
                          <div className="flex-1 h-px bg-[#e8e8f0] mx-1" />
                        )}
                      </Fragment>
                    );
                  })}
                </div>
              </div>

              {/* Agency Cards */}
              <div>
                <p
                  className="text-[10px] text-[#8888aa] uppercase tracking-wider mb-2.5 pl-1"
                  style={{ fontWeight: 600 }}
                >
                  Agency-wise Breakdown — {order.totalAgencies} Agenc
                  {order.totalAgencies === 1 ? "y" : "ies"}
                </p>
                <div className="space-y-3">
                  {order.subBookings.map((sub) => (
                    <AgencySubCard
                      key={sub.subId}
                      sub={sub}
                      paymentMode={order.paymentMode}
                      onUpdateSub={handleUpdateSub}
                    />
                  ))}
                </div>
              </div>

              {/* Bottom Order Actions */}
              <div className="flex items-center gap-2 flex-wrap pt-1 border-t border-[#e8e8f0]">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-[11px] rounded-lg border-[#e0e0ec] gap-1.5 text-[#555] hover:text-[#1a1a2e]"
                  onClick={handleCopy}
                >
                  {copied ? (
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? "Copied!" : "Copy Order ID"}
                </Button>

                {order.invoiceGenerated ? (
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 text-[11px] rounded-lg border-[#e0e0ec] gap-1.5 text-[#555] hover:text-[#1a1a2e]"
                    onClick={() => toast.success("Order invoice downloaded")}
                  >
                    <Download className="h-3.5 w-3.5" /> Download Invoice
                  </Button>
                ) : (
                  order.overallStatus !== "Pending" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-[11px] rounded-lg border-emerald-200 gap-1.5 text-emerald-600 hover:text-emerald-700"
                      onClick={() => {
                        onUpdate(order.orderId, { invoiceGenerated: true });
                        toast.success("Invoice generated");
                      }}
                    >
                      <FileText className="h-3.5 w-3.5" /> Request Invoice
                    </Button>
                  )
                )}

                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-[11px] rounded-lg border-[#e0e0ec] gap-1.5 text-[#555] hover:text-[#1a1a2e]"
                  onClick={() => toast.info("Exporting order details…")}
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Export
                </Button>

                {order.overallStatus !== "Completed" &&
                  order.overallStatus !== "Cancelled" && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-8 text-[11px] rounded-lg border-red-200 gap-1.5 text-red-500 hover:text-red-700 ml-auto"
                      onClick={() => {
                        if (
                          confirm(
                            `Cancel entire order ${order.orderId}? All sub-bookings will be cancelled.`,
                          )
                        ) {
                          onUpdate(order.orderId, {
                            overallStatus: "Cancelled",
                          });
                          toast.success(`Order ${order.orderId} cancelled.`);
                        }
                      }}
                    >
                      <X className="h-3.5 w-3.5" /> Cancel Entire Order
                    </Button>
                  )}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}
