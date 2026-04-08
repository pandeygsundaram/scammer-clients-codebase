"use client";
import React from "react";
import { motion } from "motion/react";
import { ArrowRight, Check, Headphones, RefreshCw, Shield } from "lucide-react";

interface PricingTrustBarProps {
    onStartTrial: () => void;
    subStatus: {
        isActive: boolean;
        isTrial: boolean;
        isExpired: boolean;
        daysLeft: number;
    } | null;
}

export const PricingTrustBar = ({
    onStartTrial,
    subStatus,
}: PricingTrustBarProps) => {
    return (
        <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="mt-16 text-center" style={{ fontFamily: "'Inter', sans-serif" }}
        >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-0 max-w-6xl mx-auto mb-12 bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-md">
                <div className="group px-8 py-7 text-left hover:bg-zinc-50/60 transition-all duration-300 border-b md:border-b-0 md:border-r border-zinc-200">
                    <div className="flex items-start gap-4">
                        <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                            <Headphones className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                            <p className="text-[15px] text-zinc-900 mb-1">Need help choosing?</p>
                            <p className="text-xs text-zinc-400 mb-3 leading-relaxed">Our team can help you pick the right plan for your agency size and needs.</p>
                            <button className="text-xs text-blue-600 hover:text-blue-700 inline-flex items-center gap-1.5 group-hover:gap-2.5 transition-all duration-200 cursor-pointer">
                                Talk to Sales <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>
                </div>
                <div className="group px-8 py-7 text-left hover:bg-zinc-50/60 transition-all duration-300 border-b md:border-b-0 md:border-r border-zinc-200">
                    <div className="flex items-start gap-4">
                        <div className="h-10 w-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                            <RefreshCw className="h-5 w-5 text-emerald-600" />
                        </div>
                        <div>
                            <p className="text-[15px] text-zinc-900 mb-1">Switch plans anytime</p>
                            <p className="text-xs text-zinc-400 mb-3 leading-relaxed">Upgrade or downgrade your plan as your business grows. No lock-in contracts.</p>
                            <span className="text-xs text-emerald-600 inline-flex items-center gap-1.5">
                                <Check className="h-3.5 w-3.5" /> Flexible billing
                            </span>
                        </div>
                    </div>
                </div>
                <div className="group px-8 py-7 text-left hover:bg-zinc-50/60 transition-all duration-300">
                    <div className="flex items-start gap-4">
                        <div className="h-10 w-10 rounded-xl bg-amber-50 border border-amber-100 flex items-center justify-center shrink-0">
                            <Shield className="h-5 w-5 text-amber-600" />
                        </div>
                        <div>
                            <p className="text-[15px] text-zinc-900 mb-1">15-day free trial</p>
                            <p className="text-xs text-zinc-400 mb-3 leading-relaxed">Explore all features risk-free. No credit card required to start your trial.</p>
                            {(!subStatus || (!subStatus.isTrial && !subStatus.isExpired && !subStatus.isActive)) ? (
                                <button
                                    onClick={onStartTrial}
                                    className="text-xs text-blue-600 hover:text-blue-700 inline-flex items-center gap-1.5 group-hover:gap-2.5 transition-all duration-200 cursor-pointer"
                                >
                                    Start Free Trial <ArrowRight className="h-3.5 w-3.5" />
                                </button>
                            ) : (
                                <span className="text-xs text-zinc-400">
                                    {subStatus?.isExpired ? "Trial ended — choose a plan above" : "Trial active — upgrade anytime"}
                                </span>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};
