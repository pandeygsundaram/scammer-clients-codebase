"use client";

import { Plus, Receipt, Sparkles, Trash2 } from "lucide-react";
import { SectionLabel } from "./SectionLabel";
import { cn } from "@/lib/utils";
import { serviceTemplates } from "../config";
import { formatFullCurrency } from "../utils";
import { InvoiceItem } from "../types";
import { Dispatch, SetStateAction } from "react";

type Section3Props = {
  items: InvoiceItem[];
  setItems: Dispatch<SetStateAction<InvoiceItem[]>>;
  setShowTemplates: Dispatch<SetStateAction<boolean>>;
  showTemplates: boolean;
};

export const Section3 = ({
  items,
  setShowTemplates,
  showTemplates,
  setItems,
}: Section3Props) => {
  const addItem = () => {
    setItems((prev) => [
      ...prev,
      {
        id: `item-${Date.now()}`,
        description: "",
        qty: 1,
        unit: "unit",
        rate: 0,
        total: 0,
      },
    ]);
  };

  const updateItem = (
    id: string,
    field: keyof InvoiceItem,
    value: string | number,
  ) => {
    setItems((prev) =>
      prev.map((it) => {
        if (it.id !== id) return it;
        const updated = { ...it, [field]: value };
        if (field === "qty" || field === "rate") {
          updated.total = (updated.qty || 0) * (updated.rate || 0);
        }
        return updated;
      }),
    );
  };

  const addTemplate = (tmpl: (typeof serviceTemplates)[0]) => {
    const firstEmpty = items.find(
      (it) => it.description === "" && it.rate === 0,
    );
    if (firstEmpty) {
      updateItem(firstEmpty.id, "description", tmpl.description);
      setTimeout(() => {
        updateItem(firstEmpty.id, "rate", tmpl.rate);
        setItems((prev) =>
          prev.map((it) =>
            it.id === firstEmpty.id
              ? {
                  ...it,
                  description: tmpl.description,
                  rate: tmpl.rate,
                  total: tmpl.rate * (it.qty || 1),
                }
              : it,
          ),
        );
      }, 0);
    } else {
      setItems((prev) => [
        ...prev,
        {
          id: `item-${Date.now()}-${Math.random()}`,
          description: tmpl.description,
          qty: 1,
          unit: "unit",
          rate: tmpl.rate,
          total: tmpl.rate,
        },
      ]);
    }
    setShowTemplates(false);
  };

  const removeItem = (id: string) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  return (
    <section>
      <div className="flex items-center justify-between mb-3">
        <SectionLabel icon={Receipt} label="Line Items" number={3} />
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowTemplates(!showTemplates)}
            className={cn(
              "h-6 rounded-md border px-2 text-[11px] flex items-center gap-1 transition-colors",
              showTemplates
                ? "border-[#007FFF]/30 bg-[#007FFF]/[0.06] text-[#007FFF]"
                : "border-zinc-200 text-zinc-500 hover:border-zinc-300",
            )}
            style={{ fontWeight: 500 }}
          >
            <Sparkles className="h-2.5 w-2.5" /> Templates
          </button>
          <button
            type="button"
            onClick={addItem}
            className="h-6 rounded-md border border-[#007FFF]/30 px-2 text-[11px] text-[#007FFF] flex items-center gap-1 hover:bg-[#007FFF]/5 transition-colors"
            style={{ fontWeight: 500 }}
          >
            <Plus className="h-2.5 w-2.5" /> Add
          </button>
        </div>
      </div>

      {/* Templates bar */}
      {showTemplates && (
        <div className="bg-zinc-50 rounded-lg border border-zinc-200 p-2 mb-3">
          <p
            className="text-[9px] text-zinc-400 uppercase tracking-wider mb-1.5 px-0.5"
            style={{ fontWeight: 600 }}
          >
            Quick add
          </p>
          <div className="flex flex-wrap gap-1">
            {serviceTemplates.map((tmpl, i) => (
              <button
                key={i}
                type="button"
                onClick={() => addTemplate(tmpl)}
                className="rounded-md bg-white border border-zinc-200 px-2 py-1 text-[10px] text-zinc-700 hover:border-[#007FFF]/40 hover:bg-[#007FFF]/[0.03] transition-colors whitespace-nowrap"
              >
                {tmpl.description}{" "}
                <span className="text-zinc-400 ml-0.5">
                  {formatFullCurrency(tmpl.rate)}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Items table */}
      <div className="rounded-lg border border-zinc-200 overflow-hidden">
        {/* Header */}
        <div className="grid grid-cols-[1fr_70px_80px_100px_100px_32px] gap-0 bg-zinc-50 border-b border-zinc-200">
          <div
            className="px-3 py-2 text-[9px] text-zinc-400 uppercase tracking-wider"
            style={{ fontWeight: 600 }}
          >
            Description
          </div>
          <div
            className="px-2 py-2 text-[9px] text-zinc-400 uppercase tracking-wider text-center"
            style={{ fontWeight: 600 }}
          >
            Qty
          </div>
          <div
            className="px-2 py-2 text-[9px] text-zinc-400 uppercase tracking-wider text-center"
            style={{ fontWeight: 600 }}
          >
            Unit
          </div>
          <div
            className="px-2 py-2 text-[9px] text-zinc-400 uppercase tracking-wider text-right"
            style={{ fontWeight: 600 }}
          >
            Rate (₹)
          </div>
          <div
            className="px-2 py-2 text-[9px] text-zinc-400 uppercase tracking-wider text-right"
            style={{ fontWeight: 600 }}
          >
            Total
          </div>
          <div />
        </div>

        {/* Rows */}
        {items.map((item, idx) => (
          <div
            key={item.id}
            className={cn(
              "grid grid-cols-[1fr_70px_80px_100px_100px_32px] gap-0 items-center",
              idx > 0 && "border-t border-zinc-100",
            )}
          >
            <div className="px-1.5 py-1.5">
              <input
                type="text"
                placeholder="Item description..."
                value={item.description}
                onChange={(e) =>
                  updateItem(item.id, "description", e.target.value)
                }
                className="w-full h-7 px-2 text-[11px] text-zinc-800 rounded-md border border-transparent hover:border-zinc-200 focus:border-[#007FFF]/40 focus:ring-1 focus:ring-[#007FFF]/20 outline-none bg-transparent transition-colors"
              />
            </div>
            <div className="px-1 py-1.5">
              <input
                type="number"
                min={1}
                value={item.qty || ""}
                onChange={(e) =>
                  updateItem(item.id, "qty", parseInt(e.target.value) || 0)
                }
                className="w-full h-7 px-2 text-[11px] text-zinc-700 rounded-md border border-transparent hover:border-zinc-200 focus:border-[#007FFF]/40 focus:ring-1 focus:ring-[#007FFF]/20 outline-none text-center bg-transparent transition-colors"
              />
            </div>
            <div className="px-1 py-1.5">
              <select
                value={item.unit}
                onChange={(e) => updateItem(item.id, "unit", e.target.value)}
                className="w-full h-7 px-1 text-[11px] text-zinc-700 rounded-md border border-transparent hover:border-zinc-200 focus:border-[#007FFF]/40 focus:ring-1 focus:ring-[#007FFF]/20 outline-none text-center bg-transparent transition-colors appearance-none cursor-pointer"
              >
                <option value="unit">Unit</option>
                <option value="bundle">Bundle</option>
                <option value="callsheet">Callsheet</option>
                <option value="day">Day</option>
                <option value="days">Days</option>
                <option value="fixed">Fixed</option>
                <option value="hours">Hours</option>
                <option value="lot">Lot</option>
                <option value="package">Package</option>
                <option value="pieces">Pieces</option>
                <option value="session">Session</option>
                <option value="set">Set</option>
              </select>
            </div>
            <div className="px-1 py-1.5">
              <input
                type="number"
                min={0}
                value={item.rate || ""}
                onChange={(e) =>
                  updateItem(item.id, "rate", parseFloat(e.target.value) || 0)
                }
                className="w-full h-7 px-2 text-[11px] text-zinc-700 rounded-md border border-transparent hover:border-zinc-200 focus:border-[#007FFF]/40 focus:ring-1 focus:ring-[#007FFF]/20 outline-none text-right bg-transparent transition-colors"
              />
            </div>
            <div
              className="px-2 py-1.5 text-[11px] text-zinc-800 text-right"
              style={{ fontWeight: 500 }}
            >
              {item.total > 0 ? formatFullCurrency(item.total) : "\u2014"}
            </div>
            <div className="flex items-center justify-center">
              {items.length > 1 ? (
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  className="h-5 w-5 rounded flex items-center justify-center text-zinc-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="h-2.5 w-2.5" />
                </button>
              ) : (
                <div className="h-5 w-5" />
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};
