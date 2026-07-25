"use client";
import React, { useEffect, useState } from "react";
import {
  Check,
  Sparkles,
  Shield,
  Headphones,
  FileText,
  ArrowRight,
  Film,
  Clapperboard,
  PenTool,
  LayoutGrid,
  IndianRupee,
  CalendarDays,
  Users,
  Search,
  Printer,
  ShoppingBag,
  CalendarClock,
  Layers,
  RefreshCcw,
  ChevronDown,
  ChevronUp,
  BarChart3,
  FolderOpen,
  Globe,
  ClipboardList,
  MessageSquare,
  GripVertical,
  Palette,
  Clock,
  MapPin,
  UserCheck,
  Megaphone,
  Receipt,
  BookOpen,
  Workflow,
  Database,
  MonitorPlay,
  TrendingUp,
  Loader,
  CheckIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion, AnimatePresence } from "motion/react";
import { Plan, producerPlansAPI } from "@/lib/api/produderPlan";
import { PaymentCheckout } from "./ProjectOrderSummary";
import { ErrorAlert } from "@/features/audition/components/Shared";
import { Footer } from "@/components/footer/Footer";
import { useRouter } from "next/navigation";

interface FeatureCategory {
  id: string;
  title: string;
  icon: React.ElementType;
  tagline: string;
  description: string;
  color: string;
  bgColor: string;
  features: {
    text: string;
    icon: React.ElementType;
  }[];
}

