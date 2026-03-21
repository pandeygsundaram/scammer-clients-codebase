import React, { useState } from "react";
import {
  X,
  ArrowLeft,
  Mic2,
  Video,
  Monitor,
  ChevronRight,
  CheckCircle2,
  Building2,
  ImageIcon,
  CreditCard,
  ShieldCheck,
  Layers,
  LayoutDashboard,
  Puzzle,
  Volume2,
  Sliders,
  Headphones,
  Scissors,
  Palette,
  MonitorPlay,
  Aperture,
  Box,
  Cpu,
  Wand2,
  ArrowRight,
  Zap,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

// ── Types ──────────────────────────────────────────────────

interface StudioResearchPanelProps {
  open: boolean;
  onClose: () => void;
}

type CategoryKey = "Audio" | "Video" | "VFX & CG";

// ── Category & Sub-category Data ───────────────────────────

const categoryConfig: Record<
  CategoryKey,
  {
    icon: typeof Mic2;
    color: string;
    bg: string;
    border: string;
    gradient: string;
    description: string;
    idealFor: string[];
    subCategories: {
      value: string;
      label: string;
      description: string;
      icon: typeof Mic2;
      details: string;
      equipment: string[];
      deliverables: string[];
      pricingHint: string;
    }[];
  }
> = {
  Audio: {
    icon: Mic2,
    color: "text-violet-600",
    bg: "bg-violet-50",
    border: "border-violet-200",
    gradient: "from-violet-500 to-violet-600",
    description:
      "Audio post-production studios for dubbing, sound design, mixing and mastering. These studios are acoustically treated environments designed for critical listening and precise audio work.",
    idealFor: [
      "Film & TV Dubbing",
      "Music Production",
      "Podcast Recording",
      "Voiceover & ADR",
      "Sound Effects & Foley",
      "Audio Mixing & Mastering",
    ],
    subCategories: [
      {
        value: "Voice & Dialogue",
        label: "Voice & Dialogue",
        description:
          "Dubbing, ADR, voiceover, and dialogue replacement recording",
        icon: Mic2,
        details:
          "A voice & dialogue studio focuses on clean vocal recording with isolated booths, talkback systems, and reference video playback. Ideal for film dubbing, ADR sessions, and voiceover work.",
        equipment: [
          "Neumann U87 / Sennheiser MKH 416",
          "Avalon V5 / Neve 1073 Preamps",
          "Pro Tools Ultimate + iZotope RX",
          "Cue system with talkback",
        ],
        deliverables: [
          "Broadcast WAV stems",
          "Dialogue premix",
          "AAF/OMF session files",
        ],
        pricingHint:
          "Set hourly rate + daily shift (8/12/24 hrs). Typical range: ₹2,000 - ₹5,000/hr",
      },
      {
        value: "Sound Design",
        label: "Sound Design",
        description: "Atmospheres, Foley, SFX creation, and audio layering",
        icon: Volume2,
        details:
          "Sound design studios include Foley pits (water, sand, gravel), extensive SFX libraries, and synthesis tools. Used for creating atmospheres, Foley recording, and layered sound effects.",
        equipment: [
          "Foley pit surfaces (concrete, gravel, wood)",
          "DPA / Sennheiser MKH field mics",
          "Krotos, Boom Library, Omnisphere",
          "Multi-surface Foley stage",
        ],
        deliverables: [
          "SFX stems",
          "Foley stems",
          "Design stems",
          "Atmos beds",
        ],
        pricingHint:
          "Supports per-minute and per-reel pricing in addition to hourly/daily rates",
      },
      {
        value: "Mix & Mastering",
        label: "Mix & Mastering",
        description:
          "Stereo, surround & immersive audio mixing and final mastering",
        icon: Sliders,
        details:
          "Mixing studios are THX-certified rooms with surround monitoring (5.1, 7.1, Dolby Atmos). Each format has independent pricing. The form auto-generates format-level cards for 5.1 Surround, 7.1 Surround, and Dolby Atmos.",
        equipment: [
          "Avid S6 M40 console",
          "Genelec / ATC surround arrays",
          "Dolby Atmos renderer (7.1.4)",
          "Bricasti M7, Lexicon 480L",
        ],
        deliverables: [
          "Stereo mix prints",
          "Surround stems (5.1/7.1/Atmos)",
          "Compliance masters (Netflix, Disney+)",
        ],
        pricingHint:
          "Each format (5.1, 7.1, Atmos) has its own rate card with hourly, daily, and package options",
      },
      {
        value: "Full Suite",
        label: "Full Suite",
        description:
          "End-to-end audio post-production with all services bundled",
        icon: Headphones,
        details:
          "A Full Suite bundle combines all audio services. The form shows toggles for Dubbing, Song Recording, Sound Design, and Mix & Mastering with included hours/days and flat pricing for the package.",
        equipment: [
          "All equipment from above sub-categories",
          "Dedicated rooms for each stage",
          "Central session management",
        ],
        deliverables: [
          "Complete audio post package",
          "All format deliverables",
          "DCP-ready audio",
        ],
        pricingHint:
          "Full package pricing with itemized inclusions (hours, song counts, minutes, format-level rates)",
      },
    ],
  },
  Video: {
    icon: Video,
    color: "text-sky-600",
    bg: "bg-sky-50",
    border: "border-sky-200",
    gradient: "from-sky-500 to-sky-600",
    description:
      "Video post-production studios for editing, color grading, and DI work. These spaces feature calibrated reference monitors, high-bandwidth storage, and professional NLE setups.",
    idealFor: [
      "Film & TV Editing",
      "Color Grading & DI",
      "Documentary Post",
      "Commercial Editing",
      "Music Video Post",
      "OTT Content Post",
    ],
    subCategories: [
      {
        value: "Editing",
        label: "Editing",
        description: "Offline/online editing, assembly, and rough-cut services",
        icon: Scissors,
        details:
          "Editing suites are optimized for non-linear editing workflows with large displays, fast storage, and multi-format codec support. Used for offline assembly, rough cuts, and online finishing.",
        equipment: [
          "Mac Studio M2 Max / Custom PC",
          "DaVinci Resolve Studio / Premiere Pro",
          "Jellyfish shared storage (96TB+)",
          "Reference display + client monitor",
        ],
        deliverables: [
          "Rough cut",
          "Online master",
          "Proxy files",
          "EDL/XML exports",
        ],
        pricingHint:
          "Hourly + daily shift pricing. Typical range: ₹5,000 - ₹15,000/hr",
      },
      {
        value: "DI Colourist",
        label: "DI & Colourist",
        description: "Digital intermediate, color correction, and HDR grading",
        icon: Palette,
        details:
          "DI suites have calibrated reference monitors (Sony BVM-HX310), controlled lighting, and support for HDR/Dolby Vision workflows. Color grading is done on dedicated panels (Tangent/MiniPanel).",
        equipment: [
          "Sony BVM-HX310 reference monitor",
          "DaVinci Resolve + Advanced Panel",
          "ACES / DCI-P3 color pipeline",
          "LUT management system",
        ],
        deliverables: [
          "Graded master (Rec.709 / HDR10 / DV)",
          "LUT packages",
          "DCP output",
        ],
        pricingHint:
          "Premium hourly rates. Consider per-project flat pricing for features",
      },
      {
        value: "Full Suite Studio",
        label: "Full Suite Studio",
        description:
          "End-to-end video post-production with editing, grading, and VFX",
        icon: MonitorPlay,
        details:
          "A full video post suite bundles editing and DI/grading into a single package. The form shows toggles for Offline Editing and DI Color Grading with included hours and pricing.",
        equipment: [
          "All editing + DI equipment combined",
          "Shared storage backbone",
          "Review screening room",
        ],
        deliverables: [
          "Complete post-production package",
          "Multi-format masters",
          "Archive-ready files",
        ],
        pricingHint: "Full package with included hours for editing + grading",
      },
    ],
  },
  "VFX & CG": {
    icon: Monitor,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    gradient: "from-amber-500 to-amber-600",
    description:
      "VFX and CG workstation studios with GPU render farms, motion capture stages, and specialized software licenses. These spaces are designed for compute-intensive visual effects work.",
    idealFor: [
      "Feature Film VFX",
      "TV Series VFX",
      "Commercial VFX",
      "3D Animation",
      "Motion Capture",
      "Virtual Production",
    ],
    subCategories: [
      {
        value: "Compositing",
        label: "Compositing",
        description: "Multi-layer compositing, rotoscoping, and paint work",
        icon: Aperture,
        details:
          "Compositing workstations run Nuke with GPU acceleration. Used for multi-layer compositing, rotoscoping, wire removal, and paint work.",
        equipment: [
          "Nuke 15 + Nuke X",
          "NVIDIA RTX 6000 Ada GPUs",
          "Wacom Cintiq Pro 27",
          "Calibrated reference display",
        ],
        deliverables: [
          "Composited shots (EXR/DPX)",
          "Roto mattes",
          "Paint fixes",
        ],
        pricingHint:
          "Hourly/daily pricing. Per-shot pricing also common for VFX",
      },
      {
        value: "3D Animation",
        label: "3D Animation",
        description: "Character animation, environment modeling, and rigging",
        icon: Box,
        details:
          "3D studios use Maya, Houdini, and ZBrush for modeling, rigging, and animation. Render farm access is typically included for preview renders.",
        equipment: [
          "Maya 2024 / Houdini 20 / ZBrush",
          "Arnold / V-Ray / Redshift renderers",
          "Dual Xeon + RTX 6000 ×4",
          "NVMe session storage",
        ],
        deliverables: [
          "Animated shots",
          "3D models & rigs",
          "Render passes (EXR)",
        ],
        pricingHint:
          "Daily shift pricing is most common for animation. Include render farm access",
      },
      {
        value: "Motion Capture",
        label: "Motion Capture",
        description: "Performance capture with optical/inertial systems",
        icon: Cpu,
        details:
          "Mo-cap stages feature OptiTrack or Vicon camera arrays for full-body and facial capture. Requires a cleared stage area (min 25' × 25').",
        equipment: [
          "OptiTrack / Vicon camera array",
          "Motive / Shogun software",
          "Mo-cap suits + markers",
          "Real-time retargeting preview",
        ],
        deliverables: [
          "Cleaned MoCap data (FBX/BVH)",
          "Retargeted animations",
          "Facial capture data",
        ],
        pricingHint: "Half-day / full-day pricing with session crew included",
      },
      {
        value: "Full Pipeline",
        label: "Full Pipeline",
        description: "End-to-end VFX production from pre-viz to final output",
        icon: Wand2,
        details:
          "A full VFX pipeline studio bundles compositing, 3D, and optionally mo-cap into a single offering. Used for end-to-end VFX production on features and series.",
        equipment: [
          "All VFX equipment combined",
          "Dedicated render farm",
          "Shotgun/ftrack project mgmt",
        ],
        deliverables: ["Final VFX shots", "Breakdowns", "Production reports"],
        pricingHint: "Full package pricing with shot/minute-based estimates",
      },
    ],
  },
};

const formSections = [
  {
    id: "type",
    label: "Type & Category",
    icon: Layers,
    description:
      "Select the studio type (Audio/Video/VFX) and choose one or more sub-categories. This determines which equipment templates and pricing models are auto-populated.",
    tip: "You can select multiple sub-categories. For example, an Audio studio can offer both Voice & Dialogue and Sound Design.",
  },
  {
    id: "details",
    label: "Studio Details",
    icon: Building2,
    description:
      "Enter the studio name, location, state, description, feature tags, response time, and year established. This info appears on the public listing.",
    tip: "Add specific feature tags (e.g., 'Dolby Atmos', '4K HDR') — these help clients find your studio in search.",
  },
  {
    id: "gallery",
    label: "Gallery",
    icon: ImageIcon,
    description:
      "Upload photos of your studio space. High-quality images significantly improve booking rates. Show the control room, recording space, equipment, and client areas.",
    tip: "Use landscape photos (16:9 ratio). The first image becomes the listing hero image.",
  },
  {
    id: "integrations",
    label: "Integrations",
    icon: Puzzle,
    description:
      "Select the technical capabilities and integration tags for your studio. These are auto-suggested based on your selected type and sub-categories.",
    tip: "These tags help clients understand what workflows your studio supports.",
  },
  {
    id: "layout",
    label: "Layout & Equipment",
    icon: LayoutDashboard,
    description:
      "Define the physical layout (rooms, dimensions, specs), workstations, and detailed equipment sections. Equipment sections are auto-populated based on your selected sub-categories.",
    tip: "Each sub-category generates equipment sections (Room Acoustics, DAW, Microphones, etc.). You can add/remove fields and sections.",
  },
  {
    id: "pricing",
    label: "Payment & Services",
    icon: CreditCard,
    description:
      "Configure pricing for each service. Options include Hourly Rate, Daily Rate (with shift duration pills: 8/12/24hrs or custom), Volume Discounts, and Full Package pricing. Mix & Mastering has per-format rate cards.",
    tip: "The 'Daily Rate' card lets you pick a shift duration (8hrs, 12hrs, 24hrs, or custom). For Mix & Mastering, each format (5.1, 7.1, Atmos) gets its own pricing card.",
  },
  {
    id: "policies",
    label: "Studio Policies",
    icon: ShieldCheck,
    description:
      "Set cancellation, overtime, equipment liability, food & beverage, and confidentiality policies. Default policies are pre-filled and can be customized.",
    tip: "Policies are shown to clients before booking. Clear policies reduce disputes.",
  },
];

// ── Main Component ─────────────────────────────────────────

export function StudioResearchPanel({
  open,
  onClose,
}: StudioResearchPanelProps) {
  const [activeCategory, setActiveCategory] = useState<CategoryKey | null>(
    null,
  );
  const [expandedSub, setExpandedSub] = useState<string | null>(null);
  const [expandedFormSection, setExpandedFormSection] = useState<string | null>(
    null,
  );

  if (!open) return null;

  const categories: CategoryKey[] = ["Audio", "Video", "VFX & CG"];

  return (
    <div
      className="fixed inset-0 z-50 flex"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/30 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Panel */}
      <div className="relative ml-auto w-full max-w-[960px] h-full bg-white shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-right duration-300">
        {/* Header */}
        <div className="shrink-0 border-b border-zinc-200 bg-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={onClose}
                className="h-8 w-8 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-500 hover:text-zinc-700 hover:bg-zinc-50 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-[18px] font-bold text-zinc-900 tracking-tight">
                    Research & Insights
                  </h1>
                  <Badge className="bg-blue-50 text-[#007FFF] border-blue-200/60 text-[10px] h-5 px-1.5">
                    Reference Guide
                  </Badge>
                </div>
                <p className="text-[12px] text-zinc-500 mt-0.5">
                  Studio categories, sub-types, and form-filling guidelines
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="h-8 w-8 rounded-lg border border-zinc-200 flex items-center justify-center text-zinc-400 hover:text-zinc-600 hover:bg-zinc-50 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto bg-zinc-50/50">
          <div className="p-6 space-y-6">
            {/* ── Intro ── */}
            <p className="text-[13px] text-zinc-500 leading-relaxed">
              Pick a studio category below to see its sub-types, what each one
              covers, and key details to help you fill the{" "}
              <span className="font-medium text-zinc-700">Add Studio</span>{" "}
              form.
            </p>

            {/* ── Quick Reference Table ── */}
            <Card className="rounded-xl border-zinc-200/80 shadow-sm">
              <CardContent className="p-0">
                <div className="px-5 py-3 border-b border-zinc-100">
                  <h3 className="text-[13px] font-bold text-zinc-900 flex items-center gap-2">
                    <Zap className="h-4 w-4 text-[#007FFF]" />
                    Quick Reference — All Categories & Sub-types
                  </h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-[12px]">
                    <thead>
                      <tr className="border-b border-zinc-100 bg-zinc-50/50">
                        <th className="text-left px-5 py-2.5 font-semibold text-black">
                          Category
                        </th>
                        <th className="text-left px-5 py-2.5 font-semibold text-black">
                          Sub-Category
                        </th>
                        <th className="text-left px-5 py-2.5 font-semibold text-black">
                          Description
                        </th>
                        <th className="text-left px-5 py-2.5 font-semibold text-black">
                          Pricing Model
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.flatMap((cat) =>
                        categoryConfig[cat].subCategories.map((sub, i) => {
                          const c = categoryConfig[cat];
                          const SubIcon = sub.icon;
                          return (
                            <tr
                              key={`${cat}-${sub.value}`}
                              className="border-b border-zinc-50 hover:bg-blue-50/20 transition-colors"
                            >
                              <td className="px-5 py-2.5">
                                {i === 0 && (
                                  <span className="text-[12px] font-medium flex items-center gap-1 text-black">
                                    <c.icon className="h-3 w-3 text-black" />
                                    {cat}
                                  </span>
                                )}
                              </td>
                              <td className="px-5 py-2.5">
                                <div className="flex items-center gap-1.5">
                                  <SubIcon
                                    className={cn("h-3.5 w-3.5", c.color)}
                                  />
                                  <span className="font-medium text-zinc-800">
                                    {sub.label}
                                  </span>
                                </div>
                              </td>
                              <td className="px-5 py-2.5 text-zinc-600 max-w-[200px]">
                                {sub.description}
                              </td>
                              <td className="px-5 py-2.5 text-zinc-600 max-w-[180px] text-[11px]">
                                {sub.pricingHint.split(".")[0]}
                              </td>
                            </tr>
                          );
                        }),
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <Separator />

            {/* ── 3 Category Cards ── */}
            <div className="grid grid-cols-3 gap-2.5">
              {categories.map((cat) => {
                const c = categoryConfig[cat];
                const CatIcon = c.icon;
                const isActive = activeCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setActiveCategory(isActive ? null : cat)}
                    className={cn(
                      "rounded-lg border-2 p-2.5 text-left transition-all duration-200 flex items-center gap-2.5",
                      isActive
                        ? `${c.bg} ${c.border} shadow-md`
                        : "bg-white border-zinc-200/80 hover:border-zinc-300 hover:shadow-sm",
                    )}
                  >
                    <div
                      className={cn(
                        "h-7 w-7 rounded-md flex items-center justify-center shrink-0",
                        c.bg,
                      )}
                    >
                      <CatIcon className={cn("h-3.5 w-3.5", c.color)} />
                    </div>
                    <div>
                      <p
                        className={cn(
                          "text-[12px] font-bold",
                          isActive ? c.color : "text-zinc-900",
                        )}
                      >
                        {cat}
                      </p>
                      <p className="text-[10px] text-zinc-500 mt-0.5">
                        {c.subCategories.length} sub-types
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* ── Selected Category Detail ── */}
            {activeCategory &&
              (() => {
                const cat = categoryConfig[activeCategory];
                return (
                  <div className="space-y-3">
                    {/* Category one-liner */}
                    <div
                      className={cn(
                        "rounded-xl border px-4 py-3 flex items-center gap-3",
                        cat.bg,
                        cat.border,
                      )}
                    >
                      <cat.icon className={cn("h-4 w-4 shrink-0", cat.color)} />
                      <p className="text-[12px] text-zinc-700 leading-relaxed">
                        {cat.description}
                      </p>
                    </div>

                    {/* Sub-type cards — flat, no accordion */}
                    {cat.subCategories.map((sub) => {
                      const SubIcon = sub.icon;
                      return (
                        <Card
                          key={sub.value}
                          className="rounded-xl border-zinc-200/80 shadow-sm"
                        >
                          <CardContent className="p-4">
                            {/* Header row */}
                            <div className="flex items-start gap-3 mb-3">
                              <div
                                className={cn(
                                  "h-9 w-9 rounded-lg flex items-center justify-center shrink-0",
                                  cat.bg,
                                )}
                              >
                                <SubIcon className={cn("h-4 w-4", cat.color)} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-[13px] font-semibold text-zinc-900">
                                  {sub.label}
                                </p>
                                <p className="text-[11px] text-zinc-500 mt-0.5">
                                  {sub.description}
                                </p>
                              </div>
                            </div>

                            {/* 3-column info row */}
                            <div className="grid grid-cols-3 gap-2.5">
                              <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                                <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                                  Equipment
                                </p>
                                <ul className="space-y-1">
                                  {sub.equipment.slice(0, 3).map((eq, i) => (
                                    <li
                                      key={i}
                                      className="text-[11px] text-zinc-700 flex items-start gap-1.5"
                                    >
                                      <CheckCircle2 className="h-3 w-3 text-emerald-500 mt-0.5 shrink-0" />
                                      <span className="line-clamp-1">{eq}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                                <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                                  Deliverables
                                </p>
                                <ul className="space-y-1">
                                  {sub.deliverables.slice(0, 3).map((d, i) => (
                                    <li
                                      key={i}
                                      className="text-[11px] text-zinc-700 flex items-start gap-1.5"
                                    >
                                      <ArrowRight className="h-3 w-3 text-[#007FFF] mt-0.5 shrink-0" />
                                      <span className="line-clamp-1">{d}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                              <div className="rounded-lg bg-blue-50/60 border border-blue-100 px-3 py-2.5">
                                <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-1.5">
                                  Pricing
                                </p>
                                <p className="text-[11px] text-zinc-700 leading-relaxed">
                                  {sub.pricingHint.split(".")[0]}.
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                );
              })()}

            <Separator />

            {/* ── Form Steps — simple stepper ── */}
            <div className="rounded-xl border border-zinc-200/80 bg-white p-4">
              <p className="text-[12px] font-semibold text-zinc-900 mb-3">
                Add Studio — 7 Steps
              </p>
              <div className="flex items-center gap-1 overflow-x-auto">
                {formSections.map((sec, idx) => {
                  const SecIcon = sec.icon;
                  return (
                    <div key={sec.id} className="contents">
                      <div className="flex items-center gap-1.5 shrink-0 rounded-lg bg-zinc-50 border border-zinc-100 px-2.5 py-1.5">
                        <span className="text-[10px] font-bold text-[#007FFF]">
                          {idx + 1}
                        </span>
                        <SecIcon className="h-3 w-3 text-zinc-400" />
                        <span className="text-[11px] text-zinc-700 whitespace-nowrap">
                          {sec.label}
                        </span>
                      </div>
                      {idx < formSections.length - 1 && (
                        <ChevronRight className="h-3 w-3 text-zinc-300 shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
