"use client";

import React, { useState, useEffect, useMemo } from "react";
import { resolveRazorpayKey } from "@/lib/scripts/razorPay";
import { Lock, ArrowLeft, Building2, CheckCircle2, Loader } from "lucide-react";
import { cn } from "@/lib/utils";
import { motion } from "motion/react";
import {
  listSubscriptionPlansAPI,
  PlanDataById,
} from "@/lib/api/listSubscriptionPlans";
import { loadRazorpay } from "@/lib/scripts/razorPay";
import { ErrorAlert } from "@/features/audition/components/Shared";
import { ProcessingScreen } from "@/components/payment/ProcessingScreen";
import { SuccessScreen } from "@/components/payment/SuccessScreen";
import { FailureScreen } from "@/components/payment/FailureScreen";
import { Footer } from "@/components/footer/Footer";
import { Input } from "@/components/ui/input";
import { producerPlansAPI } from "@/lib/api/produderPlan";
import { PlanSummary } from "./PlanSummary";
import { PaymentSummary } from "./PaymentSummary";
import { BillingInfoForm } from "./BillingInfo";

interface PaymentCheckoutProps {
  selectedPlanId: string;
  movie_id: string;
  selectedPlanName: string;
  onBack: () => void;
  onSuccess: (planId: string) => void;
}

type CheckoutStep = "checkout" | "processing" | "success" | "failure";

