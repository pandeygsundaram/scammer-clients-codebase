"use client"; // This line is required to use client-side hooks
import React, { useEffect, useState } from "react";
import {
    Check,
    Zap,
    Crown,
    Building2,
    ArrowRight,
    Sparkles,
    Package,
    Shield,
    Headphones,
    BarChart3,
    Users,
    FileText,
    Star,
    Layers,
    Tag,
    MessageSquare,
    ClipboardList,
    Calendar,
    RefreshCw,
    X,
    Mail,
    Phone,
} from "lucide-react";
// import { Button } from "@/app/components/ui/button";
// import { Badge } from "@/app/components/ui/badge";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import { ListAllPlans, listSubscriptionPlansAPI } from "@/lib/api/listSubscriptionPlans";
//import { PaymentCheckout } from "./PaymentCheckout";

interface SubscriptionPlanViewProps {
    onSubscribe: (plan: string) => void;
}

type BillingCycle = "monthly" | "yearly";


export default function Pricing() {
    const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
    const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
    const [planList, setPlanList] = useState<ListAllPlans | null>(null);
    const [loading, setLoading] = useState(false);

    const activePlans = planList?.[billingCycle] ?? [];


    useEffect(() => {
        loadPlans();
    }, []);

    const loadPlans = async () => {
        try {
            setLoading(true);
            const data = await listSubscriptionPlansAPI.getAll('marketing');
            console.log("Plans loaded successfully:", data);
            setPlanList(data);
        } catch (error) {
            console.error("Error loading Plans:", error);

        } finally {
            setLoading(false);
        }
    };


    //   const getPrice = (plan: (typeof plans)[0]) => {
    //     if (billingCycle === "yearly") return Math.round(plan.monthlyDiscount * 0.9);
    //     return plan.monthlyDiscount;
    //   };

    //   const getRegularPrice = (plan: (typeof plans)[0]) => {
    //     if (billingCycle === "yearly") return plan.monthlyDiscount;
    //     return plan.monthlyRegular;
    //   };

    //   const getSavingsPercent = (plan: (typeof plans)[0]) => {
    //     const regular = plan.monthlyRegular;
    //     const discounted = billingCycle === "yearly" ? Math.round(plan.monthlyDiscount * 0.9) : plan.monthlyDiscount;
    //     return Math.round(((regular - discounted) / regular) * 100);
    //   };

    const getLimitsIcon = (key: string) => {
        if (key.includes("inventory_limit")) return Layers;
        if (key.includes("user_limit")) return Users;
        return Check;
    };


    const getFeatureIcon = (feature: string) => {
        const f = feature.toLowerCase();
        if (f.includes("company portfolio") || f.includes("branded")) return Building2;
        if (f.includes("product")) return Package;
        if (f.includes("pricing")) return Tag;
        if (f.includes("booking")) return MessageSquare;
        if (f.includes("order")) return ClipboardList;
        if (f.includes("invoice")) return FileText;
        if (f.includes("calendar")) return Calendar;
        if (f.includes("analytics")) return BarChart3;
        return Check;
    };

    const onSubscribe = (planId: string) => {
        // Here you would typically integrate with your backend or payment provider
        // to create a subscription for the selected plan. For this example, we'll just log it.
        console.log("Subscribing to plan:", planId);
    }

    // If a plan is selected, render the full-page checkout
    //   if (selectedPlan) {
    //     return (
    //     //   <PaymentCheckout
    //     //     plan={selectedPlan}
    //     //     price={getPrice(selectedPlan)}
    //     //     regularPrice={getRegularPrice(selectedPlan)}
    //     //     savingsPercent={getSavingsPercent(selectedPlan)}
    //     //     billingCycle={billingCycle}
    //     //     onBack={() => setSelectedPlanId(null)}
    //     //     onSuccess={(planId) => {
    //     //       setSelectedPlanId(null);
    //     //       onSubscribe(planId);
    //     //     }}
    //     //   />
    //     <>Hii</>
    //     );
    //   }s

    const featureIconMap: Record<string, any> = {
        "Inventory Category": Layers,
        "User Access": Users,
        "Branded Company Portfolio": Building2,
        "Unlimited Products Showcase": Package,
        "Pricing Display": Tag,
        "Booking Inquiries": MessageSquare,
        "Order Management": ClipboardList,
        "Automate Invoice Generation": FileText,
        "Smart Calendar": Calendar,
        "Analytics & Reports": BarChart3,
    };

    const comparisonRows = [
        // Limits first
        {
            type: "limit",
            key: "inventory_limit",
            label: "Inventory Category",
        },
        {
            type: "limit",
            key: "user_limit",
            label: "User Access",
        },

        // Features dynamically
        ...Array.from(
            new Set(
                activePlans.flatMap((plan) =>
                    plan.features.map((f) => f.feature)
                )
            )
        ).map((featureName) => ({
            type: "feature",
            key: featureName,
            label: featureName,
        })),
    ];

    return (
        <div className="min-h-screen bg-white">
            {/* Header Section */}
            <div className="relative overflow-hidden">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-100 via-white to-white" />
                <div className="relative max-w-6xl mx-auto px-4 pt-12 pb-4 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                    >
                        <div className="inline-flex items-center gap-2 bg-black text-white px-4 py-1.5 rounded-full text-xs tracking-wide mb-4">
                            <Sparkles className="h-3.5 w-3.5" />
                            PLANS & PRICING
                        </div>
                        <h1 className="text-4xl md:text-5xl tracking-tight text-black mb-2 font-[Inter]">
                            Amplify Your Market Presence in Simple Pricing
                        </h1>
                        <p className="text-zinc-500 text-lg max-w-4xl mx-auto mb-6 font-[Inter]">
                            Showcase your services, and streamline your entire marketing operation through one integrated platform.
                        </p>

                        {/* Billing Toggle */}
                        <div className="flex flex-col items-center gap-1.5">
                            <div className="inline-flex items-center bg-zinc-100 rounded-full p-1 border border-zinc-200">
                                <button
                                    onClick={() => setBillingCycle("monthly")}
                                    className={cn(
                                        "px-6 py-2.5 rounded-full text-sm transition-all duration-300",
                                        billingCycle === "monthly"
                                            ? "bg-blue-600 text-white shadow-lg"
                                            : "text-zinc-600 hover:text-blue-600"
                                    )}
                                >
                                    Monthly
                                </button>
                                <button
                                    onClick={() => setBillingCycle("yearly")}
                                    className={cn(
                                        "px-6 py-2.5 rounded-full text-sm transition-all duration-300",
                                        billingCycle === "yearly"
                                            ? "bg-blue-600 text-white shadow-lg"
                                            : "text-zinc-600 hover:text-blue-600"
                                    )}
                                >
                                    Yearly
                                </button>
                            </div>
                            <p className="text-xs font-medium text-emerald-600 font-[Inter]">
                                Save 10% on a yearly subscription
                            </p>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* Pricing Cards */}
            <div className="max-w-6xl mx-auto px-4 pb-20">

                {/* Free Trial CTA Banner */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.15 }}
                    className="mb-10"
                >
                    <p className="text-center text-2xl tracking-tight text-black font-[Inter]">
                        Try CineArtery Integrated Production Ecosystem for 15 days.{" "}
                        <button
                            onClick={() => onSubscribe("trial")}
                            className="text-blue-600 hover:underline cursor-pointer inline-flex items-center gap-1"
                        >
                            Start Free Trial
                            <ArrowRight className="h-5 w-5" />
                        </button>
                    </p>
                </motion.div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8" style={{ fontFamily: "'Inter', sans-serif" }}>
                    {activePlans.map((plan, index) => {
                        // const price = getPrice(plan);
                        // const regularPrice = getRegularPrice(plan);
                        // const savingsPercent = getSavingsPercent(plan);
                        // const priceData = plan.prices[0];
                        const priceData = plan?.prices?.find(p => p.period === billingCycle) || plan.prices?.[0]; // fallback to first price if specific period not found
                        const price = Number(priceData.amount);
                        const regularPrice = Number(priceData.actual_amount);
                        const savingsPercent = priceData.discount_percentage ?? 0;
                        const inventoryLimit = plan.limits.find(l => l.key === "inventory_limit");

                        return (
                            <motion.div
                                key={plan.id}
                                initial={{ opacity: 0, y: 30 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                className={cn(
                                    "relative flex flex-col rounded-2xl border-2 transition-all duration-300 hover:shadow-xl",
                                    priceData.is_most_popular
                                        ? "border-zinc-200 bg-white text-zinc-900 hover:border-zinc-400 shadow-2xl z-10"
                                        : "border-zinc-200 bg-white text-zinc-900 hover:border-zinc-400"
                                )}
                            >
                                {/* Popular Badge */}
                                {priceData.is_most_popular && (
                                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                                        <div className="bg-white text-black px-5 py-1.5 rounded-full text-xs tracking-wider flex items-center gap-1.5 shadow-lg border border-zinc-200">

                                            MOST POPULAR
                                        </div>
                                    </div>
                                )}

                                <div className="p-6 flex-1 flex flex-col">
                                    {/* Plan Header */}
                                    <div className="mb-6">
                                        <div className="flex items-center gap-3 mb-1">
                                            <h3 className="text-[24px] font-bold">{plan.name}</h3>
                                        </div>
                                        <p className="text-sm text-zinc-500 truncate">
                                            {priceData.tagline}
                                        </p>
                                    </div>

                                    {/* Pricing */}
                                    <div className="mb-6">
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-4xl tracking-tight font-semibold">
                                                {/* {"\u20B9"}{price.toLocaleString("en-IN")} */}
                                                {"\u20B9"}{priceData.amount}
                                            </span>
                                            <span className="text-sm text-zinc-500">/Month</span>
                                        </div>
                                        <div className="flex items-center gap-3 mt-2">
                                            <span className="text-sm line-through text-zinc-400">
                                                {/* {"\u20B9"}{regularPrice.toLocaleString("en-IN")}/mo */}
                                                {"\u20B9"}{priceData.actual_amount}/mo
                                            </span>
                                            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                                                Save {savingsPercent}%
                                            </span>
                                        </div>
                                        {billingCycle === "yearly" && (
                                            <p className="text-xs mt-1.5 text-zinc-400">
                                                Billed {"\u20B9"}{priceData?.amount}/year
                                            </p>
                                        )}
                                        {billingCycle === "monthly" && (
                                            <p className="text-xs mt-1.5 text-zinc-400">
                                                Launch price - Limited time offer
                                            </p>
                                        )}
                                    </div>

                                    {/* Inventory Highlight */}
                                    <div className="rounded-xl px-4 py-3 mb-6 border bg-zinc-50 border-zinc-200">
                                        <div className="flex items-center gap-3">
                                            <Package className="h-5 w-5 text-black" />
                                            <div>
                                                <p className="text-sm">{inventoryLimit?.label}</p>
                                                {/* <p className="text-xs text-zinc-500">
                          {plan.inventoryDetail}
                        </p> */}
                                            </div>
                                        </div>
                                    </div>

                                    {/* CTA Button */}
                                    <button
                                        onClick={() => {
                                            setSelectedPlanId(plan.id);
                                            onSubscribe(plan.id);
                                        }}
                                        className="w-full h-12 text-sm tracking-wide mb-6 transition-all duration-300 bg-white text-blue-600 border border-zinc-300 hover:border-blue-400 hover:bg-blue-50"
                                        style={{ borderRadius: "10px" }}
                                    >
                                        Start a trial
                                    </button>

                                    {/* Divider */}
                                    <div className="border-t mb-6 border-zinc-200" />

                                    {/* Features */}
                                    <div className="space-y-3 flex-1">
                                        <p className="tracking-wide text-zinc-500 text-[10px] font-bold">
                                            EVERYTHING INCLUDED:
                                        </p>
                                        {plan.limits.map((item, i) => (
                                            <div key={i} className="flex items-start gap-3">
                                                <div className="h-5 w-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-zinc-100">
                                                    {React.createElement(getLimitsIcon(item.key), { className: "h-3 w-3 text-black" })}
                                                </div>
                                                <span className="text-sm text-zinc-600">
                                                    {item.label}
                                                </span>
                                            </div>
                                        ))}
                                        {plan.features.filter(f => f.enabled).map((featureObj, i) => (
                                            <div key={i} className="flex items-start gap-3">
                                                <div className="h-5 w-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 bg-zinc-100">
                                                    {React.createElement(getFeatureIcon(featureObj.feature), { className: "h-3 w-3 text-black" })}
                                                </div>
                                                <span className="text-sm text-zinc-600">
                                                    {featureObj.feature}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
                <div className="mt-4 pt-4 border-t border-zinc-100">
                    <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 mb-4">
                        <div className="flex items-center gap-2">
                            <div className="h-7 w-7 rounded-full bg-zinc-100 flex items-center justify-center">
                                <Shield className="h-3.5 w-3.5 text-zinc-500" />
                            </div>
                            <span className="text-sm text-zinc-500">Secure Payments</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="h-7 w-7 rounded-full bg-zinc-100 flex items-center justify-center">
                                <Headphones className="h-3.5 w-3.5 text-zinc-500" />
                            </div>
                            <span className="text-sm text-zinc-500">Dedicated Support</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="h-7 w-7 rounded-full bg-zinc-100 flex items-center justify-center">
                                <RefreshCw className="h-3.5 w-3.5 text-zinc-500" />
                            </div>
                            <span className="text-sm text-zinc-500">Auto Renewal</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="h-7 w-7 rounded-full bg-zinc-100 flex items-center justify-center">
                                <FileText className="h-3.5 w-3.5 text-zinc-500" />
                            </div>
                            <span className="text-sm text-zinc-500">Cancel Anytime</span>
                        </div>
                    </div>
                    <p className="text-zinc-400 text-center uppercase tracking-wide text-[12px] font-[Inter]">
                        All prices are in INR • GST 18% applicable • Prices exclusive of taxes
                    </p>
                </div>

                {/* Comparison Quick Glance */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.4 }}
                    className="mt-16"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                >
                    <div className="text-center mb-8">
                        <div className="inline-flex items-center gap-2 bg-zinc-100 text-zinc-600 px-3 py-1 rounded-full text-[11px] tracking-wider mb-4">
                            COMPARE PLANS
                        </div>
                        <h2 className="tracking-tight text-black mb-1 text-[36px]">
                            Everything You Need, At Every Tier
                        </h2>
                        <p className="text-zinc-400 text-sm">
                            All plans include core features — upgrade for more capacity and categories.
                        </p>
                    </div>

                    <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-md">
                        {/* Table Header */}
                        <div className="grid grid-cols-4 bg-zinc-50 border-b border-zinc-200">
                            <div className="p-6 flex flex-col justify-center">
                                <span className="text-zinc-800 text-[16px] tracking-tight">Features</span>
                                <span className="text-xs text-zinc-400 mt-0.5">Included in all plans</span>
                            </div>
                            {activePlans.map((plan) => (
                                <div
                                    key={plan.id}
                                    className="p-6 text-center border-l border-zinc-200"
                                >
                                    <div className="flex items-center justify-center gap-2 mb-1">
                                        <span className="text-zinc-800 text-[16px] font-bold">{plan.name}</span>
                                        {plan.prices?.[0].is_most_popular && (
                                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-600">
                                                Popular
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-zinc-900 text-lg tracking-tight font-semibold">
                                        {"\u20B9"}{plan.prices?.[0]?.amount ?? "N/A"}
                                        <span className="text-zinc-400 text-xs ml-0.5 font-normal">/Month</span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Features Section */}
                        {/* <div>

                            {[
                                {
                                    feature: "Inventory Category",
                                    icon: Layers,
                                    values: ["1 Category", "Upto 3 Categories", "All Categories"],
                                },
                                {
                                    feature: "User Access",
                                    icon: Users,
                                    values: ["3 Users", "5 Users", "10 Users"],
                                },
                                {
                                    feature: "Branded Company Portfolio",
                                    icon: Building2,
                                    values: ["\u2713", "\u2713", "\u2713"],
                                },
                                {
                                    feature: "Products Showcase Unlimited",
                                    icon: Package,
                                    values: ["\u2713", "\u2713", "\u2713"],
                                },
                                {
                                    feature: "Pricing Display",
                                    icon: Tag,
                                    values: ["\u2713", "\u2713", "\u2713"],
                                },
                                {
                                    feature: "Booking Inquiries",
                                    icon: MessageSquare,
                                    values: ["\u2713", "\u2713", "\u2713"],
                                },
                                {
                                    feature: "Order Management",
                                    icon: ClipboardList,
                                    values: ["\u2713", "\u2713", "\u2713"],
                                },
                                {
                                    feature: "Automate Invoice Generation",
                                    icon: FileText,
                                    values: ["\u2713", "\u2713", "\u2713"],
                                },
                                {
                                    feature: "Smart Calendar",
                                    icon: Calendar,
                                    values: ["\u2713", "\u2713", "\u2713"],
                                },
                                {
                                    feature: "Analytics & Reports",
                                    icon: BarChart3,
                                    values: ["\u2713", "\u2713", "\u2713"],
                                },
                            ].map((row, i) => (
                                <div
                                    key={`feature-${i}`}
                                    className="grid grid-cols-4 border-b border-zinc-100 last:border-b-0 bg-white hover:bg-zinc-50/50 transition-colors duration-150"
                                >
                                    <div className="px-6 py-4 flex items-center gap-3">
                                        <div className="h-7 w-7 rounded-lg bg-zinc-100 flex items-center justify-center shrink-0">
                                            <row.icon className="h-3.5 w-3.5 text-zinc-500" />
                                        </div>
                                        <span className="text-sm text-zinc-700">{row.feature}</span>
                                    </div>
                                    {row.values.map((val, j) => (
                                        <div
                                            key={j}
                                            className="px-6 py-4 text-sm text-center border-l border-zinc-50 flex items-center justify-center"
                                        >
                                            {val === "\u2713" ? (
                                                <Check className="h-4 w-4 text-emerald-500" />
                                            ) : val === "\u2014" ? (
                                                <span className="text-zinc-300">&mdash;</span>
                                            ) : (
                                                <span className="text-zinc-600">{val}</span>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ))}
                        </div> */}

                        <div>
                            {comparisonRows.map((row, i) => {
                                const Icon = featureIconMap[row.label];

                                return (
                                    <div
                                        key={`row-${i}`}
                                        className="grid grid-cols-4 border-b border-zinc-100 last:border-b-0 bg-white hover:bg-zinc-50/50 transition-colors duration-150"
                                    >
                                        {/* Feature Name Column */}
                                        <div className="px-6 py-4 flex items-center gap-3">
                                            <div className="h-7 w-7 rounded-lg bg-zinc-100 flex items-center justify-center shrink-0">
                                                {Icon && <Icon className="h-3.5 w-3.5 text-zinc-500" />}
                                            </div>
                                            <span className="text-sm text-zinc-700">{row.label}</span>
                                        </div>

                                        {/* Plan Columns */}
                                        {activePlans.map((plan) => {
                                            let content: React.ReactNode = null;

                                            if (row.type === "limit") {
                                                const limit = plan.limits.find(
                                                    (l) => l.key === row.key
                                                );

                                                content = (
                                                    <span className="text-zinc-600 text-sm">
                                                        {limit?.label ?? "—"}
                                                    </span>
                                                );
                                            }

                                            if (row.type === "feature") {
                                                const feature = plan.features.find(
                                                    (f) => f.feature === row.key
                                                );

                                                content = feature?.enabled ? (
                                                    <Check className="h-4 w-4 text-emerald-500" />
                                                ) : (
                                                    <X className="h-4 w-4 text-red-400" />
                                                );
                                            }

                                            return (
                                                <div
                                                    key={plan.id}
                                                    className="px-6 py-4 text-sm text-center border-l border-zinc-50 flex items-center justify-center"
                                                >
                                                    {content}
                                                </div>
                                            );
                                        })}
                                    </div>
                                );
                            })}
                        </div>


                    </div>
                </motion.div>

                {/* Bottom Trust Bar */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.5, delay: 0.6 }}
                    className="mt-16 text-center"
                    style={{ fontFamily: "'Inter', sans-serif" }}
                >
                    {/* Need Help Choosing */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-0 max-w-6xl mx-auto mb-12 bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-md">
                        <div className="group px-8 py-7 text-left hover:bg-zinc-50/60 transition-all duration-300 border-b md:border-b-0 md:border-r border-zinc-200">
                            <div className="flex items-start gap-4">
                                <div className="h-10 w-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                                    <Headphones className="h-5 w-5 text-blue-600" />
                                </div>
                                <div>
                                    <p className="text-[15px] text-zinc-900 mb-1">Need help choosing?</p>
                                    <p className="text-xs text-zinc-400 mb-3 leading-relaxed">Our team can help you pick the right plan for your agency size and needs.</p>
                                    <button className="text-xs text-blue-600 hover:text-blue-700 inline-flex items-center gap-1.5 group-hover:gap-2.5 transition-all duration-200">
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
                                    <button
                                        onClick={() => onSubscribe("trial")}
                                        className="text-xs text-blue-600 hover:text-blue-700 inline-flex items-center gap-1.5 group-hover:gap-2.5 transition-all duration-200"
                                    >
                                        Start Free Trial <ArrowRight className="h-3.5 w-3.5" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Final CTA Banner */}


                    {/* Footer Strip */}
                    <div className="border-t border-zinc-200 pt-5 pb-3 max-w-5xl mx-auto">
                        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
                            <p className="text-[12px] text-zinc-400 tracking-wide">
                                &copy; 2026 CineArtery. All rights reserved.
                            </p>
                            <div className="flex items-center gap-1.5">
                                <a href="#" className="text-[11px] text-zinc-400 hover:text-zinc-700 px-2.5 py-1 rounded-md hover:bg-zinc-100 transition-all duration-200">Terms of Service</a>
                                <span className="text-zinc-200 text-[10px]">|</span>
                                <a href="#" className="text-[11px] text-zinc-400 hover:text-zinc-700 px-2.5 py-1 rounded-md hover:bg-zinc-100 transition-all duration-200">Privacy Policy</a>
                                <span className="text-zinc-200 text-[10px]">|</span>
                                <a href="#" className="text-[11px] text-zinc-400 hover:text-zinc-700 px-2.5 py-1 rounded-md hover:bg-zinc-100 transition-all duration-200">Refund Policy</a>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}