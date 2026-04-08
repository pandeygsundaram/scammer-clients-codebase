"use client";
import React from "react";
import { motion } from "motion/react";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export type BillingCycle = "monthly" | "yearly";

interface PricingHeaderProps {
    title?: string;
    description?: string;
    billingCycle: BillingCycle;
    setBillingCycle: (cycle: BillingCycle) => void;
}

export const PricingHeader = ({
    title,
    description,
    billingCycle,
    setBillingCycle,
}: PricingHeaderProps) => {
    return (
        <div className="relative overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,var(--tw-gradient-stops))] from-zinc-100 via-white to-white" />
            <div className="relative max-w-6xl mx-auto px-4 pt-12 pb-4 text-center">
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
                    <div className="inline-flex items-center gap-2 bg-black text-white px-4 py-1.5 rounded-full text-xs tracking-wide mb-4">
                        <Sparkles className="h-3.5 w-3.5" />
                        PLANS & PRICING
                    </div>
                    <h1 className="text-4xl md:text-5xl tracking-tight text-black mb-2 font-[Inter]">{title}</h1>
                    <p className="text-zinc-500 text-lg max-w-4xl mx-auto mb-6 font-[Inter]">{description}</p>

                    <div className="flex flex-col items-center gap-1.5">
                        <div className="inline-flex items-center bg-zinc-100 rounded-full p-1 border border-zinc-200">
                            <button
                                onClick={() => setBillingCycle("monthly")}
                                className={cn("px-6 py-2.5 rounded-full text-sm transition-all duration-300 cursor-pointer",
                                    billingCycle === "monthly" ? "bg-blue-600 text-white shadow-lg" : "text-zinc-600 hover:text-blue-600")}
                            >Monthly</button>
                            <button
                                onClick={() => setBillingCycle("yearly")}
                                className={cn("px-6 py-2.5 rounded-full text-sm transition-all duration-300 cursor-pointer",
                                    billingCycle === "yearly" ? "bg-blue-600 text-white shadow-lg" : "text-zinc-600 hover:text-blue-600")}
                            >Yearly</button>
                        </div>
                        <p className="text-xs font-medium text-emerald-600 font-[Inter]">Save 10% on a yearly subscription</p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};
