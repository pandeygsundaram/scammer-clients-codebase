import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Cpu,
  CreditCard,
  FileText,
  Film,
  Headphones,
  ImageIcon,
  Info,
  Layers,
  LayoutDashboard,
  Mic2,
  Monitor,
  MonitorPlay,
  Music,
  Palette,
  Percent,
  Puzzle,
  Radio,
  Scissors,
  ShieldCheck,
  Sliders,
  Timer,
  Video,
  Volume2,
  XCircle,
} from "lucide-react";
import {
  BookingStatus,
  CategoryKey,
  EquipmentContainer,
  FormTab,
  LayoutItem,
  PaymentStatus,
  PolicyItem,
  Studio,
  StudioType,
  WorkstationItem,
} from "../types/addStudio";

export const serviceConfig: Record<
  StudioType,
  { key: string; label: string; description: string }[]
> = {
  Audio: [
    {
      key: "voice_dialogue",
      label: "Voice & Dialogue Recording",
      description: "Dubbing, ADR, voiceover, and dialogue replacement",
    },
    {
      key: "sound_design",
      label: "Sound Design",
      description: "Atmospheres, Foley, SFX creation, and audio layering",
    },
    {
      key: "mix_mastering",
      label: "Mix & Mastering",
      description:
        "Stereo, surround & immersive audio mixing and final mastering",
    },
    {
      key: "full_suite",
      label: "Full Suite",
      description: "End-to-end audio post-production with all services bundled",
    },
  ],
  Video: [
    {
      key: "editing",
      label: "Editing Suite",
      description: "Offline/online editing, assembly, and rough-cut services",
    },
    {
      key: "di_colourist",
      label: "DI & Color Grading",
      description: "Digital intermediate, color correction, and HDR grading",
    },
    {
      key: "full_suite_video",
      label: "Full Suite Studio",
      description: "Complete post-production with editing, grading, and VFX",
    },
  ],
};

export const defaultLayouts: Record<StudioType, LayoutItem[]> = {
  Audio: [
    {
      id: "l1",
      name: "Control Room",
      dimensions: "20' x 15'",
      specs: "Diffused",
      isEditing: false,
    },
    {
      id: "l2",
      name: "Foley Booth",
      dimensions: "12' x 10'",
      specs: "Floating Floor",
      isEditing: false,
    },
    {
      id: "l3",
      name: "Acoustic Treatment",
      dimensions: "—",
      specs: "Broadband Bass Traps, Skyline Diffusers",
      isEditing: false,
    },
  ],
  Video: [
    {
      id: "l1",
      name: "Main Floor",
      dimensions: "40' x 30'",
      specs: "Cyclorama Wall",
      isEditing: false,
    },
    {
      id: "l2",
      name: "Control Room",
      dimensions: "15' x 12'",
      specs: "Color-calibrated",
      isEditing: false,
    },
    {
      id: "l3",
      name: "Green Screen Area",
      dimensions: "20' x 15'",
      specs: "Chroma Key Backdrop",
      isEditing: false,
    },
  ],
};

export const defaultWorkstations: Record<StudioType, WorkstationItem[]> = {
  Audio: [
    {
      id: "w1",
      name: "System / OS",
      specs: "Mac Pro M2 Ultra — macOS Sonoma",
      isEditing: false,
    },
    {
      id: "w2",
      name: "Monitors / Displays",
      specs: "Genelec 8351B (Main), Yamaha NS-10 (Nearfield)",
      isEditing: false,
    },
    {
      id: "w3",
      name: "DAW",
      specs: "Pro Tools Ultimate 2024, Logic Pro X",
      isEditing: false,
    },
    {
      id: "w4",
      name: "Interface / I-O",
      specs: "Avid MTRX II — 64 ch I/O",
      isEditing: false,
    },
  ],
  Video: [
    {
      id: "w1",
      name: "System / OS",
      specs: "Mac Studio M2 Max — macOS Sonoma",
      isEditing: false,
    },
    {
      id: "w2",
      name: "Monitors / Displays",
      specs: "Sony BVM-HX310 (Reference), Apple Pro Display XDR",
      isEditing: false,
    },
    {
      id: "w3",
      name: "NLE Software",
      specs: "DaVinci Resolve Studio 19, Premiere Pro 2024",
      isEditing: false,
    },
    {
      id: "w4",
      name: "Storage",
      specs: "Jellyfish Tower — 96 TB Shared Storage",
      isEditing: false,
    },
  ],
};

export const baseService = {
  enabled: false,
  hourlyRate: "",
  dayShiftRate: "",
  dayShiftDuration: "8",
  perMinuteRate: "",
  perReelRate: "",
  volumeDiscountTiers: [],
  fullPackageMaxDuration: "",
  fullPackagePrice: "",
  fullPackageDiscount: "",
  deliverables: [],
};

export const placeholderImages: Record<StudioType, string> = {
  Audio:
    "https://images.unsplash.com/photo-1769509068789-f242b5a6fc47?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaWonlMjBhdWRpbyUyMHJlY29yZGluZyUyMHN0dWRpb3xlbnwxfHx8fDE3NzA0OTkxNzJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  Video:
    "https://images.unsplash.com/photo-1655195215472-c2d66f170e10?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaWxtJTIwdmlkZW8lMjBwcm9kdWN0aW9uJTIwc3R1ZGlvfGVufDF8fHx8MTc3MDQ5OTE3Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
};

