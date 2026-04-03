import { useMemo, useState, useEffect } from "react";
import { Building2, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import { Input } from "@/components/ui/input";

interface BillingData {
    full_name: string;
    email: string;
    registered_company: string;
    gst_number: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
}

interface BillingFormProps {
    billing: BillingData;
    errors: any;
    showGST: boolean;
    setShowGST: (value: boolean) => void;
    handleBillingChange: (key: string, value: string) => void;
    isBillingValid: boolean;
}

export function BillingInfoForm({
    billing,
    errors,
    showGST,
    setShowGST,
    handleBillingChange,
    isBillingValid,
}: BillingFormProps) {

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 }}
            className={cn(
                "bg-white rounded-2xl border-2 p-8 shadow-sm transition-all duration-500",
                isBillingValid
                    ? "border-blue-500 shadow-[0_0_20px_-4px_rgba(59,130,246,0.3)] ring-1 ring-blue-100"
                    : "border-zinc-200"
            )}
        >
            <div className={cn(
                "flex items-center justify-between mb-8 pb-4 border-b transition-all duration-500",
                isBillingValid ? "border-blue-200" : "border-zinc-200"
            )}>
                <div className="flex items-center gap-3">

                    <h2 className={cn(
                        "text-lg font-bold tracking-tight transition-colors duration-500",
                        isBillingValid ? "text-blue-700" : "text-zinc-900"
                    )}>
                        Billing Details
                    </h2>
                </div>
                {isBillingValid && (
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className="flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-600"
                    >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span className="text-[10px] font-bold uppercase tracking-wider">Information Verified</span>
                    </motion.div>
                )}
            </div>

            <div className="space-y-6 -mt-2">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
                                Full Name <span className="text-red-400">*</span>
                            </label>
                            {billing?.full_name.length > 3 && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                        </div>
                        <Input
                            placeholder="e.g. Rahul Sharma"
                            value={billing.full_name}
                            onChange={(e) => handleBillingChange("full_name", e.target.value)}
                            className="h-12 text-sm rounded-xl border-zinc-200 focus-visible:ring-zinc-900 bg-zinc-50/30"
                        />
                        {errors.name && (
                            <p className="text-xs text-red-500 mt-1">{errors.name}</p>
                        )}
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
                                Email Address <span className="text-red-400">*</span>
                            </label>
                            {billing.email.includes("@") && billing.email.includes(".") && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                        </div>
                        <Input
                            type="email"
                            placeholder="rahul@agency.com"
                            value={billing.email}
                            onChange={(e) => handleBillingChange("email", e.target.value)}
                            className="h-12 text-sm rounded-xl border-zinc-200 focus-visible:ring-zinc-900 bg-zinc-50/30"
                        />
                        {errors.email && (
                            <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                        )}
                    </div>
                </div>

                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <label className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
                            Billing Address <span className="text-red-400">*</span>
                        </label>
                        {billing?.address?.length > 5 && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                    </div>
                    <Input
                        placeholder="e.g. 42, Film City Road, Goregaon East"
                        value={billing?.address}
                        onChange={(e) => handleBillingChange("address", e.target.value)}
                        className="h-12 text-sm rounded-xl border-zinc-200 focus-visible:ring-zinc-900 bg-zinc-50/30"
                    />
                    {errors.address && (
                        <p className="text-xs text-red-500 mt-1">{errors.address}</p>
                    )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
                                City <span className="text-red-400">*</span>
                            </label>
                            {billing?.city?.length > 1 && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                        </div>
                        <Input
                            placeholder="Bengaluru"
                            value={billing?.city}
                            onChange={(e) => handleBillingChange("city", e.target.value)}
                            className="h-12 text-sm rounded-xl border-zinc-200 focus-visible:ring-zinc-900 bg-zinc-50/30"
                        />
                        {errors?.city && (
                            <p className="text-xs text-red-500 mt-1">{errors?.city}</p>
                        )}
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
                                State <span className="text-red-400">*</span>
                            </label>
                            {billing?.state?.length > 1 && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                        </div>
                        <Input
                            placeholder="Karnataka"
                            value={billing?.state}
                            onChange={(e) => handleBillingChange("state", e.target.value)}
                            className="h-12 text-sm rounded-xl border-zinc-200 focus-visible:ring-zinc-900 bg-zinc-50/30"
                        />
                        {errors?.state && (
                            <p className="text-xs text-red-500 mt-1">{errors?.state}</p>
                        )}
                    </div>
                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <label className="text-[10px] font-bold text-zinc-600 uppercase tracking-widest">
                                PIN Code <span className="text-red-400">*</span>
                            </label>
                            {billing?.pincode?.length === 6 && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                        </div>
                        <Input
                            placeholder="560001"
                            value={billing?.pincode}
                            onChange={(e) => handleBillingChange("pincode", e.target.value.replace(/\D/g, ''))}
                            maxLength={6}
                            className="h-12 text-sm rounded-xl border-zinc-200 focus-visible:ring-zinc-900 bg-zinc-50/30 tracking-wider font-mono"
                        />
                        {errors?.pincode && (
                            <p className="text-xs text-red-500 mt-1">{errors?.pincode}</p>
                        )}
                    </div>
                </div>

                <div className="space-y-2">
                    {!billing?.gst_number && (
                        <button
                            onClick={() => setShowGST(!showGST)}
                            className="text-xs text-zinc-400 flex items-center gap-1.5 hover:text-zinc-900 transition-colors group cursor-pointer"
                        >
                            <Building2 className="h-3 w-3 group-hover:rotate-12 transition-transform" />
                            <span className="border-b border-zinc-100 group-hover:border-zinc-900 leading-none pb-0.5">Have a GSTIN? Add it for Input Tax Credit</span>
                        </button>
                    )}
                    {showGST && (<div id="gst-field" className="mt-4 pt-4 border-t border-zinc-200">
                        <div className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                                            GST Identification Number <span className="text-red-400">*</span>
                                        </label>
                                        {billing?.gst_number?.length === 15 && <CheckCircle2 className="h-3 w-3 text-emerald-500" />}
                                    </div>
                                    <Input
                                        placeholder="22AAAAA0000A1Z5"
                                        value={billing?.gst_number}
                                        onChange={(e) => handleBillingChange("gst_number", e.target.value.toUpperCase())}
                                        maxLength={15}
                                        className="h-12 text-sm rounded-xl border-zinc-200 focus-visible:ring-zinc-900 bg-zinc-50/30 tracking-wider font-mono"
                                    />
                                    {errors?.gst_number && (
                                        <p className="text-xs text-red-500 mt-1">{errors?.gst_number}</p>
                                    )}
                                </div>
                                <div className="space-y-2">
                                    <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                                        Company / Vendor Name <span className="text-red-400">*</span>
                                    </label>
                                    <Input
                                        placeholder="CineArtery Productions"
                                        value={billing?.registered_company}
                                        onChange={(e) => handleBillingChange("registered_company", e.target.value)}
                                        className="h-12 text-sm rounded-xl border-zinc-200 focus-visible:ring-zinc-900 bg-zinc-50/30"
                                    />
                                    {errors?.registered_company && (
                                        <p className="text-xs text-red-500 mt-1">{errors?.registered_company}</p>
                                    )}
                                </div>
                            </div>
                            <p className="text-[10px] text-zinc-400">Add GSTIN to claim Input Tax Credit on your business subscription.</p>
                        </div>
                    </div>)}
                </div>
            </div>
        </motion.div>
    );
}
