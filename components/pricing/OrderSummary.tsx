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
  Loader
} from "lucide-react";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import { listSubscriptionPlansAPI, PlanDataById } from "@/lib/api/listSubscriptionPlans";
import { loadRazorpay } from "@/lib/scripts/razorPay";
import { ErrorAlert } from "../auditions/components/Shared";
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
}

type CheckoutStep = "checkout" | "processing" | "success" | "failure";

export function PaymentCheckout({
  selectedPlanId,
  selectedPlanName,
  priceId,
  billingCycle: initialBillingCycle,
  onBack,
  onSuccess,
}: PaymentCheckoutProps) {
  const [step, setStep] = useState<CheckoutStep>("checkout");
  const [billingCycle, setBillingCycle] = useState<"monthly" | "yearly">(initialBillingCycle);
  const [processingProgress, setProcessingProgress] = useState(0);
  const [paymentOutcome, setPaymentOutcome] = useState<"success" | "failure">("success");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanDataById | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);

      // Load selected plan by ID
    useEffect(() => {
      if (selectedPlanId) {
        getPlanById(selectedPlanId);
      }
    }, [selectedPlanId]);

    // Function to load subscription plan details by ID
    const getPlanById = async (id: string) => {
        setError(null);
        try {
            setLoading(true);
            const response = await listSubscriptionPlansAPI.getPlanById(id);
            setSelectedPlan(response);
        } catch (error) {
            setError("Failed to load subscription plans. Please try again later.");
            setLoading(false);
        } finally {
            setLoading(false);
        }
    };

  const selectedPrice = useMemo(() => {
    return selectedPlan?.data?.prices?.find(
      (price) => price.period === billingCycle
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

  // Terms
  const [agreeTerms, setAgreeTerms] = useState(true);

  // Date calculations
  const renewalDate = new Date(Date.now() + (billingCycle === "yearly" ? 365 : 30) * 24 * 60 * 60 * 1000).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

  // Simulate Razorpay checkout
    const handleRazorpayCheckout = async() => {
        try {
           // setStep("processing");

            const data = await listSubscriptionPlansAPI.createSubscriptionPlan({
                bill_cycle_id: priceId, // from selected price
            });

            if (!data?.status) {
                throw new Error("Failed to create subscription");
            }

            const { id, user_details } = data.data;

            const loaded = await loadRazorpay();
            if (!loaded) {
                setStep("failure");
                // setError("Failed to load Razorpay SDK");
                return;
            }

            const options = {
                key: process.env.NEXT_PUBLIC_RAZORPAY_KEY!,
                subscription_id: id,

                name: "CineArtery",
                description: `${selectedPlanName} Subscription`,
                image: "/logo.png",

                prefill: {
                    name: user_details?.full_name || "",
                    email: user_details?.email || "",
                    contact: user_details?.phone || "",
                },

                theme: {
                    color: "#6366f1",
                },

              handler: async function (response: any) {
                setTransactionId(response?.razorpay_payment_id); // store real payment id
                setPaymentOutcome("success");
                setStep("processing");
              },

              modal: {
                ondismiss: function () {
                  console.log("Payment modal closed");
                  setPaymentOutcome("failure");
                  setStep("processing");
                },
                },
            };

            const rzp = new (window as any).Razorpay(options);

            rzp.on("payment.failed", function (response: any) {
                console.error("Payment failed:", response);
                setStep("failure");
            });

            rzp.open();
        } catch (error) {
            console.error(error);
            setStep("failure");
        }
    };

  // ── Processing screen ──
  if (step === "processing") {
    return <ProcessingScreen progress={processingProgress} />;
  }

  // ── Success screen ──
  if (step === "success") {
    return (
      <SuccessScreen
        planName={selectedPlanName}
        amount={selectedPrice?.inclusive_of_gst || 0}
        transactionId={transactionId}
      />
    );
  }

  // ── Failure screen ──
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

   // Show loader while fetching plan data
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // ── Main checkout page ──
  return (
    <div className="min-h-screen bg-zinc-50" style={{ fontFamily: "'Inter', sans-serif" }}>
      {error && (
        <ErrorAlert
          message={error}
          onDismiss={() => {
            setError(null);
          }}
        />
      )}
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
              <img src={"/mainlogo.svg"} alt="CineArtery" className="h-8 object-contain" />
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

          {/* ═══════════════════════════════════════════════ */}
          {/* LEFT COLUMN – Cart Items, Billing & Payment    */}
          {/* ════════════════════════════════════════════ */}
          <div className="lg:col-span-7 space-y-6">

            {/* Plan Cart Item Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="p-6">
                {/* Plan header */}
                <div className="flex items-start gap-4">
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="text-lg font-black tracking-tight text-zinc-900 uppercase">
                            {selectedPlan?.data?.name} <span className="text-zinc-400 font-light">Subscription</span>
                          </h3>
                          <span className="text-[9px] px-2 py-1 rounded-md bg-blue-50 text-blue-600 border border-blue-100 font-black tracking-[0.1em]">
                            {billingCycle === "yearly" ? "ANNUAL" : "MONTHLY"}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-500 leading-relaxed font-medium max-w-lg">
                          {selectedPlan?.data?.description}
                        </p>
                        <div className="flex items-center gap-3 pt-0.5">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Premium Support</span>
                          <div className="h-2.5 w-px bg-zinc-300" />
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Unlimited Access</span>
                          <div className="h-2.5 w-px bg-zinc-300" />
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Auto-Renewal</span>
                        </div>
                      </div>
                      <div className="flex flex-col items-end shrink-0">
                        <div className="text-right space-y-1">
                          {(selectedPrice?.discount_percentage ?? 0) > 0 && (
                            <div className="flex items-center justify-end gap-2">
                              <span className="text-xs line-through text-zinc-400 font-bold decoration-[1.5px] decoration-zinc-300">
                                {"\u20B9"}{(selectedPrice?.actual_amount ? parseFloat(selectedPrice.actual_amount) : 0).toLocaleString("en-IN")}
                              </span>
                              <span className="text-[9px] font-black text-emerald-600 bg-emerald-100/50 px-2 py-0.5 rounded-full border border-emerald-200">
                                -{selectedPrice?.discount_percentage}%
                              </span>
                            </div>
                          )}
                          <div className="flex items-baseline gap-1.5">
                            {/* <span className="text-xs font-black text-zinc-900">INR</span> */}
                            <p className="text-3xl font-black tracking-tighter text-zinc-900 leading-none">
                              {"\u20B9"}{selectedPrice?.amount ? parseFloat(selectedPrice.amount).toLocaleString("en-IN") : "0"}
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
                      <span className="text-[11px] font-bold text-zinc-500 uppercase tracking-[0.2em]">Select Billing Term</span>
                    </div>
                    <div className="inline-flex p-1 bg-zinc-100 rounded-[14px] border border-zinc-200">
                      <button
                        onClick={() => setBillingCycle("monthly")}
                        className={cn(
                          "px-6 py-2.5 text-xs font-semibold rounded-xl transition-all duration-300 cursor-pointer",
                          billingCycle === "monthly" 
                            ? "bg-white text-zinc-900 shadow-sm border border-zinc-200/50" 
                            : "text-zinc-500 hover:text-zinc-800"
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
                            : "text-zinc-500 hover:text-zinc-800"
                        )}
                      >
                        Yearly
                        <span className={cn(
                          "text-[9px] px-2 py-0.5 rounded-full font-bold",
                          billingCycle === "yearly" ? "bg-zinc-900 text-white" : "bg-emerald-100 text-emerald-700"
                        )}>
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
                        <p className="text-[13px] font-bold text-emerald-800 leading-none mb-1">15-Day Free Trial</p>
                        <p className="text-[10px] text-emerald-600/80 font-medium leading-none">Cancel anytime</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-zinc-400 px-1">
                      <Calendar className="h-3 w-3" />
                      <p className="text-[11px] font-medium tracking-tight">
                        Trial ends & billing starts on <span className="text-zinc-900 font-bold">{renewalDate}</span>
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
          </div>

          {/* ═════════════════════════════════════════════ */}
          {/* RIGHT COLUMN – Order Summary (GoDaddy-style)   */}
          {/* ═══════════════════════════════════════════════ */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-8 space-y-5">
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
                        {billingCycle === 'yearly' ? 'Billed Annually' : 'Billed Monthly'}
                      </span>
                    </div>
                    <div className="text-right mr-3">
                      <div className="flex items-baseline gap-1">
                        {/* <span className="text-[10px] font-bold text-zinc-400 relative -top-3 tracking-wider">INR</span> */}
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
                    disabled={!agreeTerms || !!error || !selectedPlan || !selectedPrice}
                    className={cn(
                      "w-full h-[52px] rounded-2xl text-[12px] font-black uppercase tracking-[0.15em] transition-all flex items-center justify-center gap-2.5 group cursor-pointer",
                      agreeTerms 
                        ? "bg-blue-600 text-white hover:bg-blue-700 hover:scale-[1.01] shadow-lg" 
                        : "bg-blue-600 text-white opacity-40 cursor-not-allowed shadow-none"
                    )}
                  >
                    <Lock className={cn("h-3.5 w-3.5 transition-transform", agreeTerms && "group-hover:scale-110")} />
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
                    {/* <div className="h-7 px-1.5 rounded-md bg-white border border-zinc-200/80 flex items-center justify-center shadow-sm">
                      <img src={rupayLogo} alt="RuPay" className="h-4 object-contain" />
                    </div> */}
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

                  {/* Discrete Debug Toggle */}
                  

                  {/* Customer Support */}
                  <div className="pt-3 border-t border-zinc-100">
                    <p className="text-zinc-400 text-center leading-relaxed px-4 text-[12px]">
                      24/7 expert assistance and guidance.<br />Dedicated support for your subscription.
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
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          {/* Footer Strip */}
          <Footer />
        </motion.div>
      </div>
    </div>
    );
}