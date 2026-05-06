"use client";

import React, { useState, useMemo, useEffect } from "react";
import {
  ArrowLeft,
  Star,
  MapPin,
  Check,
  Film,
  Monitor,
  Mic,
  Cpu,
  HardDrive,
  Tv,
  Info,
  Camera,
  Speaker,
  Volume2,
  Clock,
  CalendarDays,
  Calculator,
  Layers,
  MessageCircle,
  Zap,
  Shield,
  Layout,
  Music,
  X,
  Share2,
  Heart,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { addDays, format, differenceInDays } from "date-fns";
import { DateRange } from "react-day-picker";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ImageWithFallback } from "./ImageWithFallback";
import { cn } from "@/lib/utils";
import { StudioPortfolio } from "./StudioPortfolio";
import {
  useAddToBudget,
  useAssetDetails,
  useBudgetDetails,
} from "../api/queries";
import { BookingDialog } from "./BookingDialog";

interface ProductDetailProps {
  product: any;
  onBack: () => void;
}

type PricingData = {
  // Studio pricing
  shift_8?: number;
  shift_12?: number;
  ot_hr?: number;
  lockout?: number;
  movie_pkg?: number;

  // Dubbing
  dubbing_movie_pkg?: number;

  // CGI / Post
  cgi_sec_2d?: number;
  cgi_sec_3d?: number;
  cgi_asset?: number;
  comp_shot_simple?: number;

  // DI / Reel
  di_reel?: number;

  // Generic / fallback
  outputs?: any;

  // Allow future unknown keys (VERY IMPORTANT for flexibility)
  [key: string]: any;
};

// Mock Detail Data Generator - India Context
const getDetails = (type: string, subType: string) => {
  const base = {
    intro:
      "Verified resource for professional film production. Maintained to industry standards with 24/7 support availability.",
    workList: [
      "RRR",
      "KGF Chapter 2",
      "Vikram",
      "Pushpa: The Rise",
      "Baahubali",
    ],
    specs: {} as any,
    pricing: {
      shift_8: 15000,
      shift_12: 22000,
      ot_hr: 3000,
      lockout: 85000,
      movie_pkg: 5000000,
      outputs: {} as any,
    },
  };

  if (subType === "VFX") {
    return {
      ...base,
      intro:
        "World-class VFX facility located in the heart of the industry. Optimized for high-budget regional cinema with secure perimeter and TPN certified pipeline.",
      badges: ["CGI", "Compositing", "Motion Capture", "Virtual Production"],
      recentWork: [
        { title: "Kalki 2898 AD", type: "Feature Film", badge: "Blockbuster" },
        { title: "RRR", type: "Feature Film", badge: "Oscar Winner" },
        { title: "Brahmāstra", type: "Feature Film", badge: "VFX Heavy" },
        { title: "Ayalaan", type: "Feature Film", badge: "Alien CGI" },
      ],
      technical_details: {
        "CGI & Animation": {
          icon: "cpu",
          description: "2D/3D Animation & Modeling",
          items: [
            { label: "Services", value: "2D/3D Animation, Motion Graphics" },
            { label: "Assets", value: "Character Rigging & Modeling" },
            { label: "Pipeline", value: "Maya, Blender, Houdini FX" },
            { label: "Render Farm", value: "500-Node Blade Cluster" },
          ],
        },
        "Compositing & Post-VFX": {
          icon: "layers",
          description: "Cleanup, Rotoscoping & Integration",
          items: [
            { label: "Cleanup", value: "Green Screen, Wire Removal" },
            { label: "Roto", value: "Rotoscoping, Chroma Replacement" },
            { label: "Prep", value: "Cleanup & Object Removal" },
            { label: "Software", value: "Nuke X, Fusion Studio, Silhouette" },
          ],
        },
        "Advance VFX": {
          icon: "camera",
          description: "VP, MoCap & Simulation",
          items: [
            { label: "Virtual Prod", value: "LED Volume (Unreal Engine 5)" },
            {
              label: "Performance",
              value: "Motion Capture / Performance Capture",
            },
            { label: "Scanning", value: "3D Scanning & Photogrammetry" },
            {
              label: "FX Sim",
              value: "Fire, Smoke, Liquids, Crowds, Destruction",
            },
          ],
        },
        Security: {
          icon: "shield",
          description: "TPN Certified Environment",
          items: [
            {
              label: "Certification",
              value: "Trusted Partner Network (TPN) Gold",
            },
            { label: "Access", value: "Biometric Entry & Air-gapped Rooms" },
            { label: "Data", value: "Encrypted Transfer & Watermarking" },
          ],
        },
      },
      pricing: {
        // CGI / 3D
        cgi_sec_2d: 15000,
        cgi_sec_3d: 35000,
        cgi_asset: 50000,

        // Compositing
        comp_shot_simple: 8000, // Wire removal, simple key
        comp_shot_complex: 45000, // CG integration, Set extension

        // Advanced / VP
        vp_stage_day: 350000,
        mocap_day: 150000,
        sim_shot: 85000, // Water, Fire, Destruction

        // Packages
        vfx_movie_pkg: 5000000, // Starter package

        // General Shift (Fallback)
        shift_8: 25000,
        shift_12: 35000,
        ot_hr: 5000,
        lockout: 120000,

        service_outputs: {
          cgi: {
            turntable_render: 5000,
            model_file: 15000,
            texture_pack: 10000,
          },
          comp: {
            exr_sequence: 5000,
            matte_painting: 15000,
            alpha_masks: 5000,
          },
          advanced: {
            ue_project: 50000,
            mocap_data: 25000,
            dailies: 5000,
          },
          full_suite: {
            dcp_master: 15000,
            exr_master: 25000,
          },
        },
      },
    };
  }

  if (subType === "Recording") {
    return {
      ...base,
      intro:
        "Dolby Atmos certified dubbing and mixing stage. Acoustically treated floating room designed for critical listening and professional broadcast deliverables.",
      badges: [
        "Dubbing",
        "SFX Design",
        "5.1 Surround",
        "7.1 Surround",
        "Dolby Atmos",
      ],
      recentWork: [
        { title: "RRR", type: "Feature Film", badge: "Blockbuster" },
        { title: "KGF Chapter 2", type: "Feature Film", badge: "Blockbuster" },
        { title: "Despacito Cover", type: "YouTube (10M+)", badge: "Viral" },
        { title: "Family Man S2", type: "Web Series", badge: "Amazon Prime" },
        { title: "Coke Studio", type: "Music Video", badge: "MTV" },
        { title: "Cred IPL Ad", type: "Commercial", badge: "TVC" },
        {
          title: "The Elephant Whisperers",
          type: "Short Film",
          badge: "Oscar Winner",
        },
      ],
      technical_details: {
        "Room Acoustics": {
          icon: "layout",
          description: "Precision-tuned environment for critical listening",
          items: [
            {
              label: "Studio Layout",
              value: "Double Booth (Control + Recording)",
            },
            { label: "Control Room", value: "20' x 15' (Diffused)" },
            { label: "Dubbing Booth", value: "12' x 10' (Floating Floor)" },
            {
              label: "Treatment",
              value: "Broadband Bass Traps, Skyline Diffusers",
            },
            { label: "Noise Rating", value: "NC-15 (Silent Environment)" },
          ],
        },
        "Microphones & Gear": {
          icon: "mic",
          description: "Industry standard capture chain",
          items: [
            {
              label: "Microphones",
              value: "Neumann U87 Ai, Sennheiser MKH 416, AKG C414",
            },
            { label: "Preamps", value: "Neve 1073 SPX, API 3124+" },
            { label: "Interface", value: "Avid MTRX Studio (Digilink)" },
            { label: "Recorder", value: "Pro Tools | HDX Core" },
          ],
        },
        "DAW & Software": {
          icon: "music",
          description: "Latest tools for modern workflow",
          items: [
            {
              label: "Primary DAW",
              value: "Avid Pro Tools Ultimate (Licensed)",
            },
            { label: "Secondary DAW", value: "Logic Pro X, Nuendo 12" },
            {
              label: "Plugins",
              value: "FabFilter, Waves Mercury, Altiverb 7, iZotope RX 10",
            },
          ],
        },
        Monitoring: {
          icon: "speaker",
          description: "Calibrated 7.1.4 immersive system",
          items: [
            { label: "Main Monitors", value: "Genelec 8351B (7.1.4 Atmos)" },
            { label: "Nearfield", value: "Yamaha NS-10M Studio" },
            { label: "Subwoofer", value: "Genelec 7380A SAM" },
            { label: "Headphones", value: "Beyerdynamic DT 770/990 Pro" },
          ],
        },
        "Facilities & Security": {
          icon: "shield",
          description: "Comfort and safety for long sessions",
          items: [
            { label: "Comfort", value: "Herman Miller Aeron, Private Lounge" },
            {
              label: "Amenities",
              value: "Pantry, High-Speed WiFi, Script Stand",
            },
            {
              label: "Security",
              value: "24/7 CCTV, Biometric Access, Cloud Backup",
            },
            { label: "Talkback", value: "Dedicated Controller with Cue Mix" },
          ],
        },
        "Workstation & Power": {
          icon: "cpu",
          description: "High-performance computing",
          items: [
            { label: "System", value: "Mac Pro Rack (M2 Ultra)" },
            { label: "Memory/Storage", value: "192GB RAM, 8TB NVMe RAID" },
            {
              label: "Displays",
              value: 'Dual Apple Studio Display + 65" Client TV',
            },
            {
              label: "Power",
              value: "20kVA Online UPS (Isolation Transformer)",
            },
          ],
        },
      },
      pricing: {
        // Dubbing Rates
        dubbing_hr: 2500,
        dubbing_day: 18000,
        dubbing_bulk_hr: 2000,
        dubbing_movie_pkg: 350000, // Est flat fee for logic

        // SFX Rates (Per Min)
        sfx_min: 1500,
        sfx_reel: 35000, // ~20 mins
        sfx_movie: 250000, // Capped ~150 mins

        // Mixing Rates
        mix_51_min: 2500,
        mix_51_reel: 45000,
        mix_51_movie: 350000,

        mix_71_min: 3500,
        mix_71_reel: 60000,
        mix_71_movie: 450000,

        mix_atmos_min: 5000,
        mix_atmos_reel: 85000,
        mix_atmos_movie: 600000,
        mix_movie_pkg: 500000,

        // Output Transfer Charges (By Service Type)
        service_outputs: {
          dubbing: {
            raw_mono_wav: 2500,
            combined_mix: 3500,
            sync_session: 5000,
          },
          sfx: {
            foley_stems: 5000,
            sfx_stems: 5000,
            combined_sfx_mix: 4000,
            sync_sfx_session: 8000,
          },
          mixing: {
            stereo_master: 5000,
            surround_51: 15000,
            surround_71: 25000,
            atmos: 50000,
            digital: 10000,
            dts: 12000,
          },
          full_suite: {
            atmos: 50000,
            dcp_master: 15000,
            ott_master: 20000,
            prores_master: 10000,
            stems_delivery: 15000,
          },
        },
      },
    };
  }

  if (subType === "DI/Color") {
    return {
      ...base,
      intro:
        "Professional color-grading suite designed for cinematic excellence. Features a dark, neutral grey environment with D65 calibrated lighting and industry-leading monitoring systems.",
      badges: ["Editing", "DI Colourist", "CG"],
      recentWork: [
        { title: "Kalki 2898 AD", type: "Feature Film", badge: "Blockbuster" },
        { title: "Jawan", type: "Feature Film", badge: "Hit" },
        {
          title: "Made in Heaven S2",
          type: "Web Series",
          badge: "Amazon Prime",
        },
        { title: "King of Kotha", type: "Feature Film", badge: "Pan-Indian" },
      ],
      technical_details: {
        "DI Room Environment": {
          icon: "layout",
          description: "Optimized for critical color assessment",
          items: [
            { label: "Walls", value: "Neutral Grey (18% Reflectance)" },
            { label: "Lighting", value: "D65 Bias Lighting (CRI 98+)" },
            { label: "Acoustics", value: "Soundproofed & Treated Booth" },
            { label: "Power", value: "20kVA Online UPS + Stabilizer" },
          ],
        },
        "Reference Monitoring": {
          icon: "monitor",
          description: "Industry-standard color accuracy",
          items: [
            {
              label: "Master Monitor",
              value: "Sony BVM-HX310 (Dual Layer LCD)",
            },
            { label: "Client Monitor", value: 'LG OLED C2 65" (Calibrated)' },
            { label: "Calibration", value: "DCI-P3 / Rec.2020 / HDR" },
            { label: "HDR Support", value: "Dolby Vision, HDR10, HLG" },
          ],
        },
        "Projection System": {
          icon: "film",
          description: "Theatrical grading environment",
          items: [
            { label: "Projector", value: "Barco 4K DCI-Compliant" },
            { label: "Screen", value: "Stewart Filmscreen (Microperf)" },
            { label: "Luminance", value: "48 nits / 14 fL (Cinema Standard)" },
            { label: "White Point", value: "DCI White (x 0.314, y 0.351)" },
          ],
        },
        "Software & Tools": {
          icon: "layers",
          description: "High-end grading pipeline",
          items: [
            { label: "Primary", value: "DaVinci Resolve Studio 18" },
            { label: "Secondary", value: "Baselight (On Request)" },
            { label: "Plugins", value: "NeatVideo, Sapphire, Boris FX" },
            { label: "Workflow", value: "ACES 1.3, RCM, Dolby Vision" },
          ],
        },
        "Workstation Specs": {
          icon: "cpu",
          description: "Real-time 8K playback capable",
          items: [
            { label: "System", value: "Mac Studio Ultra / Linux Supermicro" },
            { label: "GPU", value: "Dual RTX 4090 / M2 Ultra 76-core" },
            { label: "I/O", value: "Blackmagic DeckLink 8K Pro" },
            { label: "Storage", value: "200TB Shared NVMe Storage" },
          ],
        },
        "Input & Delivery": {
          icon: "hard-drive",
          description: "Complete format support",
          items: [
            { label: "Raw Formats", value: "ARRI, RED, Sony, Canon, BRAW" },
            { label: "Intermediate", value: "ProRes 4444, DNxHR, EXR" },
            { label: "Delivery", value: "DCP (2K/4K), IMF, ProRes Master" },
            { label: "Archiving", value: "LTO-9 Tape Backup" },
          ],
        },
      },
      pricing: {
        di_hr: 5000,
        di_day: 45000,
        di_movie: 1200000,
        service_outputs: {
          di: {
            ref_copy: 5000,
            censor_dcp: 15000,
            theatrical_2k: 25000,
            theatrical_4k: 45000,
            ott_master: 20000,
            satellite_mxf: 15000,
            dubbing_master: 10000,
            songs_4k: 5000,
          },
        },
      },
    };
  }

  if (subType === "Post-Production") {
    return {
      ...base,
      intro:
        "End-to-end post-production facility offering seamless Offline Editing and DI/Color Grading services. Designed for complete feature film and web series workflows under one roof.",
      badges: ["Editing", "DI Colourist", "Mastering", "Full Suite"],
      recentWork: [
        { title: "Kalki 2898 AD", type: "Feature Film", badge: "Blockbuster" },
        { title: "KGF Chapter 2", type: "Feature Film", badge: "Blockbuster" },
        { title: "Vikram", type: "Feature Film", badge: "Hit" },
        { title: "Jawan", type: "Feature Film", badge: "Hit" },
      ],
      features: [
        { icon: "check", label: "Integrated Workflow" },
        { icon: "monitor", label: "Dual Monitor Setup" },
        { icon: "wifi", label: "10GbE Network" },
        { icon: "zap", label: "Reliable UPS" },
        { icon: "layout", label: "Color Grading Suite" },
        { icon: "film", label: "Theatrical Projection" },
      ],
      technical_details: {
        "Post-Production Suite": {
          icon: "layout",
          description: "Integrated environment for Edit & Color",
          items: [
            { label: "Suites", value: "3 Offline Edit Rooms + 1 DI Theater" },
            { label: "Networking", value: "10GbE Connected Pipeline" },
            { label: "Storage", value: "500TB Shared NEXIS Storage" },
            { label: "Power", value: "Full Facility UPS Backup" },
          ],
        },
        "Editing Setup": {
          icon: "monitor",
          description: "High-performance Offline/Online systems",
          items: [
            { label: "Workstations", value: "Mac Studio M2 Ultra" },
            { label: "Software", value: "Avid Media Composer, Premiere Pro" },
            { label: "Monitors", value: "Dual GUI + Client Preview" },
            { label: "Audio", value: "Genelec Nearfield Monitoring" },
          ],
        },
        "DI & Grading": {
          icon: "film",
          description: "Theatrical standard color suite",
          items: [
            {
              label: "Grading System",
              value: "DaVinci Resolve Advanced Panel",
            },
            { label: "Reference", value: "Sony BVM-HX310 Master Monitor" },
            { label: "Projection", value: "Barco 4K DCI-Compliant" },
            { label: "Screen", value: "Stewart Filmscreen (Microperf)" },
          ],
        },
        Deliverables: {
          icon: "hard-drive",
          description: "Mastering for all formats",
          items: [
            { label: "Cinema", value: "DCP (2K/4K/3D), KDM Management" },
            { label: "OTT", value: "IMF Packages (Netflix/Amazon Spec)" },
            { label: "Broadcast", value: "MXF, Tape Playout" },
            { label: "Web", value: "Social Media Deliverables" },
          ],
        },
      },
      pricing: {
        // Editing Rates
        edit_hr: 2000,
        edit_day: 15000,
        edit_movie: 400000,

        // DI/Color Rates
        di_min: 8000,
        di_reel: 100000,
        di_movie: 1200000,
        di_hr: 5000,
        di_day: 45000,

        service_outputs: {
          editing: {
            project_backup: 5000,
            rough_cut: 2500,
            fine_cut: 5000,
            export_web: 2500,
            di_handover: 5000,
            master_ref: 10000,
            social_promo: 3000,
          },
          di: {
            ref_copy: 5000,
            censor_dcp: 15000,
            theatrical_2k: 25000,
            theatrical_4k: 45000,
            ott_master: 20000,
            satellite_mxf: 15000,
            dubbing_master: 10000,
            songs_4k: 5000,
          },
          full_suite: {
            dcp_master: 15000,
            ott_master: 20000,
            prores_master: 10000,
            master_ref: 10000,
            project_backup: 5000,
          },
        },
      },
    };
  }

  if (subType === "Editing") {
    return {
      ...base,
      intro:
        "Quiet and sound-treated edit room designed for long sessions. Features dual monitor setup, client preview, and reliable UPS/Internet infrastructure.",
      badges: ["Editing", "DI Colourist", "CG"],
      recentWork: [
        { title: "KGF Chapter 2", type: "Feature Film", badge: "Blockbuster" },
        { title: "Vikram", type: "Feature Film", badge: "Hit" },
        { title: "Leo", type: "Feature Film", badge: "Blockbuster" },
      ],
      features: [
        { icon: "check", label: "Quiet & Sound Treated" },
        { icon: "monitor", label: "Dual Monitor Setup" },
        { icon: "wifi", label: "Fast Internet" },
        { icon: "zap", label: "Reliable UPS" },
        { icon: "armchair", label: "Comfortable Seating" },
        { icon: "wind", label: "Silent AC" },
      ],
      technical_details: {
        "Editing System": {
          icon: "monitor",
          description: "High-performance Mac/PC Workstations",
          items: [
            {
              label: "Mac Environment",
              value: "Mac Studio M2 Ultra / Mac Pro",
            },
            {
              label: "PC Workstation",
              value: "16-core CPU, 64GB RAM, RTX 4090",
            },
            { label: "Displays", value: "Dual GUI Monitors + Client Preview" },
            { label: "Color Accuracy", value: "Rec.709 Calibrated" },
          ],
        },
        "Software Availability": {
          icon: "layers",
          description: "Industry standard NLEs",
          items: [
            { label: "Primary", value: "Avid Media Composer, Premiere Pro" },
            { label: "Secondary", value: "FCP X, DaVinci Resolve" },
            { label: "Plugins", value: "NeatVideo, Red Giant, Sapphire" },
            { label: "Graphics", value: "After Effects Link" },
          ],
        },
        "Storage & Media": {
          icon: "hard-drive",
          description: "Secure, high-speed pipeline",
          items: [
            { label: "Shared Storage", value: "High-speed NAS/SAN (10GbE)" },
            { label: "Local RAID", value: "NVMe SSD Workflow" },
            { label: "Backup", value: "Auto-sync + LTO Archiving" },
            { label: "Workflow", value: "Automated Proxy Creation" },
          ],
        },
        "Audio Monitoring": {
          icon: "speaker",
          description: "Clean stereo reference",
          items: [
            { label: "Monitors", value: "Yamaha HS5 / Genelec Nearfields" },
            { label: "Room", value: "Soundproofed & Treated" },
            { label: "Headphones", value: "Professional Studio Cans" },
            { label: "Channels", value: "Clean L/R Stereo Mix" },
          ],
        },
        "Import Support": {
          icon: "film",
          description: "Universal format compatibility",
          items: [
            { label: "Raw Formats", value: "ARRI, RED, Sony, Canon, BRAW" },
            { label: "Codecs", value: "ProRes, DNxHR, MXF, MP4" },
            { label: "Exchange", value: "XML, AAF, EDL Roundtrip" },
            { label: "Multicam", value: "Supported (Hardware Sync)" },
          ],
        },
      },
      pricing: {
        // Editing Rates
        edit_hr: 2000,
        edit_day: 15000,
        edit_movie: 400000, // Offline + Online

        // DI/Color Rates
        di_hr: 5000,
        di_day: 45000,
        di_movie: 1200000,

        service_outputs: {
          editing: {
            project_backup: 5000, // Offline Edit Timeline
            rough_cut: 2500, // Rough Cut
            fine_cut: 5000, // Fine Cut
            export_web: 2500, // H.264/H.265 Export
            di_handover: 5000, // XML/AAF to DI
            master_ref: 10000, // Master Reference File
            social_promo: 3000, // Social Media Promo
          },
          di: {
            ref_copy: 5000,
            censor_dcp: 15000,
            theatrical_2k: 25000,
            theatrical_4k: 45000,
            ott_master: 20000,
            satellite_mxf: 15000,
            dubbing_master: 10000,
            songs_4k: 5000,
          },
        },
      },
    };
  }

  // Fallback for others
  if (type === "Equipment") {
    return {
      ...base,
      intro:
        "Professional cinema camera package including all standard accessories.",
      specs: {
        hardware: "Camera Body + Cage",
        software: "Latest Firmware",
        storage: "2x Media Cards",
        monitors: "On-board Monitor",
      },
      pricing: {
        shift_8: 65000,
        shift_12: 85000,
        ot_hr: 8000,
        lockout: 120000,
        movie_pkg: 0,
        outputs: { tv: 0, ott: 0, censor: 0 },
      },
    };
  }
  return base;
};

