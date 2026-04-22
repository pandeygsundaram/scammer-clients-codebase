"use client";

import { X, Plus, Star } from "lucide-react";
import { useState } from "react";

export interface RentalItem {
  id: string;
  name: string;
  category: string;
  location: string;
  experience?: string;
  rating?: number;
  pricePerDay: number;
  imageUrl?: string;
  description?: string;
}

interface RentalDetailOverlayProps {
  item: RentalItem | null;
  onClose: () => void;
  onAddToList?: (item: RentalItem) => void;
}

const RENTAL_SECTIONS = [
  { label: "Boom Academy", detail: "Double Room Studio | 2 Recording ..." },
  { label: "Microphones & Gear", detail: "AKG 414, Neumann TLM 103..." },
  { label: "DNS & Software", detail: "Pro Tools Ultimate, Waves Bundle..." },
  { label: "Feedback & Security", detail: "HDMI Secure System, Private Lounge..." },
  { label: "Monitoring & Power", detail: "Genelec 8050, Adam Audio A77x..." },
  { label: "Workstation & Power", detail: "Mac Pro M2, 64GB RAM, 4TB SSD..." },
  { label: "Sound Design & Library", detail: "Sound Design & Library resources..." },
  { label: "Tokyo Studio Rooms", detail: "Premium studio spaces in Tokyo..." },
  { label: "Import & Automation", detail: "Cross-platform import tools..." },
  { label: "Storage & Media Documentation", detail: "Storage solutions and media docs..." },
  { label: "Studio Policies & Guidelines", detail: "Rules and guidelines for use..." },
  { label: "Filming & Videography Calls", detail: "Complete video production support..." },
];

export default function RentalDetailOverlay({
  item,
  onClose,
  onAddToList,
}: RentalDetailOverlayProps) {
  const [selectedDays, setSelectedDays] = useState(1);
  const [selectedPackage, setSelectedPackage] = useState("Basic");

  if (!item) return null;

  const total = item.pricePerDay * selectedDays;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-[680px] h-full bg-white shadow-2xl overflow-y-auto flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 cursor-pointer transition"
            >
              ← Back
            </button>
            <span className="text-gray-300">|</span>
            <h2 className="text-lg font-bold text-gray-900">{item.name}</h2>
          </div>
          <div className="flex items-center gap-2">
            {item.rating && (
              <span className="flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full">
                <Star className="w-3 h-3 fill-green-500" /> {item.rating}
              </span>
            )}
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer transition">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Hero image */}
          <div className="h-52 bg-gradient-to-br from-gray-700 to-gray-900 relative overflow-hidden">
            {item.imageUrl ? (
              <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">
                <span className="text-5xl font-bold text-white/20">{item.name.charAt(0)}</span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
            <div className="absolute bottom-4 left-6">
              <p className="text-white font-bold text-lg">{item.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs bg-blue-500 text-white px-2 py-0.5 rounded-full">
                  {item.category}
                </span>
                <span className="text-xs text-white/70">📍 {item.location}</span>
              </div>
            </div>
          </div>

          {/* Gallery thumbnails */}
          <div className="flex gap-2 px-6 py-3 border-b border-gray-100">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`w-16 h-12 rounded-lg bg-gray-200 cursor-pointer overflow-hidden flex-shrink-0 ${
                  i === 0 ? "ring-2 ring-blue-500" : ""
                }`}
              />
            ))}
          </div>

          <div className="px-6 py-4 grid grid-cols-2 gap-6">
            {/* Left: info + specs */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-full bg-gray-200 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-gray-900">{item.name}</p>
                  <p className="text-xs text-gray-400">{item.category}</p>
                </div>
              </div>

              {item.description && (
                <p className="text-xs text-gray-500 leading-relaxed mb-4">{item.description}</p>
              )}

              <div className="space-y-2">
                {RENTAL_SECTIONS.map(({ label, detail }) => (
                  <div key={label} className="bg-gray-50 rounded-lg p-3">
                    <p className="text-xs font-semibold text-gray-700">{label}</p>
                    <p className="text-xs text-gray-400 mt-0.5 truncate">{detail}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: booking */}
            <div>
              <div className="bg-gray-50 rounded-xl p-4 sticky top-0">
                <p className="text-xs text-gray-400 mb-1">Commercial Quote</p>
                <p className="text-2xl font-bold text-gray-900 mb-4">
                  ₹{item.pricePerDay.toLocaleString("en-IN")}
                  <span className="text-sm font-normal text-gray-400"> / day</span>
                </p>

                {/* Select package */}
                <div className="mb-3">
                  <p className="text-xs font-semibold text-gray-600 mb-1">Select Package</p>
                  {["Basic", "Standard", "Premium"].map((pkg) => (
                    <button
                      key={pkg}
                      onClick={() => setSelectedPackage(pkg)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg mb-1 text-xs transition cursor-pointer ${
                        selectedPackage === pkg
                          ? "bg-blue-50 border border-blue-300 text-blue-700 font-semibold"
                          : "bg-white border border-gray-200 text-gray-700 hover:border-gray-300"
                      }`}
                    >
                      <span>{pkg}</span>
                      <span>₹{(item.pricePerDay * (pkg === "Standard" ? 1.5 : pkg === "Premium" ? 2 : 1)).toLocaleString("en-IN")}</span>
                    </button>
                  ))}
                </div>

                {/* Days picker */}
                <div className="mb-4">
                  <p className="text-xs font-semibold text-gray-600 mb-1">Shoot Days</p>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedDays(Math.max(1, selectedDays - 1))}
                      className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                    >
                      −
                    </button>
                    <span className="text-sm font-bold text-gray-900 w-8 text-center">{selectedDays}</span>
                    <button
                      onClick={() => setSelectedDays(selectedDays + 1)}
                      className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition cursor-pointer"
                    >
                      +
                    </button>
                    <span className="text-xs text-gray-400">days</span>
                  </div>
                </div>

                {/* Total */}
                <div className="border-t border-gray-200 pt-3 mb-3">
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                    <span>Base ({selectedDays} days)</span>
                    <span>₹{total.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex items-center justify-between font-bold text-sm text-gray-900">
                    <span>Total</span>
                    <span>₹{total.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                <button
                  onClick={() => onAddToList?.(item)}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold py-2.5 rounded-lg transition cursor-pointer mb-2"
                >
                  Add to Budget
                </button>
                <button className="w-full border border-gray-200 text-gray-700 text-sm font-medium py-2.5 rounded-lg hover:bg-gray-50 transition cursor-pointer">
                  View Details
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
