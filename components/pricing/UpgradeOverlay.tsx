"use client";
import { useState, useEffect } from "react";

type Props = {
  plan: {
    id: string;
    name: string;
    price: number;
    period?: string;
  } | null;
  open: boolean;
  onClose: () => void;
};

export default function UpgradeOverlay({ plan, open, onClose }: Props) {
  const [qty, setQty] = useState(1);
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "yearly">("monthly");
  const [offerCode, setOfferCode] = useState("");
  // local mounted/visible state so we can animate out before unmounting
  const [isMounted, setIsMounted] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    // When open becomes true, mount and animate in
    if (open) {
      setIsMounted(true);
      // prevent background scroll while mounted
      document.body.classList.add("overflow-hidden");
      // trigger enter animation on next tick
      setTimeout(() => setIsAnimating(true), 10);
      return;
    }

    // When open becomes false but overlay is mounted, animate out then unmount
    if (!open && isMounted) {
      setIsAnimating(false);
      // wait for animation duration before unmounting
      const t = setTimeout(() => {
        setIsMounted(false);
        document.body.classList.remove("overflow-hidden");
      }, 300);
      return () => clearTimeout(t);
    }

    // cleanup if component unmounts for any other reason
    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [open, isMounted]);

  // keep rendered while animating out
  if ((!open && !isMounted) || !plan) return null;

  const total = plan.price * qty;

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop with fade */}
      <div
        className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ease-in-out ${isAnimating ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
        aria-hidden
      />

      <aside
        className={`ml-auto w-full sm:w-[420px] bg-white shadow-2xl p-6 overflow-auto max-h-screen transform transition-transform duration-300 ease-in-out ${
          isAnimating ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Header */}
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center " onClick={onClose}>
            <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" d="M3 7h18M3 12h18M3 17h18" />
            </svg>
          </div>
          {/* <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-sm font-medium">
            Close
          </button> */}
        </div>

        <h2 className="text-xl font-semibold mb-1">Upgrade Plan</h2>

        {/* Plan Name */}
        <div className="text-sm font-medium text-gray-600 mb-4">{plan.name} Plan</div>

        {/* Billing Period Toggle */}
        <div className="flex items-center justify-between mb-6">
          <span className="text-sm text-gray-600">Billed</span>
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setBillingPeriod("monthly")}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                billingPeriod === "monthly"
                  ? "bg-blue-100 text-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingPeriod("yearly")}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                billingPeriod === "yearly"
                  ? "bg-blue-100 text-blue-600"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              Yearly
            </button>
          </div>
        </div>

        {/* Total Users */}
        <div className="mb-6">
          <label className="block text-sm text-gray-600 mb-2">
            Total users on this plan
          </label>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <button
                className="w-8 h-8 border border-gray-300 rounded flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                -
              </button>
              <div className="w-12 text-center border border-gray-300 rounded px-3 py-1 text-sm font-medium">{qty}</div>
              <button
                className="w-8 h-8 border border-gray-300 rounded flex items-center justify-center text-gray-500 hover:bg-gray-50 transition-colors"
                onClick={() => setQty((q) => q + 1)}
              >
                +
              </button>
            </div>
            <button className="text-blue-600 text-sm hover:underline flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Info
            </button>
          </div>
        </div>

        {/* Payment Details */}
        <div className="mb-6">
          <label className="block text-sm text-gray-600 mb-3">Payment details</label>
          <div className="space-y-3">
            <div className="border border-gray-300 rounded-lg p-3 bg-gray-50">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-gray-500">Card number</span>
                <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <div className="text-sm text-gray-900 font-mono">**** **** **** 3456</div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Expires</label>
                <input
                  type="text"
                  placeholder="MM/YY"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">CVC</label>
                <input
                  type="text"
                  placeholder="CVC"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Offer Code (optional)</label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  placeholder="Enter code"
                  value={offerCode}
                  onChange={(e) => setOfferCode(e.target.value)}
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button className="px-4 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors">
                  Apply
                </button>
              </div>
              <button className="mt-1 text-xs text-gray-500 hover:underline">Hide Offer Code</button>
            </div>
          </div>
        </div>

        {/* Summary and CTA */}
        <div className="border-t border-gray-200 pt-4">
          <div className="flex items-center justify-between mb-1">
            <div>
              <div className="font-medium text-gray-900 text-sm">Updated Plan Summary</div>
              <div className="text-xs text-gray-500">{plan.name} {qty} users / month</div>
            </div>
            <div className="text-lg font-semibold text-gray-900">${total}</div>
          </div>
          <div className="text-xs text-gray-500 mb-6">Total Due ${total}</div>
          <button
            onClick={() => alert(`Mock upgrade: ${plan.name} x${qty} — $${total}`)}
            className="w-full bg-blue-600 text-white py-3 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Upgrade Now
          </button>
        </div>
      </aside>
    </div>
  );
}