export function ProductDetail({ product, onBack }: ProductDetailProps) {
  const details: PricingData = useMemo(
    () => getDetails(product.type, product.subType),
    [product],
  );
  const { data: productDetails } = useAssetDetails(product?.id);
  const { data: budgetData, isLoading } = useBudgetDetails();
  const { mutate, isPending } = useAddToBudget();

  // View State
  const [viewMode, setViewMode] = useState<"details" | "portfolio">("details");

  // State
  const [serviceType, setServiceType] = useState("dubbing"); // dubbing, sfx, mixing, full_suite
  const [billingMode, setBillingMode] = useState("hourly"); // hourly, daily, bulk, per_min, per_reel, movie_pkg
  const [quantity, setQuantity] = useState(1);
  const [isMultiDay, setIsMultiDay] = useState(false);
  const [timeSlot, setTimeSlot] = useState({ start: "11:00", end: "13:00" });
  const [selectedDays, setSelectedDays] = useState<number[]>([
    0, 1, 2, 3, 4, 5,
  ]);
  const [dateRange, setDateRange] = useState<DateRange | undefined>({
    from: new Date(2025, 11, 11),
    to: addDays(new Date(2025, 11, 11), 3),
  });
  const [outputFormats, setOutputFormats] = useState<string[]>([]);

  // Auto-calculate quantity for hourly (single & multi-day)
  useEffect(() => {
    if (billingMode === "hourly" && timeSlot.start && timeSlot.end) {
      const startH =
        parseInt(timeSlot.start.split(":")[0]) +
        parseInt(timeSlot.start.split(":")[1] || "0") / 60;
      const endH =
        parseInt(timeSlot.end.split(":")[0]) +
        parseInt(timeSlot.end.split(":")[1] || "0") / 60;
      const hoursPerDay = Math.max(0, endH - startH);

      if (isMultiDay && dateRange?.from && dateRange?.to) {
        let count = 0;
        let curr = new Date(dateRange.from);
        while (curr <= dateRange.to) {
          const dayIndex = (curr.getDay() + 6) % 7;
          if (selectedDays.includes(dayIndex)) {
            count++;
          }
          curr = addDays(curr, 1);
        }
        const total = Math.ceil(count * hoursPerDay);
        if (total > 0) setQuantity(total);
      } else {
        // Single Day
        const total = Math.ceil(hoursPerDay);
        if (total > 0) setQuantity(total);
      }
    }
  }, [billingMode, isMultiDay, dateRange, timeSlot, selectedDays]);

  // Gallery State
  const [selectedImage, setSelectedImage] = useState(0);

  // Mock Images for Gallery (using Unsplash results + main product image)
  const galleryImages: string[] = useMemo(
    () =>
      product.images?.length
        ? product.images
        : product.image
          ? [product.image]
          : [],
    [product.image, product.images],
  );

  // Full Suite State
  const [bundleItems, setBundleItems] = useState({
    dubbing: true,
    sfx: true,
    mixing: true,
    songs: true,
    editing: true,
    di: true,
    cgi: true,
    comp: true,
    advanced: true,
  });

  const [fullSuiteMixType, setFullSuiteMixType] = useState<
    "5.1" | "7.1" | "atmos"
  >("atmos");

  const [addOnlineConform, setAddOnlineConform] = useState(false);
  const [applyTDS, setApplyTDS] = useState(false);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [isBudgetPopoverOpen, setIsBudgetPopoverOpen] = useState(false);
  const [isBudgetSuccessOpen, setIsBudgetSuccessOpen] = useState(false);
  const [selectedBudgetList, setSelectedBudgetList] = useState(
    budgetData?.data?.[0],
  );

  const isAudio = product.subType === "Recording";
  const isDI = product.subType === "DI/Color";
  const isPost =
    product.subType === "Editing" ||
    isDI ||
    product.subType === "Post-Production";
  const isVFX = product.subType === "VFX";

  // Rich Detail View for Recording & DI Studios & Editing
  const showRichDetails = isAudio || isPost;

  // Recent Work Images
  const audioWorkImages = [
    "https://images.unsplash.com/photo-1619164816991-22d393238d8f?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpZSUyMHBvc3RlciUyMHJycnxlbnwxfHx8fDE3NjUyNTUzNjV8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    "https://images.unsplash.com/photo-1604161546756-751af8e7912c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3ZWIlMjBzZXJpZXMlMjBwb3N0ZXJ8ZW58MXx8fHwxNzY1MjU1MzY1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    "https://images.unsplash.com/photo-1644855640845-ab57a047320e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtdXNpYyUyMGFsYnVtJTIwY292ZXJ8ZW58MXx8fHwxNzY1MjMzMTk4fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=1000&auto=format&fit=crop",
  ];

  const diWorkImages = [
    "https://images.unsplash.com/photo-1761948245703-cbf27a3e7502?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzY2klMjBmaSUyMG1vdmllJTIwcG9zdGVyfGVufDF8fHx8MTc2NTI1NjM2NXww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    "https://images.unsplash.com/photo-1643677841226-d6427625f118?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxlcGljJTIwbW92aWUlMjBwb3N0ZXJ8ZW58MXx8fHwxNzY1MTg5NTk3fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    "https://images.unsplash.com/photo-1604161546756-751af8e7912c?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHx3ZWIlMjBzZXJpZXMlMjBwb3N0ZXJ8ZW58MXx8fHwxNzY1MjU1MzY1fDA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1080&auto=format&fit=crop",
  ];

  const workImages = isDI ? diWorkImages : audioWorkImages;

  // Calculate Commercials
  const financials = useMemo(() => {
    let baseCost = 0;
    const isBulk = billingMode === "movie_pkg";
    const isFullSuite = serviceType === "full_suite";
    const applyDiscount = isBulk || isFullSuite; // Discount for Bulk or Full Suite

    if (isAudio) {
      if (serviceType === "full_suite") {
        // Bundle Calculation
        if (bundleItems.dubbing)
          baseCost += details.pricing.dubbing_movie_pkg || 0;
        if (bundleItems.sfx) baseCost += details.pricing.sfx_movie || 0;
        if (bundleItems.mixing) {
          if (fullSuiteMixType === "5.1")
            baseCost += details.pricing.mix_51_movie || 0;
          else if (fullSuiteMixType === "7.1")
            baseCost += details.pricing.mix_71_movie || 0;
          else baseCost += details.pricing.mix_atmos_movie || 0;
        }
        if (bundleItems.songs) baseCost += 150000; // Est flat fee for 5 songs
      } else if (serviceType === "dubbing") {
        if (billingMode === "hourly")
          baseCost = (details.pricing.dubbing_hr || 0) * quantity;
        if (billingMode === "daily") {
          let cost = (details.pricing.dubbing_day || 0) * quantity;
          if (quantity >= 30)
            cost *= 0.75; // 25% discount
          else if (quantity >= 15)
            cost *= 0.8; // 20% discount
          else if (quantity >= 10)
            cost *= 0.85; // 15% discount
          else if (quantity >= 7)
            cost *= 0.9; // 10% discount
          else if (quantity >= 3) cost *= 0.95; // 5% discount
          baseCost = cost;
        }
        if (billingMode === "movie_pkg")
          baseCost = (details.pricing.dubbing_bulk_hr || 0) * quantity;
      } else if (serviceType === "sfx") {
        if (billingMode === "per_min")
          baseCost = (details.pricing.sfx_min || 0) * quantity;
        if (billingMode === "per_reel")
          baseCost = (details.pricing.sfx_reel || 0) * quantity;
        if (billingMode === "movie_pkg")
          baseCost = details.pricing.sfx_movie || 0;
      } else if (serviceType === "mixing") {
        if (billingMode === "mix_51")
          baseCost = (details.pricing.mix_51_min || 0) * quantity;
        if (billingMode === "mix_71")
          baseCost = (details.pricing.mix_71_min || 0) * quantity;
        if (billingMode === "mix_atmos")
          baseCost = (details.pricing.mix_atmos_min || 0) * quantity;
        if (billingMode === "movie_pkg")
          baseCost = details.pricing.mix_movie_pkg || 0;
      }
    } else if (isPost) {
      if (serviceType === "full_suite") {
        if (bundleItems.editing) baseCost += details.pricing.edit_movie || 0;
        if (bundleItems.di) baseCost += details.pricing.di_movie || 0;
      } else if (serviceType === "editing") {
        if (billingMode === "hourly")
          baseCost = (details.pricing.edit_hr || 0) * quantity;
        if (billingMode === "daily")
          baseCost = (details.pricing.edit_day || 0) * quantity;
        if (billingMode === "movie_pkg")
          baseCost = details.pricing.edit_movie || 0;
      } else if (serviceType === "di") {
        if (billingMode === "hourly")
          baseCost = (details.pricing.di_hr || 0) * quantity;
        if (billingMode === "daily")
          baseCost = (details.pricing.di_day || 0) * quantity;
        if (billingMode === "movie_pkg")
          baseCost = details.pricing.di_movie || 0;
      }
    } else if (isVFX) {
      if (serviceType === "full_suite") {
        baseCost = details.pricing.vfx_movie_pkg || 0;
      } else if (serviceType === "cgi") {
        if (billingMode === "per_sec")
          baseCost = (details.pricing.cgi_sec_2d || 0) * quantity;
        if (billingMode === "per_sec_3d")
          baseCost = (details.pricing.cgi_sec_3d || 0) * quantity;
        if (billingMode === "per_asset")
          baseCost = (details.pricing.cgi_asset || 0) * quantity;
      } else if (serviceType === "comp") {
        if (billingMode === "per_shot_simple")
          baseCost = (details.pricing.comp_shot_simple || 0) * quantity;
        if (billingMode === "per_shot_complex")
          baseCost = (details.pricing.comp_shot_complex || 0) * quantity;
      } else if (serviceType === "advanced") {
        if (billingMode === "vp_stage_day")
          baseCost = (details.pricing.vp_stage_day || 0) * quantity;
        if (billingMode === "mocap_day")
          baseCost = (details.pricing.mocap_day || 0) * quantity;
        if (billingMode === "sim_shot")
          baseCost = (details.pricing.sim_shot || 0) * quantity;
      }
    } else {
      if (billingMode === "shift_8")
        baseCost = (details.pricing.shift_8 || 0) * quantity;
      if (billingMode === "shift_12")
        baseCost = (details.pricing.shift_12 || 0) * quantity;
      if (billingMode === "lockout")
        baseCost = (details.pricing.lockout || 0) * quantity;
    }

    let labCost = 0;
    const currentOutputs = details.pricing.service_outputs
      ? details.pricing.service_outputs[serviceType]
      : details.pricing.outputs;

    if (currentOutputs) {
      outputFormats.forEach((fmt) => {
        let price = currentOutputs[fmt] || 0;
        // Apply discount if Full Suite or Bulk Package is selected
        if (applyDiscount) {
          // 50% for Full Suite, 30% for Bulk Movie Pkg
          const discountFactor = isFullSuite ? 0.5 : 0.7;
          price = Math.ceil(price * discountFactor);
        }
        labCost += price;
      });
    }

    // Additional Services (e.g. Online Conform)
    let additionalCost = 0;
    if (addOnlineConform) {
      additionalCost += 20000;
    }

    const totalBeforeDiscount = baseCost + labCost + additionalCost;
    const platformFee = Math.ceil(totalBeforeDiscount * 0.03); // 3% Platform Fee
    const subTotal = Math.max(
      0,
      totalBeforeDiscount + platformFee - discountAmount,
    );
    const gst = subTotal * 0.18;
    const grossTotal = subTotal + gst;
    const tds = applyTDS ? subTotal * 0.1 : 0;
    const netPayable = grossTotal - tds;
    const advanceAmount = Math.ceil(netPayable * 0.3);

    return {
      baseCost,
      labCost,
      additionalCost,
      platformFee,
      subTotal,
      gst,
      grossTotal,
      tds,
      netPayable,
      advanceAmount,
      applyDiscount,
      isFullSuite,
      discountAmount,
    };
  }, [
    serviceType,
    billingMode,
    quantity,
    outputFormats,
    applyTDS,
    addOnlineConform,
    details,
    isAudio,
    isPost,
    isVFX,
    bundleItems,
    discountAmount,
    fullSuiteMixType,
  ]);

  // Set default billing mode when service changes
  React.useEffect(() => {
    if (isAudio) {
      setServiceType("dubbing");
      setBillingMode("hourly");
    } else if (isPost) {
      if (product.subType === "Editing") setServiceType("editing");
      else if (product.subType === "DI/Color") setServiceType("di");
      else setServiceType("full_suite");
      setBillingMode("hourly");
    } else if (isVFX) {
      setServiceType("cgi");
      setBillingMode("per_sec");
    } else {
      setBillingMode("shift_8");
    }
  }, [product.subType, isAudio, isPost, isVFX]);

  // Update billing mode when service type specifically changes (user interaction)
  React.useEffect(() => {
    if (isAudio) {
      if (serviceType === "dubbing") setBillingMode("hourly");
      if (serviceType === "sfx") setBillingMode("per_min");
      if (serviceType === "mixing") setBillingMode("mix_atmos");
    } else if (isPost) {
      if (serviceType === "editing") setBillingMode("hourly");
      if (serviceType === "di") setBillingMode("hourly");
    } else if (isVFX) {
      if (serviceType === "cgi") setBillingMode("per_sec");
      if (serviceType === "comp") setBillingMode("per_shot_simple");
      if (serviceType === "advanced") setBillingMode("vp_stage_day");
    }
  }, [serviceType, isAudio, isPost, isVFX]);

  // Icon helper
  const getIcon = (key: string) => {
    if (key === "software" || key === "music")
      return <Music className="h-5 w-5" />;
    if (key === "hardware" || key === "cpu") return <Cpu className="h-5 w-5" />;
    if (key === "storage") return <HardDrive className="h-5 w-5" />;
    if (key === "monitors" || key === "speaker")
      return <Speaker className="h-5 w-5" />;
    if (key === "layout") return <Layout className="h-5 w-5" />;
    if (key === "shield") return <Shield className="h-5 w-5" />;
    if (key === "mic") return <Mic className="h-5 w-5" />;
    return <Info className="h-5 w-5" />;
  };

  if (viewMode === "portfolio") {
    return (
      <StudioPortfolio
        product={product}
        onBack={() => setViewMode("details")}
      />
    );
  }

  console.log(product.location, product, "pp");

  return (
    <div className="min-h-screen bg-[#F2F2F2] p-4 md:p-6 lg:p-8 font-sans">
      {/* Navigation - Top Bar */}
      <div className="max-w-[1600px] mx-auto mb-6 bg-white/90 backdrop-blur-md rounded-2xl p-3 px-5 border border-zinc-200/60 shadow-sm flex justify-between items-center sticky top-4 z-40 transition-all duration-300">
        <div className="flex items-center gap-4 md:gap-6">
          <Button
            variant="ghost"
            className="rounded-full h-10 px-4 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100/80 transition-all font-medium"
            onClick={onBack}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>

          <div className="h-6 w-px bg-zinc-200 hidden md:block"></div>

          <div className="hidden md:flex flex-col">
            <h1 className="font-bold text-zinc-900 leading-none mb-1 tracking-tight text-[24px]">
              {product.title}
            </h1>
            {details.badges ? (
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                  Integrated For:
                </span>
                <div className="flex gap-1.5">
                  {details.badges.slice(0, 4).map((badge: string) => (
                    <Badge
                      key={badge}
                      variant="outline"
                      className="bg-white text-zinc-600 border-zinc-200 font-medium px-2 py-0.5 rounded-md text-[10px] shadow-sm h-5"
                    >
                      {badge}
                    </Badge>
                  ))}
                  {details.badges.length > 4 && (
                    <Badge
                      variant="outline"
                      className="bg-white text-zinc-500 border-zinc-200 font-medium px-1.5 py-0.5 rounded-md text-[10px] shadow-sm h-5"
                    >
                      +{details.badges.length - 4}
                    </Badge>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs font-medium text-zinc-500">
                <span className="flex items-center gap-1 hover:text-zinc-800 transition-colors cursor-pointer">
                  <MapPin className="h-3 w-3" />
                  {product.location || "India"}
                </span>
                <span className="text-zinc-300">•</span>
                <span className="uppercase tracking-wider font-bold text-zinc-400">
                  {product.subType || "Studio"}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="icon"
            variant="ghost"
            className="rounded-full h-10 w-10 text-zinc-400 hover:text-zinc-900 hover:bg-zinc-100 transition-all"
          >
            <Share2 className="h-5 w-5" />
          </Button>
          <Button
            size="icon"
            variant="ghost"
            className="rounded-full h-10 w-10 text-zinc-400 hover:text-rose-500 hover:bg-rose-50 transition-all"
          >
            <Heart className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-6 auto-rows-auto">
        {/* 1. Main Visual & Studio Info Column */}
        <div className="lg:col-span-8 lg:row-span-2 flex flex-col gap-8 font-sans">
          {/* A. Image Gallery (Product Style) */}
          <div className="bg-white rounded-[24px] p-5 border border-zinc-100 shadow-sm flex flex-col gap-4">
            {/* Main Image */}
            <div className="w-full h-[360px] relative rounded-[20px] overflow-hidden bg-zinc-100 shadow-inner">
              <ImageWithFallback
                src={galleryImages[selectedImage]}
                alt={product.title}
                className="w-full h-full object-cover"
              />
              {/* Share/Heart buttons moved to top bar */}
            </div>

            {/* Thumbnails - Bottom Position */}
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-1">
              {galleryImages.map((img, idx) => (
                <div
                  key={idx}
                  onClick={() => setSelectedImage(idx)}
                  className={cn(
                    "w-20 h-20 rounded-xl overflow-hidden cursor-pointer border-2 transition-all shrink-0",
                    selectedImage === idx
                      ? "border-zinc-900 ring-1 ring-zinc-900/10"
                      : "border-transparent hover:border-zinc-200",
                  )}
                >
                  <ImageWithFallback
                    src={img}
                    alt={`View ${idx + 1}`}
                    className="w-full h-full object-cover hover:opacity-90 transition-opacity"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* B. Studio Header Info (Compact Version) & About & Recent Work Grid */}
          <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
            {/* Left Column: Header & About (Span 4) */}
            <div className="md:col-span-4 flex flex-col gap-4">
              {/* Studio Header Card */}
              <div className="bg-white rounded-[24px] p-5 border border-zinc-100 shadow-sm flex flex-col gap-5 max-w-[96%]">
                {/* Top Section: Image & Info */}
                <div className="flex gap-4 items-start">
                  {/* Image */}
                  <div className="w-20 h-20 flex-shrink-0 bg-zinc-100 rounded-2xl overflow-hidden border border-zinc-100 relative shadow-sm">
                    <ImageWithFallback
                      src={
                        (product as any).image ||
                        "https://images.unsplash.com/photo-1535016120720-40c6874c3b1c?auto=format&fit=crop&w=300&q=80"
                      }
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 flex flex-col gap-1 min-w-0 py-0.5">
                    {/* Title Row */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="text-xl font-bold text-zinc-900 tracking-tight leading-tight truncate">
                        {product.title}
                      </h1>
                      <Badge
                        variant="secondary"
                        className="bg-blue-50 text-[rgb(72,128,255)] border border-blue-200 hover:bg-blue-100 gap-1.5 rounded-full px-2.5 py-0 text-[10px] font-bold uppercase tracking-wider h-5 flex-shrink-0 shadow-sm transition-all"
                      >
                        <Check className="h-3 w-3 stroke-[3px]" /> Verified
                      </Badge>
                    </div>

                    {/* Location & Rating Row */}
                    <div className="flex items-center gap-3 text-sm text-zinc-500 flex-wrap">
                      <div className="flex items-center gap-1.5 text-zinc-700 font-medium">
                        <MapPin className="h-4 w-4 text-zinc-400 shrink-0" />
                        <span className="truncate">
                          {productDetails?.details?.city?.name}
                        </span>
                      </div>

                      <div className="h-4 w-[1px] bg-zinc-200 shrink-0"></div>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1 bg-white px-2.5 py-0.5 rounded-full text-zinc-900 font-bold border border-zinc-200 text-xs h-6 shadow-sm transition-transform hover:scale-105 cursor-default">
                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                          {product.rating}
                        </div>
                        <span className="text-zinc-500 text-xs font-medium underline decoration-dotted decoration-zinc-300 underline-offset-4 hover:text-zinc-900 cursor-pointer transition-colors">
                          128 reviews
                        </span>
                      </div>
                    </div>

                    {/* Est Row */}
                    <div className="flex items-center gap-2 text-xs text-zinc-500 font-medium">
                      <span>Est. 2015</span>
                      <span className="text-zinc-400">•</span>
                      <span>Response time: &lt; 2 hours</span>
                    </div>
                  </div>
                </div>

                {/* Buttons */}
                <div className="flex gap-3 w-full -mt-2">
                  <Button className="flex-1 h-9 bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-200 rounded-xl font-bold text-sm shadow-sm transition-all hover:border-zinc-300 hover:shadow-md">
                    <MessageCircle className="mr-2 h-4 w-4 text-zinc-500" />{" "}
                    Chat with Studio
                  </Button>
                  <Button
                    className="flex-1 h-9 bg-white hover:bg-zinc-50 text-zinc-900 border border-zinc-200 rounded-xl font-bold text-sm shadow-sm transition-all hover:border-zinc-300 hover:shadow-md"
                    onClick={() => setViewMode("portfolio")}
                  >
                    View Portfolio
                  </Button>
                </div>
              </div>

              {/* About This Space Card */}
              <div className="bg-white rounded-[24px] p-6 border border-zinc-200 shadow-sm flex flex-col gap-3 h-full">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                    <Info className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-[16px] font-bold text-zinc-900">
                      About this space
                    </h3>
                    <p className="text-[12px] text-[rgb(159,159,169)] font-medium">
                      Studio specifications & amenities
                    </p>
                  </div>
                </div>
                <p className="text-zinc-600 leading-5 text-sm font-normal">
                  {productDetails?.details?.description}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  {(
                    details.features || [
                      { label: "24/7 Access" },
                      { label: "WiFi" },
                      { label: "CCTV" },
                      { label: "Biometric" },
                      { label: "2' 4' wheeler parking" },
                      { label: "Pantry" },
                      { label: "Power BackUp" },
                      { label: "Private Lounge" },
                    ]
                  ).map((feature: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-zinc-50 text-zinc-700 text-xs font-medium hover:bg-zinc-100 transition-colors border border-zinc-100/50"
                    >
                      <Check className="h-3 w-3 text-green-500" />{" "}
                      {feature.label || feature}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Recent Work (Span 3) */}
            <div className="md:col-span-3">
              <div className="bg-white rounded-[24px] p-6 border border-zinc-100 shadow-sm h-full flex flex-col gap-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100 text-blue-600 shrink-0">
                      <Film className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                      <h3 className="text-[16px] font-bold text-zinc-900 leading-tight">
                        Filmography
                      </h3>
                      <p className="text-[12px] text-[rgb(159,159,169)] font-medium">
                        Recent feature films & credits
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="link"
                    className="text-sm font-bold text-[#4880FF] hover:text-[#4880FF]/80 h-auto p-0 no-underline mt-1"
                    onClick={() => setViewMode("portfolio")}
                  >
                    View All
                  </Button>
                </div>
                <div className="flex flex-col gap-5">
                  {details.recentWork &&
                    details.recentWork
                      .slice(0, 3)
                      .map((work: any, i: number) => (
                        <div
                          key={i}
                          className="flex h-24 items-stretch group cursor-pointer rounded-2xl border border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-md transition-all overflow-hidden"
                        >
                          {/* Poster */}
                          <div className="w-20 shrink-0 bg-zinc-100 relative">
                            <ImageWithFallback
                              src={workImages[i % 4]}
                              alt={work.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                            />
                          </div>

                          {/* Info */}
                          <div className="flex-1 flex flex-col justify-center px-4 py-2 gap-1.5">
                            <h4 className="font-bold text-[16px] text-zinc-900 leading-tight line-clamp-1">
                              {work.title}
                            </h4>
                            <div className="flex flex-wrap items-center gap-2">
                              <Badge
                                variant="secondary"
                                className="bg-zinc-50 text-zinc-600 text-[12px] hover:bg-zinc-100 border border-zinc-200 px-2 py-0 h-5 font-medium rounded-md shadow-none"
                              >
                                {work.type}
                              </Badge>
                              <span className="text-[12px] text-zinc-400 font-medium">
                                {i === 0
                                  ? "June 2024"
                                  : i === 1
                                    ? "July 2024"
                                    : "Sept 2023"}
                              </span>
                            </div>
                            <p className="text-[12px] text-zinc-500 font-medium line-clamp-1">
                              {i === 0
                                ? "Vyjayanthi Movies"
                                : i === 1
                                  ? "Excel Entertainment"
                                  : "Red Chillies Ent."}
                            </p>
                          </div>
                        </div>
                      ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Simplified Booking Widget */}
        <div className="lg:col-span-4 lg:row-span-3">
          <div className="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm sticky top-6">
            <div className="mb-6 pb-4 border-b border-zinc-200">
              <div className="flex justify-between items-center mb-2">
                <div className="hidden">
                  <Calculator className="h-5 w-5 text-zinc-900" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-zinc-900 tracking-tight text-[20px]">
                    Commercial Quote
                  </h2>
                  <span className="hidden"></span>
                </div>
              </div>
              <div className="flex items-center gap-2 text-zinc-500">
                <Calculator className="h-4 w-4 text-zinc-400" />
                <span className="text-sm font-medium text-zinc-500">
                  Customize your{" "}
                  {isAudio || isPost || isVFX ? "service" : "rental"}{" "}
                  configuration
                </span>
              </div>
            </div>

            <div className="space-y-6">
              {/* A. Service Selector (Upfront) */}
              {isAudio ? (
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-zinc-900 uppercase tracking-widest">
                    Select Service
                  </Label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: "dubbing", label: "Voice & Dialogue", icon: Mic },
                      { id: "sfx", label: "Sound Design", icon: Volume2 },
                      { id: "mixing", label: "Mix Rooms", icon: Speaker },
                      { id: "full_suite", label: "Full Suite", icon: Layers },
                    ].map((s) => (
                      <div
                        key={s.id}
                        onClick={() => setServiceType(s.id)}
                        className={cn(
                          "flex flex-col items-center justify-center gap-2 p-2 rounded-xl border-2 cursor-pointer transition-all hover:bg-zinc-50",
                          serviceType === s.id
                            ? "border-black bg-zinc-50 text-black"
                            : "border-transparent bg-zinc-100 text-zinc-500 hover:border-zinc-200",
                        )}
                      >
                        <s.icon
                          className={cn(
                            "h-4 w-4",
                            serviceType === s.id
                              ? "text-black"
                              : "text-zinc-400",
                          )}
                        />
                        <span className="font-bold uppercase text-center leading-tight text-[10px]">
                          {s.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : isPost ? (
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-zinc-900 uppercase tracking-widest">
                    Select Post-Prod Service
                  </Label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: "editing", label: "Offline", icon: Monitor },
                      { id: "di", label: "DI & Colour Grading", icon: Tv },
                      { id: "full_suite", label: "Full Suite", icon: Layers },
                    ].map((s) => (
                      <div
                        key={s.id}
                        onClick={() => setServiceType(s.id)}
                        className={cn(
                          "flex flex-col items-center justify-center gap-2 p-2 rounded-xl border-2 cursor-pointer transition-all hover:bg-zinc-50",
                          serviceType === s.id
                            ? "border-black bg-zinc-50 text-black"
                            : "border-transparent bg-zinc-100 text-zinc-500 hover:border-zinc-200",
                        )}
                      >
                        <s.icon
                          className={cn(
                            "h-4 w-4",
                            serviceType === s.id
                              ? "text-black"
                              : "text-zinc-400",
                          )}
                        />
                        <span className="text-[9px] font-bold uppercase text-center leading-tight">
                          {s.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : isVFX ? (
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-zinc-900 uppercase tracking-widest">
                    Select VFX Service
                  </Label>
                  <div className="grid grid-cols-4 gap-2">
                    {[
                      { id: "cgi", label: "CGI & Animation", icon: Cpu },
                      {
                        id: "comp",
                        label: "Compositing & Post-VFX",
                        icon: Layers,
                      },
                      { id: "advanced", label: "Advance VFX", icon: Camera },
                      { id: "full_suite", label: "Full Pipeline", icon: Film },
                    ].map((s) => (
                      <div
                        key={s.id}
                        onClick={() => setServiceType(s.id)}
                        className={cn(
                          "flex flex-col items-center justify-center gap-2 p-2 rounded-xl border-2 cursor-pointer transition-all hover:bg-zinc-50",
                          serviceType === s.id
                            ? "border-black bg-zinc-50 text-black"
                            : "border-transparent bg-zinc-100 text-zinc-500 hover:border-zinc-200",
                        )}
                      >
                        <s.icon
                          className={cn(
                            "h-4 w-4",
                            serviceType === s.id
                              ? "text-black"
                              : "text-zinc-400",
                          )}
                        />
                        <span className="text-[9px] font-bold uppercase text-center leading-tight">
                          {s.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                // Simple Info for Non-Audio
                <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100 text-center">
                  <span className="text-sm font-medium text-zinc-600">
                    Standard Shift Booking
                  </span>
                </div>
              )}

              {/* B. Rate Options (Upfront Tiles) */}
              <div className="space-y-2">
                <Label className="text-xs font-bold text-zinc-900 uppercase tracking-widest">
                  {serviceType === "full_suite"
                    ? "Configure Package"
                    : "Select Rate Plan"}
                </Label>
                <div className="grid grid-cols-1 gap-2">
                  {/* Full Suite Logic */}
                  {isAudio && serviceType === "full_suite" && (
                    <div className="space-y-2">
                      <BundleOption
                        label="Dubbing Suite"
                        sub="Complete Package (200 Hrs / 25 Days)"
                        price={details.pricing.dubbing_movie_pkg}
                        checked={bundleItems.dubbing}
                        onCheckedChange={(c: boolean) =>
                          setBundleItems((prev) => ({ ...prev, dubbing: c }))
                        }
                      />
                      <BundleOption
                        label="Song Recording"
                        sub="Album Package (5 Songs)"
                        price={150000}
                        checked={bundleItems.songs}
                        onCheckedChange={(c: boolean) =>
                          setBundleItems((prev) => ({ ...prev, songs: c }))
                        }
                      />
                      <BundleOption
                        label="Sound Design (SFX)"
                        sub="Feature Length (Up to 150 mins)"
                        price={details.pricing.sfx_movie}
                        checked={bundleItems.sfx}
                        onCheckedChange={(c: boolean) =>
                          setBundleItems((prev) => ({ ...prev, sfx: c }))
                        }
                      />
                      <BundleOption
                        label="Mixing & Mastering"
                        sub={
                          (fullSuiteMixType === "5.1"
                            ? "5.1 Surround"
                            : fullSuiteMixType === "7.1"
                              ? "7.1 Surround"
                              : "Dolby Atmos") + " (Up to 150 mins)"
                        }
                        price={
                          fullSuiteMixType === "5.1"
                            ? details.pricing.mix_51_movie
                            : fullSuiteMixType === "7.1"
                              ? details.pricing.mix_71_movie
                              : details.pricing.mix_atmos_movie
                        }
                        checked={bundleItems.mixing}
                        onCheckedChange={(c: boolean) =>
                          setBundleItems((prev) => ({ ...prev, mixing: c }))
                        }
                      />
                      {bundleItems.mixing && (
                        <div className="pl-9 flex gap-2 mt-1 mb-2">
                          {[
                            { id: "5.1", label: "5.1 Surround" },
                            { id: "7.1", label: "7.1 Surround" },
                            { id: "atmos", label: "Dolby Atmos" },
                          ].map((type) => (
                            <button
                              key={type.id}
                              onClick={() =>
                                setFullSuiteMixType(type.id as any)
                              }
                              className={cn(
                                "px-2.5 py-1 rounded-md text-[11px] font-bold border transition-all uppercase whitespace-nowrap",
                                fullSuiteMixType === type.id
                                  ? "bg-[#4880FF] text-white border-[#4880FF] shadow-sm"
                                  : "bg-white text-zinc-400 border-zinc-200 hover:border-zinc-300 hover:text-zinc-600",
                              )}
                            >
                              {type.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {isAudio && serviceType === "dubbing" /* DUBBING_BLOCK */ && (
                    <>
                      <RateOption
                        id="hourly"
                        label="Hourly Rate"
                        price={details.pricing.dubbing_hr}
                        unit="/ hr"
                        selected={billingMode}
                        onSelect={setBillingMode}
                        showInput={true}
                        quantity={quantity}
                        setQuantity={setQuantity}
                        inputLabel="Hours"
                      />
                      {billingMode === "hourly" && (
                        <div className="ml-1 pl-4 border-l-2 border-zinc-100 my-2 space-y-2">
                          <div className="flex items-center justify-between">
                            <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                              Requested Slot
                            </Label>
                            <div className="flex items-center gap-2">
                              <Label
                                onClick={() => setIsMultiDay(false)}
                                className={cn(
                                  "text-[10px] font-medium cursor-pointer transition-colors",
                                  !isMultiDay
                                    ? "text-zinc-900"
                                    : "text-zinc-400",
                                )}
                              >
                                Single Day
                              </Label>
                              <Switch
                                id="multi-day-dub"
                                checked={isMultiDay}
                                onCheckedChange={setIsMultiDay}
                                className="scale-75 origin-center"
                              />
                              <Label
                                htmlFor="multi-day-dub"
                                data-dub="true"
                                className={cn(
                                  "text-[10px] font-medium cursor-pointer transition-colors",
                                  isMultiDay
                                    ? "text-zinc-900"
                                    : "text-zinc-400",
                                )}
                              >
                                Multi Day
                              </Label>
                            </div>
                          </div>

                          {isMultiDay ? (
                            <div className="space-y-2">
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <Label className="text-[10px] text-zinc-400 mb-1 block">
                                    From
                                  </Label>
                                  <div className="relative">
                                    <CalendarDays className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                                    <Input
                                      type="date"
                                      className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                                      value={
                                        dateRange?.from
                                          ? format(dateRange.from, "yyyy-MM-dd")
                                          : ""
                                      }
                                      onChange={(e) =>
                                        setDateRange((prev) => ({
                                          ...prev,
                                          from: e.target.value
                                            ? new Date(e.target.value)
                                            : undefined,
                                        }))
                                      }
                                    />
                                  </div>
                                </div>
                                <div>
                                  <Label className="text-[10px] text-zinc-400 mb-1 block">
                                    To
                                  </Label>
                                  <div className="relative">
                                    <CalendarDays className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                                    <Input
                                      type="date"
                                      className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                                      value={
                                        dateRange?.to
                                          ? format(dateRange.to, "yyyy-MM-dd")
                                          : ""
                                      }
                                      onChange={(e) =>
                                        setDateRange((prev) => ({
                                          ...prev,
                                          from: prev?.from ?? undefined,
                                          to: e.target.value
                                            ? new Date(e.target.value)
                                            : undefined,
                                        }))
                                      }
                                    />
                                  </div>
                                </div>
                              </div>
                              <div className="flex gap-1 justify-between">
                                {[
                                  "Mon",
                                  "Tue",
                                  "Wed",
                                  "Thu",
                                  "Fri",
                                  "Sat",
                                  "Sun",
                                ].map((d, i) => {
                                  const isSelected = selectedDays.includes(i);
                                  return (
                                    <div
                                      key={i}
                                      onClick={() => {
                                        if (isSelected)
                                          setSelectedDays(
                                            selectedDays.filter((d) => d !== i),
                                          );
                                        else
                                          setSelectedDays([...selectedDays, i]);
                                      }}
                                      className={cn(
                                        "h-6 w-8 rounded flex items-center justify-center text-[10px] font-bold border cursor-pointer transition-all",
                                        isSelected
                                          ? "bg-blue-50 text-blue-600 border-blue-100"
                                          : "bg-white text-zinc-300 border-zinc-100 hover:border-zinc-300",
                                      )}
                                    >
                                      {d}
                                    </div>
                                  );
                                })}
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                                    Start
                                  </Label>
                                  <div className="relative">
                                    <Clock className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                                    <Input
                                      type="time"
                                      className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                                      value={timeSlot.start}
                                      onChange={(e) =>
                                        setTimeSlot((prev) => ({
                                          ...prev,
                                          start: e.target.value,
                                        }))
                                      }
                                    />
                                  </div>
                                </div>
                                <div>
                                  <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                                    End
                                  </Label>
                                  <div className="relative">
                                    <Clock className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                                    <Input
                                      type="time"
                                      className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                                      value={timeSlot.end}
                                      onChange={(e) =>
                                        setTimeSlot((prev) => ({
                                          ...prev,
                                          end: e.target.value,
                                        }))
                                      }
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 gap-2">
                              <div className="col-span-2">
                                <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                                  Date
                                </Label>
                                <div className="relative">
                                  <CalendarDays className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                                  <Input
                                    type="date"
                                    className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                                    value={
                                      dateRange?.from
                                        ? format(dateRange.from, "yyyy-MM-dd")
                                        : ""
                                    }
                                    onChange={(e) => {
                                      const d = e.target.value
                                        ? new Date(e.target.value)
                                        : undefined;
                                      setDateRange({ from: d, to: d });
                                    }}
                                  />
                                </div>
                              </div>
                              <div>
                                <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                                  Start Time
                                </Label>
                                <div className="relative">
                                  <Clock className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                                  <Input
                                    type="time"
                                    className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                                    value={timeSlot.start}
                                    onChange={(e) =>
                                      setTimeSlot((prev) => ({
                                        ...prev,
                                        start: e.target.value,
                                      }))
                                    }
                                  />
                                </div>
                              </div>
                              <div>
                                <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                                  End Time
                                </Label>
                                <div className="relative">
                                  <Clock className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                                  <Input
                                    type="time"
                                    className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                                    value={timeSlot.end}
                                    onChange={(e) =>
                                      setTimeSlot((prev) => ({
                                        ...prev,
                                        end: e.target.value,
                                      }))
                                    }
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                      <RateOption
                        id="daily"
                        label="Day Shift (8 Hrs)"
                        price={details.pricing.dubbing_day}
                        unit="/ day"
                        selected={billingMode}
                        onSelect={setBillingMode}
                        showInput={true}
                        quantity={quantity}
                        setQuantity={setQuantity}
                        inputLabel="Days"
                      />
                      <RateOption
                        id="movie_pkg"
                        label="Bulk Hours (Movie Pkg)"
                        price={details.pricing.dubbing_bulk_hr}
                        unit="/ hr (bulk)"
                        selected={billingMode}
                        onSelect={setBillingMode}
                        showInput={true}
                        quantity={quantity}
                        setQuantity={setQuantity}
                        inputLabel="Bulk Hours"
                      />
                      {billingMode === "daily" && (
                        <div className="mt-3 bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-2">
                            Duration Discounts
                          </span>
                          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                            {[
                              { label: "3+ Days", value: "5%" },
                              { label: "7+ Days", value: "10%" },
                              { label: "10+ Days", value: "15%" },
                              { label: "15+ Days", value: "20%" },
                              { label: "30+ Days", value: "25%" },
                            ].map((tier) => (
                              <div
                                key={tier.label}
                                className="flex-shrink-0 bg-white border border-zinc-200 rounded-lg p-2 min-w-[70px] flex flex-col items-center justify-center text-center"
                              >
                                <span className="text-sm font-bold text-zinc-900">
                                  {tier.value}
                                </span>
                                <span className="text-zinc-500 font-medium uppercase text-[10px]">
                                  {tier.label}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </>
                  )}

                  {isAudio && serviceType === "sfx" && (
                    <>
                      <RateOption
                        id="per_min"
                        label="Per Minute"
                        price={details.pricing.sfx_min}
                        unit="/ min"
                        selected={billingMode}
                        onSelect={setBillingMode}
                        showInput={true}
                        quantity={quantity}
                        setQuantity={setQuantity}
                        inputLabel="Minutes"
                      />
                      <RateOption
                        id="per_reel"
                        label="Per Reel (~20 min)"
                        price={details.pricing.sfx_reel}
                        unit="/ reel"
                        selected={billingMode}
                        onSelect={setBillingMode}
                        showInput={true}
                        quantity={quantity}
                        setQuantity={setQuantity}
                        inputLabel="Reels"
                      />
                      {billingMode === "per_reel" && (
                        <div className="mt-3 bg-zinc-50 p-3 rounded-xl border border-zinc-100">
                          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block mb-2">
                            Duration Discounts
                          </span>
                          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
                            {[
                              { label: "3+ Reels", value: "5%" },
                              { label: "5+ Reels", value: "10%" },
                              { label: "7+ Reels", value: "15%" },
                              { label: "10+ Reels", value: "20%" },
                            ].map((tier) => (
                              <div
                                key={tier.label}
                                className="flex-shrink-0 bg-white border border-zinc-200 rounded-lg p-2 min-w-[70px] flex flex-col items-center justify-center text-center"
                              >
                                <span className="text-sm font-bold text-zinc-900">
                                  {tier.value}
                                </span>
                                <span className="text-[9px] text-zinc-500 font-medium uppercase">
                                  {tier.label}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      <RateOption
                        id="movie_pkg"
                        label="Full Movie Cap"
                        price={details.pricing.sfx_movie}
                        unit="fixed"
                        selected={billingMode}
                        onSelect={setBillingMode}
                        showInput={false}
                      />
                    </>
                  )}

                  {isAudio && serviceType === "mixing" && (
                    <Accordion
                      type="single"
                      collapsible
                      defaultValue={
                        !billingMode || billingMode.includes("mix_51")
                          ? "mix_51"
                          : billingMode.includes("mix_71")
                            ? "mix_71"
                            : "mix_atmos"
                      }
                      className="space-y-3"
                    >
                      {/* 5.1 Surround Section */}
                      <AccordionItem
                        value="mix_51"
                        className="group rounded-xl border border-zinc-200 bg-white overflow-hidden data-[state=open]:border-zinc-300 data-[state=open]:shadow-sm"
                      >
                        <AccordionTrigger className="px-4 py-3 hover:bg-zinc-50 hover:no-underline">
                          <div className="flex items-center gap-2">
                            <Label className="text-sm font-black text-zinc-800 uppercase tracking-wide cursor-pointer pointer-events-none">
                              5.1 Surround
                            </Label>
                            {billingMode?.includes("mix_51") && (
                              <Badge
                                variant="secondary"
                                className="h-5 text-[10px] px-1.5 bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200"
                              >
                                Active
                              </Badge>
                            )}
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-3 pb-3 pt-1 bg-zinc-50/50 border-t border-zinc-100">
                          <div className="space-y-1">
                            <RateOption
                              id="mix_51_min"
                              label="Per Minute"
                              price={details.pricing.mix_51_min}
                              unit="/ min"
                              selected={billingMode}
                              onSelect={setBillingMode}
                              showInput={true}
                              quantity={quantity}
                              setQuantity={setQuantity}
                              inputLabel="Minutes"
                            />
                            <RateOption
                              id="mix_51_reel"
                              label="Per Reel (<20min)"
                              price={details.pricing.mix_51_reel}
                              unit="/ reel"
                              selected={billingMode}
                              onSelect={setBillingMode}
                              showInput={true}
                              quantity={quantity}
                              setQuantity={setQuantity}
                              inputLabel="Reels"
                            />
                            <RateOption
                              id="mix_51_movie"
                              label="Full Movie Pkg"
                              price={details.pricing.mix_51_movie}
                              unit="fixed"
                              selected={billingMode}
                              onSelect={setBillingMode}
                              showInput={false}
                            />
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      {/* 7.1 Surround Section */}
                      <AccordionItem
                        value="mix_71"
                        className="group rounded-xl border border-zinc-200 bg-white overflow-hidden data-[state=open]:border-zinc-300 data-[state=open]:shadow-sm"
                      >
                        <AccordionTrigger className="px-4 py-3 hover:bg-zinc-50 hover:no-underline">
                          <div className="flex items-center gap-2">
                            <Label className="text-sm font-black text-zinc-800 uppercase tracking-wide cursor-pointer pointer-events-none">
                              7.1 Surround
                            </Label>
                            {billingMode?.includes("mix_71") && (
                              <Badge
                                variant="secondary"
                                className="h-5 text-[10px] px-1.5 bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200"
                              >
                                Active
                              </Badge>
                            )}
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-3 pb-3 pt-1 bg-zinc-50/50 border-t border-zinc-100">
                          <div className="space-y-1">
                            <RateOption
                              id="mix_71_min"
                              label="Per Minute"
                              price={details.pricing.mix_71_min}
                              unit="/ min"
                              selected={billingMode}
                              onSelect={setBillingMode}
                              showInput={true}
                              quantity={quantity}
                              setQuantity={setQuantity}
                              inputLabel="Minutes"
                            />
                            <RateOption
                              id="mix_71_reel"
                              label="Per Reel (<20min)"
                              price={details.pricing.mix_71_reel}
                              unit="/ reel"
                              selected={billingMode}
                              onSelect={setBillingMode}
                              showInput={true}
                              quantity={quantity}
                              setQuantity={setQuantity}
                              inputLabel="Reels"
                            />
                            <RateOption
                              id="mix_71_movie"
                              label="Full Movie Pkg"
                              price={details.pricing.mix_71_movie}
                              unit="fixed"
                              selected={billingMode}
                              onSelect={setBillingMode}
                              showInput={false}
                            />
                          </div>
                        </AccordionContent>
                      </AccordionItem>

                      {/* Dolby Atmos Section */}
                      <AccordionItem
                        value="mix_atmos"
                        className="group rounded-xl border border-zinc-200 bg-white overflow-hidden data-[state=open]:border-zinc-300 data-[state=open]:shadow-sm"
                      >
                        <AccordionTrigger className="px-4 py-3 hover:bg-zinc-50 hover:no-underline">
                          <div className="flex items-center gap-2">
                            <Label className="text-sm font-black text-zinc-800 uppercase tracking-wide cursor-pointer pointer-events-none">
                              Dolby Atmos
                            </Label>
                            {billingMode?.includes("mix_atmos") && (
                              <Badge
                                variant="secondary"
                                className="h-5 text-[10px] px-1.5 bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-emerald-200"
                              >
                                Active
                              </Badge>
                            )}
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-3 pb-3 pt-1 bg-zinc-50/50 border-t border-zinc-100">
                          <div className="space-y-1">
                            <RateOption
                              id="mix_atmos_min"
                              label="Per Minute"
                              price={details.pricing.mix_atmos_min}
                              unit="/ min"
                              selected={billingMode}
                              onSelect={setBillingMode}
                              showInput={true}
                              quantity={quantity}
                              setQuantity={setQuantity}
                              inputLabel="Minutes"
                            />
                            <RateOption
                              id="mix_atmos_reel"
                              label="Per Reel (<20min)"
                              price={details.pricing.mix_atmos_reel}
                              unit="/ reel"
                              selected={billingMode}
                              onSelect={setBillingMode}
                              showInput={true}
                              quantity={quantity}
                              setQuantity={setQuantity}
                              inputLabel="Reels"
                            />
                            <RateOption
                              id="mix_atmos_movie"
                              label="Full Movie Pkg"
                              price={details.pricing.mix_atmos_movie}
                              unit="fixed"
                              selected={billingMode}
                              onSelect={setBillingMode}
                              showInput={false}
                            />
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  )}

                  {/* Post Production Logic */}
                  {isPost && serviceType === "full_suite" && (
                    <div className="space-y-2">
                      <BundleOption
                        label="Offline Editing"
                        sub="Full Feature Edit (480 Hrs / 60 Days)"
                        price={details.pricing.edit_movie}
                        checked={bundleItems.editing}
                        onCheckedChange={(c: boolean) =>
                          setBundleItems((prev) => ({ ...prev, editing: c }))
                        }
                      />
                      <BundleOption
                        label="DI & Color Grading"
                        sub="Theatrical Grade (200 Hrs / 25 Days)"
                        price={details.pricing.di_movie}
                        checked={bundleItems.di}
                        onCheckedChange={(c: boolean) =>
                          setBundleItems((prev) => ({ ...prev, di: c }))
                        }
                      />
                    </div>
                  )}

                  {isPost && serviceType === "editing" && (
                    <>
                      <RateOption
                        id="hourly"
                        label="Hourly Rate"
                        price={details.pricing.edit_hr}
                        unit="/ hr"
                        selected={billingMode}
                        onSelect={setBillingMode}
                        showInput={true}
                        quantity={quantity}
                        setQuantity={setQuantity}
                        inputLabel="Hours"
                      />
                      {billingMode === "hourly" && (
                        <div className="ml-1 pl-4 border-l-2 border-zinc-100 my-2 space-y-2">
                          <div className="flex items-center justify-between">
                            <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                              Requested Slot
                            </Label>
                            <div className="flex items-center gap-2">
                              <Label
                                htmlFor="multi-day-edit"
                                className="text-[10px] text-zinc-400 font-medium cursor-pointer"
                              >
                                Multi-day
                              </Label>
                              <Switch
                                id="multi-day-edit"
                                checked={isMultiDay}
                                onCheckedChange={setIsMultiDay}
                                className="scale-75 origin-right"
                              />
                            </div>
                          </div>

                          {isMultiDay ? (
                            <div className="space-y-2">
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <Label className="text-[10px] text-zinc-400 mb-1 block">
                                    From
                                  </Label>
                                  <div className="relative">
                                    <CalendarDays className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                                    <Input
                                      type="date"
                                      className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                                      value={
                                        dateRange?.from
                                          ? format(dateRange.from, "yyyy-MM-dd")
                                          : ""
                                      }
                                      onChange={(e) =>
                                        setDateRange((prev) => ({
                                          ...prev,
                                          from: e.target.value
                                            ? new Date(e.target.value)
                                            : undefined,
                                        }))
                                      }
                                    />
                                  </div>
                                </div>
                                <div>
                                  <Label className="text-[10px] text-zinc-400 mb-1 block">
                                    To
                                  </Label>
                                  <div className="relative">
                                    <CalendarDays className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                                    <Input
                                      type="date"
                                      className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                                      value={
                                        dateRange?.to
                                          ? format(dateRange.to, "yyyy-MM-dd")
                                          : ""
                                      }
                                      onChange={(e) =>
                                        setDateRange((prev) => ({
                                          ...prev,
                                          from: prev?.from ?? undefined,
                                          to: e.target.value
                                            ? new Date(e.target.value)
                                            : undefined,
                                        }))
                                      }
                                    />
                                  </div>
                                </div>
                              </div>
                              <div className="flex gap-1 justify-between">
                                {["M", "T", "W", "T", "F", "S", "S"].map(
                                  (d, i) => {
                                    const isSelected = selectedDays.includes(i);
                                    return (
                                      <div
                                        key={i}
                                        onClick={() => {
                                          if (isSelected)
                                            setSelectedDays(
                                              selectedDays.filter(
                                                (d) => d !== i,
                                              ),
                                            );
                                          else
                                            setSelectedDays([
                                              ...selectedDays,
                                              i,
                                            ]);
                                        }}
                                        className={cn(
                                          "h-6 w-6 rounded flex items-center justify-center text-[10px] font-bold border cursor-pointer transition-all",
                                          isSelected
                                            ? "bg-blue-50 text-blue-600 border-blue-100"
                                            : "bg-white text-zinc-300 border-zinc-100 hover:border-zinc-300",
                                        )}
                                      >
                                        {d}
                                      </div>
                                    );
                                  },
                                )}
                              </div>
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                                    Start
                                  </Label>
                                  <div className="relative">
                                    <Clock className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                                    <Input
                                      type="time"
                                      className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                                      value={timeSlot.start}
                                      onChange={(e) =>
                                        setTimeSlot((prev) => ({
                                          ...prev,
                                          start: e.target.value,
                                        }))
                                      }
                                    />
                                  </div>
                                </div>
                                <div>
                                  <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                                    End
                                  </Label>
                                  <div className="relative">
                                    <Clock className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                                    <Input
                                      type="time"
                                      className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                                      value={timeSlot.end}
                                      onChange={(e) =>
                                        setTimeSlot((prev) => ({
                                          ...prev,
                                          end: e.target.value,
                                        }))
                                      }
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div className="grid grid-cols-2 gap-2">
                              <div className="col-span-2">
                                <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                                  Date
                                </Label>
                                <div className="relative">
                                  <CalendarDays className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                                  <Input
                                    type="date"
                                    className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                                    value={
                                      dateRange?.from
                                        ? format(dateRange.from, "yyyy-MM-dd")
                                        : ""
                                    }
                                    onChange={(e) => {
                                      const d = e.target.value
                                        ? new Date(e.target.value)
                                        : undefined;
                                      setDateRange({ from: d, to: d });
                                    }}
                                  />
                                </div>
                              </div>
                              <div>
                                <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                                  Start Time
                                </Label>
                                <div className="relative">
                                  <Clock className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                                  <Input
                                    type="time"
                                    className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                                    value={timeSlot.start}
                                    onChange={(e) =>
                                      setTimeSlot((prev) => ({
                                        ...prev,
                                        start: e.target.value,
                                      }))
                                    }
                                  />
                                </div>
                              </div>
                              <div>
                                <Label className="text-[10px] text-zinc-500 font-bold uppercase">
                                  End Time
                                </Label>
                                <div className="relative">
                                  <Clock className="absolute left-2 top-2 h-3.5 w-3.5 text-zinc-400" />
                                  <Input
                                    type="time"
                                    className="pl-7 h-8 text-xs bg-zinc-50 border-zinc-200"
                                    value={timeSlot.end}
                                    onChange={(e) =>
                                      setTimeSlot((prev) => ({
                                        ...prev,
                                        end: e.target.value,
                                      }))
                                    }
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                      <RateOption
                        id="daily"
                        label="Day Shift"
                        price={details.pricing.edit_day}
                        unit="/ day"
                        selected={billingMode}
                        onSelect={setBillingMode}
                        showInput={true}
                        quantity={quantity}
                        setQuantity={setQuantity}
                        inputLabel="Days"
                      />
                      <RateOption
                        id="movie_pkg"
                        label="Movie Package"
                        price={details.pricing.edit_movie}
                        unit="fixed"
                        selected={billingMode}
                        onSelect={setBillingMode}
                        showInput={false}
                      />
                    </>
                  )}

                  {isPost && serviceType === "di" && (
                    <>
                      <RateOption
                        id="di_min"
                        label="Per Minute"
                        price={details.pricing.di_min}
                        unit="/ min"
                        selected={billingMode}
                        onSelect={setBillingMode}
                        showInput={true}
                        quantity={quantity}
                        setQuantity={setQuantity}
                        inputLabel="Minutes"
                      />
                      <RateOption
                        id="di_reel"
                        label="Per Reel (<20min)"
                        price={details.pricing.di_reel}
                        unit="/ reel"
                        selected={billingMode}
                        onSelect={setBillingMode}
                        showInput={true}
                        quantity={quantity}
                        setQuantity={setQuantity}
                        inputLabel="Reels"
                      />
                      <RateOption
                        id="di_movie"
                        label="Full Movie Pkg"
                        price={details.pricing.di_movie}
                        unit="fixed"
                        selected={billingMode}
                        onSelect={setBillingMode}
                        showInput={false}
                      />
                    </>
                  )}
                </div>
              </div>

              {/* Special Add-ons for DI Studio */}
              {isDI && (
                <div className="space-y-4 mb-4">
                  <div className="flex justify-between items-center px-1">
                    <Label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
                      Additional Services
                    </Label>
                  </div>
                  <div
                    onClick={() => setAddOnlineConform(!addOnlineConform)}
                    className={cn(
                      "flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer group",
                      addOnlineConform
                        ? "bg-zinc-50 border-zinc-200"
                        : "bg-white border-transparent hover:bg-zinc-50",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={cn(
                          "h-5 w-5 shrink-0 rounded border flex items-center justify-center transition-colors",
                          addOnlineConform
                            ? "bg-zinc-900 border-zinc-900 text-white"
                            : "border-zinc-200 bg-white group-hover:border-zinc-300",
                        )}
                      >
                        {addOnlineConform && <Check className="h-3.5 w-3.5" />}
                      </div>
                      <span className="text-sm text-zinc-600 font-normal capitalize">
                        Online Conform
                      </span>
                    </div>
                    <div className="text-sm font-bold text-zinc-900">
                      +₹{(20000).toLocaleString()}
                    </div>
                  </div>
                </div>
              )}

              {/* B.2. Output & Deliverables Section (Restored) */}
              {(details.pricing.service_outputs
                ? details.pricing.service_outputs[serviceType]
                : details.pricing.outputs) && (
                <div className="space-y-3">
                  <div className="flex justify-between items-center px-1">
                    <Label className="text-[11px] font-black text-zinc-900 uppercase tracking-widest">
                      Deliverables & Mastering
                    </Label>
                    {financials.applyDiscount && (
                      <Badge
                        variant="secondary"
                        className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100 text-[10px] border-none px-2 h-5 font-bold tracking-tight"
                      >
                        {financials.isFullSuite ? "50%" : "30%"} BUNDLE SAVE
                      </Badge>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-2.5">
                    {Object.entries(
                      details.pricing.service_outputs
                        ? details.pricing.service_outputs[serviceType]
                        : details.pricing.outputs,
                    ).map(([key, price]: [string, any]) => {
                      const isSelected = outputFormats.includes(key);

                      // Discount calculation for display logic
                      const originalPrice = price;
                      const discountedPrice = financials.applyDiscount
                        ? Math.ceil(
                            price * (financials.isFullSuite ? 0.5 : 0.7),
                          )
                        : price;

                      const descriptions: Record<string, string> = {
                        // Recording - Dubbing
                        raw_mono_wav:
                          "Single WAV file (mono per character) - Session file",
                        combined_mix:
                          "Combined dialogue track (mono/stereo) - Session File",
                        sync_session:
                          "Sync Sound - Dialogue synced with picture - Session File",

                        // Recording - SFX
                        foley_stems:
                          "Foley Eg. Footsteps, Cloth, Props, SFX Foley",
                        sfx_stems:
                          "Sound Design Hard FX, Ambience, Designed FX",
                        combined_sfx_mix: "Combined SFX Mix",
                        sync_sfx_session:
                          "Sync Sound Foley/Design Session File",

                        // Recording - Mixing (and generic)
                        stereo: "Standard 2-channel mix for TV & Web",
                        stereo_master: "Standard 2-channel mix for TV & Web",
                        surround_51: "Cinema standard 6-channel format",
                        surround_71: "Enhanced 8-channel theatrical mix",
                        atmos: "Immersive 3D object-based audio",
                        digital: "Digital streaming optimized master",
                        dts: "DTS encoded surround master",

                        // Post
                        ref_copy: "Watermarked proxy for review",
                        censor_dcp: "Submission format for CBFC",
                        theatrical_2k: "Standard cinema projection (2K)",
                        theatrical_4k: "Premium cinema projection (4K)",
                        ott_master: "Netflix/Amazon compliant IMP/IMF",
                        satellite_mxf: "Broadcast standard for TV channels",
                        dubbing_master: "Stem separation for localization",
                        songs_4k: "Individual song grade & export",
                        project_backup: "Complete source project & assets",
                        rough_cut: "Initial assembly for story flow",
                        fine_cut: "Locked edit with pacing refinement",
                        export_web: "H.264/H.265 for YouTube/Socials",
                        di_handover: "XML/AAF + Reference for Grading",
                        master_ref: "High-res ProRes master file",
                        social_promo: "Vertical/Square cuts for Reels",

                        // DI Specific
                        dcp_master: "DCP Master Package",
                        prores_master: "ProRes 4444 XQ Master",
                        stems_delivery: "Full Stems Delivery",
                      };

                      return (
                        <div
                          key={key}
                          onClick={() => {
                            if (isSelected)
                              setOutputFormats(
                                outputFormats.filter((f) => f !== key),
                              );
                            else setOutputFormats([...outputFormats, key]);
                          }}
                          className={cn(
                            "group flex items-center justify-between p-3.5 rounded-xl border-[1.5px] transition-all duration-200 cursor-pointer select-none",
                            isSelected
                              ? "border-zinc-600 bg-white shadow-sm"
                              : "border-zinc-100 bg-zinc-50 hover:border-zinc-200",
                          )}
                        >
                          <div className="flex items-start gap-3.5">
                            <div
                              className={cn(
                                "mt-0.5 h-5 w-5 rounded-md border flex items-center justify-center transition-all shrink-0",
                                isSelected
                                  ? "bg-zinc-900 border-zinc-900 text-white"
                                  : "bg-white border-zinc-300 text-transparent group-hover:border-zinc-400",
                              )}
                            >
                              <Check className="h-3.5 w-3.5" strokeWidth={3} />
                            </div>
                            <div className="flex flex-col gap-0.5">
                              <span
                                className={cn(
                                  "text-xs font-bold uppercase tracking-wide leading-none",
                                  isSelected
                                    ? "text-zinc-900"
                                    : "text-zinc-700",
                                )}
                              >
                                {key.replace(/_/g, " ")}
                              </span>
                              <span className="text-[12px] text-zinc-500 font-medium leading-tight max-w-[200px] truncate">
                                {descriptions[key] ||
                                  "Professional delivery format"}
                              </span>
                            </div>
                          </div>

                          <div className="text-right shrink-0 pl-4">
                            {financials.applyDiscount ? (
                              <div className="flex flex-col items-end leading-none">
                                <span className="text-[10px] text-zinc-400 line-through font-medium mb-0.5">
                                  ₹{originalPrice.toLocaleString()}
                                </span>
                                <span className="text-sm font-black text-emerald-600">
                                  +₹{discountedPrice.toLocaleString()}
                                </span>
                              </div>
                            ) : (
                              <span className="text-sm font-bold text-zinc-900">
                                +₹{originalPrice.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* C. Price Breakdown */}
              <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 mb-4 mt-6">
                <Label className="text-[11px] font-bold text-zinc-900 uppercase tracking-widest mb-3 block">
                  Price Breakdown
                </Label>
                <div className="space-y-1.5">
                  <div className="flex justify-between text-sm items-center">
                    <span className="text-zinc-500 font-medium">Base Cost</span>
                    <span className="font-bold text-zinc-900">
                      ₹{financials.baseCost.toLocaleString()}
                    </span>
                  </div>
                  {financials.labCost > 0 && (
                    <div className="flex justify-between text-sm items-center">
                      <span className="text-zinc-500 font-medium">
                        Lab Charges
                      </span>
                      <span className="font-bold text-zinc-900">
                        ₹{financials.labCost.toLocaleString()}
                      </span>
                    </div>
                  )}
                  {financials.additionalCost > 0 && (
                    <div className="flex justify-between text-sm items-center">
                      <span className="text-zinc-500 font-medium">Add-ons</span>
                      <span className="font-bold text-zinc-900">
                        ₹{financials.additionalCost.toLocaleString()}
                      </span>
                    </div>
                  )}
                  {financials.platformFee > 0 && (
                    <div className="flex justify-between text-sm items-center">
                      <span className="text-zinc-500 font-medium">
                        Platform Fee
                      </span>
                      <span className="font-bold text-zinc-900">
                        ₹{financials.platformFee.toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm items-center pt-2 border-t border-zinc-200/60 mt-1.5">
                    <span className="text-zinc-500 font-medium">GST (18%)</span>
                    <span className="font-bold text-zinc-900">
                      ₹{financials.gst.toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 mt-2 border-t border-zinc-200/60">
                  <div className="flex items-center gap-2">
                    <Label
                      htmlFor="tds"
                      className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest cursor-pointer hover:text-zinc-600 transition-colors"
                    >
                      Apply TDS (2%)
                    </Label>
                    <Switch
                      id="tds"
                      checked={applyTDS}
                      onCheckedChange={setApplyTDS}
                      className="scale-75 origin-left"
                    />
                  </div>
                  {applyTDS && (
                    <span className="text-sm font-bold text-zinc-900">
                      - ₹{financials.tds.toLocaleString()}
                    </span>
                  )}
                </div>
              </div>

              {/* D. Total Cost Summary */}
              <div className="bg-zinc-50 border border-zinc-200 rounded-xl px-4 py-3 mb-3">
                <div className="flex justify-between items-center">
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold text-zinc-900 uppercase tracking-widest">
                      Estimated Total
                    </span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100 flex items-center w-fit gap-1">
                      <Check className="h-3 w-3" /> All Inclusive
                    </span>
                  </div>
                  <span className="text-2xl font-black text-zinc-900 tracking-tight leading-none">
                    ₹{financials.netPayable.toLocaleString()}
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <Popover
                    open={isBudgetPopoverOpen}
                    onOpenChange={setIsBudgetPopoverOpen}
                  >
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className="h-12 border-zinc-200 text-zinc-700 uppercase tracking-wide hover:bg-zinc-50 transition-all shadow-sm rounded-lg text-[14px] font-bold font-[Inter]"
                      >
                        <Calculator className="mr-2 h-4 w-4" /> Add to Budget
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent
                      align="start"
                      side="top"
                      className="w-[320px] p-4 rounded-xl shadow-xl border-zinc-100 bg-white"
                    >
                      <div className="space-y-3">
                        <Label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                          Select List
                        </Label>
                        <div className="space-y-1">
                          {budgetData?.data?.map((list: any) => (
                            <div
                              key={list?.id}
                              onClick={() => {
                                setSelectedBudgetList(list);
                                setIsBudgetPopoverOpen(false);
                                setIsBudgetSuccessOpen(true);
                                mutate({
                                  cartitem: productDetails?.id,
                                  budget: list?.id,
                                });
                              }}
                              className={cn(
                                "flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all",
                                selectedBudgetList?.id === list?.id
                                  ? "bg-emerald-50 text-emerald-900"
                                  : "hover:bg-zinc-50 text-zinc-900",
                              )}
                            >
                              <span className="text-sm font-bold">
                                {list?.title}
                              </span>
                              {selectedBudgetList?.id === list?.id && (
                                <Plus className="h-4 w-4 text-emerald-600" />
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </PopoverContent>
                  </Popover>

                  <Dialog
                    open={isBudgetSuccessOpen}
                    onOpenChange={setIsBudgetSuccessOpen}
                  >
                    <DialogContent className="sm:max-w-[400px] p-6 gap-0">
                      <DialogTitle className="sr-only">
                        Added to Budget
                      </DialogTitle>
                      <DialogDescription className="sr-only">
                        Success confirmation
                      </DialogDescription>
                      <div className="flex flex-col items-center justify-center text-center pt-2">
                        <div className="h-16 w-16 bg-emerald-50 rounded-full flex items-center justify-center mb-4 animate-in zoom-in duration-300">
                          <Check className="h-8 w-8 text-emerald-600" />
                        </div>
                        <h3 className="text-xl font-bold text-zinc-900 mb-2">
                          Successfully Added
                        </h3>
                        <p className="text-zinc-500 text-sm mb-8 leading-relaxed">
                          Estimated cost of{" "}
                          <span className="font-bold text-zinc-900">
                            ₹{financials.netPayable.toLocaleString()}
                          </span>{" "}
                          has been added to your{" "}
                          <span className="font-semibold text-zinc-900">
                            {selectedBudgetList?.title}
                          </span>
                          .
                        </p>
                        <DialogClose asChild>
                          <Button className="w-full bg-zinc-100 text-zinc-900 hover:bg-zinc-200 h-12 rounded-xl text-base font-semibold">
                            Done
                          </Button>
                        </DialogClose>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <Button
                    onClick={() => setIsBookingOpen(true)}
                    className="h-12 bg-[#4880FF] hover:bg-[#4880FF]/90 text-white font-bold uppercase tracking-wide shadow-sm transition-all hover:-translate-y-0.5 rounded-lg text-[14px]"
                  >
                    <CalendarDays className="mr-2 h-4 w-4" /> Book Now
                  </Button>
                </div>

                <Dialog>
                  <DialogTrigger asChild>
                    <button className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-lg border border-dashed border-zinc-300 text-xs font-medium text-zinc-500 hover:text-zinc-900 hover:border-zinc-400 hover:bg-zinc-50 transition-all group text-[14px]">
                      <MessageCircle className="w-3.5 h-3.5 text-zinc-400 group-hover:text-[#4880FF] transition-colors" />
                      <span className="text-[14px]">
                        Need a custom package?
                      </span>
                      <span className="text-[#4880FF] font-semibold group-hover:underline text-[14px]">
                        Request Quote
                      </span>
                    </button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <MessageCircle className="h-5 w-5 text-[#4880FF]" />
                        Request Custom Quote
                      </DialogTitle>
                      <DialogDescription className="text-xs text-zinc-500">
                        Direct request to studio. Your details go straight to
                        the agency — no middlemen.
                      </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-5 py-2">
                      {/* ── Studio Context Card (Dynamic) ── */}
                      <div className="flex items-start gap-3 rounded-xl bg-zinc-50 border border-zinc-100 p-3.5">
                        <div className="h-10 w-10 rounded-lg bg-zinc-200 overflow-hidden shrink-0">
                          <ImageWithFallback
                            src={product.image}
                            alt={product.title}
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-zinc-900 text-sm truncate">
                            {product.title}
                          </p>
                          <p className="text-xs text-zinc-500 flex items-center gap-1.5 mt-0.5">
                            <MapPin className="h-3 w-3 shrink-0" />{" "}
                            {product.location || "India"}
                            <span className="text-zinc-300">•</span>
                            <span className="uppercase tracking-wider font-semibold text-zinc-400">
                              {product.subType}
                            </span>
                            {product.rating && (
                              <>
                                <span className="text-zinc-300">•</span>
                                <Star className="h-3 w-3 text-amber-400 fill-amber-400" />{" "}
                                {product.rating}
                              </>
                            )}
                          </p>
                          {details.badges && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {details.badges.slice(0, 5).map((b: string) => (
                                <Badge
                                  key={b}
                                  variant="outline"
                                  className="text-[9px] h-4 px-1.5 bg-white border-zinc-200 text-zinc-500 font-medium"
                                >
                                  {b}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* ── Section 1: Producer & Project Info ── */}
                      <div className="space-y-1">
                        <h4 className="text-[10px] tracking-widest text-zinc-400 uppercase flex items-center gap-1.5 font-semibold">
                          <Film className="h-3 w-3" /> Your Project
                        </h4>
                        <div className="h-px bg-zinc-100" />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label htmlFor="cq-producer" className="text-xs">
                            Producer / Production House{" "}
                            <span className="text-rose-500">*</span>
                          </Label>
                          <Input
                            id="cq-producer"
                            placeholder="e.g. Dharma Productions"
                            className="h-8 text-sm"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="cq-project" className="text-xs">
                            Project Name{" "}
                            <span className="text-rose-500">*</span>
                          </Label>
                          <Input
                            id="cq-project"
                            placeholder="e.g. Untitled Action Thriller"
                            className="h-8 text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <Label htmlFor="cq-type" className="text-xs">
                            Project Type{" "}
                            <span className="text-rose-500">*</span>
                          </Label>
                          <select
                            id="cq-type"
                            className="flex h-8 w-full rounded-md border border-zinc-200 bg-transparent px-2.5 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950"
                            defaultValue=""
                          >
                            <option value="" disabled>
                              Select…
                            </option>
                            <option value="feature_film">Feature Film</option>
                            <option value="web_series">Web Series / OTT</option>
                            <option value="short_film">Short Film</option>
                            <option value="ad_film">Ad Film / TVC</option>
                            <option value="music_video">
                              Music Video / Album
                            </option>
                            <option value="documentary">Documentary</option>
                            <option value="corporate">Corporate / AVP</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="cq-lang" className="text-xs">
                            Language(s)
                          </Label>
                          <select
                            id="cq-lang"
                            className="flex h-8 w-full rounded-md border border-zinc-200 bg-transparent px-2.5 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950"
                            defaultValue=""
                          >
                            <option value="" disabled>
                              Select…
                            </option>
                            <option value="hindi">Hindi</option>
                            <option value="tamil">Tamil</option>
                            <option value="telugu">Telugu</option>
                            <option value="kannada">Kannada</option>
                            <option value="malayalam">Malayalam</option>
                            <option value="bengali">Bengali</option>
                            <option value="marathi">Marathi</option>
                            <option value="english">English</option>
                            <option value="multi">Multi-Language</option>
                            <option value="other">Other</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="cq-runtime" className="text-xs">
                            Est. Runtime (mins)
                          </Label>
                          <Input
                            id="cq-runtime"
                            type="number"
                            placeholder="e.g. 150"
                            min={1}
                            className="h-8 text-sm"
                          />
                        </div>
                      </div>

                      {/* ── Section 2: Services Required (DYNAMIC per subType) ── */}
                      <div className="space-y-1 pt-1">
                        <h4 className="text-[10px] tracking-widest text-zinc-400 uppercase flex items-center gap-1.5 font-semibold">
                          <Layers className="h-3 w-3" /> Services You Need from
                          This Studio
                        </h4>
                        <div className="h-px bg-zinc-100" />
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                        {((): { id: string; label: string }[] => {
                          if (isAudio)
                            return [
                              {
                                id: "svc-dubbing",
                                label: "Dubbing / Voice-Over",
                              },
                              { id: "svc-sfx", label: "SFX / Foley Design" },
                              { id: "svc-mix51", label: "5.1 Surround Mix" },
                              { id: "svc-mix71", label: "7.1 Surround Mix" },
                              { id: "svc-atmos", label: "Dolby Atmos Mix" },
                              {
                                id: "svc-songs",
                                label: "Song Recording & Mix",
                              },
                              { id: "svc-adr", label: "ADR / Sync Sound" },
                              {
                                id: "svc-full",
                                label: "Full Audio Suite (Bundle)",
                              },
                            ];
                          if (isDI)
                            return [
                              { id: "svc-di", label: "DI / Color Grading" },
                              {
                                id: "svc-hdr",
                                label: "HDR Grading (Dolby Vision)",
                              },
                              { id: "svc-sdr", label: "SDR Trim Pass" },
                              {
                                id: "svc-dailies",
                                label: "On-Set Dailies / LUT",
                              },
                              { id: "svc-conform", label: "Conform & Online" },
                              { id: "svc-master", label: "DCP Mastering" },
                            ];
                          if (isVFX)
                            return [
                              {
                                id: "svc-cgi2d",
                                label: "2D Animation / MoGraph",
                              },
                              { id: "svc-cgi3d", label: "3D CGI / Modeling" },
                              { id: "svc-comp", label: "Compositing" },
                              { id: "svc-roto", label: "Roto / Wire Removal" },
                              {
                                id: "svc-vp",
                                label: "Virtual Production (LED)",
                              },
                              {
                                id: "svc-mocap",
                                label: "Motion / Perf Capture",
                              },
                              {
                                id: "svc-sim",
                                label: "FX Sim (Fire/Water/Crowds)",
                              },
                              {
                                id: "svc-scan",
                                label: "3D Scanning / Photogrammetry",
                              },
                              {
                                id: "svc-full",
                                label: "Full VFX Suite (Bundle)",
                              },
                            ];
                          if (product.subType === "Post-Production")
                            return [
                              { id: "svc-offline", label: "Offline Editing" },
                              { id: "svc-online", label: "Online / Conform" },
                              { id: "svc-di", label: "DI / Color Grading" },
                              { id: "svc-hdr", label: "HDR / Dolby Vision" },
                              {
                                id: "svc-master",
                                label: "DCP / OTT Mastering",
                              },
                              { id: "svc-promo", label: "Promo / Trailer Cut" },
                              {
                                id: "svc-full",
                                label: "Full Post Suite (Bundle)",
                              },
                            ];
                          if (product.subType === "Editing")
                            return [
                              { id: "svc-offline", label: "Offline Editing" },
                              { id: "svc-online", label: "Online / Conform" },
                              { id: "svc-rough", label: "Rough Cut Assembly" },
                              {
                                id: "svc-fine",
                                label: "Fine Cut / Locked Edit",
                              },
                              { id: "svc-promo", label: "Promo / Trailer Cut" },
                              { id: "svc-di", label: "DI Handover (XML/AAF)" },
                            ];
                          return [
                            { id: "svc-rental", label: "Equipment Rental" },
                            { id: "svc-operator", label: "With Operator" },
                            { id: "svc-pkg", label: "Full Shoot Package" },
                            { id: "svc-insurance", label: "Insurance Cover" },
                          ];
                        })().map((svc) => (
                          <label
                            key={svc.id}
                            htmlFor={svc.id}
                            className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-100 hover:border-[#4880FF]/30 hover:bg-[#4880FF]/5 cursor-pointer transition-all text-xs text-zinc-700 has-[:checked]:border-[#4880FF]/50 has-[:checked]:bg-[#4880FF]/5 has-[:checked]:text-zinc-900 has-[:checked]:font-medium"
                          >
                            <input
                              type="checkbox"
                              id={svc.id}
                              className="accent-[#4880FF] h-3.5 w-3.5 rounded"
                            />
                            {svc.label}
                          </label>
                        ))}

                        {/* ── Expandable: Cross-Category Suggestions ── */}
                        <details className="col-span-2 sm:col-span-3 mt-1 group/more">
                          <summary className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-dashed border-zinc-200 hover:border-[#4880FF]/30 hover:bg-[#4880FF]/5 cursor-pointer transition-all text-xs text-zinc-500 hover:text-zinc-700 list-none [&::-webkit-details-marker]:hidden">
                            <Plus className="h-3 w-3 transition-transform group-open/more:rotate-45" />
                            <span>
                              Need more services? Browse additional suggestions
                            </span>
                            <span className="ml-auto text-[9px] transition-transform group-open/more:rotate-180">
                              ▾
                            </span>
                          </summary>

                          <div className="mt-2 space-y-3">
                            {!isAudio && (
                              <div className="space-y-1">
                                <p className="text-[9px] font-semibold text-zinc-400 uppercase tracking-widest px-1">
                                  Audio / Sound
                                </p>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                                  {[
                                    {
                                      id: "xsvc-dubbing",
                                      label: "Dubbing / Voice-Over",
                                    },
                                    {
                                      id: "xsvc-sfx",
                                      label: "SFX / Foley Design",
                                    },
                                    {
                                      id: "xsvc-atmos",
                                      label: "Dolby Atmos Mix",
                                    },
                                    {
                                      id: "xsvc-songs",
                                      label: "Song Recording",
                                    },
                                    {
                                      id: "xsvc-adr",
                                      label: "ADR / Sync Sound",
                                    },
                                  ].map((s) => (
                                    <label
                                      key={s.id}
                                      htmlFor={s.id}
                                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-100 hover:border-amber-300/50 hover:bg-amber-50/50 cursor-pointer transition-all text-xs text-zinc-500 has-[:checked]:border-amber-400/50 has-[:checked]:bg-amber-50 has-[:checked]:text-zinc-800 has-[:checked]:font-medium"
                                    >
                                      <input
                                        type="checkbox"
                                        id={s.id}
                                        className="accent-amber-500 h-3 w-3 rounded"
                                      />
                                      {s.label}
                                    </label>
                                  ))}
                                </div>
                              </div>
                            )}
                            {!isVFX && (
                              <div className="space-y-1">
                                <p className="text-[9px] font-semibold text-zinc-400 uppercase tracking-widest px-1">
                                  VFX / Visual Effects
                                </p>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                                  {[
                                    { id: "xsvc-vfx", label: "VFX / CGI" },
                                    { id: "xsvc-comp", label: "Compositing" },
                                    {
                                      id: "xsvc-roto",
                                      label: "Roto / Wire Removal",
                                    },
                                    {
                                      id: "xsvc-vp",
                                      label: "Virtual Production",
                                    },
                                  ].map((s) => (
                                    <label
                                      key={s.id}
                                      htmlFor={s.id}
                                      className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-100 hover:border-violet-300/50 hover:bg-violet-50/50 cursor-pointer transition-all text-xs text-zinc-500 has-[:checked]:border-violet-400/50 has-[:checked]:bg-violet-50 has-[:checked]:text-zinc-800 has-[:checked]:font-medium"
                                    >
                                      <input
                                        type="checkbox"
                                        id={s.id}
                                        className="accent-violet-500 h-3 w-3 rounded"
                                      />
                                      {s.label}
                                    </label>
                                  ))}
                                </div>
                              </div>
                            )}
                            {!isDI &&
                              product.subType !== "Editing" &&
                              product.subType !== "Post-Production" && (
                                <div className="space-y-1">
                                  <p className="text-[9px] font-semibold text-zinc-400 uppercase tracking-widest px-1">
                                    Post / Editing / DI
                                  </p>
                                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                                    {[
                                      {
                                        id: "xsvc-edit",
                                        label: "Offline / Online Edit",
                                      },
                                      {
                                        id: "xsvc-di",
                                        label: "DI / Color Grading",
                                      },
                                      {
                                        id: "xsvc-hdr",
                                        label: "HDR / Dolby Vision",
                                      },
                                      {
                                        id: "xsvc-dcp",
                                        label: "DCP Mastering",
                                      },
                                    ].map((s) => (
                                      <label
                                        key={s.id}
                                        htmlFor={s.id}
                                        className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-100 hover:border-emerald-300/50 hover:bg-emerald-50/50 cursor-pointer transition-all text-xs text-zinc-500 has-[:checked]:border-emerald-400/50 has-[:checked]:bg-emerald-50 has-[:checked]:text-zinc-800 has-[:checked]:font-medium"
                                      >
                                        <input
                                          type="checkbox"
                                          id={s.id}
                                          className="accent-emerald-500 h-3 w-3 rounded"
                                        />
                                        {s.label}
                                      </label>
                                    ))}
                                  </div>
                                </div>
                              )}

                            {/* Common add-on services */}
                            <div className="space-y-1">
                              <p className="text-[9px] font-semibold text-zinc-400 uppercase tracking-widest px-1">
                                Common Add-ons
                              </p>
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                                {[
                                  {
                                    id: "xsvc-subtitle",
                                    label: "Subtitling / Captioning",
                                  },
                                  {
                                    id: "xsvc-trailer",
                                    label: "Trailer / Teaser Cut",
                                  },
                                  {
                                    id: "xsvc-censor",
                                    label: "CBFC / Censor Copy",
                                  },
                                  {
                                    id: "xsvc-ott-pkg",
                                    label: "OTT Packaging (IMF)",
                                  },
                                  { id: "xsvc-qc", label: "Technical QC" },
                                  {
                                    id: "xsvc-backup",
                                    label: "Archival / LTO Backup",
                                  },
                                ].map((s) => (
                                  <label
                                    key={s.id}
                                    htmlFor={s.id}
                                    className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg border border-zinc-100 hover:border-zinc-300 hover:bg-zinc-50 cursor-pointer transition-all text-xs text-zinc-500 has-[:checked]:border-[#4880FF]/50 has-[:checked]:bg-[#4880FF]/5 has-[:checked]:text-zinc-800 has-[:checked]:font-medium"
                                  >
                                    <input
                                      type="checkbox"
                                      id={s.id}
                                      className="accent-[#4880FF] h-3 w-3 rounded"
                                    />
                                    {s.label}
                                  </label>
                                ))}
                              </div>
                            </div>
                          </div>
                        </details>

                        {/* ── Custom Service Input with Autocomplete Suggestions ── */}
                        <div className="col-span-2 sm:col-span-3 mt-1">
                          <div className="relative">
                            <input
                              type="text"
                              list="cq-svc-suggestions"
                              id="cq-custom-svc"
                              placeholder="Type to search or add any custom service…"
                              className="w-full h-8 rounded-lg border border-dashed border-zinc-200 bg-zinc-50/50 pl-7 pr-3 text-xs text-zinc-700 placeholder:text-zinc-400 focus:border-[#4880FF]/40 focus:bg-white focus:outline-none focus:ring-1 focus:ring-[#4880FF]/20 transition-all"
                            />
                            <Plus className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-300 pointer-events-none" />
                          </div>
                          <datalist id="cq-svc-suggestions">
                            <option value="Dubbing / Voice-Over" />
                            <option value="SFX / Foley Design" />
                            <option value="5.1 Surround Mix" />
                            <option value="7.1 Surround Mix" />
                            <option value="Dolby Atmos Mix" />
                            <option value="Song Recording & Mix" />
                            <option value="ADR / Sync Sound" />
                            <option value="Background Score Recording" />
                            <option value="Dialogue Editing" />
                            <option value="Music Composition" />
                            <option value="2D Animation / MoGraph" />
                            <option value="3D CGI / Modeling" />
                            <option value="Compositing" />
                            <option value="Roto / Wire Removal" />
                            <option value="Virtual Production (LED)" />
                            <option value="Motion Capture" />
                            <option value="FX Simulation (Fire/Water)" />
                            <option value="Matte Painting" />
                            <option value="Previz / Techviz" />
                            <option value="DI / Color Grading" />
                            <option value="HDR Grading (Dolby Vision)" />
                            <option value="Offline Editing" />
                            <option value="Online / Conform" />
                            <option value="DCP Mastering" />
                            <option value="OTT Packaging (IMF)" />
                            <option value="Subtitling / Captioning" />
                            <option value="Trailer / Teaser Cut" />
                            <option value="CBFC / Censor Copy" />
                            <option value="Technical QC" />
                            <option value="Archival / LTO Backup" />
                            <option value="Title Design / Graphics" />
                            <option value="Poster / Key Art Design" />
                            <option value="Behind the Scenes (BTS)" />
                            <option value="Social Media Promos" />
                            <option value="Lyrics Video / Visualizer" />
                            <option value="Censor Cuts / Alternate Versions" />
                            <option value="Pan & Scan (TV Version)" />
                            <option value="Foreign Language Dub" />
                            <option value="Described Video (AD)" />
                            <option value="Closed Captioning (CC)" />
                          </datalist>
                          <p className="text-[9px] text-zinc-400 mt-1 px-1">
                            Start typing to see suggestions, or enter any custom
                            service the studio should quote for.
                          </p>
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor="cq-other-svc" className="text-xs">
                          Other Services Not Listed Above
                        </Label>
                        <Input
                          id="cq-other-svc"
                          placeholder="e.g. Subtitle creation, Song recording, Trailer edit…"
                          className="h-8 text-sm"
                        />
                      </div>

                      {/* ── Section 3: Studio Rate Reference (DYNAMIC) ── */}
                      <div className="space-y-1 pt-1">
                        <h4 className="text-[10px] tracking-widest text-zinc-400 uppercase flex items-center gap-1.5 font-semibold">
                          <Calculator className="h-3 w-3" /> Studio Rate Card
                          (Reference)
                        </h4>
                        <div className="h-px bg-zinc-100" />
                      </div>

                      <div className="rounded-xl border border-zinc-100 overflow-hidden">
                        <table className="w-full text-xs">
                          <thead>
                            <tr className="bg-zinc-50/80">
                              <th className="text-left px-3 py-1.5 text-zinc-400 font-medium">
                                Service
                              </th>
                              <th className="text-right px-3 py-1.5 text-zinc-400 font-medium">
                                Rate (₹)
                              </th>
                              <th className="text-right px-3 py-1.5 text-zinc-400 font-medium">
                                Unit
                              </th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-zinc-50">
                            {((): {
                              label: string;
                              rate: number;
                              unit: string;
                            }[] => {
                              if (isAudio)
                                return [
                                  {
                                    label: "Dubbing",
                                    rate: details.pricing.dubbing_hr || 0,
                                    unit: "/hr",
                                  },
                                  {
                                    label: "Dubbing (Day)",
                                    rate: details.pricing.dubbing_day || 0,
                                    unit: "/day",
                                  },
                                  {
                                    label: "SFX Design",
                                    rate: details.pricing.sfx_min || 0,
                                    unit: "/min",
                                  },
                                  {
                                    label: "Atmos Mix",
                                    rate: details.pricing.mix_atmos_min || 0,
                                    unit: "/min",
                                  },
                                  {
                                    label: "7.1 Mix",
                                    rate: details.pricing.mix_71_min || 0,
                                    unit: "/min",
                                  },
                                  {
                                    label: "5.1 Mix",
                                    rate: details.pricing.mix_51_min || 0,
                                    unit: "/min",
                                  },
                                  {
                                    label: "Full Audio Pkg",
                                    rate: details.pricing.dubbing_movie_pkg
                                      ? details.pricing.dubbing_movie_pkg +
                                        (details.pricing.sfx_movie || 0) +
                                        (details.pricing.mix_atmos_movie || 0)
                                      : 0,
                                    unit: "/film",
                                  },
                                ].filter((r) => r.rate > 0);
                              if (isDI)
                                return [
                                  {
                                    label: "DI / Grading",
                                    rate: details.pricing.di_hr || 0,
                                    unit: "/hr",
                                  },
                                  {
                                    label: "DI (Day)",
                                    rate: details.pricing.di_day || 0,
                                    unit: "/day",
                                  },
                                  {
                                    label: "Full Film DI",
                                    rate: details.pricing.di_movie || 0,
                                    unit: "/film",
                                  },
                                ].filter((r) => r.rate > 0);
                              if (isVFX)
                                return [
                                  {
                                    label: "2D CGI",
                                    rate: details.pricing.cgi_sec_2d || 0,
                                    unit: "/sec",
                                  },
                                  {
                                    label: "3D CGI",
                                    rate: details.pricing.cgi_sec_3d || 0,
                                    unit: "/sec",
                                  },
                                  {
                                    label: "3D Asset",
                                    rate: details.pricing.cgi_asset || 0,
                                    unit: "/asset",
                                  },
                                  {
                                    label: "Comp (Simple)",
                                    rate: details.pricing.comp_shot_simple || 0,
                                    unit: "/shot",
                                  },
                                  {
                                    label: "Comp (Complex)",
                                    rate:
                                      details.pricing.comp_shot_complex || 0,
                                    unit: "/shot",
                                  },
                                  {
                                    label: "VP Stage",
                                    rate: details.pricing.vp_stage_day || 0,
                                    unit: "/day",
                                  },
                                  {
                                    label: "MoCap",
                                    rate: details.pricing.mocap_day || 0,
                                    unit: "/day",
                                  },
                                  {
                                    label: "FX Sim",
                                    rate: details.pricing.sim_shot || 0,
                                    unit: "/shot",
                                  },
                                ].filter((r) => r.rate > 0);
                              if (
                                product.subType === "Post-Production" ||
                                product.subType === "Editing"
                              )
                                return [
                                  {
                                    label: "Editing",
                                    rate: details.pricing.edit_hr || 0,
                                    unit: "/hr",
                                  },
                                  {
                                    label: "Editing (Day)",
                                    rate: details.pricing.edit_day || 0,
                                    unit: "/day",
                                  },
                                  {
                                    label: "Full Edit Pkg",
                                    rate: details.pricing.edit_movie || 0,
                                    unit: "/film",
                                  },
                                  {
                                    label: "DI / Grading",
                                    rate: details.pricing.di_hr || 0,
                                    unit: "/hr",
                                  },
                                  {
                                    label: "DI (Day)",
                                    rate: details.pricing.di_day || 0,
                                    unit: "/day",
                                  },
                                  {
                                    label: "Full Film DI",
                                    rate: details.pricing.di_movie || 0,
                                    unit: "/film",
                                  },
                                ].filter((r) => r.rate > 0);
                              return [
                                {
                                  label: "8-Hr Shift",
                                  rate: details.pricing.shift_8 || 0,
                                  unit: "/shift",
                                },
                                {
                                  label: "12-Hr Shift",
                                  rate: details.pricing.shift_12 || 0,
                                  unit: "/shift",
                                },
                                {
                                  label: "Lockout",
                                  rate: details.pricing.lockout || 0,
                                  unit: "/day",
                                },
                              ].filter((r) => r.rate > 0);
                            })().map((r, i) => (
                              <tr key={i} className="hover:bg-zinc-50/50">
                                <td className="px-3 py-1.5 text-zinc-700">
                                  {r.label}
                                </td>
                                <td className="px-3 py-1.5 text-right font-medium text-zinc-900">
                                  ₹{r.rate.toLocaleString("en-IN")}
                                </td>
                                <td className="px-3 py-1.5 text-right text-zinc-400">
                                  {r.unit}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                        <div className="px-3 py-1.5 bg-zinc-50/50 text-[10px] text-zinc-400 flex items-center gap-1">
                          <Info className="h-2.5 w-2.5" /> Rates are indicative.
                          Final quote may vary based on scope &amp; volume.
                        </div>
                      </div>

                      {/* ── Section 4: Deliverables (DYNAMIC from service_outputs) ── */}
                      {details.pricing.service_outputs && (
                        <>
                          <div className="space-y-1 pt-1">
                            <h4 className="text-[10px] tracking-widest text-zinc-400 uppercase flex items-center gap-1.5 font-semibold">
                              <Monitor className="h-3 w-3" /> Deliverables You
                              Need
                            </h4>
                            <div className="h-px bg-zinc-100" />
                          </div>

                          {Object.entries(
                            details.pricing.service_outputs as Record<
                              string,
                              Record<string, number>
                            >,
                          ).map(([category, outputs]) => {
                            const categoryLabels: Record<string, string> = {
                              dubbing: "Dubbing Outputs",
                              sfx: "SFX Outputs",
                              mixing: "Mixing Masters",
                              full_suite: "Full Suite Masters",
                              di: "DI Deliverables",
                              editing: "Edit Deliverables",
                              cgi: "CGI Outputs",
                              comp: "Compositing Outputs",
                              advanced: "Advanced VFX Outputs",
                            };
                            const outputLabels: Record<string, string> = {
                              raw_mono_wav: "Raw Mono WAV",
                              combined_mix: "Combined Mix",
                              sync_session: "Sync Session",
                              foley_stems: "Foley Stems",
                              sfx_stems: "SFX Stems",
                              combined_sfx_mix: "Combined SFX",
                              sync_sfx_session: "Sync SFX Session",
                              stereo_master: "Stereo Master",
                              surround_51: "5.1 Surround",
                              surround_71: "7.1 Surround",
                              atmos: "Dolby Atmos",
                              digital: "Digital Master",
                              dts: "DTS Master",
                              dcp_master: "DCP Master",
                              ott_master: "OTT Master",
                              prores_master: "ProRes Master",
                              stems_delivery: "Stems",
                              ref_copy: "Reference Copy",
                              censor_dcp: "Censor DCP (CBFC)",
                              theatrical_2k: "Theatrical 2K DCP",
                              theatrical_4k: "Theatrical 4K DCP",
                              satellite_mxf: "Satellite MXF",
                              dubbing_master: "Dubbing Master",
                              songs_4k: "Songs 4K Master",
                              project_backup: "Project Backup",
                              rough_cut: "Rough Cut",
                              fine_cut: "Fine Cut",
                              export_web: "Web (H.264)",
                              di_handover: "DI Handover",
                              master_ref: "Master Reference",
                              social_promo: "Social Promo",
                              turntable_render: "Turntable Render",
                              model_file: "3D Model File",
                              texture_pack: "Texture Pack",
                              exr_sequence: "EXR Sequence",
                              matte_painting: "Matte Painting",
                              alpha_masks: "Alpha Masks",
                              ue_project: "UE Project",
                              mocap_data: "MoCap Data",
                              dailies: "Dailies",
                              exr_master: "EXR Master",
                            };
                            return (
                              <div key={category} className="space-y-1.5">
                                <p className="text-[10px] font-semibold text-zinc-500 uppercase tracking-wide">
                                  {categoryLabels[category] || category}
                                </p>
                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                                  {Object.entries(outputs).map(
                                    ([key, price]) => (
                                      <label
                                        key={`${category}-${key}`}
                                        htmlFor={`del-${category}-${key}`}
                                        className="flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-100 hover:border-[#4880FF]/30 hover:bg-[#4880FF]/5 cursor-pointer transition-all text-xs text-zinc-700 has-[:checked]:border-[#4880FF]/50 has-[:checked]:bg-[#4880FF]/5 has-[:checked]:text-zinc-900"
                                      >
                                        <span className="flex items-center gap-1.5">
                                          <input
                                            type="checkbox"
                                            id={`del-${category}-${key}`}
                                            className="accent-[#4880FF] h-3 w-3 rounded"
                                          />
                                          {outputLabels[key] || key}
                                        </span>
                                        <span className="text-[10px] text-zinc-400 shrink-0">
                                          ₹
                                          {(price as number).toLocaleString(
                                            "en-IN",
                                          )}
                                        </span>
                                      </label>
                                    ),
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </>
                      )}

                      {/* ── Section 5: Schedule & Budget ── */}
                      <div className="space-y-1 pt-1">
                        <h4 className="text-[10px] tracking-widest text-zinc-400 uppercase flex items-center gap-1.5 font-semibold">
                          <CalendarDays className="h-3 w-3" /> Schedule &amp;
                          Budget
                        </h4>
                        <div className="h-px bg-zinc-100" />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="space-y-1">
                          <Label htmlFor="cq-start" className="text-xs">
                            Preferred Start Date
                          </Label>
                          <Input
                            id="cq-start"
                            type="date"
                            className="h-8 text-sm"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="cq-delivery" className="text-xs">
                            Expected Delivery
                          </Label>
                          <Input
                            id="cq-delivery"
                            type="date"
                            className="h-8 text-sm"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="cq-urgency" className="text-xs">
                            Urgency
                          </Label>
                          <select
                            id="cq-urgency"
                            className="flex h-8 w-full rounded-md border border-zinc-200 bg-transparent px-2.5 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950"
                            defaultValue="standard"
                          >
                            <option value="standard">Standard</option>
                            <option value="priority">Priority (+15%)</option>
                            <option value="rush">Rush / Urgent (+30%)</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label htmlFor="cq-budget" className="text-xs">
                            Budget Range (₹)
                          </Label>
                          <select
                            id="cq-budget"
                            className="flex h-8 w-full rounded-md border border-zinc-200 bg-transparent px-2.5 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950"
                            defaultValue=""
                          >
                            <option value="" disabled>
                              Select range…
                            </option>
                            <option value="under_5l">Under ₹5 Lakhs</option>
                            <option value="5l_15l">₹5 – 15 Lakhs</option>
                            <option value="15l_50l">₹15 – 50 Lakhs</option>
                            <option value="50l_1cr">₹50 Lakhs – 1 Crore</option>
                            <option value="1cr_5cr">₹1 – 5 Crores</option>
                            <option value="above_5cr">Above ₹5 Crores</option>
                            <option value="flexible">Flexible / Open</option>
                          </select>
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="cq-shifts" className="text-xs">
                            Estimated Days / Shifts
                          </Label>
                          <Input
                            id="cq-shifts"
                            type="number"
                            placeholder="e.g. 10"
                            min={1}
                            className="h-8 text-sm"
                          />
                        </div>
                      </div>

                      {/* ── Section 6: Requirements (Dynamic placeholder) ── */}
                      <div className="space-y-1 pt-1">
                        <h4 className="text-[10px] tracking-widest text-zinc-400 uppercase flex items-center gap-1.5 font-semibold">
                          <Info className="h-3 w-3" /> Detailed Brief for Studio
                        </h4>
                        <div className="h-px bg-zinc-100" />
                      </div>

                      <div className="space-y-1">
                        <Label htmlFor="cq-reqs" className="text-xs">
                          Tell the studio exactly what you need{" "}
                          <span className="text-rose-500">*</span>
                        </Label>
                        <textarea
                          id="cq-reqs"
                          className="flex min-h-[110px] w-full rounded-md border border-zinc-200 bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-zinc-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-zinc-950 disabled:cursor-not-allowed disabled:opacity-50"
                          placeholder={
                            isAudio
                              ? "Describe your audio requirements…\n• Number of characters & dialogue lines for dubbing\n• How many reels / total runtime for mixing\n• Atmos or 5.1/7.1? Any reference film for sound design?\n• Number of songs to record & mix\n• Delivery timeline & OTT platform specs if any"
                              : isVFX
                                ? "Describe your VFX requirements…\n• Total VFX shot count & complexity (simple/medium/heavy)\n• Types: CGI characters, set extensions, wire removal, etc.\n• Need Virtual Production / LED Volume stage?\n• Reference films for VFX look\n• Shot breakdown document available?"
                                : isDI
                                  ? "Describe your DI requirements…\n• Total runtime & number of reels\n• HDR / Dolby Vision required?\n• Reference films for color look / mood\n• Camera & codec used (ARRI, RED, Sony, etc.)\n• DCP / OTT delivery specs needed?"
                                  : product.subType === "Post-Production"
                                    ? "Describe your post-production requirements…\n• Current stage: rushes / rough cut / fine cut?\n• Offline + DI combo or just one service?\n• Total runtime & number of reels\n• Delivery: DCP, OTT (Netflix/Amazon spec), Satellite?\n• Any specific NLE or grading system preference?"
                                    : product.subType === "Editing"
                                      ? "Describe your editing requirements…\n• Current stage: raw rushes / assembly / rough cut?\n• Total footage hours & final expected runtime\n• NLE preference: Avid / Premiere / FCP?\n• Need promo / trailer cuts as well?\n• DI handover format required?"
                                      : "Describe your requirements in detail…\n• Duration of shoot & location\n• Equipment specs needed\n• Operator included or self-operated?\n• Insurance & transport needs"
                          }
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label htmlFor="cq-ref" className="text-xs">
                            Reference Work / Links
                          </Label>
                          <Input
                            id="cq-ref"
                            placeholder="YouTube / Vimeo / Drive link…"
                            className="h-8 text-sm"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="cq-special" className="text-xs">
                            Special Instructions
                          </Label>
                          <Input
                            id="cq-special"
                            placeholder="NDA, security, specific panel…"
                            className="h-8 text-sm"
                          />
                        </div>
                      </div>

                      {/* ── Section 7: Contact Preference ── */}
                      <div className="space-y-1 pt-1">
                        <h4 className="text-[10px] tracking-widest text-zinc-400 uppercase flex items-center gap-1.5 font-semibold">
                          <MessageCircle className="h-3 w-3" /> How Should the
                          Studio Reach You?
                        </h4>
                        <div className="h-px bg-zinc-100" />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label htmlFor="cq-email" className="text-xs">
                            Email <span className="text-rose-500">*</span>
                          </Label>
                          <Input
                            id="cq-email"
                            type="email"
                            placeholder="producer@example.com"
                            className="h-8 text-sm"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label htmlFor="cq-phone" className="text-xs">
                            Phone / WhatsApp
                          </Label>
                          <Input
                            id="cq-phone"
                            type="tel"
                            placeholder="+91 98765 43210"
                            className="h-8 text-sm"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">
                          Preferred Contact Method
                        </Label>
                        <div className="flex gap-2">
                          {[
                            "Email",
                            "WhatsApp",
                            "Phone Call",
                            "Studio Visit",
                          ].map((method) => (
                            <label
                              key={method}
                              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-zinc-100 hover:border-[#4880FF]/30 hover:bg-[#4880FF]/5 cursor-pointer transition-all text-xs text-zinc-600 has-[:checked]:border-[#4880FF]/50 has-[:checked]:bg-[#4880FF]/5 has-[:checked]:text-zinc-900 has-[:checked]:font-medium"
                            >
                              <input
                                type="radio"
                                name="cq-contact-pref"
                                value={method.toLowerCase()}
                                className="accent-[#4880FF] h-3 w-3"
                                defaultChecked={method === "Email"}
                              />
                              {method}
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Info Banner */}
                      <div className="flex gap-3 items-start rounded-xl bg-[#4880FF]/5 border border-[#4880FF]/10 p-3 mt-1">
                        <Shield className="h-4 w-4 text-[#4880FF] mt-0.5 shrink-0" />
                        <div className="text-[11px] text-zinc-600 leading-relaxed">
                          <span className="font-semibold text-zinc-800">
                            Direct &amp; Confidential:
                          </span>{" "}
                          This request goes directly to{" "}
                          <span className="font-semibold text-zinc-800">
                            {product.title}
                          </span>
                          . No middlemen. All communications are confidential.
                          GST (18%) &amp; TDS (if applicable) will be detailed
                          in the studio's quote. Platform fee of 3% applies on
                          confirmed bookings.
                        </div>
                      </div>
                    </div>

                    <DialogFooter className="flex-col sm:flex-row gap-2 pt-2 border-t border-zinc-100">
                      <DialogClose asChild>
                        <Button
                          variant="outline"
                          className="sm:w-auto w-full rounded-lg h-9 text-sm"
                        >
                          Cancel
                        </Button>
                      </DialogClose>
                      <DialogClose asChild>
                        <Button
                          type="submit"
                          className="sm:w-auto w-full bg-[#4880FF] hover:bg-[#4880FF]/90 rounded-lg gap-2 h-9 text-sm"
                        >
                          <Zap className="h-3.5 w-3.5" />
                          Send Request to{" "}
                          {product.title?.split(" ").slice(0, 2).join(" ") ||
                            "Studio"}
                        </Button>
                      </DialogClose>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </div>
        </div>

        {/* 4. Portfolio / Works Block (Hidden for Rich Details as we have specialized list) */}
        {!showRichDetails && (
          <div className="lg:col-span-3 bg-zinc-900 rounded-3xl p-8 text-white relative overflow-hidden">
            {/* Fallback for other studio types */}
          </div>
        )}

        {/* 5. Specs Grid (Rich Details Specialized vs Others) */}
        {showRichDetails && details.technical_details ? (
          <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.entries({
              ...details.technical_details,
              ...(isAudio
                ? {
                    "Sound Design & Libraries": {
                      icon: "volume-2",
                      description: "Comprehensive SFX creation tools",
                      items: [
                        {
                          label: "Libraries",
                          value: "SoundIdeas, Boom, Hollywood Edge (20TB+)",
                        },
                        {
                          label: "Synthesis",
                          value: "Krotos Weaponiser, Serum, Traveller",
                        },
                        {
                          label: "Field Gear",
                          value: "Zoom F8n Pro + Sennheiser MKH 8050",
                        },
                        {
                          label: "Restoration",
                          value: "iZotope RX 10 Advanced, Cedar DNS",
                        },
                      ],
                    },
                    "Foley Studio Specs": {
                      icon: "mic",
                      description: "Dedicated pits and props for organic sound",
                      items: [
                        {
                          label: "Surfaces",
                          value: "Gravel, Dirt, Wood, Marble, Water Pit",
                        },
                        {
                          label: "Props",
                          value: "Extensive Shoes, Cloth, Kitchen, Industrial",
                        },
                        {
                          label: "Mics",
                          value: "Neumann KMR 81i, Sennheiser MKH 416",
                        },
                        {
                          label: "Pits",
                          value: "Custom isolated pits with varying depths",
                        },
                      ],
                    },
                    "Mixing & Mastering Suite": {
                      icon: "layers",
                      description: "Dolby Atmos Premier Certified Stage",
                      items: [
                        {
                          label: "Console",
                          value: "Avid S6 M40 Control Surface",
                        },
                        {
                          label: "Formats",
                          value: "Dolby Atmos, 7.1, 5.1, Stereo",
                        },
                        {
                          label: "Processing",
                          value: "Dolby RMU + Trinnov Optimizer",
                        },
                        {
                          label: "Compliance",
                          value: "Netflix, Amazon, Broadcast (LUFS)",
                        },
                      ],
                    },
                    "Import & Deliverables": {
                      icon: "zap",
                      description: "Secure transfer and mastering formats",
                      items: [
                        {
                          label: "Input Formats",
                          value: "AAF, OMF, XML, Reference Video",
                        },
                        {
                          label: "Deliverables",
                          value: "ADM BWF (Atmos), 5.1 Print, Stems",
                        },
                        {
                          label: "Transfer",
                          value: "Aspera / Signiant High-Speed Server",
                        },
                        {
                          label: "Archiving",
                          value: "LTO-8 Tape Backup (5 Years)",
                        },
                      ],
                    },
                    "Storage & Media Infrastructure": {
                      icon: "storage",
                      description: "High-speed shared production storage",
                      items: [
                        {
                          label: "Shared Storage",
                          value: "Avid NEXIS | E4 (120TB)",
                        },
                        { label: "Network", value: "10GbE Fiber to Desktop" },
                        {
                          label: "Asset Mgmt",
                          value: "Soundminer Server + 5 Clients",
                        },
                        {
                          label: "Remote",
                          value: "Source-Connect Pro X, Zoom Rooms",
                        },
                      ],
                    },
                  }
                : {}),
            }).map(([key, section]: [string, any]) => (
              <div
                key={key}
                className="bg-white rounded-3xl p-6 border border-zinc-100 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center border border-blue-100 text-blue-600">
                    {section.icon === "volume-2" ? (
                      <Volume2 className="h-5 w-5" />
                    ) : section.icon === "layers" ? (
                      <Layers className="h-5 w-5" />
                    ) : section.icon === "zap" ? (
                      <Zap className="h-5 w-5" />
                    ) : (
                      getIcon(section.icon)
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-zinc-900 leading-tight">
                      {key}
                    </h3>
                    <p className="text-[12px] text-zinc-400">
                      {section.description}
                    </p>
                  </div>
                </div>
                <div className="space-y-3">
                  {section.items.map((item: any, idx: number) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center text-sm border-b border-zinc-50 pb-2 last:border-0 last:pb-0"
                    >
                      <span className="text-zinc-500 font-[Inter]">
                        {item.label}
                      </span>
                      <span className="font-medium text-zinc-900 text-right font-[Inter]">
                        {item.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}

        {/* 6. Terms & Conditions */}
        <div className="lg:col-span-12">
          <div className="bg-zinc-50 rounded-3xl p-6 border border-zinc-200">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-10 w-10 rounded-full bg-white border border-zinc-200 flex items-center justify-center shadow-sm shrink-0">
                <Shield className="h-5 w-5 text-zinc-900" />
              </div>
              <div>
                <h3 className="font-bold text-zinc-900 leading-tight text-[16px]">
                  Studio Policies & Guidelines
                </h3>
                <p className="text-zinc-500 text-sm">
                  Terms regarding payments, cancellations, and usage
                </p>
              </div>
            </div>
            <div className="h-px bg-zinc-200 mb-4"></div>
            <div className="flex flex-col gap-2.5">
              {productDetails?.details?.assets_details?.rental_item?.policies?.map(
                (item: any, i: number) => (
                  <div key={i} className="text-sm">
                    <span className="font-bold text-zinc-900">
                      {item.title}:{" "}
                    </span>
                    <span className="text-zinc-600">{item.description}</span>
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </div>
      {/* Booking Dialog */}

      <BookingDialog
        isBookingOpen={isBookingOpen}
        setIsBookingOpen={setIsBookingOpen}
        bookingSuccess={bookingSuccess}
        product={productDetails}
        setBookingSuccess={setBookingSuccess}
        galleryImages={galleryImages}
        billingMode={billingMode}
        quantity={quantity}
        dateRange={dateRange}
        isMultiDay={isMultiDay}
        selectedDays={selectedDays}
        setDateRange={setDateRange}
        timeSlot={timeSlot}
        financials={financials}
      />
    </div>
  );
}

// Helper Components for Pricing
function RateOption({
  id,
  label,
  price,
  unit,
  selected,
  onSelect,
  showInput,
  quantity,
  setQuantity,
  inputLabel,
}: any) {
  const isSelected = selected === id;
  const displayPrice =
    price !== undefined && price !== null ? price.toLocaleString() : "0";

  // Discount Logic
  const isReel = id.includes("reel");
  const isBulk = isReel && quantity >= 3;
  const rawTotal = (price || 0) * (quantity || 0);
  const finalTotal = isBulk ? rawTotal * 0.9 : rawTotal;

  return (
    <div
      onClick={() => onSelect(id)}
      className={cn(
        "p-2.5 rounded-xl border-[1.5px] transition-all cursor-pointer relative overflow-hidden",
        isSelected
          ? "border-zinc-600 bg-white shadow-sm"
          : "border-zinc-100 bg-zinc-50 hover:border-zinc-200",
      )}
    >
      {/* Upfront Discount Badge */}
      {isReel && (
        <div
          className={cn(
            "absolute top-0 right-0 text-[8px] font-bold px-2 py-0.5 rounded-bl-lg z-10 uppercase tracking-wide",
            isBulk && isSelected
              ? "bg-green-600 text-white"
              : "bg-green-100 text-green-800 border-l border-b border-green-200",
          )}
        >
          {isBulk && isSelected ? "10% Off Applied" : "10% Off on 3+ Reels"}
        </div>
      )}

      <div className="flex justify-between items-center mb-0.5">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              "text-[11px] font-bold uppercase",
              isSelected ? "text-black" : "text-zinc-500",
            )}
          >
            {id === "movie_pkg" ? "Full Movie Package" : label}
          </span>
          {isSelected && (
            <Badge
              variant="secondary"
              className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 h-5 gap-1 rounded-md capitalize"
            >
              Selected
            </Badge>
          )}
        </div>
      </div>
      <div className="flex justify-between items-end">
        <div className="flex items-baseline gap-1.5">
          <span className="text-base font-bold text-zinc-900 leading-tight">
            {isSelected && showInput && quantity ? (
              isBulk ? (
                <>
                  <span className="text-[10px] text-zinc-400 line-through mr-1">
                    ₹{rawTotal.toLocaleString()}
                  </span>
                  <span>₹{finalTotal.toLocaleString()}</span>
                </>
              ) : (
                `₹${rawTotal.toLocaleString()}`
              )
            ) : (
              `₹${displayPrice}`
            )}
          </span>
          <span className="text-[12px] text-zinc-500 font-medium font-bold">
            {isSelected && showInput && quantity
              ? id === "movie_pkg"
                ? "Upto 150mins or 20 days (Max)"
                : inputLabel === "Minutes"
                  ? `${quantity} Mins`
                  : "Total Amt"
              : unit}
          </span>
        </div>
        {isSelected && showInput && (
          <div
            className={cn(
              "flex items-center gap-1 bg-zinc-100 rounded-md px-2 py-1",
              id === "movie_pkg" && "hidden",
            )}
            onClick={(e) => e.stopPropagation()}
          >
            <Input
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              className="h-5 w-8 text-center text-lg font-bold p-0 border-none bg-transparent focus-visible:ring-0 text-zinc-900 leading-none"
            />
            <span className="text-[9px] text-zinc-500 font-bold uppercase">
              {inputLabel}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

function BundleOption({ label, sub, price, checked, onCheckedChange }: any) {
  return (
    <div
      className={cn(
        "p-4 rounded-xl border-[1.5px] transition-all cursor-pointer",
        checked
          ? "border-zinc-700 bg-white"
          : "border-zinc-200 bg-white hover:border-zinc-300",
      )}
      onClick={() => onCheckedChange(!checked)}
    >
      <div className="flex justify-between items-center gap-4">
        <div className="flex flex-col">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-xs font-bold text-zinc-900 uppercase tracking-wide">
              {label}
            </span>
            {checked && (
              <span className="bg-emerald-50 text-emerald-600 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-100">
                Selected
              </span>
            )}
          </div>
          <span className="text-[11px] text-zinc-500 font-medium leading-tight">
            {sub}
          </span>
        </div>
        <span className="text-lg font-bold text-zinc-900 whitespace-nowrap">
          ₹{price.toLocaleString()}
        </span>
      </div>
    </div>
  );
}