const featureCategories: FeatureCategory[] = [
  {
    id: "script-tools",
    title: "Script Work Collaborative Tools",
    icon: PenTool,
    tagline: "Write. Collaborate. Create.",
    description:
      "Online screenplay and story writing platform with real-time collaboration between writers, directors, talent, and producers — built to industry-standard screenplay formatting.",
    color: "text-blue-600",
    bgColor: "bg-blue-50",
    features: [
      {
        text: "Industry-standard screenplay formatting (Final Draft compatible)",
        icon: FileText,
      },
      {
        text: "Real-time multi-user collaboration with live cursors",
        icon: Users,
      },
      { text: "Scene-by-scene writing with auto-numbering", icon: LayoutGrid },
      { text: "Inline comments and revision tracking", icon: MessageSquare },
      { text: "Version history with compare & restore", icon: RefreshCcw },
      { text: "Export to PDF, FDX, and Fountain formats", icon: Printer },
    ],
  },
  {
    id: "breakdown",
    title: "Breakdown Scripting",
    icon: LayoutGrid,
    tagline: "Deconstruct every scene intelligently.",
    description:
      "Break down scripts scene-wise into characters, props, sets, locations, costumes, and more — with a drag-and-drop interface for effortless scheduling.",
    color: "text-violet-600",
    bgColor: "bg-violet-50",
    features: [
      { text: "Auto-parse scripts into individual scenes", icon: Layers },
      {
        text: "Tag characters, props, wardrobe, vehicles, and effects per scene",
        icon: ClipboardList,
      },
      { text: "Drag-and-drop scene cards for scheduling", icon: GripVertical },
      { text: "Color-coded breakdown categories", icon: Palette },
      { text: "Location and set tagging with notes", icon: MapPin },
      { text: "One-click breakdown report generation", icon: Printer },
    ],
  },
  {
    id: "budget",
    title: "Budget Planning & Cost Control",
    icon: IndianRupee,
    tagline: "Every rupee, tracked and accounted.",
    description:
      "Create detailed budgets, estimate costs before production, and track real-time expenses against planned budgets throughout the entire shooting process.",
    color: "text-emerald-600",
    bgColor: "bg-emerald-50",
    features: [
      {
        text: "Create multiple budget versions based on creative and financial requirements",
        icon: FolderOpen,
      },
      { text: "Department-wise and category-wise budgeting", icon: BarChart3 },
      {
        text: "Day-wise shooting cost estimation before production begins",
        icon: CalendarDays,
      },
      {
        text: "Real-time tracking of planned vs actual expenses during shooting",
        icon: TrendingUp,
      },
      {
        text: "Automatic variance alerts when costs exceed budget",
        icon: Receipt,
      },
      { text: "Export budget reports in Excel and PDF formats", icon: Printer },
    ],
  },
  {
    id: "schedule",
    title: "Shooting Schedule & Calendar",
    icon: CalendarDays,
    tagline: "Plan every shoot day to perfection.",
    description:
      "Professional scheduling tools including a digital strip board, smart calendar, and availability tracking — with conflict alerts to avoid delays.",
    color: "text-amber-600",
    bgColor: "bg-amber-50",
    features: [
      { text: "Digital Strip Board for professional scheduling", icon: Layers },
      {
        text: "Smart production calendar with drag-and-drop",
        icon: CalendarClock,
      },
      {
        text: "Availability tracking for Cast, Crew, Rentals, and Locations",
        icon: UserCheck,
      },
      {
        text: "Conflict alerts to avoid date overlaps and delays",
        icon: Clock,
      },
      { text: "Day-out-of-days report generation", icon: ClipboardList },
      {
        text: "Weather and sunrise/sunset integration for outdoor shoots",
        icon: Globe,
      },
    ],
  },
  {
    id: "collaboration",
    title: "Team Collaboration",
    icon: Users,
    tagline: "Everyone on the same page, literally.",
    description:
      "Invite your entire team — directors, department heads, and production staff — for real-time collaboration on every aspect of production.",
    color: "text-pink-600",
    bgColor: "bg-pink-50",
    features: [
      {
        text: "Invite Directors, Department Heads, and Production Teams",
        icon: Users,
      },
      {
        text: "Real-time collaboration on scripts, breakdowns, budgets, and schedules",
        icon: RefreshCcw,
      },
      { text: "Centralized communication and updates", icon: MessageSquare },
      { text: "Role-based access controls and permissions", icon: Shield },
      { text: "Activity feed with real-time notifications", icon: Workflow },
      { text: "File sharing and document management", icon: FolderOpen },
    ],
  },
  {
    id: "talent",
    title: "Talent Discovery & Audition Management",
    icon: Search,
    tagline: "Find the perfect cast, faster.",
    description:
      "Access a verified database of cast and crew, run online auditions, and manage your entire casting pipeline with powerful search and shortlisting tools.",
    color: "text-cyan-600",
    bgColor: "bg-cyan-50",
    features: [
      { text: "Access to verified Cast & Crew database", icon: Database },
      {
        text: "Advanced search filters by role, experience, location, and skills",
        icon: Search,
      },
      { text: "Create and manage online auditions", icon: MonitorPlay },
      {
        text: "Drag-and-drop audition pipeline for shortlisting",
        icon: GripVertical,
      },
      { text: "Direct communication with applicants", icon: MessageSquare },
      { text: "Talent comparison and side-by-side profile views", icon: Users },
    ],
  },
  {
    id: "censor",
    title: "Censor Script Automation",
    icon: Printer,
    tagline: "Censor-ready scripts in one click.",
    description:
      "Automatically extract dialogues, integrate film timings, and generate print-ready censor scripts — eliminating hours of manual formatting work.",
    color: "text-rose-600",
    bgColor: "bg-rose-50",
    features: [
      { text: "One-click dialogue extraction from screenplay", icon: FileText },
      { text: "Film timing integration with scene markers", icon: Clock },
      { text: "Ready-to-print censor script format", icon: Printer },
      { text: "Auto-formatted as per CBFC guidelines", icon: BookOpen },
      { text: "Multi-language dialogue support", icon: Globe },
      { text: "Export as PDF with proper pagination", icon: FileText },
    ],
  },
  {
    id: "marketplace",
    title: "Resource Marketplace Access",
    icon: ShoppingBag,
    tagline: "Rent, hire, and book — all in one place.",
    description:
      "Browse and connect with rental agencies, discover marketing and promotion partners, request quotations, and manage bookings directly from your dashboard.",
    color: "text-orange-600",
    bgColor: "bg-orange-50",
    features: [
      {
        text: "Browse and connect with Rental Agencies for equipment",
        icon: ShoppingBag,
      },
      { text: "Discover Marketing & Promotion partners", icon: Megaphone },
      { text: "Request quotations and compare pricing", icon: Receipt },
      { text: "Manage bookings and rental schedules", icon: CalendarDays },
      { text: "Vendor ratings and verified reviews", icon: UserCheck },
      { text: "Integrated payment tracking", icon: IndianRupee },
    ],
  },
  {
    id: "smart-calendar",
    title: "Smart Scheduling with Integrated Calendar",
    icon: CalendarClock,
    tagline: "Real-time availability. Zero conflicts.",
    description:
      "Every artist and technician maintains a personal calendar. Producers and directors view live availability from the admin panel for efficient, conflict-free scheduling.",
    color: "text-teal-600",
    bgColor: "bg-teal-50",
    features: [
      {
        text: "Individual Work Calendars — every artist & technician updates their own availability in real-time",
        icon: CalendarDays,
      },
      {
        text: "Centralized Access — Producer & Direction Team can view everyone's availability from the Admin Panel",
        icon: Users,
      },
      {
        text: "Efficient Shoot Planning — schedule based on live availability of lead actors, supporting cast, and crew",
        icon: CalendarClock,
      },
      {
        text: "Conflict Detection — automatic alerts when scheduling overlaps are detected",
        icon: Clock,
      },
      {
        text: "Time-saving & transparent workflow for the entire production team",
        icon: Workflow,
      },
    ],
  },
  {
    id: "stripboard",
    title: "Script Strip Board",
    icon: Layers,
    tagline: "Professional strip board, digitized.",
    description:
      "A production document that organizes scenes in shooting order using color-coded strips — scene strips, day breaks, and banners — with a drag-and-drop interface.",
    color: "text-indigo-600",
    bgColor: "bg-indigo-50",
    features: [
      {
        text: "Color-coded strips based on time of day (Day, Night, Dawn, Dusk) and shot type (Interior/Exterior)",
        icon: Palette,
      },
      {
        text: "Scene strips with location, characters, and page count information",
        icon: ClipboardList,
      },
      {
        text: "Day break strips marking end of each shoot day with scene count and date",
        icon: CalendarDays,
      },
      {
        text: "Banner strips for meal breaks, location changes, and special notes",
        icon: Layers,
      },
      {
        text: "Drag-and-drop interface for effortless reordering",
        icon: GripVertical,
      },
      {
        text: "Auto-parse script details — no manual spreadsheet data entry",
        icon: RefreshCcw,
      },
    ],
  },
  {
    id: "autosync",
    title: "Autosync Across All Modules",
    icon: RefreshCcw,
    tagline: "Change once, update everywhere.",
    description:
      "Every change you make in scripting, breakdown, budget, or scheduling automatically syncs across all connected modules — keeping your entire production in perfect alignment.",
    color: "text-purple-600",
    bgColor: "bg-purple-50",
    features: [
      {
        text: "Script changes automatically reflect in breakdown sheets",
        icon: PenTool,
      },
      {
        text: "Breakdown updates cascade to budget estimates",
        icon: IndianRupee,
      },
      {
        text: "Schedule changes update budget day-wise costs in real-time",
        icon: CalendarDays,
      },
      {
        text: "Character additions/removals sync across all modules",
        icon: Users,
      },
      {
        text: "Single source of truth — no duplicate data entry",
        icon: Database,
      },
      { text: "Audit trail for all cross-module changes", icon: ClipboardList },
    ],
  },
];

