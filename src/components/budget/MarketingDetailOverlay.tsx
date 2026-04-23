"use client";

import { X, Plus } from "lucide-react";
import { useState } from "react";

export interface MarketingItem {
  id: string;
  name: string;
  description: string;
  category: string;
  imageUrl?: string;
  basePrice: number;
}

interface MarketingDetailOverlayProps {
  item: MarketingItem | null;
  onClose: () => void;
  onAddToList?: (item: MarketingItem) => void;
}

const AD_FORMATS = [
  { label: "Custom Size (Per sq cm)", price: 450, sub: "Flexible dimensions" },
  { label: "Quarter Page", price: 125000, sub: "40 sq cm" },
  { label: "Half Page (Horizontal)", price: 245000, sub: "25cm × 33.4cm / 670 sq cm", highlight: true },
  { label: "Half Page (Vertical)", price: 220000, sub: "19cm × 53.6cm / 500 sq cm" },
  { label: "Full Page", price: 435000, sub: "19cm × 13.8cm / 1000 sq cm" },
  { label: "Double Page Spread (DPS)", price: 925000, sub: "2 pages combined" },
  { label: "Premium Jacket Ads", price: 0, sub: "" },
  { label: "Full Jacket (Front only)", price: 770000, sub: "Front cover wrap – first reader impact" },
];

export default function MarketingDetailOverlay({
  item,
  onClose,
  onAddToList,
}: MarketingDetailOverlayProps) {
  const [selectedFormat, setSelectedFormat] = useState("Half Page (Horizontal)");
  const [selectedDays, setSelectedDays] = useState<string[]>(["Friday"]);

  if (!item) return null;

  const selectedFormatData = AD_FORMATS.find((f) => f.label === selectedFormat);
  const baseAmount = selectedFormatData?.price ?? item.basePrice;
  const gst = Math.round(baseAmount * 0.18);
  const total = baseAmount + gst;

  function toggleDay(day: string) {
    setSelectedDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  }

  const DAYS_THIS_WEEK = [
    { day: "Friday", date: "April", price: 145000 },
    { day: "Saturday", price: 145000 },
    { day: "Sunday", price: 145000 },
  ];
  const DAYS_NEXT_WEEK = [
    { day: "Monday", price: 145000 },
    { day: "Tuesday", price: 145000 },
    { day: "Wednesday", price: 145000 },
    { day: "Thursday", price: 145000 },
  ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-[640px] h-full bg-white shadow-2xl overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">{item.name}</h2>
          <div className="flex items-center gap-3">
            <button className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer transition">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
            </button>
            <button className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer transition">
              <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
              </svg>
            </button>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer transition">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 px-6 py-4 overflow-y-auto">
          <p className="text-sm text-gray-500 mb-4 leading-relaxed">{item.description}</p>

          <div className="flex gap-4">
            {/* Left: Ad formats */}
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-gray-700 mb-1">Customize Ad</h4>
              <p className="text-xs text-gray-400 mb-3">Select Ad Format</p>

              <div className="space-y-1.5">
                {AD_FORMATS.map((fmt) => {
                  if (fmt.price === 0) {
                    return (
                      <p key={fmt.label} className="text-xs font-semibold text-orange-500 mt-3 mb-1">
                        ★ {fmt.label}
                      </p>
                    );
                  }
                  return (
                    <button
                      key={fmt.label}
                      onClick={() => setSelectedFormat(fmt.label)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-left transition cursor-pointer ${
                        selectedFormat === fmt.label
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-100 hover:border-gray-200"
                      }`}
                    >
                      <div>
                        <p className={`text-xs font-medium ${selectedFormat === fmt.label ? "text-blue-700" : "text-gray-800"}`}>
                          {fmt.label}
                        </p>
                        {fmt.sub && <p className="text-[10px] text-gray-400">{fmt.sub}</p>}
                      </div>
                      <span className="text-xs font-semibold text-gray-700 flex-shrink-0 ml-2">
                        ₹{fmt.price.toLocaleString("en-IN")}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Preview + days */}
            <div className="w-52 flex flex-col gap-4">
              <div className="rounded-xl bg-gray-100 h-32 flex items-center justify-center">
                <div className="w-20 h-20 border-2 border-dashed border-gray-400 rounded flex items-center justify-center">
                  <span className="text-xs text-gray-400 text-center leading-tight">
                    {selectedFormat.split(" ").slice(0, 2).join(" ")}
                    <br />{selectedFormatData?.sub.split("/")[0] ?? ""}
                  </span>
                </div>
              </div>

              {/* Publication Days */}
              <div>
                <p className="text-xs font-semibold text-gray-700 mb-2">
                  📅 Publication Days & Date
                </p>
                <p className="text-[10px] text-gray-400 mb-1">THIS WEEK</p>
                {DAYS_THIS_WEEK.map(({ day, price }) => (
                  <button
                    key={day}
                    onClick={() => toggleDay(day)}
                    className={`flex items-center justify-between w-full px-2 py-1.5 rounded-lg mb-1 transition cursor-pointer text-xs ${
                      selectedDays.includes(day)
                        ? "bg-blue-500 text-white"
                        : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <span>{day}</span>
                    <span>₹{price.toLocaleString("en-IN")}</span>
                  </button>
                ))}
                <p className="text-[10px] text-gray-400 mt-2 mb-1">NEXT WEEK</p>
                {DAYS_NEXT_WEEK.map(({ day, price }) => (
                  <button
                    key={day}
                    onClick={() => toggleDay(day)}
                    className={`flex items-center justify-between w-full px-2 py-1.5 rounded-lg mb-1 transition cursor-pointer text-xs ${
                      selectedDays.includes(day)
                        ? "bg-blue-500 text-white"
                        : "bg-gray-50 text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    <span>{day}</span>
                    <span>₹{price.toLocaleString("en-IN")}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Footer summary */}
        <div className="border-t border-gray-100 px-6 py-4">
          <div className="flex items-center justify-between mb-3">
            <div className="text-xs text-gray-500 space-y-1">
              <p>{selectedFormat}</p>
              <p>Base Amount: ₹{baseAmount.toLocaleString("en-IN")}</p>
              <p>GST (18%): ₹{gst.toLocaleString("en-IN")}</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-gray-400">TOTAL PAY</p>
              <p className="text-xl font-bold text-blue-600">₹{total.toLocaleString("en-IN")}</p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => onAddToList?.(item)}
              className="flex-1 border border-blue-500 text-blue-500 text-sm font-medium py-2.5 rounded-lg hover:bg-blue-50 transition cursor-pointer flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add to Budget List
            </button>
            <button className="flex-1 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold py-2.5 rounded-lg transition cursor-pointer">
              Book Now · ₹{total.toLocaleString("en-IN")}
            </button>
          </div>
          <button className="w-full text-center text-xs text-gray-400 hover:text-gray-600 mt-2 cursor-pointer">
            Need a custom Ad? Request Quote
          </button>
        </div>
      </div>
    </div>
  );
}
