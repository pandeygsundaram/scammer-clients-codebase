"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Shield,
  Lock,
  ArrowLeft,
  Check,
  Calendar,
  BadgeCheck,
  Zap,
  Landmark,
  Loader,
} from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import {
  listSubscriptionPlansAPI,
  PlanDataById,
} from "@/lib/api/listSubscriptionPlans";
import { loadRazorpay, resolveRazorpayKey } from "@/lib/scripts/razorPay";
import { ErrorAlert } from "@/features/audition/components/Shared";
import { ProcessingScreen } from "../payment/ProcessingScreen";
import { SuccessScreen } from "../payment/SuccessScreen";
import { FailureScreen } from "../payment/FailureScreen";
import { Footer } from "../footer/Footer";

interface PaymentCheckoutProps {
  selectedPlanId: string;
  selectedPlanName: string;
  priceId: string;
  billingCycle: "monthly" | "yearly";
  onBack: () => void;
  onSuccess: (planId: string) => void;
  // Which settings page to land on after successful payment
  // "marketing" → /marketing/settings?initial=true  (default)
  // "crew"      → /cast-crew/settings?initial=true
  settingsTarget?: "marketing" | "crew" | "rental";
}

type CheckoutStep = "checkout" | "processing" | "success" | "failure";

export function PaymentCheckout({
  selectedPlanId,
  selectedPlanName,
  priceId,
  billingCycle: initialBillingCycle,
  onBack,
  onSuccess,
  settingsTarget = "marketing",
}: PaymentCheckoutProps) {
  const [step, setStep] = useState<CheckoutStep>("checkout");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">(
    initialBillingCycle,
  );
  const [processingProgress, setProcessingProgress] = useState(0);
  const [paymentOutcome, setPaymentOutcome] = useState<"success" | "failure">(
    "success",
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanDataById | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);

  useEffect(() => {
    if (selectedPlanId) {
      getPlanById(selectedPlanId);
    }
  }, [selectedPlanId]);

  const getPlanById = async (id: string) => {
    setError(null);
    try {
      setLoading(true);
      const response = await listSubscriptionPlansAPI.getPlanById(id);
      setSelectedPlan(response);
    } catch (error) {
      setError("Failed to load subscription plans. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const selectedPrice = useMemo(() => {
    return selectedPlan?.data?.prices?.find(
      (price) => price.period === billingCycle,
    );
  }, [selectedPlan, billingCycle]);

  useEffect(() => {
    if (step === "processing") {
      const interval = setInterval(() => {
        setProcessingProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => setStep(paymentOutcome), 400);
            return 100;
          }
          return prev + Math.random() * 15 + 5;
        });
      }, 300);
      return () => clearInterval(interval);
    } else {
      setProcessingProgress(0);
    }
  }, [step, paymentOutcome]);

  const [agreeTerms] = useState(true);

  const renewalDate = new Date(
    Date.now() + (billingCycle === "yearly" ? 365 : 30) * 24 * 60 * 60 * 1000,
  ).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const handleRazorpayCheckout = async () => {
    try {
      if (!selectedPrice?.id) {
        setError("Please select a billing cycle before proceeding.");
        return;
      }

      const data = await listSubscriptionPlansAPI.createSubscriptionPlan({
        bill_cycle_id: selectedPrice.id,
        plan_id: selectedPlanId,
      });

      // Log the full response so we can see exactly what the backend returns
      console.log(
        "📡 Full subscription response:",
        JSON.stringify(data, null, 2),
      );

      // Treat as failed only when the backend says so explicitly. Accept both
      // the enveloped shape ({status, data}) and any flat payload that still
      // carries a subscription/order id, so a reused subscription is not read
      // as an error.
      if (data?.status === false) {
        throw new Error(data?.message || "Failed to create subscription");
      }

      const subscriptionData = data?.data ?? data;
      console.log("📡 subscriptionData keys:", Object.keys(subscriptionData));

      const loaded = await loadRazorpay();
      if (!loaded) {
        setStep("failure");
        return;
      }
      // Utility to find Razorpay-specific strings in any object
      const findInObject = (obj: any, check: (val: any) => boolean): any => {
        if (!obj || typeof obj !== "object") return null;
        for (const value of Object.values(obj)) {
          if (check(value)) return value;
          if (typeof value === "object") {
            const nested = findInObject(value, check);
            if (nested) return nested;
          }
        }
        return null;
      };

      // Backend-first, env fallback - one shared resolver for every screen.
      const razorpayKey = resolveRazorpayKey(data, subscriptionData, selectedPlan);

      const razorpaySubscriptionId = findInObject(
        data,
        (val) => typeof val === "string" && val.startsWith("sub_"),
      );

      const razorpayOrderId = findInObject(
        data,
        (val) => typeof val === "string" && val.startsWith("order_"),
      );

      console.log("📡 DEBUG - Razorpay Discovery:");
      console.log(
        "   - Key found:",
        razorpayKey ? `YES (${razorpayKey.substring(0, 10)}...)` : "NO",
      );
      console.log("   - Sub ID:", razorpaySubscriptionId || "NONE");
      console.log("   - Order ID:", razorpayOrderId || "NONE");

      if (!razorpayKey) {
        console.error(
          "❌ CRITICAL: No Razorpay Key found in response or environment.",
        );
        console.log("   Response JSON:", JSON.stringify(data, null, 2));
      }

      if (!razorpaySubscriptionId && !razorpayOrderId) {
        throw new Error(
          "Backend did not return a valid Razorpay subscription or order ID. " +
            "Available fields: " +
            Object.keys(subscriptionData || {})
              .concat(Object.keys(data || {}))
              .join(", "),
        );
      }

      const user_details = subscriptionData?.user_details;
      const origin =
        typeof window !== "undefined" ? window.location.origin : "";

      // Build options based on what the backend returned —
      // subscriptions use subscription_id, one-time payments use order_id
      const razorpayOptions: any = {
        key: razorpayKey,
        name: "CineArtery",
        description: `${selectedPlanName} Subscription`,
        image: origin + "/logo.png",
        prefill: {
          name: user_details?.full_name || "",
          email: user_details?.email || "",
          contact: user_details?.phone || "",
        },
        theme: { color: "#6366f1" },
        handler: async function (response: any) {
          console.log("✅ Razorpay payment success:", response);
          setTransactionId(
            response?.razorpay_payment_id ||
              response?.razorpay_subscription_id ||
              response?.razorpay_order_id,
          );
          setPaymentOutcome("success");
          setStep("processing");
        },
        modal: {
          ondismiss: function () {
            console.log("Payment modal dismissed — staying on checkout");
          },
        },
      };

      // Attach the correct ID type
      if (razorpaySubscriptionId) {
        razorpayOptions.subscription_id = razorpaySubscriptionId;
      } else {
        razorpayOptions.order_id = razorpayOrderId;
        razorpayOptions.amount =
          subscriptionData?.amount ||
          data?.amount ||
          Math.round((selectedPrice.inclusive_of_gst || 0) * 100); // paise
        razorpayOptions.currency =
          subscriptionData?.currency || data?.currency || "INR";
      }

      // If the backend provisioned a Razorpay customer, pass it so the user's
      // saved cards appear pre-listed in the popup (reuse at renewal without
      // re-entering details) and a new card can be saved.
      const customerId =
        subscriptionData?.customer_id || data?.customer_id;
      if (customerId) {
        razorpayOptions.customer_id = customerId;
        razorpayOptions.save = 1;
      }

      const rzp = new (window as any).Razorpay(razorpayOptions);
      rzp.on("payment.failed", function (response: any) {
        console.error("Razorpay payment.failed:", response?.error);
        setPaymentOutcome("failure");
        setStep("processing");
      });

      rzp.open();
    } catch (error: any) {
      console.error("Checkout error:", error.message);
      setError(
        error.message || "Payment initialization failed. Please try again.",
      );
    }
  };

  // ── Processing screen ──
  if (step === "processing") {
    return <ProcessingScreen progress={processingProgress} />;
  }

  // ── Success screen — passes settingsTarget so it knows where to navigate ──
  if (step === "success") {
    return (
      <SuccessScreen
        planName={selectedPlanName}
        amount={selectedPrice?.inclusive_of_gst || 0}
        transactionId={transactionId}
        settingsTarget={settingsTarget}
      />
    );
  }

  // ── Failure screen — onBack returns to pricing page, onRetry tries again ──
  // Neither redirects to a different route — user stays in the pricing flow
  if (step === "failure") {
    return (
      <FailureScreen
        planName={selectedPlanName}
        amount={selectedPrice?.inclusive_of_gst || 0}
        onRetry={() => setStep("checkout")}
        onBack={onBack}
      />
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-zinc-50"
    >
      {error && <ErrorAlert message={error} onDismiss={() => setError(null)} />}

      {/* Top Navigation */}
      <div className="bg-white border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <button
              onClick={onBack}
              className="flex items-center gap-2 text-sm text-zinc-600 hover:text-black transition-colors cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Plans
            </button>
            <div className="flex items-center">
              <img
                src={"/mainlogo.svg"}
                alt="CineArtery"
                className="h-8 object-contain"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-zinc-400" />
              <span className="text-xs text-zinc-400">Secure Checkout</span>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white rounded-2xl border border-zinc-200 p-5 shadow-sm mb-6"
        >
          <h1 className="font-extrabold uppercase tracking-tight text-zinc-900 mb-1 text-[24px]">
            Order Summary
          </h1>
          <p className="text-zinc-400 font-semibold tracking-widest text-[12px]">
            Review your plan selection and billing details below.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* LEFT COLUMN */}
          <div className="lg:col-span-7 space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="p-6">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-black tracking-tight text-zinc-900 uppercase">
                            {selectedPlan?.data?.name}{" "}
                            <span className="text-zinc-400 font-light">
                              Subscription
                            </span>
                          </h3>
                          <span className="text-[9px] px-2 py-1 rounded-md bg-blue-50 text-blue-600 border border-blue-100 font-black tracking-[0.1em]">
                            {billingCycle === "yearly" ? "ANNUAL" : "MONTHLY"}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500 leading-relaxed font-medium max-w-lg">
                          {selectedPlan?.data?.description}
                        </p>
                        <div className="flex items-center gap-3 pt-0.5">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                            Premium Support
                          </span>
                          <div className="h-2.5 w-px bg-zinc-300" />
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                            Unlimited Access
                          </span>
                          <div className="h-2.5 w-px bg-zinc-300" />
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                            Auto-Renewal
                          </span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end shrink-0">
                        <div className="text-right space-y-1">
                          {(selectedPrice?.discount_percentage ?? 0) > 0 && (
                            <div className="flex items-center justify-end gap-2">
                              <span className="text-xs line-through text-zinc-400 font-bold decoration-[1.5px] decoration-zinc-300">
                                ₹
                                {(selectedPrice?.actual_amount
                                  ? parseFloat(selectedPrice.actual_amount)
                                  : 0
                                ).toLocaleString("en-IN")}
                              </span>
                              <span className="text-[9px] font-black text-emerald-600 bg-emerald-100/50 px-2 py-0.5 rounded-full border border-emerald-200">
                                -{selectedPrice?.discount_percentage}%
                              </span>
                            </div>
                          )}
                          <div className="flex items-baseline gap-1.5">
                            <p className="text-3xl font-black tracking-tighter text-zinc-900 leading-none">
                              ₹
                              {selectedPrice?.amount
                                ? parseFloat(
                                    selectedPrice.amount,
                                  ).toLocaleString("en-IN")
                                : "0"}
                            </p>
                          </div>
                          <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em]">
                            Base Price
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Billing Cycle Selector */}
                <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-6 rounded-2xl bg-zinc-50/50 border border-zinc-100">
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-zinc-900" />
                      <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-[0.2em]">
                        Select Billing Term
                      </span>
                    </div>
                    <div className="inline-flex p-1 bg-zinc-100 rounded-[14px] border border-zinc-200">
                      <button
                        onClick={() => setBillingCycle("monthly")}
                        className={cn(
                          "px-6 py-2.5 text-xs font-semibold rounded-xl transition-all duration-300 cursor-pointer",
                          billingCycle === "monthly"
                            ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/50"
                            : "text-zinc-500 hover:text-zinc-800",
                        )}
                      >
                        Monthly
                      </button>
                      <button
                        onClick={() => setBillingCycle("yearly")}
                        className={cn(
                          "px-6 py-2.5 text-xs font-semibold rounded-xl transition-all duration-300 flex items-center gap-2 cursor-pointer",
                          billingCycle === "yearly"
                            ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/50"
                            : "text-zinc-500 hover:text-zinc-800",
                        )}
                      >
                        Yearly
                        <span
                          className={cn(
                            "text-[9px] px-2 py-0.5 rounded-full font-bold",
                            billingCycle === "yearly"
                              ? "bg-zinc-900 text-white"
                              : "bg-emerald-100 text-emerald-700",
                          )}
                        >
                          SAVE {selectedPrice?.discount_percentage}%
                        </span>
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-col sm:items-end gap-3">
                    <div className="flex items-center gap-3 bg-emerald-50/50 px-4 py-2.5 rounded-2xl border border-emerald-100">
                      <div className="relative flex items-center justify-center">
                        <Zap className="h-4 w-4 text-emerald-600 fill-emerald-600" />
                        <div className="absolute inset-0 bg-emerald-400 rounded-full animate-ping opacity-25" />
                      </div>
                      <div className="text-left">
                        <p className="text-[13px] font-bold text-emerald-800 leading-none mb-1">
                          15-Day Free Trial
                        </p>
                        <p className="text-[10px] text-emerald-600/80 font-medium leading-none">
                          Cancel anytime
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-400 px-1">
                      <Calendar className="h-3 w-3" />
                      <p className="text-[11px] font-medium tracking-tight">
                        Trial ends & billing starts on{" "}
                        <span className="text-zinc-900 font-bold">
                          {renewalDate}
                        </span>
                      </p>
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
                      <span className="text-[13px] font-medium text-zinc-500">
                        Subscription Subtotal
                      </span>
                    </div>
                    <span className="text-[14px] font-bold text-zinc-900">
                      ₹
                      {selectedPrice?.amount
                        ? parseFloat(selectedPrice.amount).toLocaleString(
                            "en-IN",
                          )
                        : "0"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="h-1 w-1 rounded-full bg-zinc-300" />
                      <span className="text-[13px] font-medium text-zinc-500">
                        {`GST (Integrated Tax @ ${selectedPrice?.gst_percentage}%)`}
                      </span>
                    </div>
                    <span className="text-[14px] font-bold text-zinc-900">
                      ₹{selectedPrice?.gst?.toLocaleString("en-IN") || "0"}
                    </span>
                  </div>
                </div>

                <div className="pt-4 border-t-2 border-dashed border-zinc-200 flex items-end justify-between">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)] animate-pulse" />
                      <span className="text-[11px] font-black text-zinc-500 uppercase tracking-[0.2em]">
                        Total Amount Payable
                      </span>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 rounded-lg bg-zinc-50 border border-zinc-100 shadow-sm w-fit group transition-all hover:border-emerald-200 hover:bg-emerald-50/30">
                      <BadgeCheck className="h-3.5 w-3.5 text-emerald-500 transition-transform group-hover:scale-110" />
                      <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest group-hover:text-emerald-700">
                        Secure & Protected
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <span className="text-[32px] font-extrabold text-zinc-900 tracking-tight leading-none">
                        ₹
                        {parseFloat(
                          String(selectedPrice?.inclusive_of_gst || "0"),
                        ).toLocaleString("en-IN")}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-400 font-bold mt-2 uppercase tracking-widest leading-none">
                      All taxes included
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-8 space-y-5">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="bg-white rounded-[20px] border border-zinc-200 overflow-hidden shadow-[0_8px_32px_-4px_rgba(0,0,0,0.1),0_32px_64px_-16px_rgba(0,0,0,0.08)] hover:shadow-[0_12px_40px_-4px_rgba(0,0,0,0.12),0_36px_72px_-16px_rgba(0,0,0,0.1)] transition-shadow"
              >
                <div className="px-5 pt-4 pb-0">
                  <div className="flex items-center justify-center mb-3">
                    <h3 className="text-lg font-extrabold text-zinc-900 uppercase tracking-tight w-full text-center pt-1 pb-3 border-b border-zinc-200">
                      Payment Summary
                    </h3>
                  </div>
                </div>

                <div className="px-7 pb-5">
                  <div className="pt-2 flex items-end justify-between">
                    <div>
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.2em] block mb-1">
                        Total Amount Payable
                      </span>
                      <span className="text-[10px] text-zinc-400 uppercase tracking-wider">
                        {billingCycle === "yearly"
                          ? "Billed Annually"
                          : "Billed Monthly"}
                      </span>
                    </div>
                    <div className="text-right mr-3">
                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-extrabold text-zinc-900 tracking-tighter leading-none">
                          ₹
                          {selectedPrice?.inclusive_of_gst?.toLocaleString(
                            "en-IN",
                          ) || "0"}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="px-7 pb-5 space-y-4">
                  <Button
                    onClick={handleRazorpayCheckout}
                    disabled={
                      !agreeTerms || !!error || !selectedPlan || !selectedPrice
                    }
                    className={cn(
                      "w-full h-[52px] rounded-2xl text-[12px] font-black uppercase tracking-[0.15em] transition-all flex items-center justify-center gap-2.5 group cursor-pointer",
                      agreeTerms
                        ? "bg-blue-600 text-white hover:bg-blue-700 hover:scale-[1.01] shadow-lg"
                        : "bg-blue-600 text-white opacity-40 cursor-not-allowed shadow-none",
                    )}
                  >
                    <Lock
                      className={cn(
                        "h-3.5 w-3.5 transition-transform",
                        agreeTerms && "group-hover:scale-110",
                      )}
                    />
                    Secure Checkout
                  </Button>

                  <p className="text-zinc-400 text-center leading-relaxed px-1 text-[12px]">
                    By proceeding, you agree to our{" "}
                    <span className="text-zinc-700 underline underline-offset-2 decoration-zinc-300 cursor-pointer hover:text-zinc-900">
                      Terms of Service
                    </span>{" "}
                    and{" "}
                    <span className="text-zinc-700 underline underline-offset-2 decoration-zinc-300 cursor-pointer hover:text-zinc-900">
                      Privacy Policy
                    </span>
                    .
                  </p>

                  <p className="text-zinc-400 text-center text-[10px]">
                    Processed securely via{" "}
                    <span className="text-zinc-600 font-black">Razorpay</span>
                  </p>
                </div>

                <div className="bg-zinc-50/60 border-t border-zinc-100 px-7 py-5 space-y-4">
                  <div className="flex items-center justify-center gap-1.5 mb-1">
                    <Lock className="h-3 w-3 text-zinc-400" />
                    <span className="text-[9px] font-black text-zinc-500 uppercase tracking-[0.15em]">
                      Accepted Payment Methods
                    </span>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 flex-wrap">
                    <div className="h-7 px-2.5 rounded-md bg-white border border-zinc-200/80 flex items-center justify-center shadow-sm">
                      <span className="text-[10px] font-black text-[#1a1f71] tracking-tight italic">
                        VISA
                      </span>
                    </div>
                    <div className="h-7 px-2 rounded-md bg-white border border-zinc-200/80 flex items-center justify-center gap-0.5 shadow-sm">
                      <div className="h-3 w-3 rounded-full bg-[#eb001b] opacity-80" />
                      <div className="h-3 w-3 rounded-full bg-[#f79e1b] opacity-80 -ml-1.5" />
                    </div>
                    <div className="h-7 px-2.5 rounded-md bg-white border border-zinc-200/80 flex items-center justify-center shadow-sm">
                      <span className="text-[8px] font-black text-[#006fcf] tracking-tight">
                        AMEX
                      </span>
                    </div>
                    <div className="h-7 px-2.5 rounded-md bg-white border border-zinc-200/80 flex items-center justify-center shadow-sm">
                      <span className="text-[8px] font-black text-zinc-700 tracking-tight">
                        UPI
                      </span>
                    </div>
                    <div className="h-7 px-2 rounded-md bg-white border border-zinc-200/80 flex items-center justify-center gap-1 shadow-sm">
                      <Landmark className="h-3 w-3 text-zinc-500" />
                      <span className="text-[7px] font-bold text-zinc-500 uppercase tracking-tight">
                        NetBanking
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-4 pt-2">
                    <div className="flex items-center gap-1.5">
                      <Lock className="h-3 w-3 text-zinc-300" />
                      <span className="text-[10px] text-zinc-400 tracking-tight">
                        256-bit SSL
                      </span>
                    </div>
                    <div className="h-2.5 w-px bg-zinc-200" />
                    <div className="flex items-center gap-1.5">
                      <Shield className="h-3 w-3 text-zinc-300" />
                      <span className="text-[10px] text-zinc-400 tracking-tight">
                        PCI DSS
                      </span>
                    </div>
                    <div className="h-2.5 w-px bg-zinc-200" />
                    <div className="flex items-center gap-1.5">
                      <Check className="h-3 w-3 text-zinc-300" />
                      <span className="text-[10px] text-zinc-400 tracking-tight">
                        RBI Regulated
                      </span>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-zinc-100">
                    <p className="text-zinc-400 text-center leading-relaxed px-4 text-[12px]">
                      24/7 expert assistance and guidance.
                      <br />
                      Dedicated support for your subscription.
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="mt-16 text-center"
        >
          <Footer />
        </motion.div>
      </div>
    </div>
  );
}
