import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  Filter,
} from "lucide-react";
import { MOCK_INVOICES, STATUS_STYLES } from "../config";
import { cn } from "@/lib/utils";
import { formatINR } from "../utils";

const STATUS_ICONS: Record<string, React.ReactNode> = {
  Paid: <CheckCircle2 className="h-3 w-3" />,
  Pending: <AlertCircle className="h-3 w-3" />,
  Processing: <Clock className="h-3 w-3" />,
};

export function PaymentInvoiceView() {
  const totalPaid = MOCK_INVOICES.filter((i) => i.status === "Paid").reduce(
    (s, i) => s + i.amount,
    0,
  );
  const totalPending = MOCK_INVOICES.filter(
    (i) => i.status === "Pending",
  ).reduce((s, i) => s + i.amount, 0);
  const totalProcessing = MOCK_INVOICES.filter(
    (i) => i.status === "Processing",
  ).reduce((s, i) => s + i.amount, 0);

  return (
    <div className="p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl text-zinc-900" style={{ fontWeight: 600 }}>
            Payment & Invoice
          </h2>
          <p className="text-sm text-zinc-500 mt-0.5">
            Track all rental payments and download invoices
          </p>
        </div>
        <Button
          size="sm"
          className="gap-2 bg-zinc-900 hover:bg-zinc-700 text-white rounded-xl h-9 px-4"
        >
          <Download className="h-3.5 w-3.5" />
          Export All
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        {[
          {
            label: "Total Paid",
            value: totalPaid,
            icon: <CheckCircle2 className="h-4 w-4 text-emerald-600" />,
            color: "bg-emerald-50 border-emerald-100",
          },
          {
            label: "Pending Payment",
            value: totalPending,
            icon: <AlertCircle className="h-4 w-4 text-amber-600" />,
            color: "bg-amber-50 border-amber-100",
          },
          {
            label: "Processing",
            value: totalProcessing,
            icon: <Clock className="h-4 w-4 text-blue-600" />,
            color: "bg-blue-50 border-blue-100",
          },
        ].map((card) => (
          <div
            key={card.label}
            className={cn(
              "rounded-xl border p-4 flex items-center gap-3",
              card.color,
            )}
          >
            <div className="h-9 w-9 rounded-lg bg-white flex items-center justify-center shadow-sm border border-white">
              {card.icon}
            </div>
            <div>
              <p className="text-xs text-zinc-500">{card.label}</p>
              <p
                className="text-base text-zinc-900 mt-0.5"
                style={{ fontWeight: 600 }}
              >
                {formatINR(card.value)}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Invoice Table */}
      <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100">
          <p className="text-sm text-zinc-900" style={{ fontWeight: 600 }}>
            All Invoices
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 h-8 text-xs rounded-lg border-zinc-200 text-zinc-600"
            >
              <Filter className="h-3 w-3" /> Filter
            </Button>
          </div>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-100 bg-zinc-50">
              {[
                "Invoice ID",
                "Item",
                "Agency / City",
                "Date",
                "Days",
                "Amount",
                "Status",
                "",
              ].map((h) => (
                <th
                  key={h}
                  className="text-left px-5 py-3 text-xs text-zinc-500"
                  style={{ fontWeight: 500 }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {MOCK_INVOICES.map((inv, idx) => (
              <tr
                key={inv.id}
                className={cn(
                  "border-b border-zinc-50 hover:bg-zinc-50 transition-colors",
                  idx === MOCK_INVOICES.length - 1 && "border-none",
                )}
              >
                <td className="px-5 py-3.5">
                  <span className="text-xs text-zinc-400 font-mono">
                    {inv.id}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <p
                    className="text-zinc-900 truncate max-w-[160px]"
                    style={{ fontWeight: 500 }}
                  >
                    {inv.item}
                  </p>
                </td>
                <td className="px-5 py-3.5">
                  <p className="text-zinc-600 text-xs">{inv.agency}</p>
                  <p className="text-zinc-400 text-[10px]">{inv.city}</p>
                </td>
                <td className="px-5 py-3.5 text-zinc-500 text-xs whitespace-nowrap">
                  {inv.date}
                </td>
                <td className="px-5 py-3.5 text-zinc-500 text-xs">
                  {inv.days}d
                </td>
                <td className="px-5 py-3.5">
                  <span className="text-zinc-900" style={{ fontWeight: 600 }}>
                    {formatINR(inv.amount)}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 px-2 py-1 rounded-full text-[10px] border",
                      STATUS_STYLES[inv.status],
                    )}
                  >
                    {STATUS_ICONS[inv.status]}
                    {inv.status}
                  </span>
                </td>
                <td className="px-5 py-3.5">
                  <button className="flex items-center gap-1 text-[10px] text-zinc-400 hover:text-zinc-700 transition-colors">
                    <Eye className="h-3 w-3" /> View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
