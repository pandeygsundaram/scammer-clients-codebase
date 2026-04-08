"use client";
import React from "react";
import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";

interface PricingTrialBannerProps {
    planDescription?: string;
    onStartTrial: () => void;
}

export const PricingTrialBanner = ({
    planDescription,
    onStartTrial,
}: PricingTrialBannerProps) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="mb-10"
        >
            <p className="text-center text-2xl tracking-tight text-black font-[Inter]">
                {planDescription}{" "}
                <button
                    onClick={onStartTrial}
                    className="text-blue-600 hover:underline cursor-pointer inline-flex items-center gap-1"
                >
                    Start Free Trial <ArrowRight className="h-5 w-5" />
                </button>
            </p>
        </motion.div>
    );
};
