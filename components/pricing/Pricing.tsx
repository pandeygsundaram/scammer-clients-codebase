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
        <div
            className="min-h-screen flex flex-col items-center justify-center px-4 py-16"
        
        >
            {/* ======= HEADER ======= */}
            <h1 className="text-3xl font-bold text-white text-center mb-8">
                Your Story, Your Budget, Our Plans
            </h1>

            {/* ======= TEAM/ORG TOGGLE ======= */}
            <div className="flex bg-white rounded-full p-1 mb-8">
                <button
                    onClick={() => setActiveTab("team")}
                    className={`cursor-pointer px-6 py-2 text-sm font-medium rounded-full transition ${activeTab === "team"
                            ? "bg-orange-400 text-white"
                            : "text-gray-600 hover:text-gray-800"
                        }`}
                >
                    For Small Teams
                </button>
                <button
                    onClick={() => setActiveTab("org")}
                    className={`cursor-pointer px-6 py-2 text-sm font-medium rounded-full transition ${activeTab === "org"
                            ? "bg-orange-400 text-white"
                            : "text-gray-600 hover:text-gray-800"
                        }`}
                >
                    For Organizations
                </button>
            </div>

            {/* ======= MONTHLY / YEARLY SWITCH ======= */}
            <div className="flex items-center gap-3 mb-12">
                <span
                    className={`text-sm font-medium ${!isYearly ? "text-white" : "text-blue-200"
                        }`}
                >
                    Monthly
                </span>

                <Switch
                    checked={isYearly}
                    className="cursor-pointer"
                    onCheckedChange={(v) => setIsYearly(Boolean(v))}
                />

                <span
                    className={`text-sm font-medium ${isYearly ? "text-white" : "text-blue-200"
                        }`}
                >
                    Yearly <span className="text-yellow-200 text-xs">(Save 15%)</span>
                </span>
            </div>

            {/* ======= PRICING CARDS ======= */}
            <div className="flex flex-wrap justify-center gap-8">
                {PLANS.map((p) => {
                    const price = isYearly ? Math.round(p.price * 12 * 0.85) : p.price;
                    return (
                        <div
                            key={p.id}
                            className="w-72 bg-white rounded-3xl shadow-lg p-8 flex flex-col text-left relative"
                            style={{

                            }}
                        >
                            <h3 className="font-semibold text-xl text-gray-900">
                                {p.name}
                            </h3>

                            <div className="text-4xl font-bold text-blue-600 mt-4">
                                ${price}
                                <span className="text-base font-medium text-gray-400">
                                    /mo
                                </span>
                            </div>

                            <p className="text-sm text-gray-500 mt-3 leading-relaxed">
                                All the must-have tools you need to kickstart any creative
                                project.
                            </p>

                            <button
                                onClick={() => {
                                    setSelected(p);
                                    setOpen(true);
                                }}
                                className="cursor-pointer mt-6 w-full bg-blue-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-blue-700 transition"
                            >
                                Upgrade to {p.name.toLowerCase()}
                            </button>

                            <div className="mt-6 text-sm text-gray-800">
                                <strong>Key Features include :</strong>
                                <ul className="mt-3 space-y-1">
                                    <li>✅ 2 users</li>
                                    <li>✅ Scriptwriting & Docs</li>
                                    <li>✅ Breakdown & scheduling</li>
                                    <li>✅ Task & calendar</li>
                                </ul>

                                <a
                                    href="#"
                                    className="mt-4 inline-block text-blue-600 font-medium"
                                >
                                    Start Your 30 Day Free Trial
                                </a>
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
