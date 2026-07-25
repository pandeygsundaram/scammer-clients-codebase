"use client";
import React, { useState, useEffect } from "react";
import {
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
  Loader,
  LayoutDashboard,
  Mic,
  User,
  Boxes,
  Building2,
  UserPlus,
  Sparkles,
  FolderOpen,
  Clapperboard,
  ListChecks,
  BadgeCheck,
  Network,
  Eye,
  CircleCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { PaymentCheckout } from "./OrderSummary";
import { UpgradeSummary } from "@/components/subscription/UpgradeSummary";
import {
  ListAllPlans,
  listSubscriptionPlansAPI,
} from "@/lib/api/listSubscriptionPlans";
import { ErrorAlert } from "@/features/audition/components/Shared";
import { Footer } from "../footer/Footer";
import { apiClient } from "@/lib/api-client";

// Import modular components
import { PricingHeader, BillingCycle } from "./PricingHeader";
import { PricingTrialBanner } from "./PricingTrialBanner";
import { PricingCard } from "./PricingCard";
import { PricingComparisonTable } from "./PricingComparisonTable";
import { PricingTrustBar } from "./PricingTrustBar";

interface PricingProps {
  type?: string;
}

const pricingContent = {
  marketing: {
    title: "Amplify Your Market Presence in Simple Pricing",
    description:
      "Showcase your services, and streamline your entire marketing operation through one integrated platform.",
    planDescription:
      "Try CineArtery Integrated Production Ecosystem for 15 days.",
  },
  rental: {
    title: "Simple Pricing for Your Rental Business",
    description:
      "One platform to manage your entire rental operation, purpose-built for film industry professionals.",
    planDescription: "Try CineArtery Integrated Rental Ecosystem for 15 days.",
  },
  crew: {
    title: "Simple Pricing for Cast & Crew",
    description:
      "Showcase your talent, apply for auditions, and collaborate on projects — purpose-built for film industry professionals.",
    planDescription: "Try CineArtery Cast & Crew Platform for 15 days.",
  },
};

// Where to go after trial starts, per pricing type
function settingsRouteForType(type: string | undefined): string {
  if (type === "crew") return "/cast-crew/settings?initial=true";
  if (type === "rental") return "/marketing/settings?initial=true";
  return "/marketing/settings?initial=true";
}

export function Pricing({ type }: PricingProps) {
  const router = useRouter();

  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [selectedPlanId, setSelectedPlanId] = useState<string | null>(null);
  const [planList, setPlanList] = useState<ListAllPlans | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Subscription state — drives button labels and trial banner visibility
  const [subStatus, setSubStatus] = useState<{
    isActive: boolean;
    isTrial: boolean;
    isExpired: boolean;
    daysLeft: number;
    planName: string | null;
    // Raw status (NEW / TRIAL_ACTIVE / TRIAL_EXPIRED / ACTIVE / EXPIRED /
    // CANCELLED) and the current plan's amount, so a card can decide between
    // Renew / Upgrade / Downgrade / Current plan.
    status: string;
    currentAmount: number;
  } | null>(null);

  // A paying subscriber changing plan is an upgrade/downgrade, priced pro rata.
  // Trial and expired users are buying for the first time.
  const hasPaidPlan = !!subStatus?.isActive && !subStatus.isTrial;

  const activePlans = planList?.[billingCycle] ?? [];
  const content = pricingContent[type as keyof typeof pricingContent];

  useEffect(() => {
    loadPlans();
    loadSubscriptionStatus();
  }, []);

  const loadPlans = async () => {
    setError(null);
    try {
      setLoading(true);
      const data = await listSubscriptionPlansAPI.getAll(type || "");
      setPlanList(data);
    } catch {
      setError("Failed to load subscription plans. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  const loadSubscriptionStatus = async () => {
    try {
      const data = (await apiClient.get(
        "/api/accounts/subscription-details/",
      )) as any;
      const sub = data?.data?.subscription;
      if (!sub) return;
      const status = String(sub.status ?? "").toUpperCase().replace(/[\s-]/g, "_");
      setSubStatus({
        isActive: sub.is_active === true,
        isTrial: sub.is_active === true && status === "TRIAL_ACTIVE",
        isExpired: sub.is_active === false,
        daysLeft: sub.trial_days_left ?? 0,
        planName: sub.plan?.name ?? null,
        status,
        currentAmount: Number(sub.price?.amount ?? 0),
      });
    } catch {
      /* ignore — buttons just default to "Start a trial" */
    }
  };

  const handleStartFreeTrial = () => {
    router.push(settingsRouteForType(type));
  };

  const selectedPlan = selectedPlanId
    ? activePlans.find((p) => p.id === selectedPlanId) || null
    : null;

  const featureIconMap: Record<string, any> = {
    "Inventory Category": Layers,
    "User Access": Users,
    "Branded Company Portfolio": Building2,
    "Unlimited Products Showcase": Boxes,
    "Pricing Display": Tag,
    "Booking Inquiries": MessageSquare,
    "Order Management": ClipboardList,
    "Automate Invoice Generation": FileText,
    "Smart Calendar": Calendar,
    "Analytics & Reports": BarChart3,
    "Celebrity Management": Star,
    "Workspace Access": LayoutDashboard,
    "Audition Access": Mic,
    "Profile Update": User,
    "Inventory Management": Boxes,
    // Cast & Crew
    "Profile Creation": UserPlus,
    "Talent Showcase": Sparkles,
    "Portfolio Upload": FolderOpen,
    "Apply for Auditions upto 25": Clapperboard,
    "Apply for Auditions upto 50": Clapperboard,
    "Apply for Auditions Unlimited": Clapperboard,
    "Auditions Timeline Status": ListChecks,
    "Verified Badge": BadgeCheck,
    "Project Collaboration": Network,
    "Top Spotlight Visibility": Eye,
  };

  // Any feature not explicitly mapped still gets an icon, so no row is blank.
  // Audition tiers whose number differs from the map keys fall through here.
  const defaultFeatureIcon = CircleCheck;

  const showLimits = type ? ["marketing", "rental"].includes(type) : false;
  const limitRows = showLimits
    ? [
        { type: "limit", key: "inventory_limit", label: "Inventory Category" },
        { type: "limit", key: "user_limit", label: "User Access" },
      ]
    : [];

  const comparisonRows = [
    ...limitRows,
    ...(activePlans?.[0]
      ? Array.from(
          new Set(
            activePlans?.flatMap((plan) =>
              plan?.features.map((f) => f.feature),
            ),
          ),
        ).map((featureName) => ({
          type: "feature",
          key: featureName,
          label: featureName,
        }))
      : []),
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (selectedPlan) {
    const selectedPrice = selectedPlan.prices.find(
      (price) => price.period === billingCycle,
    );

    // Already on a paid plan: this is a change of plan, so it is priced pro
    // rata against the time they have already paid for rather than sold as a
    // brand new subscription.
    if (hasPaidPlan && selectedPrice?.id) {
      return (
        <div className="max-w-lg mx-auto px-4 py-12">
          <button
            onClick={() => setSelectedPlanId(null)}
            className="text-sm text-gray-500 hover:text-gray-800 mb-6"
          >
            &larr; Back to plans
          </button>
          <h2 className="text-xl font-bold text-gray-900 mb-1">
            Change to {selectedPlan.name}
          </h2>
          <p className="text-sm text-gray-500 mb-6">
            You are on {subStatus?.planName ?? "a paid plan"} today.
          </p>
          <UpgradeSummary
            priceId={selectedPrice.id}
            planName={selectedPlan.name}
            onDone={() => {
              setSelectedPlanId(null);
              loadSubscriptionStatus();
              router.push(settingsRouteForType(type));
            }}
          />
        </div>
      );
    }

    return (
      <PaymentCheckout
        selectedPlanId={selectedPlanId || ""}
        selectedPlanName={selectedPlan?.name}
        priceId={selectedPrice?.id || ""}
        billingCycle={billingCycle}
        onBack={() => setSelectedPlanId(null)}
        onSuccess={() => setSelectedPlanId(null)}
        settingsTarget={
          type === "crew" ? "crew" : type === "rental" ? "rental" : "marketing"
        }
      />
    );
  }

  const showTrialBanner =
    !subStatus ||
    (!subStatus.isTrial && !subStatus.isExpired && !subStatus.isActive);

  return (
    <div className="min-h-screen bg-white">
      {error && <ErrorAlert message={error} onDismiss={() => setError(null)} />}

      <PricingHeader
        title={content?.title}
        description={content?.description}
        billingCycle={billingCycle}
        setBillingCycle={setBillingCycle}
      />

      <div className="max-w-6xl mx-auto px-4 pb-20">
        {showTrialBanner && (
          <PricingTrialBanner
            planDescription={content?.planDescription}
            onStartTrial={handleStartFreeTrial}
          />
        )}

        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8"
        >
          {activePlans?.map((plan, index) => (
            <PricingCard
              key={plan.id}
              plan={plan}
              billingCycle={billingCycle}
              onSelect={() => setSelectedPlanId(plan.id)}
              onStartTrial={() => setSelectedPlanId(plan.id)}
              subStatus={subStatus}
              index={index}
            />
          ))}
        </div>

        <div className="mt-4 pt-4 border-t border-zinc-100">
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 mb-4">
            {[
              { icon: Shield, label: "Secure Payments" },
              { icon: Headphones, label: "Dedicated Support" },
              { icon: RefreshCw, label: "Auto Renewal" },
              { icon: FileText, label: "Cancel Anytime" },
            ].map(({ icon: Icon, label }) => (
              <div key={label} className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-full bg-zinc-100 flex items-center justify-center">
                  <Icon className="h-3.5 w-3.5 text-zinc-500" />
                </div>
                <span className="text-sm text-zinc-500">{label}</span>
              </div>
            ))}
          </div>
          <p className="text-zinc-400 text-center uppercase tracking-wide text-[12px] font-[Inter]">
            All prices are in INR • GST 18% applicable • Prices exclusive of
            taxes
          </p>
        </div>

        <PricingComparisonTable
          activePlans={activePlans}
          comparisonRows={comparisonRows}
          featureIconMap={featureIconMap}
          defaultFeatureIcon={defaultFeatureIcon}
        />

        <PricingTrustBar
          onStartTrial={handleStartFreeTrial}
          subStatus={subStatus}
        />

        <Footer />
      </div>
    </div>
  );
}
