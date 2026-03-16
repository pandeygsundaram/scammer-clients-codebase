// app/onboarding/page.tsx - COMPLETE FIX

"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useSession, getSession } from "next-auth/react";
import { ChevronRight, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { cn } from "@/lib/utils";
import {
  accountTypeAPI,
  AccountType,
  getOnboardingRouteForAccountType,
  formatTags,
} from "@/lib/api/accountType";
import { Users, Clapperboard, Film, Building2, Tv, Camera, Warehouse, Truck, MapPin, Package, Printer, Megaphone, Star, Newspaper, Globe, Radio, PlayCircle, BarChart3, Search, Instagram, MonitorPlay, ShieldAlert, Share2, Theater, Projector, ShoppingBag, Satellite, Music, BookOpen, Plane, Languages } from "lucide-react";
import { Shirt } from "lucide-react";
import { Network } from "lucide-react";

import { ArrowLeft, Loader2, ArrowRight, Check } from "lucide-react";

import cineArteryLogo from "@/public/logo.png";

interface SubCategory {
  id: string;
  name: string;
  description: string;
  icon: React.ElementType;
}

interface PrimaryCategory {
  id: string;
  name: string;
  shortName: string;
  description: string;
  detailText: string;
  icon: React.ElementType;
  gradient: string;
  glowColor: string;
  accentColor: string;
  subCategories: SubCategory[];
}

const CAST_CREW_DEPARTMENTS = [
  {
    id: "cast",
    name: "Cast (Artist)",
    sectors: [
      "Main Lead Artist (Hero & Heroine)",
      "Character / Dialogue Artist (Male & Female)",
      "Junior Artist Class A",
      "Junior Artist Class B",
      "Co-ordinator of Junior Artist",
      "Child Artist Age below 16",
      "Artist Workshop Trainer",
      "Dubbing/Voice Over Artist (Male & Female)",
      "Others"
    ]
  },
  {
    id: "direction",
    name: "Direction Department",
    sectors: ["Director", "Co-Director", "Associate Director", "Assistant Director", "Creative Director", "Others"]
  },
  {
    id: "camera",
    name: "Camera Department",
    sectors: ["Director of Photography (DoP)", "Assistant Camera Man", "Light Officer/Gaffer", "Camera attendants/Operator Person/key grip", "Focus Fuller", "Making videographer", "Still photographer"]
  },
  {
    id: "writer",
    name: "Writer Department",
    sectors: ["Story writer", "Screen Play Writer", "Dialogue writer", "Song Lyric's Writer"]
  },
  {
    id: "stunt",
    name: "Stunt or Fighter Department",
    sectors: ["Fighter/Stunt Master", "Assistant Stunt Master", "Stunt Boy/Dupe person"]
  },
  {
    id: "choreographer",
    name: "Choreographer Department",
    sectors: ["Master Choreographer Song", "Assistant Choreographer Song", "Background dancer Song"]
  },
  {
    id: "makeup",
    name: "MakeUp & Hair Stylist Department",
    sectors: ["Chief MakeUp Artist", "Assistant MakeUp Artist", "Hair Stylist", "Assistant Hair Stylist"]
  },
  {
    id: "production-dept",
    name: "Production Department",
    sectors: ["Location Manger", "Set Department Person", "Food Catering", "Cooker", "Food Production Unit Person", "Personal Assistant", "Line Producer"]
  },
  {
    id: "art",
    name: "Art Department",
    sectors: ["Art Director", "Assistant Art Director", "Art Helper"]
  },
  {
    id: "editor",
    name: "Editor Department",
    sectors: ["Online Editor", "Movie/Offline Editor", "Assistant Editor"]
  },
  {
    id: "music",
    name: "Music and Singer Department",
    sectors: ["Music Director", "Theme Music Composer", "Sound Composer Music", "Background Music Composer Director", "Live Instrument Player", "Singer/Cores Singer"]
  },
  {
    id: "sound",
    name: "Sound Department",
    sectors: ["Voice Over/Dubbing (ADR)", "Sound (SFX) effects", "Sound Designer", "Mixing and Mastering", "Nagara Song Player"]
  },
  {
    id: "poster",
    name: "Poster Department",
    sectors: ["Poster Designer", "Poster photographer"]
  },
  {
    id: "colorist",
    name: "Colorist (DI) Department",
    sectors: ["Colorist (DI)", "Conformist (DI)"]
  },
  {
    id: "graphic",
    name: "Graphic Department",
    sectors: ["VFX - ROTO Artist", "CGI", "FX (Digital Effect)"]
  },
  {
    id: "costume",
    name: "Costume Department",
    sectors: ["Costume Designer", "Assistant Costume Designer", "Helper Costume"]
  },
  {
    id: "documentation",
    name: "Documentation Department",
    sectors: ["Lawyer", "Gov Documents Manager", "CA – Account Maintainer"]
  }
];

const PRIMARY_CATEGORIES: PrimaryCategory[] = [
  {
    id: "cast-crew",
    name: "Cast and Crew Talents",
    shortName: "Cast & Crew",
    description: "Profiles for actors, technicians and creatives",
    detailText:
      "Select your primary department and specific sector to customize your professional profile and portfolio workspace.",
    icon: Users,
    gradient: "from-violet-500 to-purple-600",
    glowColor: "shadow-violet-500/20",
    accentColor: "text-violet-600",
    subCategories: [], // Handled dynamically for cast-crew
  },
  {
    id: "production",
    name: "Film Production House / Corporate / Commercial",
    shortName: "Production",
    description: "Manage complete production workflow in one place",
    detailText:
      "Create projects, build teams, start scripting and simply breakdown, organise budgets and schedules. Select your workspace to customize your dashboard.",
    icon: Clapperboard,
    gradient: "from-blue-500 to-indigo-600",
    glowColor: "shadow-blue-500/20",
    accentColor: "text-blue-600",
    subCategories: [
      { id: "film-production", name: "Film Production House", description: "Producer — manage full-scale film production", icon: Film },
      { id: "corporate", name: "Corporate Company", description: "Corporate video production and brand content", icon: Building2 },
      { id: "commercial-ads", name: "Commercial (Ads) Production", description: "Advertising and commercial production company", icon: Tv },
    ],
  },
  {
    id: "rental",
    name: "Rental Services",
    shortName: "Rentals",
    description: "List your equipment, costumes, vehicles or studios for hire",
    detailText:
      "Choose your rental services. Tell us what you offer so professionals can reach you easily. You may select multiple platforms.",
    icon: Camera,
    gradient: "from-emerald-500 to-teal-600",
    glowColor: "shadow-emerald-500/20",
    accentColor: "text-emerald-600",
    subCategories: [
      { id: "shooting-equipment", name: "Shooting Equipment", description: "Camera, Lenses, Lighting, Grips, Stabilizer, Drone", icon: Camera },
      { id: "studio", name: "Studio", description: "VFX, Audio Recording, Editing & DI/Console", icon: Warehouse },
      { id: "production-vehicles", name: "Production Vehicles", description: "Vanity vans, Mini-buses, Caravans, Car SUVs", icon: Truck },
      { id: "shooting-location", name: "Shooting Location", description: "Outdoor, Indoor / Virtual Studios", icon: MapPin },
      { id: "costume", name: "Costume", description: "Historical, traditional, superhero, accessories", icon: Shirt },
      { id: "shooting-props", name: "Shooting Props", description: "Dummy food, breakable sugar glass, fake knives & blood, set dressing", icon: Package },
    ],
  },
  {
    id: "marketing",
    name: "Marketing, Publicity & Promotion",
    shortName: "Marketing",
    description: "PRO, Ad agencies, Print, Broadcast, Digital, Social media, Influencer",
    detailText:
      "Choose your marketing services. Select the platforms you work on. You may select multiple platforms.",
    icon: Megaphone,
    gradient: "from-orange-500 to-rose-500",
    glowColor: "shadow-orange-500/20",
    accentColor: "text-orange-600",
    subCategories: [
      { id: "pro-ad-agency", name: "PRO & Ad Agency", description: "Strategic communication and reputation management", icon: Star },
      { id: "print-media", name: "Print Media", description: "Newspapers, Magazines", icon: Newspaper },
      { id: "web-portal-news", name: "Web Portal News", description: "Digital and online news coverage", icon: Globe },
      { id: "broadcast-media", name: "Broadcast Media", description: "Radio & Television", icon: Radio },
      { id: "ott-streaming", name: "OTT Streaming", description: "Jio Hotstar, Amazon Prime, Aha", icon: PlayCircle },
      { id: "digital-paid-ads", name: "Digital Paid Advertising", description: "Google Ads, Meta Ads, YouTube Ads, Email Marketing", icon: BarChart3 },
      { id: "public-presence-seo", name: "Public Presence & SEO", description: "Google Review, Wikipedia, Website, BookMyShow, IMDb", icon: Search },
      { id: "social-media-influencer", name: "Social Media & Influencer", description: "YouTube, Instagram, Facebook, X (Twitter)", icon: Instagram },
      { id: "cinema-hall", name: "Cinema Hall", description: "On-screen of Multiplex, Single Screens", icon: MonitorPlay },
      { id: "transit-media", name: "Transit Media", description: "Auto Rickshaw, Mobile Van, Train, Bus, Car", icon: Truck },
      { id: "piracy-control", name: "Movie Piracy Control", description: "Anti-piracy, monitoring and enforcement", icon: ShieldAlert },
      { id: "hoardings-ooh", name: "Hoardings / Out of Home", description: "Billboards, Digital OOH, Skywall, Bus Shelter", icon: MapPin },
      { id: "flex-poster", name: "Flex & Poster Printing", description: "Off Poster, Standee Flex, Sticker Posters", icon: Printer },
    ],
  },
  {
    id: "distribution",
    name: "Movie Distribution Network",
    shortName: "Distribution",
    description: "Distributors, Exhibitors, Theatrical Projector Networks",
    detailText:
      "Join the distribution network that connects stories to screens. Select the platforms you work with.",
    icon: Network,
    gradient: "from-cyan-500 to-blue-600",
    glowColor: "shadow-cyan-500/20",
    accentColor: "text-cyan-600",
    subCategories: [
      { id: "distributors", name: "Distributors", description: "Film distribution across regions and territories", icon: Share2 },
      { id: "exhibitors", name: "Exhibitors", description: "Multiplex, Single Screens / Theater, Cinemahall", icon: Theater },
      { id: "projection-networks", name: "Theatrical Projection Networks", description: "Projection technology and network services", icon: Projector },
    ],
  },
  {
    id: "content-acquisition",
    name: "Content Acquisition",
    shortName: "Acquisition",
    description: "Aggregator, OTT, Satellite, Dubbing Right, TV, Audio right",
    detailText:
      "Set up your content acquisition profile. Manage rights across multiple platforms and formats.",
    icon: ShoppingBag,
    gradient: "from-pink-500 to-rose-600",
    glowColor: "shadow-pink-500/20",
    accentColor: "text-pink-600",
    subCategories: [
      { id: "ott-streaming-acq", name: "OTT / Streaming", description: "SVOD, TVOD, AVOD, Exclusive, Non-exclusive, Digital Premiere", icon: PlayCircle },
      { id: "satellite-tv", name: "Satellite / TV", description: "Regional Channels, Pay TV, Free-to-Air TV, Exclusive Rights", icon: Satellite },
      { id: "music-audio", name: "Music & Audio", description: "Songs Jukebox, Background Score, Music Video", icon: Music },
      { id: "remake-adaptation", name: "Remake & Adaptation", description: "Remake Rights, Book/Novel Adaptation, Script", icon: BookOpen },
      { id: "ancillary-rights", name: "Ancillary Rights", description: "In-flight, Railways & Bus Networks", icon: Plane },
      { id: "dubbing-rights", name: "Dubbing Rights", description: "Other language rights", icon: Languages },
      { id: "digital-social-rights", name: "Digital Media & Social Rights", description: "YouTube Rights, Clip Licensing, Social Media Distribution", icon: Share2 },
    ],
  },
];

const PRODUCTION_HOUSES = [
  "Dharma Productions", "Yash Raj Films", "Red Chillies Ent", "Excel Entertainment",
  "Nadiadwala Grandson", "Phantom Films", "Lyca Productions", "Sun Pictures",
  "Hombale Films", "Mythri Movie Makers", "Suresh Productions", "Geetha Arts"
];

// ─── Animation Variants ───────────────────────────────────────────────

const pageVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 60 : -60,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
  },
  exit: (direction: number) => ({
    x: direction < 0 ? 60 : -60,
    opacity: 0,
  }),
};

const containerStagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05, delayChildren: 0.1 },
  },
};

const itemFadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export default function OnboardingPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [hoveredRole, setHoveredRole] = useState<string | null>(null);
  const [accountTypes, setAccountTypes] = useState<AccountType[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);
  const [userCategory, setUserCategory] = useState<string | null>(null);
  const [userSubCategories, setUserSubCategories] = useState<string[]>([]);
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [planView, setPlanView] = useState<"producer" | "crew">("crew");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<string | null>(null);
  const [selectedSubCategories, setSelectedSubCategories] = useState<string[]>([]);

  
  // Custom Dropdown State
  const [isDeptOpen, setIsDeptOpen] = useState(false);
  const [isSectorOpen, setIsSectorOpen] = useState(false);

  const categoryData = useMemo(() => PRIMARY_CATEGORIES.find((c) => c.id === selectedCategory), [selectedCategory]);
  const currentDepartment = useMemo(() => CAST_CREW_DEPARTMENTS.find(d => d.id === selectedDepartmentId), [selectedDepartmentId]);

  const goNext = useCallback(() => {
    setDirection(1);
    setStep((s) => s + 1);
  }, []);

  const goBack = useCallback(() => {
    if (step === 2 && selectedCategory === "cast-crew" && selectedDepartmentId) {
      setSelectedDepartmentId(null);
      setSelectedSubCategories([]);
      return;
    }
    setDirection(-1);
    setStep((s) => s - 1);
  }, [step, selectedCategory, selectedDepartmentId]);

  // Redirect if not authenticated (refetch once to avoid race after login redirect)
  useEffect(() => {
    if (status !== "unauthenticated") return;
    console.log("STATUS", status);
    console.log("SESSION", session);

    const checkAndRedirect = async () => {
      const freshSession = await getSession();
      if (freshSession) return; // Session now present (e.g. after login redirect)
      console.log("❌ User not authenticated, redirecting to login");
      router.replace("/auth/login");
    };

    checkAndRedirect();
  }, [status, router]);

  // FIXED: Only redirect if onboarding is COMPLETED
  useEffect(() => {
    if (status === "authenticated") {
      const onboardingCompleted = sessionStorage.getItem("onboardingCompleted");
      const isNewUser = sessionStorage.getItem("isNewUser");

      console.log("🔍 Onboarding page check:", {
        isNewUser,
        onboardingCompleted,
      });

      // ONLY redirect if onboarding is COMPLETED
      if (onboardingCompleted === "true") {
        console.log(
          "✅ Onboarding already completed, redirecting to marketing",
        );
        router.replace("/marketing");
        return;
      }

      // If new user flag is explicitly false, redirect to marketing
      if (isNewUser === "false") {
        console.log("✅ Not a new user, redirecting to marketing");
        router.replace("/marketing");
        return;
      }

      // Otherwise, stay on onboarding page
      console.log("👤 New user in onboarding flow - staying on page");
    }
  }, [status, router]);

  // Fetch account types from API
  useEffect(() => {
    if (status !== "authenticated") return;

    const fetchAccountTypes = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await accountTypeAPI.getAccountTypes();

        if (response.status_code === 200 && response.data) {
          const activeTypes = response.data
            .filter((type) => type.is_active)
            .sort((a, b) => a.group - b.group);

          setAccountTypes(activeTypes);
          console.log("✅ Account types loaded:", activeTypes.length);
        } else {
          throw new Error(response.message || "Failed to fetch account types");
        }
      } catch (err) {
        console.error("❌ Error fetching account types:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load account types",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchAccountTypes();
  }, [status]);

  const handleRoleSelect = (accountType: AccountType) => {
    const route = getOnboardingRouteForAccountType(accountType.name);

    sessionStorage.setItem(
      "selectedAccountType",
      JSON.stringify({
        id: accountType.id,
        name: accountType.name,
        description: accountType.description,
      }),
    );

    sessionStorage.setItem("onboardingInProgress", "true");

    console.log(
      "✅ Selected account type:",
      accountType.name,
      "routing to:",
      route,
    );
    router.push(route);
  };

  const handleOnboardingComplete = (category: string, subCategories: string[]) => {
    setUserCategory(category);
    setUserSubCategories(subCategories);
    setIsOnboarded(true);
    // Auto-select the right plan view based on category
    if (category === "production") {
      setPlanView("producer");
    } else {
      setPlanView("crew");
    }
  };

  const handleCategorySelect = (id: string) => {
    setSelectedCategory(id);
    setSelectedDepartmentId(null);
    setSelectedSubCategories([]);
    setDirection(1);
    setStep(2);
  };

  const toggleSubCategory = (id: string) => {
    setSelectedSubCategories((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
  };

  const handleDepartmentSelect = (id: string) => {
    setSelectedDepartmentId(id);
    setSelectedSubCategories([]);
  };

  const handleFinish = () => {
    if (selectedCategory && selectedSubCategories.length > 0) {
      setStep(3);
    }
  };

  const totalSteps = 4;
  const progress = ((step + 1) / totalSteps) * 100;

  return (
    <div
      className="min-h-screen relative overflow-hidden flex flex-col bg-white"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Top Bar - shown for steps 1-3 */}
      {step > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="sticky top-0 z-30 bg-white/80 backdrop-blur-xl border-b border-zinc-100"
        >
          <div className="max-w-screen-2xl mx-auto px-6 sm:px-12 h-16 flex items-center relative">
            {step > 1 && (
            <div className="flex-1">
              <button
                onClick={goBack}
                className="group flex items-center gap-4 focus:outline-none"
              >
                <div className="flex items-center gap-2.5">
                  <ArrowLeft className="w-4 h-4 text-zinc-950 group-hover:-translate-x-1.5 transition-transform duration-300" />
                  <span className="text-[12px] font-black uppercase tracking-[0.1em] text-zinc-950 leading-none">Back</span>
                </div>
                <div className="w-[1px] h-8 bg-zinc-200 group-hover:bg-zinc-950 transition-colors duration-300 hidden sm:block" />
              </button>
            </div>
            )}
            <div className="absolute left-1/2 -translate-x-1/2 flex items-center justify-center pointer-events-none">
              <img src={cineArteryLogo.src} alt="CineArtery" className="h-10 w-auto" />
            </div>

            <div className="flex-1 flex justify-end items-center">
              <div className="flex items-center gap-5">
                <div className="hidden md:flex flex-col items-end leading-none">
                  <span className="text-[8px] font-bold text-zinc-400 uppercase tracking-[0.4em] mb-1">Onboarding_Progress</span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] font-black text-zinc-950 uppercase tracking-[0.1em]">Step 0{step}</span>
                    <span className="text-[10px] font-bold text-zinc-200 uppercase tracking-[0.1em]">/ 03</span>
                  </div>
                </div>
                <div className="w-[1px] h-8 bg-zinc-200 hidden sm:block" />
                <div className="flex items-center gap-2.5 cursor-default group">
                  <div className="relative flex items-center justify-center w-1.5 h-1.5">
                    <div className="absolute inset-0 rounded-full bg-emerald-500/40 animate-ping" />
                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  </div>
                  <span className="text-[9px] font-mono font-bold text-zinc-400 group-hover:text-zinc-950 uppercase tracking-[0.4em] transition-colors duration-300">LIVE</span>
                </div>
              </div>
            </div>
          </div>
          <div className="h-[3px] bg-zinc-100">
            <motion.div
              className="h-full bg-zinc-900 rounded-r-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
          </div>
        </motion.div>
      )}

      {/* ─────────── CONTENT AREA ───────────────────── */}
      <div className="flex-1 relative z-10 flex flex-col">
        <AnimatePresence mode="wait" custom={direction}>

          {/* ══════════ Step 0: Minimal Welcome & Login ══════════ */}
          {step === 0 && (
            <motion.div
              key="welcome"
              custom={direction}
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="flex-1 flex flex-col bg-white overflow-hidden"
            >
              <div className="flex-1 relative flex flex-col justify-center">
                <div className="w-full max-w-[1400px] mx-auto px-8 sm:px-16 relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
                </div>
              </div>
            </motion.div>
          )}

          {/* ══════════ Step 1: Profile Type ══════════ */}
          {step === 1 && (
            <motion.div
              key="step1"
              custom={direction}
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="flex-1 flex flex-col overflow-auto py-16 px-6 sm:px-12 bg-white items-center justify-center"
            >
              <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center flex-1">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="mb-4 sm:mb-6 w-full max-w-3xl"
                >
                  <h2 className="text-5xl sm:text-7xl font-semibold text-zinc-900 tracking-tighter leading-none mb-3">
                    Define Your <span className="text-zinc-300">Workspace</span>
                  </h2>
                  <p className="text-xl text-zinc-400 font-light max-w-3xl">
                    Select your operational domain. Your workspace and Cinema industry network will be configured accordingly.
                  </p>
                </motion.div>

                <motion.div
                  variants={containerStagger}
                  initial="hidden"
                  animate="show"
                  className="flex flex-col w-full max-w-3xl"
                >
                  {PRIMARY_CATEGORIES.map((cat) => (
                    <motion.div key={cat.id} variants={itemFadeUp}>
                      <button
                        onClick={() => handleCategorySelect(cat.id)}
                        className="group w-full py-4 flex items-center justify-between text-left border-b border-zinc-100 hover:border-zinc-300 transition-colors duration-500"
                      >
                        <div className="flex-1 pr-8">
                          <h3 className="text-zinc-300 group-hover:text-zinc-900 transition-colors duration-300 tracking-tight mb-0 text-[40px] leading-[1]" style={{ fontWeight: 600 }}>
                            {cat.shortName}
                          </h3>
                          <p className="text-base text-zinc-400 group-hover:text-zinc-600 transition-colors duration-300 font-light mt-0.5">
                            {cat.description}
                          </p>
                        </div>
                        <div className="shrink-0 opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-500">
                           <ArrowRight className="w-6 h-6 text-zinc-900" />
                        </div>
                      </button>
                    </motion.div>
                  ))}
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* ══════════ Step 2: Department & Sector Selection ══════════ */}
          {step === 2 && categoryData && (
            <motion.div
              key="step2"
              custom={direction}
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: "easeInOut" }}
              className="flex-1 flex flex-col overflow-auto py-16 px-6 sm:px-12 bg-white items-center justify-center"
            >
              <div className="w-full max-w-4xl mx-auto flex flex-col items-center justify-center flex-1">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="mb-4 sm:mb-6 w-full max-w-3xl"
                >
                  {selectedCategory === "cast-crew" ? (
                    <>
                      <h2 className="text-4xl sm:text-6xl font-semibold text-zinc-900 tracking-tighter leading-none mb-3 whitespace-nowrap">
                        Department <span className="text-zinc-300">&amp; Sector/Role</span>
                      </h2>
                      <p className="text-xl text-zinc-400 font-light max-w-3xl">
                        Create your profile, showcase portfolio, manage auditions, roles and calendar. Connect directly with producers and directors seeking talent.
                      </p>
                    </>
                  ) : selectedCategory === "production" ? (
                    <>
                      <h2 className="text-5xl sm:text-7xl font-semibold text-zinc-900 tracking-tighter leading-none mb-3">
                        Production <span className="text-zinc-300">Type</span>
                      </h2>
                      <p className="text-xl text-zinc-400 font-light max-w-3xl">
                        Select your production type. Your project management tools, budgeting modules, and team workflows will be configured accordingly.
                      </p>
                    </>
                  ) : selectedCategory === "rental" ? (
                    <>
                      <h2 className="text-5xl sm:text-7xl font-semibold text-zinc-900 tracking-tighter leading-none mb-3">
                        Rental <span className="text-zinc-300">Services</span>
                      </h2>
                      <p className="text-xl text-zinc-400 font-light max-w-3xl">
                        Select the rental services you offer. You may select multiple options. Your listing, inventory, and booking modules will be configured accordingly.
                      </p>
                    </>
                  ) : selectedCategory === "marketing" ? (
                    <>
                      <h2 className="text-5xl sm:text-7xl font-semibold text-zinc-900 tracking-tighter leading-none mb-3">
                        Marketing <span className="text-zinc-300">Platform</span>
                      </h2>
                      <p className="text-xl text-zinc-400 font-light max-w-3xl">
                        Select your marketing channels. You may select multiple options. Your campaign tools, analytics, and media network will be configured accordingly.
                      </p>
                    </>
                  ) : selectedCategory === "distribution" ? (
                    <>
                      <h2 className="text-5xl sm:text-7xl font-semibold text-zinc-900 tracking-tighter leading-none mb-3">
                        Distribution <span className="text-zinc-300">Network</span>
                      </h2>
                      <p className="text-xl text-zinc-400 font-light max-w-3xl">
                        Select your distribution channel. Your territory management and exhibition network will be configured accordingly.
                      </p>
                    </>
                  ) : selectedCategory === "content-acquisition" ? (
                    <>
                      <h2 className="text-5xl sm:text-7xl font-semibold text-zinc-900 tracking-tighter leading-none mb-3">
                        Acquisition <span className="text-zinc-300">Channel</span>
                      </h2>
                      <p className="text-xl text-zinc-400 font-light max-w-3xl">
                        Select your acquisition channel. Your rights management, licensing, and content pipeline will be configured accordingly.
                      </p>
                    </>
                  ) : (
                    <>
                      <h2 className="text-5xl sm:text-7xl font-semibold text-zinc-900 tracking-tighter leading-none mb-3">
                        Define Your <span className="text-zinc-300">Workspace</span>
                      </h2>
                      <p className="text-xl text-zinc-400 font-light max-w-3xl">
                        Select your primary operating category. This will configure your workspace modules and industry network.
                      </p>
                    </>
                  )}
                </motion.div>

                <motion.div
                  variants={containerStagger}
                  initial="hidden"
                  animate="show"
                  className="flex flex-col w-full max-w-3xl flex-1 mb-32"
                >
                  {/* Case 1 & 2: Cast & Crew - Big Editorial Selection */}
                  {selectedCategory === "cast-crew" && (
                    <div className="flex flex-col gap-0 w-full mt-6">
                      {/* Department Section */}
                      <div className="flex flex-col gap-2 pb-2">
                        <div className="relative">
                          <button
                            onClick={() => {
                              setIsDeptOpen(!isDeptOpen);
                              setIsSectorOpen(false);
                            }}
                            className="w-full text-left group"
                          >
                            <h3 className={cn(
                              "text-4xl sm:text-5xl tracking-tight transition-colors duration-300",
                              selectedDepartmentId ? "text-zinc-900" : "text-zinc-300"
                            )} style={{ fontWeight: 600 }}>
                              {selectedDepartmentId 
                                ? CAST_CREW_DEPARTMENTS.find(d => d.id === selectedDepartmentId)?.name 
                                : "Department"}
                            </h3>
                            <p className="text-base text-zinc-400 font-light mt-1">
                              Select your working department in the film industry
                            </p>
                          </button>
                          <div className="h-[1.5px] bg-zinc-100 mt-3" />

                          <AnimatePresence>
                            {isDeptOpen && (
                              <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-zinc-950 max-h-[320px] overflow-y-auto shadow-xl shadow-zinc-950/5"
                              >
                                {CAST_CREW_DEPARTMENTS.map((dept) => (
                                  <button
                                    key={dept.id}
                                    onClick={() => {
                                      handleDepartmentSelect(dept.id);
                                      setIsDeptOpen(false);
                                    }}
                                    className={cn(
                                      "w-full px-6 py-3.5 text-left transition-all duration-200 border-b border-zinc-100 last:border-0 flex items-center justify-between gap-4 group",
                                      selectedDepartmentId === dept.id
                                        ? "bg-blue-50 text-blue-700"
                                        : "bg-white text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50"
                                    )}
                                  >
                                    <span className="tracking-tight transition-colors duration-200 text-[16px]" style={{ fontWeight: 600 }}>{dept.name}</span>
                                    {selectedDepartmentId === dept.id && (
                                      <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                                        <Check className="w-3 h-3 text-white" strokeWidth={3} />
                                      </div>
                                    )}
                                  </button>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>

                      {/* Sector Section */}
                      <div className={cn(
                        "flex flex-col gap-2 pt-8 pb-2 transition-all duration-500", 
                        !selectedDepartmentId ? "opacity-30 pointer-events-none" : "opacity-100"
                      )}>
                        <div className="relative">
                          <button
                            onClick={() => {
                              setIsSectorOpen(!isSectorOpen);
                              setIsDeptOpen(false);
                            }}
                            className="w-full text-left group"
                          >
                            <h3 className={cn(
                              "text-4xl sm:text-5xl tracking-tight transition-colors duration-300",
                              selectedSubCategories[0] ? "text-zinc-900" : "text-zinc-300"
                            )} style={{ fontWeight: 600 }}>
                              {selectedSubCategories[0] || "Sector"}
                            </h3>
                            <p className="text-base text-zinc-400 font-light mt-1">
                              Choose the sector you primarily work in
                            </p>
                          </button>
                          <div className="h-[1.5px] bg-zinc-100 mt-3" />

                          <AnimatePresence>
                            {isSectorOpen && currentDepartment && (
                              <motion.div
                                initial={{ opacity: 0, y: 5 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 5 }}
                                className="absolute top-full left-0 right-0 z-50 mt-1 bg-white border border-zinc-950 max-h-[320px] overflow-y-auto shadow-xl shadow-zinc-950/5"
                              >
                                {currentDepartment.sectors.map((sector) => (
                                  <button
                                    key={sector}
                                    onClick={() => {
                                      setSelectedSubCategories([sector]);
                                      setIsSectorOpen(false);
                                    }}
                                    className={cn(
                                      "w-full px-6 py-3.5 text-left transition-all duration-200 border-b border-zinc-100 last:border-0 flex items-center justify-between gap-4 group",
                                      selectedSubCategories.includes(sector)
                                        ? "bg-blue-50 text-blue-700"
                                        : "bg-white text-zinc-400 hover:text-zinc-900 hover:bg-zinc-50"
                                    )}
                                  >
                                    <span className="tracking-tight transition-colors duration-200 text-[16px]" style={{ fontWeight: 600 }}>{sector}</span>
                                    {selectedSubCategories.includes(sector) && (
                                      <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center shrink-0">
                                        <Check className="w-3 h-3 text-white" strokeWidth={3} />
                                      </div>
                                    )}
                                  </button>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Case 3: Other Categories - Single Select (Step 1 style) */}
                  {selectedCategory !== "cast-crew" && (
                    <div className="flex flex-col w-full">
                      {categoryData.subCategories.map((sub) => {
                        const isSelected = selectedSubCategories.includes(sub.id);
                        const isMultiSelect = selectedCategory === "rental" || selectedCategory === "marketing";
                        return (
                          <motion.div key={sub.id} variants={itemFadeUp}>
                            <button
                              onClick={() => isMultiSelect ? toggleSubCategory(sub.id) : setSelectedSubCategories([sub.id])}
                              className="group w-full py-4 flex items-center justify-between text-left border-b border-zinc-100 hover:border-zinc-300 transition-colors duration-500"
                            >
                              <div className="flex-1 pr-8">
                                <h3 className={cn("tracking-tight transition-colors duration-300 mb-0 text-[40px] leading-tight", isSelected ? "text-zinc-900" : "text-zinc-300 group-hover:text-zinc-900")} style={{ fontWeight: 600 }}>
                                  {sub.name}
                                </h3>
                                <p className="text-base text-zinc-400 group-hover:text-zinc-600 transition-colors duration-300 font-light mt-0.5">
                                  {sub.description}
                                </p>
                              </div>
                              <div className={cn(
                                "shrink-0 w-5 h-5 border-2 flex items-center justify-center transition-all duration-300",
                                isMultiSelect ? "rounded" : "",
                                isSelected ? "bg-blue-600 border-blue-600" : "border-zinc-200 group-hover:border-zinc-400"
                              )}>
                                {isSelected && <Check className="w-3 h-3 text-white" strokeWidth={4} />}
                              </div>
                            </button>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </motion.div>

                {/* Confirm Selection Button */}
                <motion.div 
                   animate={{ 
                     opacity: selectedSubCategories.length > 0 ? 1 : 0, 
                     y: selectedSubCategories.length > 0 ? 0 : 20,
                     pointerEvents: selectedSubCategories.length > 0 ? "auto" : "none"
                   }}
                   className="fixed bottom-12 left-0 right-0 z-50 px-6 flex justify-center"
                >
                  <button
                    onClick={handleFinish}
                    className="h-14 px-10 bg-blue-600 text-white rounded-full flex items-center gap-3 hover:bg-blue-700 hover:gap-5 transition-all duration-300 active:scale-95 group shadow-lg shadow-blue-600/25 mb-6"
                  >
                    <span className="font-black uppercase tracking-[0.25em] text-[16px]">Confirm</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform duration-300" />
                  </button>
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* ══════════ Step 3: Confirmation ══════════ */}
          {step === 3 && categoryData && (
            <motion.div
              key="step3"
              custom={direction}
              variants={pageVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="flex-1 flex items-center justify-center bg-white"
            >
              <div className="max-w-3xl w-full px-12 pt-6 pb-6 text-left mt-2">
                                  <div className="flex items-center gap-4 mt-2 mb-3">
                   <div className="h-[2px] w-12 bg-zinc-950" />
                   <span className="text-[10px] font-black uppercase tracking-[0.4em] text-zinc-950" style={{ fontWeight: 900 }}>Setup Complete</span>
                 </div>

                 <h2 className="font-black text-zinc-900 tracking-[-0.06em] leading-[0.82] uppercase mb-6 mt-0 text-[64px]" style={{ fontWeight: 900 }}>
                   You're <span className="text-zinc-300">All Set.</span>
                 </h2>

                 <p className="text-zinc-400 text-lg font-light mb-12 max-w-2xl leading-relaxed">
                   Your workspace for <span className="text-zinc-900 font-black" style={{ fontWeight: 900 }}>{categoryData.shortName}</span> has been configured with <span className="text-zinc-900 font-black" style={{ fontWeight: 900 }}>{selectedSubCategories.length}</span> active module{selectedSubCategories.length > 1 ? 's' : ''}. Everything is ready to go.
                 </p>

                 {/* Summary Data Rows */}
                 <div className="mb-12">
                   {/* Combined Row: Category and Status */}
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-4 border-b border-zinc-200 -mt-8">
                     <div className="flex flex-col gap-1">
                       <span className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400">Category</span>
                       <span className="text-[28px] font-black text-zinc-900 tracking-tight leading-none uppercase" style={{ fontWeight: 900 }}>{categoryData.shortName}</span>
                     </div>
                     <div className="flex flex-col gap-1 sm:border-l sm:border-zinc-100 sm:ml-16 sm:pl-6">
                       <span className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400">Status</span>
                       <div className="flex items-center gap-3">
                         <div className="relative flex items-center justify-center w-2 h-2">
                           <div className="absolute inset-0 rounded-full bg-emerald-500/40 animate-ping" />
                           <div className="w-2 h-2 rounded-full bg-emerald-500" />
                         </div>
                         <span className="text-[18px] font-black uppercase tracking-tight text-emerald-600" style={{ fontWeight: 900 }}>Active</span>
                       </div>
                     </div>
                   </div>

                   {/* Modules Row */}
                   <div className="flex flex-col gap-3 py-6 border-b border-zinc-200">
                     <span className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-400">
                       Modules — {selectedSubCategories.length}
                     </span>
                     <div className="flex flex-wrap gap-2">
                       {selectedSubCategories.map((sub) => (
                         <span key={sub} className="px-3 py-1.5 border border-zinc-200 font-black text-zinc-800 uppercase tracking-[0.05em] text-[14px]" style={{ fontWeight: 900 }}>
                           {sub}
                         </span>
                       ))}
                     </div>
                   </div>
                 </div>

                 {/* CTA */}
                 <div className="flex items-center justify-between gap-6">
                   <button
                      onClick={goBack}
                      className="group flex items-center gap-2"
                   >
                      <span className="font-black uppercase tracking-[0.3em] text-zinc-300 group-hover:text-zinc-900 transition-colors duration-300 text-[14px]" style={{ fontWeight: 900 }}>← Modify</span>
                   </button>
                   
                   <button
                      onClick={() => handleOnboardingComplete(selectedCategory!, selectedSubCategories)}
                      className="group flex items-center gap-5 hover:gap-8 transition-all duration-500"
                   >
                      <span className="text-4xl sm:text-5xl font-black text-zinc-900 tracking-tight uppercase leading-none group-hover:text-zinc-600 transition-colors duration-300" style={{ fontWeight: 900 }}>Enter →</span>
                   </button>
                 </div>

                 {/* Lights Camera Action Footer */}
                 <div className="mt-16 pt-5 border-t border-zinc-200">
                   <div className="flex items-baseline justify-center gap-3 sm:gap-5 mb-4">
                     <span className="text-[36px] sm:text-[48px] font-black uppercase tracking-[-0.03em] leading-none text-zinc-200 italic" style={{ fontWeight: 900 }}>Lights</span>
                     <span className="text-[36px] sm:text-[48px] font-black uppercase tracking-[-0.03em] leading-none text-zinc-400 italic" style={{ fontWeight: 900 }}>Camera</span>
                     <span className="text-[36px] sm:text-[48px] font-black uppercase tracking-[-0.03em] leading-none text-zinc-900 italic" style={{ fontWeight: 900 }}>Action!</span>
                   </div>
                   <div className="flex items-center justify-center gap-3 -mt-1">
                     <div className="h-[1px] w-8 bg-zinc-300" />
                     <span className="text-[8px] font-black uppercase tracking-[0.5em] text-zinc-500" style={{ fontWeight: 900 }}>CineArtery</span>
                     <span className="text-zinc-300">·</span>
                     <span className="text-[8px] uppercase tracking-[0.3em] text-zinc-400" style={{ fontWeight: 500 }}>V1.0 — 2026</span>
                     <div className="h-[1px] w-8 bg-zinc-300" />
                   </div>
                 </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
