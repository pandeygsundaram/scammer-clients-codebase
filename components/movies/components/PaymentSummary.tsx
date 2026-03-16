"use client"
import { motion } from "framer-motion"
import { Lock, Shield, Check, Landmark } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface PaymentSummaryProps {
    selectedPrice: any
    canPay: boolean
    handleRazorpayCheckout: () => void
}

export function PaymentSummary({
    selectedPrice,
    canPay,
    handleRazorpayCheckout,
}: PaymentSummaryProps) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="bg-white rounded-[20px] border border-zinc-200 overflow-hidden shadow-[0_8px_32px_-4px_rgba(0,0,0,0.1),0_32px_64px_-16px_rgba(0,0,0,0.08)] hover:shadow-[0_12px_40px_-4px_rgba(0,0,0,0.12),0_36px_72px_-16px_rgba(0,0,0,0.1)] transition-shadow"
        >
            {/* Header */}
            <div className="px-5 pt-4 pb-0">
                <div className="flex items-center justify-center mb-3">
                    <h3 className="text-lg font-extrabold text-zinc-900 uppercase tracking-tight w-full text-center pt-1 pb-3 border-b border-zinc-200">Payment Summary</h3>
                </div>
            </div>

            {/* Receipt Breakdown */}
            <div className="px-7 pb-5">

                {/* Total */}
                <div className="pt-2 flex items-end justify-between">
                    <div>
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] block mb-1">Total Amount Payable</span>
                        <span className="text-[10px] text-zinc-400 uppercase tracking-wider">
                            Billed Once Per FILM
                        </span>
                    </div>
                    <div className="text-right mr-3">
                        <div className="flex items-baseline gap-1">
                            <span className="text-4xl font-extrabold text-zinc-900 tracking-tighter leading-none">{"\u20B9"}{selectedPrice?.inclusive_of_gst?.toLocaleString("en-IN") || "0"}</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Terms & CTA */}
            <div className="px-7 pb-5 space-y-4">
                {/* CTA Button */}
                <Button
                    onClick={handleRazorpayCheckout}
                    disabled={!canPay}
                    className={cn(
                        "w-full h-[52px] rounded-2xl text-[12px] font-black uppercase tracking-[0.15em] transition-all flex items-center justify-center gap-2.5 group cursor-pointer",
                        canPay
                            ? "bg-blue-600 text-white hover:bg-black transition-all duration-300 rounded-2xl text-sm font-black uppercase tracking-[0.2em] shadow-xl shadow-zinc-200 group"
                            : "bg-blue-600 text-white opacity-40 cursor-not-allowed shadow-none"
                    )}
                >
                    <Lock className={cn("h-3.5 w-3.5 transition-transform", canPay && "group-hover:scale-110")} />
                    Secure Checkout
                </Button>

                {/* By proceeding disclaimer */}
                <p className="text-zinc-400 text-center leading-relaxed px-1 text-[12px]">
                    By proceeding, you agree to our{" "}
                    <span className="text-zinc-700 underline underline-offset-2 decoration-zinc-300 cursor-pointer hover:text-zinc-900">Terms of Service</span>
                    {" "}and{" "}
                    <span className="text-zinc-700 underline underline-offset-2 decoration-zinc-300 cursor-pointer hover:text-zinc-900">Privacy Policy</span>.
                </p>

                {/* Razorpay notice */}
                <p className="text-zinc-400 text-center text-[10px]">
                    Processed securely via{" "}
                    <span className="text-zinc-600 font-black">Razorpay</span>
                </p>
            </div>

            {/* Payment Methods & Trust */}
            <div className="bg-zinc-50/60 border-t border-zinc-100 px-7 py-5 space-y-4">
                <div className="flex items-center justify-center gap-1.5 mb-1">
                    <Lock className="h-3 w-3 text-zinc-400" />
                    <span className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.15em]">Accepted Payment Methods</span>
                </div>
                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                    {/* VISA */}
                    <div className="h-7 px-2.5 rounded-md bg-white border border-zinc-200/80 flex items-center justify-center shadow-sm">
                        <span className="text-[10px] font-black text-[#1a1f71] tracking-tight italic">VISA</span>
                    </div>
                    {/* MasterCard */}
                    <div className="h-7 px-2 rounded-md bg-white border border-zinc-200/80 flex items-center justify-center gap-0.5 shadow-sm">
                        <div className="h-3 w-3 rounded-full bg-[#eb001b] opacity-80" />
                        <div className="h-3 w-3 rounded-full bg-[#f79e1b] opacity-80 -ml-1.5" />
                    </div>
                    {/* AMEX */}
                    <div className="h-7 px-2.5 rounded-md bg-white border border-zinc-200/80 flex items-center justify-center shadow-sm">
                        <span className="text-[8px] font-black text-[#006fcf] tracking-tight">AMEX</span>
                    </div>
                    {/* RuPay */}
                    <div className="h-7 px-1.5 rounded-md bg-white border border-zinc-200/80 flex items-center justify-center shadow-sm">
                        <span className="text-[8px] font-black text-[#006fcf] tracking-tight">RuPay</span>
                    </div>
                    {/* UPI */}
                    <div className="h-7 px-2.5 rounded-md bg-white border border-zinc-200/80 flex items-center justify-center shadow-sm">
                        <span className="text-[8px] font-black text-zinc-700 tracking-tight">UPI</span>
                    </div>
                    {/* Internet Banking */}
                    <div className="h-7 px-2 rounded-md bg-white border border-zinc-200/80 flex items-center justify-center gap-1 shadow-sm">
                        <Landmark className="h-3 w-3 text-zinc-500" />
                        <span className="text-[7px] font-bold text-zinc-500 uppercase tracking-tight">NetBanking</span>
                    </div>
                </div>

                {/* Security badges */}
                <div className="flex items-center justify-center gap-4 pt-2">
                    <div className="flex items-center gap-1.5">
                        <Lock className="h-3 w-3 text-zinc-300" />
                        <span className="text-[10px] text-zinc-400 tracking-tight">256-bit SSL</span>
                    </div>
                    <div className="h-2.5 w-px bg-zinc-200" />
                    <div className="flex items-center gap-1.5">
                        <Shield className="h-3 w-3 text-zinc-300" />
                        <span className="text-[10px] text-zinc-400 tracking-tight">PCI DSS</span>
                    </div>
                    <div className="h-2.5 w-px bg-zinc-200" />
                    <div className="flex items-center gap-1.5">
                        <Check className="h-3 w-3 text-zinc-300" />
                        <span className="text-[10px] text-zinc-400 tracking-tight">RBI Regulated</span>
                    </div>
                </div>

                {/* Customer Support */}
                <div className="pt-3 border-t border-zinc-100">
                    <p className="text-zinc-400 text-center leading-relaxed px-4 text-[12px]">
                        24/7 expert assistance and guidance.<br />Dedicated support for your subscription.
                    </p>
                </div>
            </div>
        </motion.div>
    )
}