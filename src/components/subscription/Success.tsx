"use client"; // This line is required to use client-side hooks
import React from "react";
import {
    Sparkles,
    Shield,
    CheckCircle2,
    Mail,
} from "lucide-react";
import { motion } from "motion/react";

export default function Success() {

    return (
        <div
            className="min-h-screen bg-gradient-to-b from-white via-zinc-50 to-white"
            style={{ fontFamily: "'Inter', sans-serif" }}
        >
            {/* Top Navigation Bar */}
            <div className="bg-white border-b border-zinc-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between h-16">
                        <div className="flex items-center gap-2">
                            <Sparkles className="h-5 w-5 text-zinc-800" />
                            <span className="tracking-tight text-black">CineArtery</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Shield className="h-4 w-4 text-emerald-600" />
                            <span className="text-xs text-zinc-500">Subscription Active</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                {/* Success Hero Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="text-center mb-16"
                >
                    {/* Success Icon */}
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 200, damping: 15, delay: 0.2 }}
                        className="inline-flex items-center justify-center mb-6"
                    >
                        <div className="relative">
                            <div className="absolute inset-0 bg-emerald-100 rounded-full blur-2xl opacity-60" />
                            <div className="relative h-24 w-24 rounded-full bg-emerald-100 flex items-center justify-center ring-8 ring-emerald-50">
                                <CheckCircle2 className="h-12 w-12 text-emerald-600" />
                            </div>
                        </div>
                    </motion.div>
                </motion.div>






                {/* Email Confirmation Notice */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.4 }}
                    className="mb-8"
                >
                    <div className="bg-zinc-50 rounded-xl border border-zinc-200 p-5">
                        <div className="flex items-start gap-3">
                            <Mail className="h-5 w-5 text-zinc-400 mt-0.5 shrink-0" />
                            <div>
                                <p className="text-sm text-zinc-700 mb-1">
                                    <span className="font-semibold text-black">Confirmation email sent</span> – Check your inbox for subscription details and receipt.
                                </p>
                                <p className="text-xs text-zinc-500">
                                    Didn&apos;t receive it? Check your spam folder or contact support.
                                </p>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Footer Note */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.6 }}
                    className="text-center mt-12 pt-8 border-t border-zinc-200"
                >
                    <p className="text-xs text-zinc-400">
                        Questions? Reach out to us at{" "}
                        <a href="mailto:support@cineartery.com" className="text-blue-600 hover:underline">
                            support@cineartery.com
                        </a>{" "}
                        or call{" "}
                        <a href="tel:+911234567890" className="text-blue-600 hover:underline">
                            +91 123 456 7890
                        </a>
                    </p>
                    <p className="text-xs text-zinc-300 mt-2">
                        &copy; 2026 CineArtery. All rights reserved.
                    </p>
                </motion.div>
            </div>
        </div>
    );
}