export const initialStudios: Studio[] = [
  {
    id: "STD-001",
    name: "Harmony Sound Lab",
    type: "Audio",
    status: "Available",
    location: "Andheri West, Mumbai",
    capacity: 12,
    ratePerHour: "₹3,500",
    rating: 4.8,
    description:
      "Fully soundproofed audio recording studio with 5.1 surround mixing, Dolby Atmos support and premium vocal booths.",
    image:
      "https://images.unsplash.com/photo-1769509068789-f242b5a6fc47?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBhdWRpbyUyMHJlY29yZGluZyUyMHN0dWRpb3xlbnwxfHx8fDE3NzA0OTkxNzJ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    amenities: ["Dolby Atmos", "Vocal Booth", "5.1 Surround"],
    // Agency-specific fields
    utilization: 75,
    monthlyRevenue: "₹26,250",
    totalBookings: 10,
    nextBooking: "2023-10-15",
    lastMaintenance: "2023-09-20",
  },
  {
    id: "STD-002",
    name: "CineStage Alpha",
    type: "Video",
    status: "Booked",
    location: "Film City, Goregaon",
    capacity: 80,
    ratePerHour: "₹15,000",
    rating: 4.9,
    description:
      "3,200 sq.ft. video production studio with cyclorama wall, LED panels, and integrated control room.",
    image:
      "https://images.unsplash.com/photo-1655195215472-c2d66f170e10?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxmaWxtJTIwdmlkZW8lMjBwcm9kdWN0aW9uJTIwc3R1ZGlvfGVufDF8fHx8MTc3MDQ5OTE3Mnww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    amenities: ["Cyclorama Wall", "LED Panels", "Control Room"],
    // Agency-specific fields
    utilization: 85,
    monthlyRevenue: "₹127,500",
    totalBookings: 15,
    nextBooking: "2023-10-20",
    lastMaintenance: "2023-09-25",
  },
  {
    id: "STD-004",
    name: "Echo Room Studios",
    type: "Audio",
    status: "Maintenance",
    location: "Bandra East, Mumbai",
    capacity: 8,
    ratePerHour: "₹2,200",
    rating: 4.5,
    description:
      "Intimate Foley and ADR recording room with whisper-quiet HVAC and calibrated monitoring system.",
    image:
      "https://images.unsplash.com/photo-1758336716950-370f54b7a43f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzb3VuZCUyMG1peGluZyUyMHJlY29yZGluZyUyMHJvb218ZW58MXx8fHwxNzcwNDk5MTczfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    amenities: ["Foley Pit", "ADR Booth", "Calibrated Monitors"],
    // Agency-specific fields
    utilization: 0,
    monthlyRevenue: "₹0",
    totalBookings: 0,
    nextBooking: null,
    lastMaintenance: "2023-09-30",
  },
  {
    id: "STD-005",
    name: "GreenBox Studio 9",
    type: "Video",
    status: "Available",
    location: "Chandivali, Mumbai",
    capacity: 50,
    ratePerHour: "₹10,500",
    rating: 4.6,
    description:
      "Dedicated chroma-key studio with infinity green screen, motorized lighting grids, and production office.",
    image:
      "https://images.unsplash.com/photo-1655199153917-5f909ea93e99?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxncmVlbiUyMHNjcmVlbiUyMGZpbG0lMjBzdHVkaW98ZW58MXx8fHwxNzcwNDk5MTczfDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    amenities: ["Green Screen", "Motorized Grid", "Production Office"],
    // Agency-specific fields
    utilization: 55,
    monthlyRevenue: "₹57,750",
    totalBookings: 12,
    nextBooking: "2023-10-18",
    lastMaintenance: "2023-09-22",
  },
  {
    id: "STD-006",
    name: "Vox Audio Suite",
    type: "Audio",
    status: "Available",
    location: "Juhu, Mumbai",
    capacity: 6,
    ratePerHour: "₹4,000",
    rating: 4.9,
    description:
      "Premium podcast and voiceover studio with acoustically treated rooms and broadcast-grade equipment.",
    image:
      "https://images.unsplash.com/photo-1650513737281-882e597ee5e5?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxwcm9mZXNzaW9uYWwlMjBwb2RjYXN0JTIwc3R1ZGlvJTIwbWljcm9waG9uZXxlbnwxfHx8fDE3NzA0OTkxNzZ8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    amenities: ["VO Booth", "Broadcast Gear", "Podcast Setup"],
    // Agency-specific fields
    utilization: 90,
    monthlyRevenue: "₹36,000",
    totalBookings: 18,
    nextBooking: "2023-10-25",
    lastMaintenance: "2023-09-30",
  },
];

export const sectionNav = [
  { id: "type", label: "Type & Category", icon: Layers },
  { id: "details", label: "Studio Details", icon: Building2 },
  { id: "gallery", label: "Gallery", icon: ImageIcon },
  { id: "integrations", label: "Integrations", icon: Puzzle },
  { id: "layout", label: "Layout & Equipment", icon: LayoutDashboard },
  { id: "pricing", label: "Payment & Services", icon: CreditCard },
  { id: "policies", label: "Studio Policies", icon: ShieldCheck },
];

