"use client";
import React from "react";
import { motion } from "motion/react";
import { Check, X } from "lucide-react";
import { SinglePlan } from "@/lib/api/listSubscriptionPlans";

interface ComparisonRow {
    type: string;
    key: string;
    label: string;
}

interface PricingComparisonTableProps {
    activePlans: SinglePlan[];
    comparisonRows: ComparisonRow[];
    featureIconMap: Record<string, any>;
    defaultFeatureIcon?: React.ComponentType<{ className?: string }>;
}

export const PricingComparisonTable = ({
    activePlans,
    comparisonRows,
    featureIconMap,
    defaultFeatureIcon,
}: PricingComparisonTableProps) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-16"
        >
            <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 bg-zinc-100 text-zinc-600 px-3 py-1 rounded-full text-[11px] tracking-wider mb-4">
                    COMPARE PLANS
                </div>
                <h2 className="tracking-tight text-black mb-1 text-[36px]">Everything You Need, At Every Tier</h2>
                <p className="text-zinc-400 text-sm">All plans include core features — upgrade for more capacity and categories.</p>
            </div>

            <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-md">
                <div className="grid grid-cols-4 bg-zinc-50 border-b border-zinc-200">
                    <div className="p-6 flex flex-col justify-center">
                        <span className="text-zinc-800 text-[16px] tracking-tight">Features</span>
                        <span className="text-xs text-zinc-400 mt-0.5">Included in all plans</span>
                    </div>
                    {activePlans?.map((plan) => (
                        <div key={plan.id} className="p-6 text-center border-l border-zinc-200">
                            <div className="flex items-center justify-center gap-2 mb-1">
                                <span className="text-zinc-800 text-[16px] font-bold">{plan.name}</span>
                                {plan.prices?.[0].is_most_popular && (
                                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-600">Popular</span>
                                )}
                            </div>
                            <div className="text-zinc-900 text-lg tracking-tight font-semibold">
                                ₹{plan.prices?.[0]?.amount ?? "N/A"}
                                <span className="text-zinc-400 text-xs ml-0.5 font-normal">/Month</span>
                            </div>
                        </div>
                    ))}
                </div>

                <div>
                    {comparisonRows.map((row, i) => {
                        // Exact map hit, then a keyword fallback for tiered
                        // labels ("Apply for Auditions upto 25/50"), then a
                        // generic icon so a row is never left blank.
                        const matchKey = Object.keys(featureIconMap).find(
                            (k) => row.label === k || row.label.startsWith(k.replace(/ upto.*$/, "")),
                        );
                        const Icon =
                            featureIconMap[row.label] ||
                            (matchKey ? featureIconMap[matchKey] : undefined) ||
                            defaultFeatureIcon;
                        return (
                            <div key={`row-${i}`} className="grid grid-cols-4 border-b border-zinc-100 last:border-b-0 bg-white hover:bg-zinc-50/50 transition-colors duration-150">
                                <div className="px-6 py-4 flex items-center gap-3">
                                    <div className="h-7 w-7 rounded-lg bg-zinc-100 flex items-center justify-center shrink-0">
                                        {Icon && <Icon className="h-3.5 w-3.5 text-zinc-500" />}
                                    </div>
                                    <span className="text-sm text-zinc-700">{row.label}</span>
                                </div>
                                {activePlans.map((plan) => {
                                    let cellContent: React.ReactNode = null;
                                    if (row.type === "limit") {
                                        const limit = plan.limits.find((l) => l.key === row.key);
                                        cellContent = <span className="text-zinc-600 text-sm">{limit?.label ?? "—"}</span>;
                                    }
                                    if (row.type === "feature") {
                                        const feature = plan.features.find((f) => f.feature === row.key);
                                        cellContent = feature?.enabled
                                            ? <Check className="h-4 w-4 text-emerald-500" />
                                            : <X className="h-4 w-4 text-red-400" />;
                                    }
                                    return (
                                        <div key={plan.id} className="px-6 py-4 text-sm text-center border-l border-zinc-50 flex items-center justify-center">
                                            {cellContent}
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })}
                </div>
            </div>
        </motion.div>
    );
};
