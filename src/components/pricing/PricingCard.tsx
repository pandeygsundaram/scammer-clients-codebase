"use client";
import React from "react";
import { motion } from "motion/react";
import { Check, Package, Layers, Users } from "lucide-react";
import { cn, formatCurrencyINR } from "@/lib/utils";
import { SinglePlan } from "@/lib/api/listSubscriptionPlans";

interface PricingCardProps {
    plan: SinglePlan;
    billingCycle: "monthly" | "yearly";
    onSelect: () => void;
    onStartTrial: () => void;
    subStatus: {
        isActive: boolean;
        isTrial: boolean;
        isExpired: boolean;
        daysLeft: number;
    } | null;
    index: number;
}

export const PricingCard = ({
    plan,
    billingCycle,
    onSelect,
    onStartTrial,
    subStatus,
    index,
}: PricingCardProps) => {
    const priceData = plan?.prices?.find(p => p.period === billingCycle) || plan?.prices?.[0];
    const savingsPercent = priceData?.discount_percentage ?? 0;
    const inventoryLimit = plan?.limits?.find(l => l.key === "inventory_limit");

    const getLimitsIcon = (key: string) => {
        if (key.includes("inventory_limit")) return Layers;
        if (key.includes("user_limit")) return Users;
        return Check;
    };

    const getFeatureIcon = (feature: string) => {
        const f = feature.toLowerCase();
        // Simplified icon mapping for now, can be expanded or passed as a prop if needed
        return Check;
    };

    const showBuyNow = subStatus?.isExpired || (subStatus?.isActive && !subStatus?.isTrial);

    return (
        <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className={cn(
                "relative flex flex-col rounded-2xl border-2 transition-all duration-300 hover:shadow-xl",
                priceData?.is_most_popular
                    ? "border-zinc-200 bg-white text-zinc-900 hover:border-zinc-400 shadow-2xl z-10"
                    : "border-zinc-200 bg-white text-zinc-900 hover:border-zinc-400",
            )}
        >
            {priceData?.is_most_popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                    <div className="bg-white text-black px-5 py-1.5 rounded-full text-xs tracking-wider flex items-center gap-1.5 shadow-lg border border-zinc-200">
                        MOST POPULAR
                    </div>
                </div>
            )}

            <div className="p-6 flex-1 flex flex-col">
                <div className="mb-6">
                    <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-[24px] font-bold">{plan.name}</h3>
                    </div>
                    <p className="text-sm text-zinc-500 truncate">{priceData.tagline}</p>
                </div>

                <div className="mb-6">
                    <div className="flex items-baseline gap-1">
                        <span className="text-4xl tracking-tight font-semibold">
                            {billingCycle === "yearly"
                                ? formatCurrencyINR(priceData?.display_monthly_equivalent)
                                : formatCurrencyINR(priceData?.amount)}
                        </span>
                        <span className="text-sm text-zinc-500">/Month</span>
                    </div>
                    <div className="flex items-center gap-3 mt-2">
                        <span className="text-sm text-zinc-400">
                            <span className="line-through">
                                {billingCycle === "yearly"
                                    ? formatCurrencyINR(priceData?.display_regular_monthly_equivalent)
                                    : formatCurrencyINR(priceData?.actual_amount)}
                            </span>/mo
                        </span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                            Save {savingsPercent}%
                        </span>
                    </div>
                    {billingCycle === "yearly" && (
                        <p className="text-xs mt-1.5 text-zinc-400">Billed {formatCurrencyINR(priceData?.amount)}/year</p>
                    )}
                    {billingCycle === "monthly" && (
                        <p className="text-xs mt-1.5 text-zinc-400">Launch price - Limited time offer</p>
                    )}
                </div>

                {inventoryLimit && (
                    <div className="rounded-xl px-4 py-3 mb-6 border bg-zinc-50 border-zinc-200">
                        <div className="flex items-center gap-3">
                            <Package className="h-5 w-5 text-black" />
                            <div><p className="text-sm">{inventoryLimit?.label}</p></div>
                        </div>
                    </div>
                )}

                <button
                    onClick={() => {
                        if (showBuyNow) {
                            onSelect();
                        } else {
                            onStartTrial();
                        }
                    }}
                    className="w-full h-12 text-sm tracking-wide mb-6 transition-all duration-300 bg-white text-blue-600 border border-zinc-300 hover:border-blue-400 hover:bg-blue-50 shadow-sm rounded-lg flex items-center justify-center cursor-pointer"
                    style={{ borderRadius: "10px" }}
                >
                    {showBuyNow ? "Start a trial" : "Start a trial"}
                </button>

                <div className="border-t mb-6 border-zinc-200" />

                <div className="space-y-3 flex-1">
                    <p className="tracking-wide text-zinc-500 text-[10px] font-bold">EVERYTHING INCLUDED:</p>
                    {plan.limits.map((item, i) => (
                        <div key={i} className="flex items-start gap-3">
                            <div className="h-5 w-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-zinc-100">
                                {React.createElement(getLimitsIcon(item.key), { className: "h-3 w-3 text-black" })}
                            </div>
                            <span className="text-sm text-zinc-600">{item.label}</span>
                        </div>
                    ))}
                    {plan.features.filter(f => f.enabled).map((featureObj, i) => (
                        <div key={i} className="flex items-start gap-3">
                            <div className="h-5 w-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-zinc-100">
                                {React.createElement(Check, { className: "h-3 w-3 text-black" })}
                            </div>
                            <span className="text-sm text-zinc-600">{featureObj.feature}</span>
                        </div>
                    ))}
                </div>
            </div>
        </motion.div>
    );
};