function useResponsiveColumns() {
  const [cols, setCols] = React.useState(3);

  React.useEffect(() => {
    const update = () => {
      if (window.innerWidth < 640) setCols(1);
      else if (window.innerWidth < 1024) setCols(2);
      else setCols(3);
    };

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return cols;
}

export default function ProjectSubscribe({ movieId }: any) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [planData, setPlanData] = useState<Plan | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);

  const [inTrial, setInTrial] = useState(false);
  const [trialDaysLeft, setTrialDaysLeft] = useState(0);
  // A trial is once per account. Only a genuinely new user may start one;
  // an expired trial must never re-offer it.
  const [canStartTrial, setCanStartTrial] = useState(false);
  const [trialLoading, setTrialLoading] = useState(false);
  const [showTrialSuccess, setShowTrialSuccess] = useState(false);
  const router = useRouter();

  const toggleCategory = (id: string) => {
    setExpandedCategory(expandedCategory === id ? null : id);
  };

  const columns = useResponsiveColumns();

  const selectedIndex = featureCategories.findIndex(
    (c) => c.id === expandedCategory,
  );

  const selectedRow =
    selectedIndex !== -1 ? Math.floor(selectedIndex / columns) : -1;

  // Load production plans and trial status on component mount
  useEffect(() => {
    loadPlans();
    checkTrialStatus();
  }, []);

  const checkTrialStatus = async () => {
    try {
      const response = await producerPlansAPI.getUserProfile();
      console.log("📡 DEBUG - Profile Response:", response);
      
      // The profile data is nested inside 'data' field
      const profile = response?.data;

      // New schema: `is_active: true` (TRIAL_ACTIVE | ACTIVE) means the user
      // can proceed. Legacy `in_trial_period` kept as a fallback for any
      // endpoint still returning the old shape.
      const sub = profile?.subscription;
      const status: string | undefined = profile?.status ?? sub?.status;
      const normalized = String(status ?? "").toUpperCase().replace(/[\s-]/g, "_");
      const inActiveTrial =
        normalized === "TRIAL_ACTIVE" ||
        profile?.in_trial_period === true ||
        sub?.in_trial_period === true;

      // Start-trial is offered only to a user who has never had one. NEW (no
      // subscription/trial yet) qualifies; TRIAL_EXPIRED / ACTIVE / EXPIRED do
      // not - the trial is spent or superseded.
      const neverTrialed = normalized === "NEW" || normalized === "";

      const daysLeft =
        profile?.subscription?.trial_days_left ||
        profile?.trial_days_left ||
        0;

      setInTrial(inActiveTrial);
      setCanStartTrial(neverTrialed);
      setTrialDaysLeft(daysLeft);
    } catch (error) {
      console.error("Failed to check trial status:", error);
    }
  };

  const handleStartTrial = async () => {
    try {
      setTrialLoading(true);
      await producerPlansAPI.startTrial();
      setInTrial(true);
      setShowTrialSuccess(true);
    } catch (error: any) {
      setError(error.message || "Failed to activate free trial. Please try again.");
    } finally {
      setTrialLoading(false);
    }
  };

  const TrialSuccessModal = () => {
    const start = new Date();
    const end = new Date();
    end.setDate(start.getDate() + 15);

    const formatDate = (date: Date) =>
      date.toLocaleDateString("en-IN", { day: 'numeric', month: 'long', year: 'numeric' });

    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={() => router.push("/")}
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.9, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="relative bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl text-center overflow-hidden"
        >


          <div className="mb-6 flex justify-center">
            <div className="h-20 w-20 rounded-full bg-emerald-50 flex items-center justify-center">
              <CheckIcon className="h-10 w-10 text-emerald-500" />
            </div>
          </div>

          <h3 className="text-2xl font-bold text-black mb-2">Trial Activated!</h3>
          <p className="text-zinc-500 mb-8">
            Success! Your 15-day free trial of the Ultimate Production Suite is now active.
          </p>

          <div className="bg-zinc-50 rounded-2xl p-6 mb-8 border border-zinc-100 space-y-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-400">Start Date</span>
              <span className="text-black font-semibold">{formatDate(start)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-zinc-400">End Date</span>
              <span className="text-black font-semibold">{formatDate(end)}</span>
            </div>
          </div>

          <Button
            onClick={() => router.push("/")}
            className="w-full h-12 bg-black text-white hover:bg-zinc-800 rounded-xl"
          >
            Go to Dashboard
          </Button>
        </motion.div>
      </div>
    );
  };

  // Function to load production plans from the API
  const loadPlans = async () => {
    setError(null);
    try {
      setLoading(true);
      const response = await producerPlansAPI.getAll("production");
      setPlanData(response?.data);
      console.log("++++", response?.data);
    } catch (error) {
      setError("Failed to load production plans. Please try again later.");
      setLoading(false);
    } finally {
      setLoading(false);
    }
  };

  const formatINR = (value?: string | number) =>
    Number(value ?? 0).toLocaleString("en-IN", { maximumFractionDigits: 0 });

  // If a plan is selected, render the full-page checkout
  if (selectedPlan) {
    const price = selectedPlan?.movie_pricing?.[0];
    console.log("++++++", selectedPlan);

    return (
      <PaymentCheckout
        movie_id={movieId}
        selectedPlanId={selectedPlan?.id}
        selectedPlanName={selectedPlan?.name}
        onBack={() => {
          setSelectedPlan(null);
        }}
        onSuccess={() => {
          setSelectedPlan(null);
        }}
      />
    );
  }

  // The producer plan is billed per film, so a purchase needs a chosen movie.
  // Opening this page without one (e.g. a generic "upgrade" link) cannot start
  // a valid order - guide the user to pick a project instead of letting the
  // request 400 with "movie is required".
  if (!movieId) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4">
        <div className="max-w-md w-full text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50">
            <FolderOpen className="h-7 w-7 text-blue-500" />
          </div>
          <h2 className="text-xl font-bold text-gray-900">Choose a project to subscribe</h2>
          <p className="mt-2 text-sm text-gray-500">
            The Ultimate Production Suite is purchased per film. Open the film you
            want to subscribe for and start from there.
          </p>
          <button
            onClick={() => router.push("/movies")}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-500 px-6 h-11 text-sm font-semibold text-white hover:bg-blue-600 transition-colors"
          >
            Go to My Movies <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  // Show loader while fetching plans
  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-white"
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
      {/* Header Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-100 via-white to-white" />
        <div className="relative max-w-6xl mx-auto px-4 pt-12 pb-1 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 bg-black text-white px-4 py-1.5 rounded-full text-xs tracking-wide mb-4">
              <Film className="h-3.5 w-3.5" />
              PRODUCER PLAN
            </div>
            <h1 className="text-4xl md:text-5xl tracking-tight text-black mb-2">
              Everything You Need to Produce a Film
            </h1>
            <p className="text-zinc-500 text-lg max-w-4xl mx-auto mb-4 whitespace-nowrap">
              Script to screen — one platform for scripting, budgeting,
              scheduling, casting, and team collaboration.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Pricing Card — Single Plan */}
      <div className="max-w-6xl mx-auto px-4 pb-6">
        {/* Free Trial CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.05 }}
          className="mb-8"
        >
          <p className="text-center text-2xl tracking-tight text-black border-t border-zinc-200 pt-6">
            {inTrial ? (
              <span className="text-zinc-500">
                Ultimate Production Suite{" "}
                <span className="text-blue-600 font-semibold">
                  Trial ends on {(() => {
                    const date = new Date();
                    date.setDate(date.getDate() + trialDaysLeft);
                    return date.toLocaleDateString("en-IN", { day: 'numeric', month: 'long' });
                  })()}
                </span>
              </span>
            ) : canStartTrial ? (
              <>
                Try the full Ultimate Production Suite free for 15 days.{" "}
                <button
                  onClick={handleStartTrial}
                  disabled={trialLoading}
                  className={cn(
                    "text-blue-600 hover:underline cursor-pointer inline-flex items-center gap-1",
                    trialLoading && "opacity-50 cursor-not-allowed"
                  )}
                >
                  {trialLoading ? "Activating..." : "Start Free Trial"}
                  {!trialLoading && <ArrowRight className="h-5 w-5" />}
                </button>
              </>
            ) : (
              <span className="text-zinc-500">
                Choose a plan to subscribe for this film.
              </span>
            )}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <div className="max-w-2xl mx-auto">
            <div className="relative rounded-2xl border-2 border-zinc-200 bg-white shadow-2xl overflow-hidden hover:border-zinc-400 transition-all duration-300">
              {/* Top Accent */}
              <div className="h-1 bg-gradient-to-r from-blue-500 via-violet-500 to-purple-500" />

              {/* Badge */}
              <div className="absolute top-5 right-5">
                <div className="bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full text-xs ring-1 ring-emerald-200 flex items-center gap-1.5 mt-6 md:mt-7 -translate-x-3">
                  <Sparkles className="h-3 w-3" />
                  {`${planData?.movie_pricing?.[0]?.discount_percentage}% Launch Discount`}
                </div>
              </div>

              <div className="p-8 md:p-10">
                {/* Plan Title */}
                <div className="flex items-center gap-3 mb-5">
                  <div>
                    <h3 className="text-[28px] font-bold text-black leading-tight">
                      {planData?.name}
                    </h3>
                    <p className="text-sm text-zinc-500 mt-1">
                      {planData?.tagline}
                    </p>
                  </div>
                </div>

                {/* Pricing Row */}
                <div className="flex flex-col sm:flex-row sm:items-end sm:gap-8">
                  <div>
                    <p className="text-xs text-zinc-400 tracking-wider mb-1.5 font-bold">
                      LAUNCH OFFER
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-5xl tracking-tight text-black leading-none font-semibold">
                        {"\u20B9"}
                        {formatINR(planData?.movie_pricing?.[0]?.amount)}
                      </span>
                      <span className="text-sm text-zinc-500">/per film</span>
                    </div>
                    <div className="flex items-center gap-3 mt-2.5">
                      <span className="text-sm text-zinc-400">
                        <span className="line-through">
                          {"\u20B9"}
                          {formatINR(
                            planData?.movie_pricing?.[0]
                              ?.display_equivalent_amount,
                          )}
                        </span>
                        /per film
                      </span>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200">
                        {`Save ${planData?.movie_pricing?.[0]?.discount_percentage}%`}
                      </span>
                    </div>
                    <p className="text-xs mt-2 text-zinc-400">
                      {planData?.movie_pricing?.[0]?.tagline}
                    </p>
                  </div>

                  <div className="mt-6 sm:mt-0 sm:ml-auto flex flex-col items-start sm:items-end gap-2.5">
                    {inTrial && (
                      <Button
                        onClick={() => router.push(`/script/${movieId}`)}
                        className="h-12 px-8 text-sm tracking-wide bg-blue-600 text-white hover:bg-blue-700 transition-all duration-300 cursor-pointer inline-flex items-center gap-2 mb-2"
                        style={{ borderRadius: "10px" }}
                      >
                        Enter Project
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    )}
                    <Button
                      onClick={() => setSelectedPlan(planData)}
                      className={cn(
                        "h-12 px-8 text-sm tracking-wide transition-all duration-300 cursor-pointer inline-flex items-center gap-2",
                        inTrial
                          ? "bg-zinc-100 text-black hover:bg-zinc-200"
                          : "bg-black text-white hover:bg-zinc-800",
                      )}
                      style={{ borderRadius: "10px" }}
                    >
                      {inTrial ? "Subscribe Now" : "Buy Now"}
                      <ArrowRight className="h-4 w-4 ml-2" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Trust Bar */}
        <div className="mt-8 pt-4 border-t border-zinc-100">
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
                <FileText className="h-3.5 w-3.5 text-zinc-500" />
              </div>
              <span className="text-sm text-zinc-500">Cancel Anytime</span>
            </div>
          </div>
          <p className="text-[11px] text-zinc-400 text-center uppercase tracking-wide pb-8">
            All prices are in INR • GST 18% applicable • Prices exclusive of
            taxes
          </p>
        </div>

        {/* Features Overview Grid */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
        >
          <div className="text-center mb-10 mt-14">
            <div className="inline-flex items-center gap-2 bg-zinc-100 text-zinc-600 px-3 py-1 rounded-full text-[11px] tracking-wider mb-4">
              WHAT&apos;S INCLUDED
            </div>
            <h2 className="text-2xl md:text-3xl tracking-tight text-black mb-1">
              A Complete Production Toolkit
            </h2>
            <p className="text-zinc-400 text-sm max-w-2xl mx-auto">
              Every tool a producer needs — from first draft to final cut —
              organized, connected, and auto-synced.
            </p>
          </div>

          {/* Feature Category Cards */}
          <div className="space-y-5 mb-12">
            {/* Compact Module Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {featureCategories.map((category, index) => {
                const isSelected = expandedCategory === category.id;

                const rowIndex = Math.floor(index / columns);
                const rowEndIndex = rowIndex * columns + (columns - 1);

                const showPanel =
                  expandedCategory &&
                  rowIndex === selectedRow &&
                  index === rowEndIndex;

                return (
                  <React.Fragment key={category.id}>
                    {/* CARD */}
                    <motion.button
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      transition={{ duration: 0.3, delay: 0.03 * index }}
                      onClick={() => toggleCategory(category.id)}
                      className={cn(
                        "relative text-left p-3.5 rounded-xl border transition-all duration-200 cursor-pointer flex items-center gap-3 group",
                        isSelected
                          ? "border-blue-300 bg-blue-50/40 shadow-sm ring-1 ring-blue-200"
                          : "border-zinc-200 bg-white hover:border-blue-200 hover:shadow-md",
                      )}
                    >
                      {/* icon */}
                      <div
                        className={cn(
                          "h-9 w-9 rounded-lg flex items-center justify-center shrink-0 transition-colors",
                          category.bgColor,
                        )}
                      >
                        <category.icon
                          className={cn("h-4 w-4", category.color)}
                        />
                      </div>

                      {/* text */}
                      <div className="flex-1 min-w-0">
                        <h3 className="text-[14px] text-black truncate">
                          {category.title}
                        </h3>

                        <p
                          className={cn(
                            "text-[12px] mt-0.5 truncate",
                            isSelected
                              ? "text-blue-500"
                              : "text-zinc-400 group-hover:text-zinc-500",
                          )}
                        >
                          {isSelected ? "Click to collapse" : category.tagline}
                        </p>
                      </div>

                      {/* arrow */}
                      {isSelected ? (
                        <ChevronUp className="h-4 w-4 text-blue-500" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-zinc-400 group-hover:text-blue-400" />
                      )}
                    </motion.button>

                    {/* EXPANDED PANEL */}
                    {showPanel && (
                      <AnimatePresence>
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="col-span-full"
                        >
                          {(() => {
                            const selected = featureCategories.find(
                              (c) => c.id === expandedCategory,
                            );
                            if (!selected) return null;

                            return (
                              <div className="rounded-2xl border border-zinc-200 bg-white overflow-hidden mt-2">
                                <div className="h-1 bg-gradient-to-r from-blue-500 to-transparent" />

                                <div className="p-6">
                                  {/* header */}
                                  <div className="flex items-start gap-4 mb-6">
                                    <div className="h-11 w-11 rounded-xl flex items-center justify-center bg-blue-50">
                                      <selected.icon className="h-5 w-5 text-blue-600" />
                                    </div>

                                    <div>
                                      <h3 className="text-lg text-black">
                                        {selected.title}
                                      </h3>

                                      <p className="text-sm text-zinc-500 mt-1">
                                        {selected.description}
                                      </p>
                                    </div>
                                  </div>

                                  {/* features */}
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                    {selected.features.map((f, i) => (
                                      <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: -8 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{
                                          duration: 0.25,
                                          delay: 0.04 * i,
                                        }}
                                        className="flex items-center gap-2 py-1 text-sm text-zinc-600"
                                      >
                                        <Check className="h-4 w-4 text-blue-600" />
                                        {f.text}
                                      </motion.div>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </motion.div>
                      </AnimatePresence>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>

          {/* Footer Strip */}
          <Footer />
        </motion.div>
      </div>

      {showTrialSuccess && <TrialSuccessModal />}
    </div>
  );
}