export const defaultPolicies: PolicyItem[] = [
  {
    id: "p1",
    heading: "Cancellation Policy",
    details:
      "Free cancellation up to 48 hours before the booking. 50% charge for cancellations within 24 hours. No refund for no-shows.",
    isEditing: false,
  },
  {
    id: "p2",
    heading: "Overtime Charges",
    details:
      "Sessions exceeding the booked duration will be charged at 1.5x the hourly rate in 30-minute increments.",
    isEditing: false,
  },
  {
    id: "p3",
    heading: "Equipment Liability",
    details:
      "Client is responsible for any damage to studio equipment during the session. A security deposit of ₹10,000 is required for first-time clients.",
    isEditing: false,
  },
  {
    id: "p4",
    heading: "Food & Beverages",
    details:
      "No food or open beverages allowed inside recording rooms. A designated pantry area is provided for meals and refreshments.",
    isEditing: false,
  },
  {
    id: "p5",
    heading: "Confidentiality",
    details:
      "All client projects are treated as confidential. Studio staff sign NDAs and no recordings are shared without written consent.",
    isEditing: false,
  },
];

export const formTabs: FormTab[] = [
  { id: "details", label: "Basic info", icon: Building2 },
  { id: "layout", label: "Layout & Equipment", icon: LayoutDashboard },
  { id: "pricing", label: "Services & Payment", icon: CreditCard },
  { id: "gst", label: "GST", icon: Percent },
  { id: "policies", label: "Policies", icon: ShieldCheck },
];

export const integrationOptions: Record<StudioType, string[]> = {
  Audio: [
    "Recording",
    "Dubbing/ADR/VO",
    "Sound Effect SFX",
    "Foley",
    "Sound Design",
    "Mixing & Mastering",
    "5.1 Surround",
    "7.1 Surround",
    "Dolby Atmos",
    "Music Equipment Rec.",
    "Scoring Stage",
  ],
  Video: [
    "Editing",
    "DI Colourist",
    "HDR/Dolby Vision",
    "DCI-P3 Color Space",
    "ProRes/DNxHR",
    "ACES Workflow",
    "RAW Processing",
    "Live Streaming",
    "Multi-Cam Editing",
    "4K Projector",
  ],
};

export const suggestions = [
  "24/7 Access",
  "WiFi Access",
  "CCTV Live",
  "Biometric Entry",
  "2-Wheeler Parking",
  "4-Wheeler Parking",
  "Pantry",
  "Power Backup",
  "Private Lounge",
  "Air Conditioning",
  "Soundproof Rooms",
  "Green Room",
  "Freight Elevator",
  "Wheelchair Accessible",
  "Fire Safety System",
  "Reception Desk",
];
export let _idCounter = 100;
export const genId = () => `item-${++_idCounter}`;

export const categoryConfig: Record<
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
};

