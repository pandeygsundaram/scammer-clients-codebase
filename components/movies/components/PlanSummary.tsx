import { motion } from "motion/react";
import { CreditCard, Clock, Zap, BadgeCheck } from "lucide-react";

interface Price {
    amount: string;
    display_equivalent_amount?: string;
    discount_percentage?: number;
    inclusive_of_gst?: number;
    gst?: number;
    gst_percentage?: number;
}

interface PlanSummaryProps {
    planName: string;
    tagline: string;
    trialDays?: number;
    selectedPrice?: Price;
}

export function PlanSummary({
    planName,
    tagline,
    trialDays = 15,
    selectedPrice,
}: PlanSummaryProps) {

    const baseAmount = selectedPrice?.amount
        ? parseFloat(selectedPrice.amount)
        : 0;

    const originalAmount = selectedPrice?.display_equivalent_amount
        ? parseFloat(selectedPrice.display_equivalent_amount)
        : 0;

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
        > <div className="p-6">
                {/* Plan header */} <div className="flex items-start gap-4"> <div className="flex-1 min-w-0"> <div className="flex flex-col md:flex-row md:items-center justify-between gap-6"> <div className="space-y-1.5 flex-1"> <div className="flex items-center gap-3"> <h3 className="text-lg font-black tracking-tight text-zinc-900 uppercase">
                    {planName}{" "} <span className="text-zinc-400 font-light">
                        Subscription </span> </h3>
                    <span className="text-[9px] px-2 py-1 rounded-md bg-blue-50 text-blue-700 border border-blue-200 font-black tracking-[0.1em]">
                        PER FILM
                    </span>
                </div>

                    <p className="text-xs text-zinc-500 leading-relaxed font-medium max-w-lg">
                        {tagline}
                    </p>

                    <div className="flex items-center gap-3 pt-0.5">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                            Complete Platform
                        </span>
                        <div className="h-2.5 w-px bg-zinc-300" />
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                            One Film License
                        </span>
                        <div className="h-2.5 w-px bg-zinc-300" />
                        <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                            Full Access
                        </span>
                    </div>
                </div>

                    {/* Price */}
                    <div className="flex flex-col items-end shrink-0">
                        <div className="text-right space-y-1">
                            {(selectedPrice?.discount_percentage ?? 0) > 0 && (
                                <div className="flex items-center justify-end gap-2">
                                    <span className="text-xs line-through text-zinc-400 font-bold">
                                        ₹{originalAmount.toLocaleString("en-IN")}
                                    </span>

                                    <span className="text-[9px] font-black text-emerald-600 bg-emerald-100/50 px-2 py-0.5 rounded-full border border-emerald-200">
                                        -{selectedPrice?.discount_percentage}%
                                    </span>
                                </div>
                            )}

                            <div className="flex items-baseline gap-1.5">
                                <p className="text-3xl font-black tracking-tighter text-zinc-900 leading-none">
                                    ₹{baseAmount.toLocaleString("en-IN")}
                                </p>
                            </div>

                            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em]">
                                One-Time Payment
                            </p>
                        </div>
                    </div>
                </div>
                </div>
                </div>

                {/* Subscription Info */}
                <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-5 p-5 rounded-2xl bg-zinc-50/50 border border-zinc-100">
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-zinc-900" />
                            <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-[0.2em]">
                                Subscription Type
                            </span>
                        </div>

                        <div className="flex items-center gap-3 flex-wrap">
                            <div className="flex items-center gap-2 px-4 py-2.5 bg-white rounded-xl border border-zinc-200 shadow-sm">
                                <CreditCard className="h-3.5 w-3.5 text-zinc-500" />
                                <span className="text-xs font-bold text-zinc-900 uppercase tracking-wide">
                                    One-Time · Per Film
                                </span>
                            </div>

                            <div className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-zinc-100/80 border border-zinc-200/60">
                                <Clock className="h-3 w-3 text-zinc-400" />
                                <span className="text-[10px] font-medium text-zinc-500">
                                    No recurring charges
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Trial */}
                    <div className="shrink-0">
                        <div className="flex items-center gap-3 bg-emerald-50/50 px-4 py-2.5 rounded-2xl border border-emerald-100">
                            <Zap className="h-4 w-4 text-emerald-600 fill-emerald-600" />
                            <div>
                                <p className="text-[13px] font-bold text-emerald-800">
                                    {trialDays}-Day Free Trial
                                </p>
                                <p className="text-[10px] text-emerald-600/80 font-medium">
                                    Cancel anytime
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Breakdown footer */}
             <div className="bg-zinc-50/80 border-t border-zinc-200/60 pt-5 pb-7 px-8 space-y-3">
                <div className="grid grid-cols-1 gap-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-1 w-1 rounded-full bg-zinc-300" />
                      <span className="text-[13px] font-medium text-zinc-500">Subscription Subtotal</span>
                    </div>
                    <span className="text-[14px] font-bold text-zinc-900">{"\u20B9"}{selectedPrice?.amount ? parseFloat(selectedPrice.amount).toLocaleString("en-IN") : "0"}</span>
                  </div>
          
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-1 w-1 rounded-full bg-zinc-300" />
                      <span className="text-[13px] font-medium text-zinc-500">{`GST (Integrated Tax @ ${selectedPrice?.gst_percentage}%)`}</span>
                    </div>
                    <span className="text-[14px] font-bold text-zinc-900">{"\u20B9"}{selectedPrice?.gst?.toLocaleString("en-IN") || "0"}</span>
                  </div>
                </div>

                <div className="pt-4 border-t-2 border-dashed border-zinc-200 flex items-end justify-between">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)] animate-pulse" />
                      <span className="text-[11px] font-black text-zinc-500 uppercase tracking-[0.2em]">Total Amount Payable</span>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-zinc-50 border border-zinc-100 shadow-sm w-fit group transition-all hover:border-emerald-200 hover:bg-emerald-50/30">
                      <BadgeCheck className="h-3.5 w-3.5 text-emerald-500 transition-transform group-hover:scale-110" />
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest group-hover:text-emerald-700">Secure & Protected</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* <span className="text-sm font-bold text-zinc-400 relative -top-2 tracking-widest">INR</span> */}
                      <span className="text-[32px] font-extrabold text-zinc-900 tracking-tight leading-none">
                        {"\u20B9"}{parseFloat(String(selectedPrice?.inclusive_of_gst || "0")).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-400 font-bold mt-2 uppercase tracking-widest leading-none">All taxes included</p>
                  </div>
                </div>
              </div>
        </motion.div>
    );
}