export function PaymentCheckout({
  movie_id,
  selectedPlanId,
  selectedPlanName,
  onBack,
  onSuccess,
}: PaymentCheckoutProps) {
  const [step, setStep] = useState<CheckoutStep>("checkout");
  const [processingProgress, setProcessingProgress] = useState(0);
  const [paymentOutcome, setPaymentOutcome] = useState<"success" | "failure">(
    "success",
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<PlanDataById | null>(null);
  const [transactionId, setTransactionId] = useState<string | null>(null);
  const [showGST, setShowGST] = useState(false);
  const [errors, setErrors] = useState<{
    full_name?: string;
    email?: string;
    address?: string;
    city?: string;
    state?: string;
    pincode?: string;
    gst_number?: string;
    registered_company?: string;
  }>({});

  // Billing form state
  const [billing, setBilling] = useState({
    full_name: "",
    email: "",
    registered_company: "",
    gst_number: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
  });

  const validateBilling = () => {
    const newErrors: any = {};

    if (!billing.full_name || billing.full_name.length < 3) {
      newErrors.name = "Enter a valid full name";
    }

    if (!billing.email || !billing.email.includes("@")) {
      newErrors.email = "Enter a valid email address";
    }

    if (!billing.address || billing.address.length < 5) {
      newErrors.address = "Enter your billing address";
    }

    if (!billing.city) {
      newErrors.city = "City is required";
    }

    if (!billing.state) {
      newErrors.state = "State is required";
    }

    if (!billing.pincode || billing.pincode.length !== 6) {
      newErrors.pincode = "Enter valid 6 digit pincode";
    }

    // GST validation only if section opened
    if (showGST) {
      if (!billing.gst_number || billing.gst_number.length !== 15) {
        newErrors.gst_number = "Enter valid GSTIN";
      }

      if (!billing.registered_company) {
        newErrors.registered_company = "Company name required";
      }
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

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
    return selectedPlan?.data?.movie_pricing?.[0] ?? null;
  }, [selectedPlan]);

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

  const emailRegex = /^[^\s@]+@[^\s@]+.[^\s@]+$/;

  const isBillingValid = useMemo(() => {
    if (!billing?.full_name || billing?.full_name.length < 3) return false;
    if (!emailRegex.test(billing.email)) return false;
    if (!billing.address || billing.address.length < 5) return false;
    if (!billing.city) return false;
    if (!billing.state) return false;
    if (!billing.pincode || billing.pincode.length !== 6) return false;

    // GST validation only if section opened
    if (showGST) {
      if (!billing.gst_number || billing.gst_number.length !== 15) return false;
      if (!billing.registered_company) return false;
    }

    return true;
  }, [billing, showGST]);

  const canPay = isBillingValid;

  // Simulate Razorpay checkout
  const handleRazorpayCheckout = async () => {
    try {
      const isValid = validateBilling();

      if (!isValid) {
        return;
      }

      // Per-film plan: without a movie the order is rejected server-side. Guard
      // here so the user gets a clear message rather than an opaque 400.
      if (!movie_id) {
        setError("No project selected. Open a film to subscribe for it.");
        return;
      }

      await producerPlansAPI.saveBillingAddress(billing);
      console.log("ORDER");
      const order = await producerPlansAPI.createOrder({
        plan: selectedPrice?.id, // from selected price
        movie: movie_id,
      });

      if (!order?.status) {
        throw new Error("Failed to create order. Please try again.");
      }

      // console.log("ORDER", order);

      const loaded = await loadRazorpay();
      if (!loaded) {
        setStep("failure");
        return;
      }

      const options: Record<string, unknown> = {
        key: resolveRazorpayKey(order),
        amount: order.amount,
        currency: order.currency,
        order_id: order.order_id,

        name: "CineArtery",
        description: `${selectedPlanName} Purchase`,
        image: "/mainlogo.svg",

        theme: {
          color: "#6366f1",
        },
      };

      // Offer "save this card": Razorpay tokenizes it and the backend captures
      // the token on verify. Only when the backend provisioned a customer.
      const orderWithCustomer = order as { customer_id?: string; save_card?: boolean };
      if (orderWithCustomer.customer_id && orderWithCustomer.save_card) {
        options.customer_id = orderWithCustomer.customer_id;
        options.save = 1;
      }

      Object.assign(options, {
        handler: async function (response: any) {
          setStep("processing");

          try {
            const verify = await producerPlansAPI.verifyProducerPlanPayment({
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (verify?.status) {
              setTransactionId(response.razorpay_payment_id);
              setPaymentOutcome("success");
            } else {
              setPaymentOutcome("failure");
            }
          } catch {
            setPaymentOutcome("failure");
          }
        },

        modal: {
          ondismiss: function () {
            setPaymentOutcome("failure");
            setStep("processing");
          },
        },
      });

      const rzp = new (window as any).Razorpay(options);

      rzp.on("payment.failed", function (response: any) {
        console.log("Payment failed:", response);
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
        settingsTarget="producer"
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

  const handleBillingChange = (key: string, value: string) => {
    setBilling((prev) => ({
      ...prev,
      [key]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [key]: "",
    }));
  };

  // ── Main checkout page ──
  return (
    <div
      className="min-h-screen bg-zinc-50"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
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
          {/* ═══════════════════════════════════════════════ */}
          {/* LEFT COLUMN – Cart Items, Billing & Payment    */}
          {/* ════════════════════════════════════════════ */}
          <div className="lg:col-span-7 space-y-6">
            {/* Plan Cart Item Card */}
            <PlanSummary
              planName={selectedPlan?.data?.name || ""}
              tagline={selectedPlan?.data?.tagline || ""}
              trialDays={selectedPlan?.data?.trial_days}
              selectedPrice={selectedPrice}
            />

            {/* Billing Information */}

            <BillingInfoForm
              billing={billing}
              errors={errors}
              showGST={showGST}
              setShowGST={setShowGST}
              handleBillingChange={handleBillingChange}
              isBillingValid={isBillingValid}
            />
          </div>

          {/* ═════════════════════════════════════════════ */}
          {/* RIGHT COLUMN – Order Summary (GoDaddy-style)   */}
          {/* ═══════════════════════════════════════════════ */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-8 space-y-5">
              <PaymentSummary
                selectedPrice={selectedPrice}
                canPay={canPay}
                handleRazorpayCheckout={handleRazorpayCheckout}
              />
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