export const formSections = [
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

export const mapToStudioType: Record<string, StudioType> = {
  audio_studio: "Audio",
  video_studio: "Video",
};

export const equipmentByServiceConfig: Record<
  StudioType,
  Record<string, EquipmentContainer[]>
> = {
  Audio: {
    "Voice & Dialogue": [
      {
        id: "vd-room",
        title: "Room Acoustics",
        subtitle: "Precision-tuned environment for critical listening",
        icon: Building2,
        specs: [
          {
            label: "Studio Layout",
            defaultValue: "Double Booth (Control + Recording)",
          },
          { label: "Control Room", defaultValue: "20' × 15' — Diffused" },
          {
            label: "Dubbing Booth",
            defaultValue: "12' × 10' — Floating Floor",
          },
          {
            label: "Treatment",
            defaultValue: "Broadband Bass Traps, Skyline Diffusers",
          },
          { label: "Noise Rating", defaultValue: "NC-15 (Silent Environment)" },
        ],
      },
      {
        id: "vd-ws",
        title: "Workstation Specs",
        subtitle: "High-performance hardware for audio production",
        icon: Cpu,
        specs: [
          {
            label: "System / OS",
            defaultValue: "Mac Pro M2 Ultra — macOS Sonoma",
          },
          {
            label: "PC & GPU Workstation",
            defaultValue: "N/A (Mac-only Workflow)",
          },
          {
            label: "Monitors / Displays",
            defaultValue: "Apple Pro Display XDR (Reference)",
          },
          {
            label: "Main Audio Monitors",
            defaultValue: "Genelec 8351B (Main), Yamaha NS-10 (Nearfield)",
          },
        ],
      },
      {
        id: "vd-daw",
        title: "DAW & Software",
        subtitle: "Digital audio workstation and plugin ecosystem",
        icon: Music,
        specs: [
          { label: "Primary DAW", defaultValue: "Pro Tools Ultimate 2024" },
          { label: "Secondary DAW", defaultValue: "Logic Pro X" },
          {
            label: "Plugins",
            defaultValue: "iZotope RX, Waves, FabFilter, Soundtoys",
          },
        ],
      },
      {
        id: "vd-mic",
        title: "Microphones & Gear",
        subtitle: "Recording chain from mic to converter",
        icon: Mic2,
        specs: [
          {
            label: "Microphones",
            defaultValue: "Neumann U87, Sennheiser MKH 416",
          },
          { label: "Preamps", defaultValue: "Neve 1073, Avalon V5" },
          { label: "Interface", defaultValue: "Avid MTRX II — 64 ch I/O" },
          {
            label: "Talkback",
            defaultValue: "Built-in Talkback w/ Cue System",
          },
        ],
      },
      {
        id: "vd-imp",
        title: "Import & Deliverables",
        subtitle: "Supported input/output formats and delivery pipeline",
        icon: FileText,
        specs: [
          { label: "Input Formats", defaultValue: "WAV, AIFF, BWF, AAF, OMF" },
          {
            label: "Input Video",
            defaultValue: "ProRes, H.264, DNxHR (reference video)",
          },
          {
            label: "Deliverables",
            defaultValue: "Broadcast WAV, Stems, Mix Prints",
          },
          { label: "Transfer", defaultValue: "Aspera, Signiant, MASV, FTP" },
          {
            label: "Archiving",
            defaultValue: "LTO-9 Tape, Cloud Backup (AWS S3)",
          },
        ],
      },
      {
        id: "vd-str",
        title: "Storage & Media Infrastructure",
        subtitle: "Networked storage, backup, and asset management",
        icon: Info,
        specs: [
          { label: "Shared Storage", defaultValue: "Jellyfish Tower — 96 TB" },
          {
            label: "Networking",
            defaultValue: "10 GbE Backbone, Dante Audio Network",
          },
          {
            label: "Storage",
            defaultValue: "NVMe SSD (Session), HDD RAID (Archive)",
          },
          {
            label: "Asset Mgmt",
            defaultValue: "Soundminer, AVID MediaCentral",
          },
          {
            label: "Remote",
            defaultValue: "Source-Connect Pro, SessionLink Pro",
          },
          {
            label: "Local NAS/RAID",
            defaultValue: "Synology RS3621xs+ (RAID 6)",
          },
          {
            label: "Backup",
            defaultValue: "Daily Incremental, Weekly Full Backup",
          },
        ],
      },
    ],
    "Sound Design": [
      {
        id: "sd-room",
        title: "Room Acoustics",
        subtitle: "Multi-booth environment for sound design and foley",
        icon: Building2,
        specs: [
          {
            label: "Studio Layout",
            defaultValue: "Multi-Booth (Control + Recording + Foley)",
          },
          {
            label: "Control Room",
            defaultValue: "22' ���� 16' — Diffused + Absorptive",
          },
          {
            label: "Dubbing / Foley Booth",
            defaultValue: "15' × 12' — Floating Floor, Variable Acoustics",
          },
          {
            label: "Treatment",
            defaultValue: "RPG Diffusers, Auralex Bass Traps, Fabric Panels",
          },
          {
            label: "Noise Rating",
            defaultValue: "NC-10 (Ultra-Silent Environment)",
          },
        ],
      },
      {
        id: "sd-ws",
        title: "Workstation Specs",
        subtitle: "High-performance hardware for sound design",
        icon: Cpu,
        specs: [
          {
            label: "System / OS",
            defaultValue: "Mac Pro M2 Ultra — macOS Sonoma",
          },
          {
            label: "PC & GPU Workstation",
            defaultValue: "Custom Threadripper — NVIDIA RTX 4090",
          },
          {
            label: "Monitors / Displays",
            defaultValue: "Apple Pro Display XDR, Dell U3223QE",
          },
          {
            label: "Main Audio Monitors",
            defaultValue: "Genelec 8351B (Main), Focal Solo6 (Nearfield)",
          },
        ],
      },
      {
        id: "sd-daw",
        title: "DAW & Software",
        subtitle: "Digital audio workstation and plugin ecosystem",
        icon: Music,
        specs: [
          { label: "Primary DAW", defaultValue: "Pro Tools Ultimate 2024" },
          { label: "Secondary DAW", defaultValue: "Nuendo 13, Reaper" },
          {
            label: "Plugins",
            defaultValue: "Krotos, Boom Library, Spitfire, iZotope",
          },
        ],
      },
      {
        id: "sd-mic",
        title: "Microphones & Gear",
        subtitle: "Recording chain from mic to converter",
        icon: Mic2,
        specs: [
          {
            label: "Microphones",
            defaultValue: "Sennheiser MKH 8040/8050, DPA 4006",
          },
          { label: "Preamps", defaultValue: "Grace Design m108, RME Micstasy" },
          { label: "Interface", defaultValue: "RME MADIface XT — 128 ch I/O" },
          {
            label: "Talkback",
            defaultValue: "Built-in Talkback w/ Cue System",
          },
        ],
      },
      {
        id: "sd-fol",
        title: "Foley Studio Specs",
        subtitle: "Physical surfaces and props for foley recording",
        icon: Radio,
        specs: [
          {
            label: "Surfaces",
            defaultValue: "Concrete, Gravel, Wood, Carpet, Metal Grate",
          },
          {
            label: "Props",
            defaultValue: "Extensive library — 500+ categorized items",
          },
          { label: "Pits", defaultValue: "Water Pit, Sand Pit, Dirt Pit" },
        ],
      },
      {
        id: "sd-imp",
        title: "Import & Deliverables",
        subtitle: "Supported input/output formats and delivery pipeline",
        icon: FileText,
        specs: [
          { label: "Input Formats", defaultValue: "WAV, AIFF, BWF, AAF, OMF" },
          {
            label: "Input Video",
            defaultValue: "ProRes, H.264, DNxHR (reference video)",
          },
          {
            label: "Deliverables",
            defaultValue: "SFX Stems, Foley Stems, Design Stems",
          },
          { label: "Transfer", defaultValue: "Aspera, Signiant, MASV, FTP" },
          {
            label: "Archiving",
            defaultValue: "LTO-9 Tape, Cloud Backup (AWS S3)",
          },
        ],
      },
      {
        id: "sd-lib",
        title: "Sound Design & Libraries",
        subtitle: "Sound libraries, synthesis tools, and field recording gear",
        icon: Volume2,
        specs: [
          {
            label: "Libraries",
            defaultValue: "Boom, Krotos, Sonniss GDC, Pro Sound Effects",
          },
          {
            label: "Synthesis",
            defaultValue: "Serum, Massive X, Alchemy, Omnisphere",
          },
          {
            label: "Field Gear",
            defaultValue: "Sound Devices MixPre-6 II, Zoom F6",
          },
          { label: "Restoration", defaultValue: "iZotope RX 10, Cedar DNS" },
        ],
      },
      {
        id: "sd-str",
        title: "Storage & Media Infrastructure",
        subtitle: "Networked storage, backup, and asset management",
        icon: Info,
        specs: [
          { label: "Shared Storage", defaultValue: "Jellyfish Tower — 120 TB" },
          {
            label: "Networking",
            defaultValue: "10 GbE Backbone, Dante Audio Network",
          },
          {
            label: "Storage",
            defaultValue: "NVMe SSD (Session), HDD RAID (Archive)",
          },
          {
            label: "Asset Mgmt",
            defaultValue: "Soundminer HD Plus, Reaper SWS",
          },
          {
            label: "Remote",
            defaultValue: "Source-Connect Pro, SessionLink Pro",
          },
          {
            label: "Local NAS/RAID",
            defaultValue: "Synology RS3621xs+ (RAID 6)",
          },
          {
            label: "Backup",
            defaultValue: "Daily Incremental, Weekly Full Backup",
          },
        ],
      },
    ],
    "Mix & Mastering": [
      {
        id: "mm-room",
        title: "Room Acoustics",
        subtitle: "Precision-tuned environment for mixing and mastering",
        icon: Building2,
        specs: [
          {
            label: "Studio Layout",
            defaultValue: "Dedicated Mix Room + Mastering Suite",
          },
          {
            label: "Control Room",
            defaultValue: "28' × 20' — THX pm3 Certified",
          },
          {
            label: "Treatment",
            defaultValue: "Custom RPG Diffusers, Full-range Bass Traps",
          },
          {
            label: "Noise Rating",
            defaultValue: "NC-10 (Reference-Grade Silence)",
          },
        ],
      },
      {
        id: "mm-suite",
        title: "Mixing & Mastering Suite",
        subtitle: "Console, surround formats, and processing chain",
        icon: Sliders,
        specs: [
          {
            label: "Console",
            defaultValue: "Avid S6 M40 — 32 Fader (or Neve DFC Gemini)",
          },
          {
            label: "Formats",
            defaultValue: "Stereo, 5.1, 7.1, Dolby Atmos (7.1.4)",
          },
          {
            label: "Processing",
            defaultValue: "Bricasti M7, Lexicon 480L, TC Electronic 6000",
          },
          {
            label: "Compliance",
            defaultValue: "Netflix, Disney+, Amazon, Theatrical DCP",
          },
        ],
      },
      {
        id: "mm-mws",
        title: "Mix & Master Workstation",
        subtitle: "Monitor chain and playback references",
        icon: Monitor,
        specs: [
          {
            label: "Projector",
            defaultValue: "Sony VPL-VW995ES 4K HDR (or equivalent)",
          },
          { label: "Screen", defaultValue: 'Stewart Filmscreen — 120" (16:9)' },
          {
            label: "Main Monitors",
            defaultValue: "ATC SCM45A (L/C/R), ATC SCM25A (Surrounds)",
          },
          { label: "Nearfield", defaultValue: "Focal Solo6 Be, Amphion One18" },
          { label: "Subwoofer", defaultValue: "Genelec 7380A (×2)" },
          {
            label: "Headphones",
            defaultValue: "Audeze LCD-X, Sennheiser HD 800 S",
          },
        ],
      },
      {
        id: "mm-daw",
        title: "DAW & Software",
        subtitle: "Digital audio workstation and plugin ecosystem",
        icon: Music,
        specs: [
          {
            label: "Primary DAW",
            defaultValue: "Pro Tools Ultimate 2024 (HDX)",
          },
          { label: "Secondary DAW", defaultValue: "Nuendo 13, Logic Pro X" },
          {
            label: "Plugins",
            defaultValue: "FabFilter, Waves Mercury, iZotope, Sonnox",
          },
        ],
      },
      {
        id: "mm-imp",
        title: "Import & Deliverables",
        subtitle: "Supported input/output formats and delivery pipeline",
        icon: FileText,
        specs: [
          {
            label: "Input Formats",
            defaultValue: "WAV, AIFF, BWF, AAF, OMF, ADM BWF",
          },
          {
            label: "Input Video",
            defaultValue: "ProRes, DCP, IMF (reference + final)",
          },
          {
            label: "Deliverables",
            defaultValue: "Print Masters, M&E, Stems, QC Reports",
          },
          { label: "Transfer", defaultValue: "Aspera, Signiant, MASV, FTP" },
          {
            label: "Archiving",
            defaultValue: "LTO-9 Tape, Cloud Backup (AWS S3)",
          },
        ],
      },
      {
        id: "mm-str",
        title: "Storage & Media Infrastructure",
        subtitle: "Networked storage, backup, and asset management",
        icon: Info,
        specs: [
          { label: "Shared Storage", defaultValue: "Avid NEXIS | E5 — 160 TB" },
          { label: "Networking", defaultValue: "25 GbE Backbone, Dante/AES67" },
          {
            label: "Storage",
            defaultValue: "NVMe SSD (Session), HDD RAID (Archive)",
          },
          {
            label: "Asset Mgmt",
            defaultValue: "AVID MediaCentral, Soundminer",
          },
          {
            label: "Remote",
            defaultValue: "Source-Connect Pro, Dolby Atmos Connect",
          },
          { label: "Local NAS/RAID", defaultValue: "QNAP TS-h3087XU (RAID 6)" },
          {
            label: "Backup",
            defaultValue: "Real-time Replication + Daily Archive",
          },
        ],
      },
    ],
    "Full Suite": [
      {
        id: "fs-room",
        title: "Room Acoustics",
        subtitle: "Complete facility with multiple specialized rooms",
        icon: Building2,
        specs: [
          {
            label: "Studio Layout",
            defaultValue: "Multi-Room Complex (Recording + Foley + Mix)",
          },
          {
            label: "Control Room",
            defaultValue: "28' × 20' — THX pm3 Certified",
          },
          {
            label: "Dubbing Booth",
            defaultValue: "12' × 10' — Floating Floor",
          },
          {
            label: "Mixing Room",
            defaultValue: "24' × 18' — Dolby Atmos Certified",
          },
          {
            label: "Treatment",
            defaultValue: "Custom RPG, Auralex, Full-range Trapping",
          },
          {
            label: "Noise Rating",
            defaultValue: "NC-10 (Reference-Grade Silence)",
          },
        ],
      },
      {
        id: "fs-ws",
        title: "Workstation Specs",
        subtitle: "High-performance hardware for all workflows",
        icon: Cpu,
        specs: [
          {
            label: "System / OS",
            defaultValue: "Mac Pro M2 Ultra — macOS Sonoma",
          },
          {
            label: "PC & GPU Workstation",
            defaultValue: "Custom Threadripper — NVIDIA RTX 4090",
          },
          {
            label: "Monitors / Displays",
            defaultValue: "Apple Pro Display XDR, Sony BVM-HX310",
          },
          {
            label: "Main Audio Monitors",
            defaultValue: "ATC SCM45A (Main), Genelec 8351B (Nearfield)",
          },
        ],
      },
      {
        id: "fs-mic",
        title: "Microphones & Gear",
        subtitle: "Complete recording chain for all services",
        icon: Mic2,
        specs: [
          {
            label: "Microphones",
            defaultValue: "Neumann U87, Sennheiser MKH 8040, DPA 4006",
          },
          {
            label: "Preamps",
            defaultValue: "Neve 1073, Grace Design m108, Avalon V5",
          },
          {
            label: "Interface",
            defaultValue: "Avid MTRX II + RME MADIface XT",
          },
          {
            label: "Talkback",
            defaultValue: "Built-in Talkback w/ Multi-Room Cue",
          },
          {
            label: "Recorder",
            defaultValue: "Sound Devices Scorpio — 32 Track",
          },
        ],
      },
      {
        id: "fs-daw",
        title: "DAW & Software",
        subtitle: "Digital audio workstation and plugin ecosystem",
        icon: Music,
        specs: [
          {
            label: "Primary DAW",
            defaultValue: "Pro Tools Ultimate 2024 (HDX)",
          },
          {
            label: "Secondary DAW",
            defaultValue: "Nuendo 13, Logic Pro X, Reaper",
          },
          {
            label: "Plugins",
            defaultValue:
              "Complete — iZotope, Waves, FabFilter, Krotos, Sonnox",
          },
        ],
      },
      {
        id: "fs-fol",
        title: "Foley Studio Specs",
        subtitle: "Physical surfaces and props for foley recording",
        icon: Radio,
        specs: [
          {
            label: "Surfaces",
            defaultValue: "Concrete, Gravel, Wood, Carpet, Metal Grate",
          },
          {
            label: "Props",
            defaultValue: "Extensive library — 500+ categorized items",
          },
          { label: "Pits", defaultValue: "Water Pit, Sand Pit, Dirt Pit" },
        ],
      },
      {
        id: "fs-lib",
        title: "Sound Design & Libraries",
        subtitle: "Sound libraries, synthesis tools, and field recording gear",
        icon: Volume2,
        specs: [
          {
            label: "Libraries",
            defaultValue: "Boom, Krotos, Sonniss GDC, Pro Sound Effects",
          },
          {
            label: "Synthesis",
            defaultValue: "Serum, Massive X, Alchemy, Omnisphere",
          },
          {
            label: "Field Gear",
            defaultValue: "Sound Devices MixPre-6 II, Zoom F6",
          },
          { label: "Restoration", defaultValue: "iZotope RX 10, Cedar DNS" },
        ],
      },
      {
        id: "fs-mws",
        title: "Mix & Master Workstation",
        subtitle: "Monitor chain and playback references",
        icon: Monitor,
        specs: [
          { label: "Projector", defaultValue: "Sony VPL-VW995ES 4K HDR" },
          { label: "Screen", defaultValue: 'Stewart Filmscreen — 120" (16:9)' },
          {
            label: "Main Monitors",
            defaultValue: "ATC SCM45A (L/C/R), ATC SCM25A (Surr)",
          },
          { label: "Nearfield", defaultValue: "Focal Solo6 Be, Amphion One18" },
          { label: "Subwoofer", defaultValue: "Genelec 7380A (×2)" },
          {
            label: "Headphones",
            defaultValue: "Audeze LCD-X, Sennheiser HD 800 S",
          },
        ],
      },
      {
        id: "fs-suite",
        title: "Mixing & Mastering Suite",
        subtitle: "Console, surround formats, and processing chain",
        icon: Sliders,
        specs: [
          { label: "Console", defaultValue: "Avid S6 M40 — 32 Fader" },
          {
            label: "Formats",
            defaultValue: "Stereo, 5.1, 7.1, Dolby Atmos (7.1.4)",
          },
          {
            label: "Processing",
            defaultValue: "Bricasti M7, Lexicon 480L, TC 6000",
          },
          {
            label: "Compliance",
            defaultValue: "Netflix, Disney+, Amazon, Theatrical",
          },
        ],
      },
      {
        id: "fs-imp",
        title: "Import & Deliverables",
        subtitle: "Supported input/output formats and delivery pipeline",
        icon: FileText,
        specs: [
          {
            label: "Input Formats",
            defaultValue: "WAV, AIFF, BWF, AAF, OMF, ADM BWF",
          },
          {
            label: "Input Video",
            defaultValue: "ProRes, DCP, IMF, H.264, DNxHR",
          },
          {
            label: "Deliverables",
            defaultValue: "Print Masters, M&E, Stems, QC, SFX Stems",
          },
          { label: "Transfer", defaultValue: "Aspera, Signiant, MASV, FTP" },
          {
            label: "Archiving",
            defaultValue: "LTO-9 Tape, Cloud Backup (AWS S3)",
          },
        ],
      },
      {
        id: "fs-str",
        title: "Storage & Media Infrastructure",
        subtitle: "Enterprise-grade networked storage and backup",
        icon: Info,
        specs: [
          { label: "Shared Storage", defaultValue: "Avid NEXIS | E5 — 200 TB" },
          { label: "Networking", defaultValue: "25 GbE Backbone, Dante/AES67" },
          {
            label: "Storage",
            defaultValue: "NVMe SSD (Session), HDD RAID (Archive)",
          },
          {
            label: "Asset Mgmt",
            defaultValue: "AVID MediaCentral, Soundminer HD Plus",
          },
          {
            label: "Remote",
            defaultValue: "Source-Connect Pro, Dolby Atmos Connect",
          },
          { label: "Local NAS/RAID", defaultValue: "QNAP TS-h3087XU (RAID 6)" },
          {
            label: "Backup",
            defaultValue: "Real-time Replication + Daily Archive",
          },
        ],
      },
    ],
  },
  Video: {
    Editing: [
      {
        id: "ed-suite",
        title: "Suite Layout",
        subtitle: "Editing room specifications",
        icon: Building2,
        specs: [
          { label: "Edit Suite", defaultValue: "20' × 15' — Sound-isolated" },
          {
            label: "Client Area",
            defaultValue: "Comfort seating for 4 clients",
          },
          {
            label: "Treatment",
            defaultValue: "Acoustic panels, dimmed lighting",
          },
        ],
      },
      {
        id: "ed-ws",
        title: "Workstation Specs",
        subtitle: "Hardware for editing workflow",
        icon: Cpu,
        specs: [
          {
            label: "System / OS",
            defaultValue: "Mac Studio M2 Max — macOS Sonoma",
          },
          {
            label: "Monitors / Displays",
            defaultValue: "Apple Pro Display XDR (Reference)",
          },
          { label: "I/O", defaultValue: "Blackmagic DeckLink 8K Pro" },
        ],
      },
      {
        id: "ed-nle",
        title: "NLE & Software",
        subtitle: "Non-linear editing tools",
        icon: Film,
        specs: [
          { label: "Primary NLE", defaultValue: "DaVinci Resolve Studio 19" },
          { label: "Secondary NLE", defaultValue: "Adobe Premiere Pro 2024" },
          {
            label: "Plugins",
            defaultValue: "Boris FX, Red Giant, FilmConvert",
          },
        ],
      },
      {
        id: "ed-imp",
        title: "Import & Deliverables",
        subtitle: "Supported formats and delivery",
        icon: FileText,
        specs: [
          {
            label: "Input Formats",
            defaultValue: "ProRes, DNxHR, RAW, R3D, BRAW",
          },
          { label: "Deliverables", defaultValue: "DCP, ProRes, H.265, IMF" },
          { label: "Transfer", defaultValue: "Aspera, Frame.io, MASV" },
        ],
      },
      {
        id: "ed-str",
        title: "Storage & Infrastructure",
        subtitle: "Shared storage and networking",
        icon: Info,
        specs: [
          { label: "Shared Storage", defaultValue: "Jellyfish Tower — 96 TB" },
          { label: "Networking", defaultValue: "10 GbE Backbone" },
          { label: "Backup", defaultValue: "Daily Incremental, LTO-9 Archive" },
        ],
      },
    ],
    "DI Colourist": [
      {
        id: "di-suite",
        title: "Grading Suite",
        subtitle: "Color-critical environment",
        icon: Building2,
        specs: [
          {
            label: "Suite Layout",
            defaultValue: "22' × 16' — D65 Neutral Grey Walls",
          },
          {
            label: "Ambient Lighting",
            defaultValue: "Bias Lighting 6500K, Blackout Capable",
          },
          {
            label: "Client Area",
            defaultValue: "Comfort seating, calibrated client monitor",
          },
        ],
      },
      {
        id: "di-ws",
        title: "Grading Workstation",
        subtitle: "Color-critical hardware chain",
        icon: Cpu,
        specs: [
          {
            label: "System / GPU",
            defaultValue: "Mac Pro M2 Ultra — macOS Sonoma",
          },
          {
            label: "Reference Monitor",
            defaultValue: "Sony BVM-HX310 (4K HDR Reference)",
          },
          {
            label: "Grading Panel",
            defaultValue: "DaVinci Resolve Advanced Panel",
          },
          {
            label: "I/O",
            defaultValue: "Blackmagic DeckLink 8K Pro, AJA Corvid Ultra",
          },
        ],
      },
      {
        id: "di-sw",
        title: "Color & DI Software",
        subtitle: "Grading and finishing tools",
        icon: Palette,
        specs: [
          { label: "Primary", defaultValue: "DaVinci Resolve Studio 19" },
          { label: "Secondary", defaultValue: "Baselight, Mistika" },
          {
            label: "Color Space",
            defaultValue: "ACES 1.3, DCI-P3, Rec.2020, Rec.709",
          },
        ],
      },
      {
        id: "di-imp",
        title: "Import & Deliverables",
        subtitle: "Supported formats and delivery",
        icon: FileText,
        specs: [
          {
            label: "Input Formats",
            defaultValue: "RAW, R3D, ARRIRAW, ProRes, BRAW",
          },
          {
            label: "Deliverables",
            defaultValue: "DCP, HDR10+, Dolby Vision, IMF",
          },
          { label: "Transfer", defaultValue: "Aspera, Frame.io, MASV" },
        ],
      },
      {
        id: "di-str",
        title: "Storage & Infrastructure",
        subtitle: "High-bandwidth storage for 4K/8K",
        icon: Info,
        specs: [
          { label: "Shared Storage", defaultValue: "Avid NEXIS | E5 — 120 TB" },
          { label: "Networking", defaultValue: "25 GbE Backbone" },
          { label: "Backup", defaultValue: "Real-time Replication, LTO-9" },
        ],
      },
    ],
    "Full Suite Studio": [
      {
        id: "fv-suite",
        title: "Facility Layout",
        subtitle: "Complete post-production facility",
        icon: Building2,
        specs: [
          { label: "Edit Suite", defaultValue: "20' × 15' — Sound-isolated" },
          {
            label: "Grading Suite",
            defaultValue: "22' × 16' ��� D65 Neutral Grey",
          },
          {
            label: "Review Theater",
            defaultValue: "30' × 20' — 7.1 Surround, 4K Projection",
          },
        ],
      },
      {
        id: "fv-ws",
        title: "Workstation Specs",
        subtitle: "Hardware for all workflows",
        icon: Cpu,
        specs: [
          {
            label: "Edit System",
            defaultValue: "Mac Studio M2 Max — macOS Sonoma",
          },
          {
            label: "Color System",
            defaultValue: "Mac Pro M2 Ultra — macOS Sonoma",
          },
          {
            label: "Reference Monitor",
            defaultValue: "Sony BVM-HX310, Apple Pro Display XDR",
          },
          {
            label: "Grading Panel",
            defaultValue: "DaVinci Resolve Advanced Panel",
          },
        ],
      },
      {
        id: "fv-nle",
        title: "NLE & Software",
        subtitle: "Complete software ecosystem",
        icon: Film,
        specs: [
          { label: "Primary NLE", defaultValue: "DaVinci Resolve Studio 19" },
          { label: "Secondary NLE", defaultValue: "Adobe Premiere Pro 2024" },
          { label: "Color", defaultValue: "DaVinci Resolve, Baselight" },
          { label: "VFX", defaultValue: "Fusion, After Effects, Nuke" },
        ],
      },
      {
        id: "fv-imp",
        title: "Import & Deliverables",
        subtitle: "Complete format support",
        icon: FileText,
        specs: [
          {
            label: "Input Formats",
            defaultValue: "RAW, R3D, ARRIRAW, ProRes, BRAW, DNxHR",
          },
          {
            label: "Deliverables",
            defaultValue: "DCP, HDR10+, Dolby Vision, IMF, ProRes",
          },
          {
            label: "Transfer",
            defaultValue: "Aspera, Frame.io, MASV, Signiant",
          },
        ],
      },
      {
        id: "fv-str",
        title: "Storage & Infrastructure",
        subtitle: "Enterprise-grade storage",
        icon: Info,
        specs: [
          { label: "Shared Storage", defaultValue: "Avid NEXIS | E5 — 200 TB" },
          { label: "Networking", defaultValue: "25 GbE Backbone" },
          {
            label: "Backup",
            defaultValue: "Real-time Replication, LTO-9, Cloud",
          },
        ],
      },
    ],
  },
};
export const typeIcons: Record<StudioType, typeof Mic2> = {
  Audio: Mic2,
  Video: Video,
};

export const bookingStatusConfig: Record<
  BookingStatus,
  { className: string; dot: string; icon: React.ElementType }
> = {
  Confirmed: {
    className: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
    icon: CheckCircle2,
  },
  Pending: {
    className: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    icon: AlertCircle,
  },
  "In Progress": {
    className: "bg-violet-50 text-violet-700 border-violet-200",
    dot: "bg-violet-500",
    icon: Timer,
  },
  Completed: {
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    icon: CheckCircle2,
  },
  Cancelled: {
    className: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
    icon: XCircle,
  },
};

export const paymentStatusConfig: Record<PaymentStatus, { className: string }> =
  {
    Paid: { className: "bg-emerald-50 text-emerald-700 border-emerald-200" },
    Pending: { className: "bg-amber-50 text-amber-700 border-amber-200" },
    Partial: { className: "bg-sky-50 text-sky-700 border-sky-200" },
    Refunded: { className: "bg-zinc-50 text-zinc-500 border-zinc-200" },
  };
