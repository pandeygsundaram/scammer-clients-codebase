"use client";
import { useState } from "react";
import UpgradeOverlay from "./UpgradeOverlay";
import { Switch } from "../ui/switch";

const PLANS = [
  { id: "creator", name: "Creator", price: 49 },
  { id: "visionary", name: "Visionary", price: 99 },
  { id: "studio", name: "Studio Pro", price: 149 },
];

export default function Pricing() {
  const [selected, setSelected] = useState<null | (typeof PLANS)[number]>(null);
  const [open, setOpen] = useState(false);
  const [isYearly, setIsYearly] = useState(false);
  const [activeTab, setActiveTab] = useState<"team" | "org">("team");

  return (
    <div className="w-full flex flex-col items-center text-center">
      {/* ======= HEADER ======= */}
      <h1 className="text-4xl md:text-5xl font-bold text-white mb-12 px-4 drop-shadow-lg">
        Your Story, Your Budget, Our Plans
      </h1>

      {/* ======= TEAM/ORG TOGGLE ======= */}
      <div className="flex bg-white/10 backdrop-blur-md rounded-full p-1 mb-12 shadow-xl border border-white/20">
        <button
          onClick={() => setActiveTab("team")}
          className={`cursor-pointer px-8 py-3 text-sm font-semibold rounded-full transition-all duration-300 backdrop-blur-sm ${
            activeTab === "team"
              ? "bg-orange-400/90 text-white shadow-lg shadow-orange-500/25 scale-105"
              : "text-white/80 hover:text-white hover:bg-white/20"
          }`}
        >
          For Small Teams
        </button>
        <button
          onClick={() => setActiveTab("org")}
          className={`cursor-pointer px-8 py-3 text-sm font-semibold rounded-full transition-all duration-300 backdrop-blur-sm ${
            activeTab === "org"
              ? "bg-orange-400/90 text-white shadow-lg shadow-orange-500/25 scale-105"
              : "text-white/80 hover:text-white hover:bg-white/20"
          }`}
        >
          For Organizations
        </button>
      </div>

      {/* ======= MONTHLY / YEARLY SWITCH ======= */}
      <div className="flex items-center gap-4 mb-16 bg-white/10 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/20">
        <span
          className={`text-lg font-semibold transition-colors ${
            !isYearly ? "text-white" : "text-blue-200"
          }`}
        >
          Monthly
        </span>

        <Switch
          checked={isYearly}
          className="w-12 h-6 data-[state=checked]:bg-orange-500"
          onCheckedChange={(v) => setIsYearly(Boolean(v))}
        />

        <span
          className={`text-lg font-semibold transition-colors ${
            isYearly ? "text-white" : "text-blue-200"
          }`}
        >
          Yearly <span className="text-yellow-200 text-sm">(Save 15%)</span>
        </span>
      </div>

      {/* ======= PRICING CARDS ======= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 w-full px-4 max-w-7xl mx-auto">
        {PLANS.map((p) => {
          const price = isYearly ? Math.round(p.price * 12 * 0.85) : p.price;
          return (
            <div
              key={p.id}
              className="group w-full max-w-sm bg-white/90 backdrop-blur-xl rounded-3xl shadow-2xl p-8 hover:shadow-3xl hover:-translate-y-2 transition-all duration-500 border border-white/50 hover:border-orange-200/50"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-orange-400/10 to-blue-400/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="relative">
                <h3 className="font-bold text-2xl text-gray-900 mb-6">
                  {p.name}
                </h3>

                <div className="text-5xl font-black text-blue-600 mb-6 drop-shadow-lg group-hover:text-orange-500 transition-colors">
                  ${price}
                  <span className="text-xl font-medium text-gray-500">
                    /mo
                  </span>
                </div>

                <p className="text-gray-600 mb-8 leading-relaxed text-sm">
                  All the must-have tools you need to kickstart any creative project.
                </p>

                <button
                  onClick={() => {
                    setSelected(p);
                    setOpen(true);
                  }}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4 rounded-2xl text-lg font-bold hover:from-blue-700 hover:to-blue-800 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 transition-all duration-300 mb-8"
                >
                  Upgrade to {p.name.toLowerCase()}
                </button>

                <div className="text-sm text-gray-800 space-y-3">
                  <p className="font-semibold mb-4 text-gray-900">Key Features:</p>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2">✅ 2 users</li>
                    <li className="flex items-center gap-2">✅ Scriptwriting & Docs</li>
                    <li className="flex items-center gap-2">✅ Breakdown & scheduling</li>
                    <li className="flex items-center gap-2">✅ Task & calendar</li>
                  </ul>

                  <a
                    href="#"
                    className="mt-6 inline-block text-blue-600 font-semibold hover:text-orange-500 transition-colors text-sm"
                  >
                    Start Your 30 Day Free Trial →
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <UpgradeOverlay
        plan={selected}
        open={open}
        onClose={() => setOpen(false)}
      />
    </div>
  );
}
