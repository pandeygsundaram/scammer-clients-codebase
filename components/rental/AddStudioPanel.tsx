"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  X,
  Plus,
  Trash2,
  Pencil,
  Check,
  ChevronDown,
  ChevronRight,
  Mic2,
  Video,
  Monitor,
  MapPin,
  Building2,
  ImageIcon,
  CreditCard,
  ShieldCheck,
  Layers,
  LayoutDashboard,
  Puzzle,
  Cable,
  Upload,
  Clock,
  Calendar,
  Info,
  GripVertical,
  Save,
  FileText,
  Headphones,
  Clapperboard,
  Palette,
  Cpu,
  Box,
  Wand2,
  Film,
  Speaker,
  Music,
  Radio,
  Podcast,
  Volume2,
  Sliders,
  Aperture,
  MonitorPlay,
  Scissors,
  Camera,
  Eye,
  EyeOff,
  Star,
  Zap,
  Globe,
  Sun,
  Percent,
  ArrowRight,
  CalendarDays,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";

import { cn } from "@/lib/utils";
import { LayoutAndEquipmentSection } from "./tabs/LayoutAndEquipmentSection";
import { DynSection, DynField, StudioType } from "@/types/rental";
import { BasicInfoSection } from "./tabs/BasicInfoSection";
import {
  MixFormatPricing,
  FullSuiteConfig,
  DeliverableItem,
  ServicePricing,
} from "@/types/rental";
import { ServicesAndPaymentSection } from "./tabs/ServicesAndPaymentSection";
import { getRentalCategories, getServicesField } from "@/lib/api/rental/studio";

// ── Types ──────────────────────────────────────────────────

interface LayoutItem {
  id: string;
  name: string;
  dimensions: string;
  specs: string;
  isEditing: boolean;
}

interface WorkstationItem {
  id: string;
  name: string;
  specs: string;
  isEditing: boolean;
}

interface PolicyItem {
  id: string;
  heading: string;
  details: string;
  isEditing: boolean;
}

interface GalleryPhoto {
  id: string;
  url: string;
  name: string;
}

interface EquipmentSpec {
  label: string;
  defaultValue: string;
}

interface EquipmentContainer {
  id: string;
  title: string;
  subtitle: string;
  icon: typeof Mic2;
  specs: EquipmentSpec[];
}

// ── Config ────────────────────────────────────────────────

const subtypeConfig: Record<StudioType, string[]> = {
  Audio: ["Voice & Dialogue", "Sound Design", "Mix & Mastering", "Full Suite"],
  Video: ["Editing", "DI Colourist", "Full Suite Studio"],
  "VFX & CG": [
    "Compositing",
    "3D Animation",
    "Motion Capture",
    "Full Pipeline",
  ],
};

const subtypeDetailConfig: Record<
  StudioType,
  { value: string; label: string; description: string; icon: typeof Mic2 }[]
> = {
  Audio: [
    {
      value: "Voice & Dialogue",
      label: "Voice & Dialogue",
      description: "Dubbing, ADR, VO",
      icon: Mic2,
    },
    {
      value: "Sound Design",
      label: "Sound Design",
      description: "Foley, SFX, Synthesis",
      icon: Volume2,
    },
    {
      value: "Mix & Mastering",
      label: "Mix & Mastering",
      description: "5.1, 7.1, Atmos",
      icon: Sliders,
    },
    {
      value: "Full Suite",
      label: "Full Suite",
      description: "End-to-end Audio Post",
      icon: Headphones,
    },
  ],
  Video: [
    {
      value: "Editing",
      label: "Editing",
      description: "Offline, Online, Assembly",
      icon: Scissors,
    },
    {
      value: "DI Colourist",
      label: "DI & Colourist",
      description: "Color Grading, HDR",
      icon: Palette,
    },
    {
      value: "Full Suite Studio",
      label: "Full Suite Studio",
      description: "End-to-end Video Post",
      icon: MonitorPlay,
    },
  ],
  "VFX & CG": [
    {
      value: "Compositing",
      label: "Compositing",
      description: "Multi-layer, Rotoscoping",
      icon: Aperture,
    },
    {
      value: "3D Animation",
      label: "3D Animation",
      description: "Modeling, Rigging, Anim",
      icon: Box,
    },
    {
      value: "Motion Capture",
      label: "Motion Capture",
      description: "Performance Capture",
      icon: Cpu,
    },
    {
      value: "Full Pipeline",
      label: "Full Pipeline",
      description: "End-to-end VFX",
      icon: Wand2,
    },
  ],
};

const integrationOptions: Record<StudioType, string[]> = {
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
  "VFX & CG": [
    "Nuke Compositing",
    "Houdini FX",
    "Maya/3DS Max",
    "Unreal Engine",
    "Arnold/V-Ray Render",
    "Motion Capture",
    "ZBrush Sculpting",
    "Substance Painter",
  ],
};

const serviceConfig: Record<
  StudioType,
  { key: string; label: string; description: string }[]
> = {
  Audio: [
    {
      key: "voiceDialogue",
      label: "Voice & Dialogue Recording",
      description: "Dubbing, ADR, voiceover, and dialogue replacement",
    },
    {
      key: "soundDesign",
      label: "Sound Design",
      description: "Atmospheres, Foley, SFX creation, and audio layering",
    },
    {
      key: "mixMastering",
      label: "Mix & Mastering",
      description:
        "Stereo, surround & immersive audio mixing and final mastering",
    },
    {
      key: "fullSuite",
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
      key: "diColourist",
      label: "DI & Color Grading",
      description: "Digital intermediate, color correction, and HDR grading",
    },
    {
      key: "fullSuiteStudio",
      label: "Full Suite Studio",
      description: "Complete post-production with editing, grading, and VFX",
    },
  ],
  "VFX & CG": [
    {
      key: "compositing",
      label: "Compositing",
      description: "Multi-layer compositing, rotoscoping, and paint work",
    },
    {
      key: "animation3d",
      label: "3D Animation & Modeling",
      description: "Character animation, environment modeling, and rigging",
    },
    {
      key: "fullPipeline",
      label: "Full Pipeline",
      description: "End-to-end VFX production from pre-viz to final output",
    },
  ],
};

const defaultLayouts: Record<StudioType, LayoutItem[]> = {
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
  "VFX & CG": [
    {
      id: "l1",
      name: "Workstation Bay",
      dimensions: "30' x 20'",
      specs: "Climate Controlled",
      isEditing: false,
    },
    {
      id: "l2",
      name: "Render Farm Room",
      dimensions: "15' x 10'",
      specs: "Server Racks, UPS Backup",
      isEditing: false,
    },
    {
      id: "l3",
      name: "Mo-Cap Stage",
      dimensions: "25' x 25'",
      specs: "OptiTrack Camera Array",
      isEditing: false,
    },
  ],
};

const defaultWorkstations: Record<StudioType, WorkstationItem[]> = {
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
  "VFX & CG": [
    {
      id: "w1",
      name: "System / GPU",
      specs: "Dual Xeon — NVIDIA RTX 6000 Ada (×4)",
      isEditing: false,
    },
    {
      id: "w2",
      name: "Monitors / Displays",
      specs: "ASUS ProArt PA32UCG-K (HDR Reference)",
      isEditing: false,
    },
    {
      id: "w3",
      name: "Software",
      specs: "Nuke 15, Houdini 20, Maya 2024, ZBrush 2024",
      isEditing: false,
    },
    {
      id: "w4",
      name: "Render Engine",
      specs: "Arnold 7, V-Ray 6, Redshift 3.5",
      isEditing: false,
    },
  ],
};

const defaultPolicies: PolicyItem[] = [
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

// ── Equipment Config per Service ──────────────────────────

const equipmentByServiceConfig: Record<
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
  "VFX & CG": {
    Compositing: [
      {
        id: "co-bay",
        title: "Workstation Bay",
        subtitle: "Compositing workstation specifications",
        icon: Cpu,
        specs: [
          {
            label: "System / GPU",
            defaultValue: "Dual Xeon — NVIDIA RTX 6000 Ada (×2)",
          },
          {
            label: "Monitors",
            defaultValue: "ASUS ProArt PA32UCG-K (HDR Reference)",
          },
          { label: "Tablet", defaultValue: "Wacom Cintiq Pro 27" },
        ],
      },
      {
        id: "co-sw",
        title: "Compositing Software",
        subtitle: "Node-based and layer-based tools",
        icon: Aperture,
        specs: [
          { label: "Primary", defaultValue: "Nuke 15 (NukeX)" },
          { label: "Secondary", defaultValue: "After Effects 2024, Fusion" },
          { label: "Tracking", defaultValue: "PFTrack, SynthEyes" },
          { label: "Rotoscoping", defaultValue: "Silhouette, Mocha Pro" },
        ],
      },
      {
        id: "co-rf",
        title: "Render Farm",
        subtitle: "Distributed rendering infrastructure",
        icon: Box,
        specs: [
          { label: "Nodes", defaultValue: "24× Dual Xeon — RTX 4090 (×2)" },
          { label: "Manager", defaultValue: "Deadline 10, Qube!" },
          { label: "Engine", defaultValue: "Arnold 7, V-Ray 6" },
        ],
      },
      {
        id: "co-str",
        title: "Storage & Pipeline",
        subtitle: "Asset management and storage",
        icon: Info,
        specs: [
          {
            label: "Shared Storage",
            defaultValue: "Pure Storage FlashBlade — 200 TB",
          },
          { label: "Pipeline", defaultValue: "ShotGrid, ftrack, Prism 2" },
          { label: "Backup", defaultValue: "Daily Incremental, LTO-9" },
        ],
      },
    ],
    "3D Animation": [
      {
        id: "3d-bay",
        title: "Workstation Bay",
        subtitle: "3D workstation specifications",
        icon: Cpu,
        specs: [
          {
            label: "System / GPU",
            defaultValue: "Dual Xeon — NVIDIA RTX 6000 Ada (×4)",
          },
          {
            label: "Monitors",
            defaultValue: "ASUS ProArt PA32UCG-K, Dell U3223QE",
          },
          {
            label: "Tablet",
            defaultValue: "Wacom Cintiq Pro 27, 3Dconnexion SpaceMouse",
          },
        ],
      },
      {
        id: "3d-sw",
        title: "3D Software",
        subtitle: "Modeling, animation, and sculpting",
        icon: Box,
        specs: [
          { label: "Primary", defaultValue: "Maya 2024, 3DS Max 2024" },
          { label: "Sculpting", defaultValue: "ZBrush 2024, Mudbox" },
          { label: "Texturing", defaultValue: "Substance Painter, Mari" },
          { label: "Rigging", defaultValue: "Advanced Skeleton, mGear" },
        ],
      },
      {
        id: "3d-rf",
        title: "Render Farm",
        subtitle: "Distributed rendering infrastructure",
        icon: Wand2,
        specs: [
          { label: "Nodes", defaultValue: "48× Dual Xeon — RTX 4090 (×2)" },
          { label: "Manager", defaultValue: "Deadline 10, Royal Render" },
          { label: "Engine", defaultValue: "Arnold 7, V-Ray 6, Redshift 3.5" },
        ],
      },
      {
        id: "3d-str",
        title: "Storage & Pipeline",
        subtitle: "Asset management and version control",
        icon: Info,
        specs: [
          {
            label: "Shared Storage",
            defaultValue: "Pure Storage FlashBlade — 300 TB",
          },
          { label: "Pipeline", defaultValue: "ShotGrid, ftrack, Perforce" },
          { label: "Backup", defaultValue: "Daily Incremental, LTO-9, Cloud" },
        ],
      },
    ],
    "Motion Capture": [
      {
        id: "mc-stg",
        title: "Mo-Cap Stage",
        subtitle: "Capture volume and environment",
        icon: Camera,
        specs: [
          { label: "Stage Size", defaultValue: "25' × 25' × 15' (Height)" },
          {
            label: "Camera Array",
            defaultValue: "OptiTrack Prime×41 — 60 cameras",
          },
          {
            label: "Capture Volume",
            defaultValue: "20' × 20' active capture area",
          },
          {
            label: "Flooring",
            defaultValue: "Anti-fatigue matte, non-reflective",
          },
        ],
      },
      {
        id: "mc-sys",
        title: "Capture System",
        subtitle: "Motion capture hardware and suits",
        icon: Cpu,
        specs: [
          { label: "System", defaultValue: "OptiTrack Motive 3.0" },
          {
            label: "Suits",
            defaultValue: "12× Full-body suits, 6× Face capture",
          },
          { label: "Gloves", defaultValue: "StretchSense MoCap Pro Gloves" },
          { label: "Props", defaultValue: "Tracked weapons, objects library" },
        ],
      },
      {
        id: "mc-sw",
        title: "Processing Software",
        subtitle: "Cleanup, retargeting, and integration",
        icon: Wand2,
        specs: [
          {
            label: "Processing",
            defaultValue: "MotionBuilder 2024, Motive Body",
          },
          {
            label: "Retargeting",
            defaultValue: "Maya HumanIK, Unreal Live Link",
          },
          { label: "Cleanup", defaultValue: "MotionBuilder, custom scripts" },
        ],
      },
      {
        id: "mc-str",
        title: "Storage & Pipeline",
        subtitle: "Data management for capture sessions",
        icon: Info,
        specs: [
          {
            label: "Shared Storage",
            defaultValue: "NVMe RAID — 50 TB (Fast I/O)",
          },
          {
            label: "Pipeline",
            defaultValue: "ShotGrid, custom capture database",
          },
          { label: "Backup", defaultValue: "Session-end archive, LTO-9" },
        ],
      },
    ],
    "Full Pipeline": [
      {
        id: "fp-bay",
        title: "Workstation Bay",
        subtitle: "High-end workstations for all VFX disciplines",
        icon: Cpu,
        specs: [
          {
            label: "System / GPU",
            defaultValue: "Dual Xeon — NVIDIA RTX 6000 Ada (×4)",
          },
          {
            label: "Monitors",
            defaultValue: "ASUS ProArt PA32UCG-K (HDR Reference)",
          },
          {
            label: "Peripherals",
            defaultValue: "Wacom Cintiq Pro 27, 3Dconnexion SpaceMouse",
          },
        ],
      },
      {
        id: "fp-mc",
        title: "Mo-Cap Stage",
        subtitle: "Integrated capture volume",
        icon: Camera,
        specs: [
          { label: "Stage Size", defaultValue: "25' × 25' × 15' (Height)" },
          {
            label: "Camera Array",
            defaultValue: "OptiTrack Prime×41 — 60 cameras",
          },
          { label: "Suits", defaultValue: "12× Full-body, 6× Face capture" },
        ],
      },
      {
        id: "fp-sw",
        title: "Software Suite",
        subtitle: "Complete VFX software ecosystem",
        icon: Wand2,
        specs: [
          {
            label: "Compositing",
            defaultValue: "Nuke 15, After Effects, Fusion",
          },
          {
            label: "3D & Animation",
            defaultValue: "Maya 2024, 3DS Max, ZBrush, Houdini 20",
          },
          { label: "Texturing", defaultValue: "Substance Painter, Mari" },
          { label: "Mo-Cap", defaultValue: "MotionBuilder 2024, Motive Body" },
          { label: "Real-time", defaultValue: "Unreal Engine 5, Unity HDRP" },
        ],
      },
      {
        id: "fp-rf",
        title: "Render Farm",
        subtitle: "Enterprise-grade rendering infrastructure",
        icon: Box,
        specs: [
          { label: "Nodes", defaultValue: "96× Dual Xeon — RTX 4090 (×2)" },
          {
            label: "Manager",
            defaultValue: "Deadline 10, Qube!, Royal Render",
          },
          {
            label: "Engines",
            defaultValue: "Arnold 7, V-Ray 6, Redshift 3.5, Karma",
          },
        ],
      },
      {
        id: "fp-str",
        title: "Storage & Pipeline",
        subtitle: "Enterprise pipeline and asset management",
        icon: Info,
        specs: [
          {
            label: "Shared Storage",
            defaultValue: "Pure Storage FlashBlade — 500 TB",
          },
          {
            label: "Pipeline",
            defaultValue: "ShotGrid, ftrack, Perforce, Git LFS",
          },
          { label: "Networking", defaultValue: "100 GbE Backbone, InfiniBand" },
          {
            label: "Backup",
            defaultValue: "Real-time Replication, LTO-9, Multi-Cloud",
          },
        ],
      },
    ],
  },
};

// ── Section Nav Config ────────────────────────────────────

const sectionNav = [
  { id: "type", label: "Type & Category", icon: Layers },
  { id: "details", label: "Studio Details", icon: Building2 },
  { id: "gallery", label: "Gallery", icon: ImageIcon },
  { id: "integrations", label: "Integrations", icon: Puzzle },
  { id: "layout", label: "Layout & Equipment", icon: LayoutDashboard },
  { id: "pricing", label: "Payment & Services", icon: CreditCard },
  { id: "policies", label: "Studio Policies", icon: ShieldCheck },
];

const typeIcons: Record<StudioType, typeof Mic2> = {
  Audio: Mic2,
  Video: Video,
  "VFX & CG": Monitor,
};

const typeColors: Record<
  StudioType,
  { bg: string; border: string; text: string; activeBg: string }
> = {
  Audio: {
    bg: "bg-violet-50",
    border: "border-violet-200",
    text: "text-violet-700",
    activeBg: "bg-violet-100",
  },
  Video: {
    bg: "bg-sky-50",
    border: "border-sky-200",
    text: "text-sky-700",
    activeBg: "bg-sky-100",
  },
  "VFX & CG": {
    bg: "bg-amber-50",
    border: "border-amber-200",
    text: "text-amber-700",
    activeBg: "bg-amber-100",
  },
};

// ── Helpers ───────────────────────────────────────────────

let _idCounter = 100;
const genId = () => `item-${++_idCounter}`;

function buildSectionsFromConfig(
  type: StudioType,
  services: string[],
): DynSection[] {
  const serviceEquipment = equipmentByServiceConfig[type];
  if (!serviceEquipment) return [];
  const sections: DynSection[] = [];
  const seenTitles = new Set<string>();
  for (const service of services) {
    const containers = serviceEquipment[service] || [];
    for (const container of containers) {
      if (!seenTitles.has(container.title)) {
        seenTitles.add(container.title);
        sections.push({
          id: genId(),
          title: container.title,
          subtitle: container.subtitle,
          fields: container.specs.map((s) => ({
            id: genId(),
            label: s.label,
            value: s.defaultValue,
          })),
          isCollapsed: false,
        });
      }
    }
  }
  return sections;
}

const demoPhotos: GalleryPhoto[] = [
  {
    id: "ph1",
    url: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=300&h=200&fit=crop",
    name: "Studio Front",
  },
  {
    id: "ph2",
    url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=200&fit=crop",
    name: "Control Room",
  },
];

// ── Component ─────────────────────────────────────────────

interface AddStudioPanelProps {
  open: boolean;
  onClose: () => void;
  onSave: (studio: any) => void;
}

export function AddStudioPanel({ open, onClose, onSave }: AddStudioPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState(() => {
    try {
      return localStorage.getItem("asp_activeSection") || "details";
    } catch {
      return "details";
    }
  });
  const [showPreview, setShowPreview] = useState(() => {
    try {
      const saved = localStorage.getItem("asp_showPreview");
      return saved !== null ? saved === "true" : true;
    } catch {
      return true;
    }
  });

  React.useEffect(() => {
    try {
      localStorage.setItem("asp_activeSection", activeSection);
    } catch {}
  }, [activeSection]);

  React.useEffect(() => {
    try {
      localStorage.setItem("asp_showPreview", String(showPreview));
    } catch {}
  }, [showPreview]);

  useEffect(() => {
    (async () => {
      try {
        const res = await getRentalCategories("studio");
        setStudioTypes(res?.data?.results);
        console.log(subtypeDetailConfig, studioType, "con");
      } catch (error) {}
    })();
  }, []);

  const [previewMode, setPreviewMode] = useState<"listing" | "booking">(
    "listing",
  );

  // ── Type & Category ──
  const [studioTypes, setStudioTypes] = useState<any>([]);
  const [studioType, setStudioType] = useState<StudioType>("Audio");
  const [cities, setCities] = useState<any>([]);
  const [subType, setSubType] = useState<string[]>([]);

  // ── Studio Details ──
  const [name, setName] = useState("");
  const [location, setLocation] = useState<string>("");
  const [studioState, setStudioState] = useState("");
  const [about, setAbout] = useState("");
  const [features, setFeatures] = useState<string[]>([]);
  const [featureInput, setFeatureInput] = useState("");
  const [responseTime, setResponseTime] = useState("");
  const [establishedYear, setEstablishedYear] = useState("");

  // ── Gallery ──
  const [photos, setPhotos] = useState<GalleryPhoto[]>([]);

  // ── Integrations ──
  const [selectedIntegrations, setSelectedIntegrations] = useState<string[]>(
    [],
  );

  // ── Layout & Equipment (dynamic) ──
  const [layoutItems, setLayoutItems] = useState<LayoutItem[]>(
    defaultLayouts.Audio,
  );
  const [workstationItems, setWorkstationItems] = useState<WorkstationItem[]>(
    defaultWorkstations.Audio,
  );
  const [equipmentSections, setEquipmentSections] = useState<DynSection[]>([]);
  const [editingSectionHeader, setEditingSectionHeader] = useState<
    string | null
  >(null);
  const [editingFieldMap, setEditingFieldMap] = useState<
    Record<string, boolean>
  >({});
  const [newFieldSectionId, setNewFieldSectionId] = useState<string | null>(
    null,
  );
  const [newFieldLabel, setNewFieldLabel] = useState("");
  const [newFieldValue, setNewFieldValue] = useState("");

  console.log(selectedIntegrations, equipmentSections, layoutItems);

  // Auto-populate from config when services change
  const prevSubTypeRef = useRef<string>("");
  React.useEffect(() => {
    const key = `${studioType}::${[...subType].sort().join(",")}`;
    if (key !== prevSubTypeRef.current) {
      prevSubTypeRef.current = key;
      setEquipmentSections(buildSectionsFromConfig(studioType, subType));
      setEditingSectionHeader(null);
      setEditingFieldMap({});
      setNewFieldSectionId(null);
    }
  }, [studioType, subType]);

  // ─���� Equipment section CRUD helpers ──
  const addEquipmentSection = () => {
    const sec: DynSection = {
      id: genId(),
      title: "New Section",
      subtitle: "Add a description",
      fields: [],
      isCollapsed: false,
    };
    setEquipmentSections((prev) => [...prev, sec]);
    setEditingSectionHeader(sec.id);
  };
  const deleteEquipmentSection = (id: string) =>
    setEquipmentSections((prev) => prev.filter((s) => s.id !== id));
  const updateSection = (id: string, patch: Partial<DynSection>) =>
    setEquipmentSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    );
  const toggleCollapseSection = (id: string) =>
    setEquipmentSections((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, isCollapsed: !s.isCollapsed } : s,
      ),
    );

  // Field-level helpers
  const addFieldToSection = (sectionId: string) => {
    if (!newFieldLabel.trim()) return;
    const field: DynField = {
      id: genId(),
      label: newFieldLabel.trim(),
      value: newFieldValue.trim(),
    };
    setEquipmentSections((prev) =>
      prev.map((s) =>
        s.id === sectionId ? { ...s, fields: [...s.fields, field] } : s,
      ),
    );
    setNewFieldLabel("");
    setNewFieldValue("");
    setNewFieldSectionId(null);
  };
  const deleteField = (sectionId: string, fieldId: string) =>
    setEquipmentSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? { ...s, fields: s.fields.filter((f) => f.id !== fieldId) }
          : s,
      ),
    );
  const updateField = (
    sectionId: string,
    fieldId: string,
    key: "label" | "value",
    val: string,
  ) =>
    setEquipmentSections((prev) =>
      prev.map((s) =>
        s.id === sectionId
          ? {
              ...s,
              fields: s.fields.map((f) =>
                f.id === fieldId ? { ...f, [key]: val } : f,
              ),
            }
          : s,
      ),
    );
  const toggleFieldEdit = (fieldId: string) =>
    setEditingFieldMap((prev) => ({ ...prev, [fieldId]: !prev[fieldId] }));

  // ── Payment & Services ���─
  const [services, setServices] = useState<Record<string, ServicePricing>>(
    () => {
      const init: Record<string, ServicePricing> = {};
      serviceConfig.Audio.forEach((s) => {
        const isMixMaster = s.key === "mixMastering";
        const isSoundDesign = s.key === "soundDesign";
        const isFullSuite = s.key === "fullSuite";

        init[s.key] = {
          enabled: false,
          rateType: isMixMaster
            ? "mix_master"
            : isSoundDesign
              ? "minute_reel"
              : "standard",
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
          mixFormats: isMixMaster
            ? [
                {
                  id: "5.1",
                  label: "5.1 Surround",
                  enabled: false,
                  hourlyRate: "",
                  dayShiftRate: "",
                  dayShiftDuration: "8",
                  perMinuteRate: "",
                  perReelRate: "",
                  fullPackagePrice: "",
                  fullPackageMaxDuration: "",
                  fullPackageDiscount: "",
                  volumeDiscountTiers: [],
                  deliverables: [],
                },
                {
                  id: "7.1",
                  label: "7.1 Surround",
                  enabled: false,
                  hourlyRate: "",
                  dayShiftRate: "",
                  dayShiftDuration: "8",
                  perMinuteRate: "",
                  perReelRate: "",
                  fullPackagePrice: "",
                  fullPackageMaxDuration: "",
                  fullPackageDiscount: "",
                  volumeDiscountTiers: [],
                  deliverables: [],
                },
                {
                  id: "atmos",
                  label: "Dolby Atmos",
                  enabled: false,
                  hourlyRate: "",
                  dayShiftRate: "",
                  dayShiftDuration: "8",
                  perMinuteRate: "",
                  perReelRate: "",
                  fullPackagePrice: "",
                  fullPackageMaxDuration: "",
                  fullPackageDiscount: "",
                  volumeDiscountTiers: [],
                  deliverables: [],
                },
              ]
            : [],
          fullSuiteConfig: isFullSuite
            ? {
                dubbing: {
                  enabled: true,
                  includedHours: "",
                  includedDays: "",
                  price: "",
                },
                songRecording: { enabled: true, songCount: "", price: "" },
                soundDesign: { enabled: true, maxMinutes: "", price: "" },
                mixMaster: {
                  enabled: true,
                  formats: [
                    {
                      id: "5.1",
                      label: "5.1 Surround",
                      enabled: true,
                      maxMinutes: "",
                      price: "",
                    },
                    {
                      id: "7.1",
                      label: "7.1 Surround",
                      enabled: false,
                      maxMinutes: "",
                      price: "",
                    },
                    {
                      id: "atmos",
                      label: "Dolby Atmos",
                      enabled: false,
                      maxMinutes: "",
                      price: "",
                    },
                  ],
                },
              }
            : undefined,
        };
      });
      return init;
    },
  );
  const [expandedService, setExpandedService] = useState<string | null>(null);

  // ── Policies ──
  const [policies, setPolicies] = useState<PolicyItem[]>(defaultPolicies);

  // ── When type changes, reset type-specific data ──
  const handleTypeChange = (type: StudioType) => {
    setStudioType(type);
    setSubType([]);
    setSelectedIntegrations([]);
    setLayoutItems(defaultLayouts[type]);
    setWorkstationItems(defaultWorkstations[type]);

    const init: Record<string, ServicePricing> = {};
    serviceConfig[type].forEach((s) => {
      const isMixMaster = type === "Audio" && s.key === "mixMastering";
      const isMinuteReel =
        (type === "Audio" && s.key === "soundDesign") ||
        (type === "Video" && s.key === "diColourist");
      const isFullSuite =
        (type === "Audio" && s.key === "fullSuite") ||
        s.key === "fullSuiteStudio" ||
        s.key === "fullPipeline";

      init[s.key] = {
        enabled: false,
        rateType: isMixMaster
          ? "mix_master"
          : isMinuteReel
            ? "minute_reel"
            : "standard",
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
        mixFormats: isMixMaster
          ? [
              {
                id: "5.1",
                label: "5.1 Surround",
                enabled: false,
                hourlyRate: "",
                dayShiftRate: "",
                dayShiftDuration: "8",
                perMinuteRate: "",
                perReelRate: "",
                fullPackagePrice: "",
                fullPackageMaxDuration: "",
                fullPackageDiscount: "",
                volumeDiscountTiers: [],
                deliverables: [],
              },
              {
                id: "7.1",
                label: "7.1 Surround",
                enabled: false,
                hourlyRate: "",
                dayShiftRate: "",
                dayShiftDuration: "8",
                perMinuteRate: "",
                perReelRate: "",
                fullPackagePrice: "",
                fullPackageMaxDuration: "",
                fullPackageDiscount: "",
                volumeDiscountTiers: [],
                deliverables: [],
              },
              {
                id: "atmos",
                label: "Dolby Atmos",
                enabled: false,
                hourlyRate: "",
                dayShiftRate: "",
                dayShiftDuration: "8",
                perMinuteRate: "",
                perReelRate: "",
                fullPackagePrice: "",
                fullPackageMaxDuration: "",
                fullPackageDiscount: "",
                volumeDiscountTiers: [],
                deliverables: [],
              },
            ]
          : [],
        fullSuiteConfig: isFullSuite
          ? type === "Audio"
            ? {
                dubbing: {
                  enabled: true,
                  includedHours: "",
                  includedDays: "",
                  price: "",
                },
                songRecording: { enabled: true, songCount: "", price: "" },
                soundDesign: { enabled: true, maxMinutes: "", price: "" },
                mixMaster: {
                  enabled: true,
                  formats: [
                    {
                      id: "5.1",
                      label: "5.1 Surround",
                      enabled: true,
                      maxMinutes: "",
                      price: "",
                    },
                    {
                      id: "7.1",
                      label: "7.1 Surround",
                      enabled: false,
                      maxMinutes: "",
                      price: "",
                    },
                    {
                      id: "atmos",
                      label: "Dolby Atmos",
                      enabled: false,
                      maxMinutes: "",
                      price: "",
                    },
                  ],
                },
              }
            : type === "Video"
              ? {
                  offlineEditing: { enabled: true, totalHours: "", price: "" },
                  diColorGrading: {
                    enabled: true,
                    totalMinutes: "",
                    price: "",
                  },
                }
              : undefined
          : undefined,
      };
    });
    setServices(init);
    setExpandedService(null);
    setEquipmentSections([]);
    setEditingSectionHeader(null);
    setEditingFieldMap({});
    setNewFieldSectionId(null);
  };

  // ── Scroll to section (scoped to panel container only) ──
  const scrollToSection = (id: string) => {
    if (id === "type") {
      // Type & Category is always visible — just scroll to top
      scrollRef.current?.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setActiveSection(id);
    // Scroll tab content into view after tab switch
    setTimeout(() => {
      if (!scrollRef.current) return;
      const container = scrollRef.current;
      const el = container.querySelector(
        `[id="section-${id}"]`,
      ) as HTMLElement | null;
      if (el) {
        const elTop = el.offsetTop - container.offsetTop;
        container.scrollTo({ top: elTop - 8, behavior: "smooth" });
      }
    }, 50);
  };

  const toggleSection = (id: string) => {
    if (activeSection === id) return; // keep at least one open
    scrollToSection(id);
  };

  // ── Feature tags ──
  const addFeature = () => {
    const trimmed = featureInput.trim();
    if (trimmed && !features.includes(trimmed)) {
      setFeatures((f) => [...f, trimmed]);
    }
    setFeatureInput("");
  };

  // ── Gallery ──
  const addDemoPhoto = () => {
    const urls = [
      "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=300&h=200&fit=crop",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=200&fit=crop",
      "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=300&h=200&fit=crop",
      "https://images.unsplash.com/photo-1614149162883-504ce4d13909?w=300&h=200&fit=crop",
    ];
    const newPhoto: GalleryPhoto = {
      id: genId(),
      url: urls[photos.length % urls.length],
      name: `Photo ${photos.length + 1}`,
    };
    setPhotos((p) => [...p, newPhoto]);
  };

  // ── Service (subtype) toggle ──
  const toggleSubType = (val: string) => {
    // Detect "full" options (Full Suite, Full Suite Studio, Full Pipeline)
    const allItems = subtypeDetailConfig[studioType];
    const fullOption = allItems.find((i) => /full/i.test(i.value));
    const individualOptions = allItems
      .filter((i) => !/full/i.test(i.value))
      .map((i) => i.value);

    if (fullOption && val === fullOption.value) {
      // Toggle full: if already selected, deselect all; otherwise select all
      if (subType.includes(val)) {
        setSubType([]);
      } else {
        setSubType(allItems.map((i) => i.value));
      }
    } else {
      // Toggle individual
      const next = subType.includes(val)
        ? subType.filter((v) => v !== val)
        : [...subType, val];
      // Auto-check/uncheck full option
      if (fullOption) {
        const allIndividualsSelected = individualOptions.every((v) =>
          next.includes(v),
        );
        if (allIndividualsSelected && !next.includes(fullOption.value)) {
          next.push(fullOption.value);
        } else if (!allIndividualsSelected && next.includes(fullOption.value)) {
          const idx = next.indexOf(fullOption.value);
          if (idx > -1) next.splice(idx, 1);
        }
      }
      setSubType(next);
    }
  };

  // ── Integration toggle ──
  const toggleIntegration = (val: string) => {
    setSelectedIntegrations((prev) =>
      prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val],
    );
  };

  // ── Layout CRUD ──
  const addLayoutItem = () => {
    setLayoutItems((items) => [
      ...items,
      {
        id: genId(),
        name: "New Room",
        dimensions: "0' x 0'",
        specs: "Specify specs",
        isEditing: true,
      },
    ]);
  };
  const updateLayoutItem = (
    id: string,
    field: keyof LayoutItem,
    value: string | boolean,
  ) => {
    setLayoutItems((items) =>
      items.map((i) => (i.id === id ? { ...i, [field]: value } : i)),
    );
  };
  const deleteLayoutItem = (id: string) => {
    setLayoutItems((items) => items.filter((i) => i.id !== id));
  };

  // ── Workstation CRUD ──
  const addWorkstationItem = () => {
    setWorkstationItems((items) => [
      ...items,
      {
        id: genId(),
        name: "Component",
        specs: "Specify specs",
        isEditing: true,
      },
    ]);
  };
  const updateWorkstationItem = (
    id: string,
    field: keyof WorkstationItem,
    value: string | boolean,
  ) => {
    setWorkstationItems((items) =>
      items.map((i) => (i.id === id ? { ...i, [field]: value } : i)),
    );
  };
  const deleteWorkstationItem = (id: string) => {
    setWorkstationItems((items) => items.filter((i) => i.id !== id));
  };

  // ── Service Pricing ──
  const updateService = (
    key: string,
    field: keyof ServicePricing,
    value: any,
  ) => {
    setServices((prev) => ({
      ...prev,
      [key]: { ...prev[key], [field]: value },
    }));
  };

  // ── Volume Discount Tiers CRUD ──
  const addDiscountTier = (serviceKey: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        volumeDiscountTiers: [
          ...prev[serviceKey].volumeDiscountTiers,
          { id: genId(), days: "", percentOff: "" },
        ],
      },
    }));
  };
  const updateDiscountTier = (
    serviceKey: string,
    tierId: string,
    field: "days" | "percentOff",
    value: string,
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        volumeDiscountTiers: prev[serviceKey].volumeDiscountTiers.map((t) =>
          t.id === tierId ? { ...t, [field]: value } : t,
        ),
      },
    }));
  };
  const removeDiscountTier = (serviceKey: string, tierId: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        volumeDiscountTiers: prev[serviceKey].volumeDiscountTiers.filter(
          (t) => t.id !== tierId,
        ),
      },
    }));
  };

  // ── Deliverables CRUD ──
  const addDeliverable = (serviceKey: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        deliverables: [
          ...prev[serviceKey].deliverables,
          {
            id: genId(),
            heading: "",
            description: "",
            price: "",
            isEditing: true,
          },
        ],
      },
    }));
  };
  const updateDeliverable = (
    serviceKey: string,
    id: string,
    field: keyof DeliverableItem,
    value: string | boolean,
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        deliverables: prev[serviceKey].deliverables.map((d) =>
          d.id === id ? { ...d, [field]: value } : d,
        ),
      },
    }));
  };
  const deleteDeliverable = (serviceKey: string, id: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        deliverables: prev[serviceKey].deliverables.filter((d) => d.id !== id),
      },
    }));
  };

  // ── Policies CRUD ──
  const addPolicy = () => {
    setPolicies((items) => [
      ...items,
      {
        id: genId(),
        heading: "New Policy",
        details: "Enter policy details...",
        isEditing: true,
      },
    ]);
  };
  const updatePolicy = (
    id: string,
    field: keyof PolicyItem,
    value: string | boolean,
  ) => {
    setPolicies((items) =>
      items.map((i) => (i.id === id ? { ...i, [field]: value } : i)),
    );
  };
  const deletePolicy = (id: string) => {
    setPolicies((items) => items.filter((i) => i.id !== id));
  };

  // ── Mix Format Helpers ──
  const updateMixFormat = (
    serviceKey: string,
    formatId: string,
    field: keyof MixFormatPricing,
    value: any,
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.map((f) =>
          f.id === formatId ? { ...f, [field]: value } : f,
        ),
      },
    }));
  };

  const addMixFormatDiscountTier = (serviceKey: string, formatId: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.map((f) =>
          f.id === formatId
            ? {
                ...f,
                volumeDiscountTiers: [
                  ...f.volumeDiscountTiers,
                  { id: genId(), quantity: "", unit: "days", percentOff: "" },
                ],
              }
            : f,
        ),
      },
    }));
  };

  const updateMixFormatDiscountTier = (
    serviceKey: string,
    formatId: string,
    tierId: string,
    field: "quantity" | "unit" | "percentOff",
    value: string,
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.map((f) =>
          f.id === formatId
            ? {
                ...f,
                volumeDiscountTiers: f.volumeDiscountTiers.map((t) =>
                  t.id === tierId ? { ...t, [field]: value } : t,
                ),
              }
            : f,
        ),
      },
    }));
  };

  const removeMixFormatDiscountTier = (
    serviceKey: string,
    formatId: string,
    tierId: string,
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.map((f) =>
          f.id === formatId
            ? {
                ...f,
                volumeDiscountTiers: f.volumeDiscountTiers.filter(
                  (t) => t.id !== tierId,
                ),
              }
            : f,
        ),
      },
    }));
  };

  // ── Mix Format Helpers (Dynamic) ──
  const addMixFormat = (serviceKey: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: [
          ...(prev[serviceKey].mixFormats || []),
          {
            id: genId(),
            label: "New Format",
            isCustom: true,
            enabled: true,
            hourlyRate: "",
            dayShiftRate: "",
            dayShiftDuration: "8",
            perMinuteRate: "",
            perReelRate: "",
            fullPackagePrice: "",
            fullPackageMaxDuration: "",
            fullPackageDiscount: "",
            volumeDiscountTiers: [],
            deliverables: [],
          },
        ],
      },
    }));
  };

  const deleteMixFormat = (serviceKey: string, formatId: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.filter(
          (f) => f.id !== formatId,
        ),
      },
    }));
  };

  // ── Mix Format Deliverables Helpers ──
  const addMixDeliverable = (serviceKey: string, formatId: string) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.map((f) =>
          f.id === formatId
            ? {
                ...f,
                deliverables: [
                  ...(f.deliverables || []),
                  {
                    id: genId(),
                    heading: "",
                    description: "",
                    price: "",
                    isEditing: true,
                  },
                ],
              }
            : f,
        ),
      },
    }));
  };

  const updateMixDeliverable = (
    serviceKey: string,
    formatId: string,
    deliverableId: string,
    field: keyof DeliverableItem,
    value: string | boolean,
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.map((f) =>
          f.id === formatId
            ? {
                ...f,
                deliverables: f.deliverables?.map((d) =>
                  d.id === deliverableId ? { ...d, [field]: value } : d,
                ),
              }
            : f,
        ),
      },
    }));
  };

  const updateFullSuiteConfig = (
    serviceKey: string,
    section: keyof FullSuiteConfig,
    field: string,
    value: any,
  ) => {
    setServices((prev) => {
      const currentConfig = prev[serviceKey].fullSuiteConfig;
      if (!currentConfig) return prev;

      return {
        ...prev,
        [serviceKey]: {
          ...prev[serviceKey],
          fullSuiteConfig: {
            ...currentConfig,
            [section]: {
              ...currentConfig[section],
              [field]: value,
            },
          },
        },
      };
    });
  };

  const updateFullSuiteFormat = (
    serviceKey: string,
    formatId: string,
    field: "maxMinutes" | "price" | "enabled",
    value: boolean,
  ) => {
    setServices((prev) => {
      const service = prev[serviceKey];
      if (!service?.fullSuiteConfig?.mixMaster) return prev;

      return {
        ...prev,
        [serviceKey]: {
          ...service,
          fullSuiteConfig: {
            ...service.fullSuiteConfig,
            mixMaster: {
              ...service.fullSuiteConfig.mixMaster,
              formats: service.fullSuiteConfig.mixMaster.formats.map((f) =>
                f.id === formatId ? { ...f, [field]: value } : f,
              ),
            },
          },
        },
      };
    });
  };

  const addFullSuiteMixFormat = (serviceKey: string) => {
    setServices((prev) => {
      const config = prev[serviceKey].fullSuiteConfig;
      if (!config || !config.mixMaster) return prev;
      const mixMaster = config.mixMaster!;
      return {
        ...prev,
        [serviceKey]: {
          ...prev[serviceKey],
          fullSuiteConfig: {
            ...config,
            mixMaster: {
              ...mixMaster,
              formats: [
                ...mixMaster.formats,
                {
                  id: genId(),
                  label: "New Format",
                  enabled: true,
                  isCustom: true,
                  maxMinutes: "",
                  price: "",
                },
              ],
            },
          },
        },
      };
    });
  };

  const updateFullSuiteMixFormatField = (
    serviceKey: string,
    formatId: string,
    field: "maxMinutes" | "price",
    value: string,
  ) => {
    setServices((prev) => {
      const config = prev[serviceKey].fullSuiteConfig;
      if (!config || !config.mixMaster) return prev;
      const mixMaster = config.mixMaster;
      return {
        ...prev,
        [serviceKey]: {
          ...prev[serviceKey],
          fullSuiteConfig: {
            ...config,
            mixMaster: {
              ...mixMaster,
              formats: (mixMaster?.formats || []).map((f) =>
                f.id === formatId ? { ...f, [field]: value } : f,
              ),
            },
          },
        },
      };
    });
  };

  const updateFullSuiteMixFormatLabel = (
    serviceKey: string,
    formatId: string,
    label: string,
  ) => {
    setServices((prev) => {
      const config = prev[serviceKey].fullSuiteConfig;
      if (!config || !config.mixMaster) return prev;
      const mixMaster = config.mixMaster;
      return {
        ...prev,
        [serviceKey]: {
          ...prev[serviceKey],
          fullSuiteConfig: {
            ...config,
            mixMaster: {
              ...mixMaster,
              formats: (mixMaster?.formats || []).map((f) =>
                f.id === formatId ? { ...f, label } : f,
              ),
            },
          },
        },
      };
    });
  };

  const deleteFullSuiteMixFormat = (serviceKey: string, formatId: string) => {
    setServices((prev) => {
      const config = prev[serviceKey].fullSuiteConfig;
      if (!config || !config.mixMaster) return prev;
      const mixMaster = config.mixMaster;
      return {
        ...prev,
        [serviceKey]: {
          ...prev[serviceKey],
          fullSuiteConfig: {
            ...config,
            mixMaster: {
              ...mixMaster,
              formats: (mixMaster?.formats || []).filter(
                (f) => f.id !== formatId,
              ),
            },
          },
        },
      };
    });
  };

  const deleteMixDeliverable = (
    serviceKey: string,
    formatId: string,
    deliverableId: string,
  ) => {
    setServices((prev) => ({
      ...prev,
      [serviceKey]: {
        ...prev[serviceKey],
        mixFormats: prev[serviceKey].mixFormats?.map((f) =>
          f.id === formatId
            ? {
                ...f,
                deliverables: f.deliverables?.filter(
                  (d) => d.id !== deliverableId,
                ),
              }
            : f,
        ),
      },
    }));
  };

  // ── Save ──
  const handleSave = () => {
    onSave({
      studioType: studioTypes?.filter((item: any) =>
        item?.name?.includes(studioType),
      )?.[0]?.id,
      subType,
      name,
      location: location,
      studioState,
      about,
      features,
      responseTime,
      establishedYear,
      photos,
      selectedIntegrations,
      layoutItems,
      workstationItems,
      equipmentSections,
      services,
      policies,
    });
  };

  if (!open) return null;

  return (
    <div
      className={cn(
        "fixed right-0 top-0 bottom-0 z-[100] w-full bg-white shadow-[-8px_0_30px_rgba(0,0,0,0.12)] flex flex-col animate-in slide-in-from-right duration-300",
        showPreview ? "max-w-[1440px]" : "max-w-[920px]",
      )}
      style={{
        contain: "layout style paint",
        transition: "max-width 0.4s ease",
      }}
      onMouseDown={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* ── Header ─── */}
      <div className="shrink-0 border-b border-zinc-200 bg-white px-6 py-4 flex items-center justify-between">
        <div>
          <h2 className="text-[18px] font-semibold text-zinc-900 tracking-tight">
            Add New Studio
          </h2>
          <p className="text-[12px] text-zinc-500 mt-0.5">
            Complete all sections to list your studio
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant={showPreview ? "default" : "outline"}
            size="sm"
            className={cn(
              "h-8 text-[12px] gap-1.5",
              showPreview && "bg-[#007FFF] hover:bg-[#0066CC]",
            )}
            onClick={() => setShowPreview((p) => !p)}
          >
            {showPreview ? (
              <EyeOff className="h-3.5 w-3.5" />
            ) : (
              <Eye className="h-3.5 w-3.5" />
            )}
            {showPreview ? "Hide Preview" : "Live Preview"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-8 text-[12px] gap-1.5"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            className="h-8 text-[12px] gap-1.5 bg-[#007FFF] hover:bg-[#0066CC]"
            disabled={!name || !location || !studioState}
            onClick={handleSave}
          >
            <Save className="h-3.5 w-3.5" />
            Save Studio
          </Button>
        </div>
      </div>

      {/* ── Body (Nav + Content + Preview) ─── */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Nav */}
        <nav
          className="w-[160px] shrink-0 border-r border-zinc-100 bg-zinc-50/50 py-4 px-2 overflow-y-auto"
          style={{ overscrollBehavior: "contain" }}
        >
          <div className="space-y-0.5">
            {sectionNav.map((section) => {
              const Icon = section.icon;
              const isActive = activeSection === section.id;
              return (
                <button
                  key={section.id}
                  onClick={() => scrollToSection(section.id)}
                  className={cn(
                    "flex items-center gap-2.5 w-full text-left px-3 py-2 rounded-lg text-[12px] transition-all duration-150",
                    isActive
                      ? "bg-[#007FFF]/10 text-[#007FFF] font-medium"
                      : "text-zinc-500 hover:bg-zinc-100 hover:text-zinc-700",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-3.5 w-3.5 shrink-0",
                      isActive ? "text-[#007FFF]" : "text-zinc-400",
                    )}
                  />
                  {section.label}
                </button>
              );
            })}
          </div>

          {/* Progress indicator */}
          <Separator className="my-4" />
          <div className="px-3">
            <p className="text-[10px] text-zinc-400 uppercase tracking-wider mb-2">
              Completion
            </p>
            <div className="space-y-1.5">
              {[
                { label: "Type", done: subType.length > 0 },
                {
                  label: "Details",
                  done: !!name && !!location && !!studioState,
                },
                { label: "Gallery", done: photos.length > 0 },
                {
                  label: "Pricing",
                  done: Object.values(services).some((s) => s.enabled),
                },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2">
                  <div
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      item.done ? "bg-emerald-500" : "bg-zinc-300",
                    )}
                  />
                  <span
                    className={cn(
                      "text-[12px]",
                      item.done ? "text-emerald-600" : "text-zinc-400",
                    )}
                  >
                    {item.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </nav>

        {/* Right Content */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto flex flex-col"
          style={{ overscrollBehavior: "contain" }}
        >
          {/* ═══════════════════════════════════════════════════
                SECTION 1: Type & Category (Always Visible)
                ════��══════════════════════════════════════════════ */}
          <div className="px-5 pt-5 pb-3 shrink-0">
            <section
              id="section-type"
              className="rounded-2xl border border-zinc-200 bg-white shadow-sm overflow-hidden"
            >
              <div className="relative z-10 border-b border-zinc-100 bg-white px-5 py-4 shadow-[0_4px_20px_-12px_rgba(0,0,0,0.06)]">
                <SectionHeader
                  icon={Layers}
                  title="Type & Category"
                  subtitle="Select your studio type and specialization"
                />
              </div>

              <div className="bg-zinc-50/40 p-5 space-y-5">
                {/* Type Cards */}
                <div className="space-y-2">
                  <Label className="pl-1 text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                    Studio Type
                  </Label>
                  <div className="grid grid-cols-3 gap-2.5">
                    {studioTypes
                      ?.map((item: any) =>
                        item?.name?.split("Studio")?.[0]?.trim(),
                      )
                      .map((item: any) => {
                        const type = item as StudioType;
                        const Icon = typeIcons[type];
                        const isSelected = studioType === type;
                        return (
                          <button
                            key={type}
                            onClick={() => handleTypeChange(type)}
                            className={cn(
                              "relative flex items-center gap-3 rounded-[10px] border p-3 text-left transition-all duration-200 outline-none group",
                              isSelected
                                ? "border-[#007FFF] ring-1 ring-[#007FFF] bg-zinc-50"
                                : "border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-sm",
                            )}
                          >
                            <div
                              className={cn(
                                "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border transition-colors",
                                isSelected
                                  ? "bg-white border-zinc-200 text-zinc-900"
                                  : "bg-zinc-50 border-zinc-100 text-zinc-400 group-hover:text-zinc-600",
                              )}
                            >
                              <Icon className="h-5 w-5" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <p className="font-semibold leading-none tracking-tight text-[14px] text-zinc-900">
                                  {type}
                                </p>
                                {isSelected && (
                                  <span className="inline-flex items-center rounded-md border border-[#007FFF]/30 bg-[#007FFF]/10 px-1.5 py-0.5 text-[10px] font-medium text-[#007FFF]">
                                    Selected
                                  </span>
                                )}
                              </div>
                              <p className="font-medium truncate text-[12px] text-zinc-500">
                                {type === "Audio"
                                  ? "Recording & Mix"
                                  : type === "Video"
                                    ? "Production & Post"
                                    : "Effects & CG"}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                  </div>
                </div>

                {/* Choose Services */}
                <div className="space-y-2">
                  <Label className="pl-1 text-[11px] font-bold uppercase tracking-widest text-zinc-500">
                    Services
                  </Label>

                  {/* Info header card */}

                  {/* Service cards grid */}
                  <div className="grid grid-cols-2 gap-2.5">
                    {subtypeDetailConfig[studioType].map((item) => {
                      const isSelected = subType.includes(item.value);
                      const isFullOption = /full/i.test(item.value);
                      return (
                        <button
                          key={item.value}
                          onClick={() => toggleSubType(item.value)}
                          className={cn(
                            "relative flex items-center gap-3 rounded-xl border p-3 text-left transition-all duration-200 outline-none group",
                            isSelected
                              ? "border-[#007FFF] bg-[#007FFF]/5 shadow-sm"
                              : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50/50",
                          )}
                        >
                          {/* Checkbox circle */}
                          <div
                            className={cn(
                              "flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border transition-all duration-200",
                              isSelected
                                ? "border-[#007FFF] bg-[#007FFF] shadow-sm scale-105"
                                : "border-zinc-300 bg-white group-hover:border-zinc-400",
                            )}
                          >
                            {isSelected && (
                              <Check className="h-2.5 w-2.5 text-white stroke-[3]" />
                            )}
                          </div>

                          {/* Text */}
                          <div className="min-w-0 flex-1">
                            <p
                              className={cn(
                                "font-semibold leading-tight tracking-tight text-[14px]",
                                isSelected ? "text-[#007FFF]" : "text-zinc-700",
                              )}
                            >
                              {item.label}
                            </p>
                            <p
                              className={cn(
                                "mt-0.5 truncate text-[12px]",
                                isSelected
                                  ? "text-[#007FFF]/80"
                                  : "text-zinc-400",
                              )}
                            >
                              {item.description}
                            </p>
                          </div>

                          {/* Full suite badge */}
                          {isFullOption && (
                            <span
                              className={cn(
                                "absolute -top-2 right-2 px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-wider rounded-full border shadow-sm",
                                isSelected
                                  ? "bg-[#007FFF] text-white border-[#007FFF]"
                                  : "bg-zinc-100 text-zinc-500 border-zinc-200",
                              )}
                            >
                              All-in-one
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* ═══════════════════════════════════════════════════
                TAB BAR
                ═══════════════════════════════════════════════════ */}
          {(() => {
            const currentTab =
              activeSection === "type" ||
              !["details", "layout", "pricing", "policies"].includes(
                activeSection,
              )
                ? "details"
                : activeSection;
            const formTabs = [
              { id: "details", label: "Basic info", icon: Building2 },
              {
                id: "layout",
                label: "Layout & Equipment",
                icon: LayoutDashboard,
              },
              { id: "pricing", label: "Services & Payment", icon: CreditCard },
              { id: "policies", label: "Policies", icon: ShieldCheck },
            ];
            return (
              <>
                <div className="sticky top-0 z-10 bg-white border-b border-zinc-200 px-5 shrink-0">
                  <div className="flex gap-4">
                    {formTabs.map((tab) => {
                      const TabIcon = tab.icon;
                      const isActive = currentTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => scrollToSection(tab.id)}
                          className={cn(
                            "flex items-center gap-1.5 px-3.5 py-2.5 font-medium border-b-2 transition-all whitespace-nowrap text-[13px] text-[14px]",
                            isActive
                              ? "border-[#007FFF] text-[#007FFF]"
                              : "border-transparent text-zinc-400 hover:text-zinc-600 hover:border-zinc-300",
                          )}
                        >
                          <TabIcon
                            className={cn(
                              "h-3.5 w-3.5",
                              isActive ? "text-[#007FFF]" : "text-zinc-400",
                            )}
                          />
                          {tab.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* ═══════ TAB CONTENT ��══════ */}
                <div className="mt-2 p-5 min-h-[calc(100vh-150px)] rounded-xl border border-zinc-200 bg-white shadow-sm min-w-0">
                  {/* ─── Tab: Studio Details ─── */}
                  {currentTab === "details" && (
                    <BasicInfoSection
                      cities={cities}
                      setCities={setCities}
                      setName={setName}
                      name={name}
                      location={location}
                      setLocation={setLocation}
                      studioState={studioState}
                      setStudioState={setStudioState}
                      responseTime={responseTime}
                      setResponseTime={setResponseTime}
                      establishedYear={establishedYear}
                      setEstablishedYear={setEstablishedYear}
                      about={about}
                      setAbout={setAbout}
                      featureInput={featureInput}
                      setFeatureInput={setFeatureInput}
                      addFeature={addFeature}
                      features={features}
                      setFeatures={setFeatures}
                      studioType={studioType}
                      integrationOptions={integrationOptions}
                      selectedIntegrations={selectedIntegrations}
                      toggleIntegration={toggleIntegration}
                      addDemoPhoto={addDemoPhoto}
                      photos={photos}
                      setPhotos={setPhotos}
                    />
                  )}

                  {/* ─── Tab: Layout & Equipment ─── */}
                  {currentTab === "layout" && (
                    <LayoutAndEquipmentSection
                      subType={subType}
                      equipmentSections={equipmentSections}
                      addEquipmentSection={addEquipmentSection}
                      editingSectionHeader={editingSectionHeader}
                      toggleCollapseSection={toggleCollapseSection}
                      updateSection={updateSection}
                      setEditingSectionHeader={setEditingSectionHeader}
                      deleteEquipmentSection={deleteEquipmentSection}
                      editingFieldMap={editingFieldMap}
                      updateField={updateField}
                      toggleFieldEdit={toggleFieldEdit}
                      deleteField={deleteField}
                      newFieldSectionId={newFieldSectionId}
                      newFieldLabel={newFieldLabel}
                      setNewFieldLabel={setNewFieldLabel}
                      newFieldValue={newFieldValue}
                      setNewFieldValue={setNewFieldValue}
                      addFieldToSection={addFieldToSection}
                      setNewFieldSectionId={setNewFieldSectionId}
                    />
                  )}

                  {/* ─── Tab: Payment & Services ─── */}
                  {currentTab === "pricing" && (
                    <ServicesAndPaymentSection
                      serviceConfig={serviceConfig}
                      studioType={studioType}
                      services={services}
                      expandedService={expandedService}
                      setExpandedService={setExpandedService}
                      updateService={updateService}
                      updateFullSuiteConfig={updateFullSuiteConfig}
                      updateFullSuiteFormat={updateFullSuiteFormat}
                      updateFullSuiteMixFormatLabel={
                        updateFullSuiteMixFormatLabel
                      }
                      deleteFullSuiteMixFormat={deleteFullSuiteMixFormat}
                      updateFullSuiteMixFormatField={
                        updateFullSuiteMixFormatField
                      }
                      addFullSuiteMixFormat={addFullSuiteMixFormat}
                      addDeliverable={addDeliverable}
                      updateDeliverable={updateDeliverable}
                      deleteDeliverable={deleteDeliverable}
                      updateMixFormat={updateMixFormat}
                      deleteMixFormat={deleteMixFormat}
                      addMixFormatDiscountTier={addMixFormatDiscountTier}
                      updateMixFormatDiscountTier={updateMixFormatDiscountTier}
                      removeMixFormatDiscountTier={removeMixFormatDiscountTier}
                      addMixDeliverable={addMixDeliverable}
                      updateMixDeliverable={updateMixDeliverable}
                      addMixFormat={addMixFormat}
                      updateDiscountTier={updateDiscountTier}
                      deleteMixDeliverable={deleteMixDeliverable}
                      addDiscountTier={addDiscountTier}
                      removeDiscountTier={removeDiscountTier}
                    />
                  )}

                  {/* ─── Tab: Studio Policies ─── */}
                  {currentTab === "policies" && (
                    <section id="section-policies">
                      <div>
                        <div className="flex items-center justify-between mb-6 pb-4 border-b border-zinc-100">
                          <div className="space-y-1">
                            <h3 className="text-[15px] font-semibold text-zinc-900">
                              Studio Policies
                            </h3>
                            <p className="text-[13px] text-zinc-500">
                              Define rules, cancellation terms, and usage
                              guidelines.
                            </p>
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-8 text-[12px] font-medium gap-1.5 bg-white hover:bg-zinc-50 text-zinc-700"
                            onClick={addPolicy}
                          >
                            <Plus className="h-3.5 w-3.5" /> Add Policy
                          </Button>
                        </div>
                        <div className="space-y-3">
                          {policies.map((policy) => (
                            <div
                              key={policy.id}
                              className="group rounded-lg border border-zinc-200 bg-white p-3 hover:border-zinc-300 transition-colors"
                            >
                              {policy.isEditing ? (
                                <div className="space-y-2">
                                  <div className="flex items-center gap-2">
                                    <Input
                                      value={policy.heading}
                                      onChange={(e) =>
                                        updatePolicy(
                                          policy.id,
                                          "heading",
                                          e.target.value,
                                        )
                                      }
                                      placeholder="Policy heading"
                                      className="h-8 text-[13px] font-semibold flex-1 focus-visible:ring-[#007FFF]"
                                    />
                                    <Button
                                      type="button"
                                      variant="ghost"
                                      size="icon"
                                      className="h-8 w-8 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-md shrink-0"
                                      onClick={() => deletePolicy(policy.id)}
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </Button>
                                    <Button
                                      type="button"
                                      size="icon"
                                      className="h-8 w-8 bg-[#007FFF] hover:bg-[#0066CC] rounded-md shrink-0"
                                      onClick={() =>
                                        updatePolicy(
                                          policy.id,
                                          "isEditing",
                                          false,
                                        )
                                      }
                                    >
                                      <Check className="h-3.5 w-3.5" />
                                    </Button>
                                  </div>
                                  <Textarea
                                    value={policy.details}
                                    onChange={(e) =>
                                      updatePolicy(
                                        policy.id,
                                        "details",
                                        e.target.value,
                                      )
                                    }
                                    placeholder="Policy details..."
                                    className="min-h-[50px] text-[12px] focus-visible:ring-[#007FFF]"
                                  />
                                </div>
                              ) : (
                                <div className="flex items-start gap-3">
                                  <div className="mt-2 h-1.5 w-1.5 rounded-full bg-zinc-200 shrink-0 group-hover:bg-[#007FFF] transition-colors" />
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2">
                                      <p className="font-semibold text-zinc-900 leading-tight py-0.5 text-[14px]">
                                        {policy.heading}
                                      </p>
                                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity -mt-0.5 -mr-1">
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="icon"
                                          className="h-7 w-7 text-zinc-400 hover:text-zinc-600 rounded-md"
                                          onClick={() =>
                                            updatePolicy(
                                              policy.id,
                                              "isEditing",
                                              true,
                                            )
                                          }
                                        >
                                          <Pencil className="h-3.5 w-3.5" />
                                        </Button>
                                        <Button
                                          type="button"
                                          variant="ghost"
                                          size="icon"
                                          className="h-7 w-7 text-zinc-400 hover:text-red-500 rounded-md"
                                          onClick={() =>
                                            deletePolicy(policy.id)
                                          }
                                        >
                                          <Trash2 className="h-3.5 w-3.5" />
                                        </Button>
                                      </div>
                                    </div>
                                    <p className="text-[12px] text-zinc-500 leading-relaxed mt-0.5">
                                      {policy.details}
                                    </p>
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </section>
                  )}
                </div>
              </>
            );
          })()}
        </div>

        {/* ═══════════════════════════════════════════════════
              LIVE PREVIEW PANEL
              ═══════════════════════════════════════════════════ */}
        {showPreview && (
          <div className="w-[480px] shrink-0 border-l border-zinc-200 bg-white flex flex-col overflow-hidden">
            {/* Preview header */}
            <div className="shrink-0 border-b border-zinc-100 bg-zinc-50/50">
              <div className="px-5 py-3 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-6 w-6 items-center justify-center rounded-md bg-[#007FFF]/10">
                    <Eye className="h-3.5 w-3.5 text-[#007FFF]" />
                  </div>
                  <span className="text-[13px] font-semibold text-zinc-700">
                    Live Preview
                  </span>
                </div>
                <span className="text-[10px] text-zinc-400 uppercase tracking-wider bg-zinc-100 rounded-full px-2 py-0.5">
                  Updates in real-time
                </span>
              </div>
              {/* View Toggle */}
              <div className="px-5 pb-3 flex gap-1">
                <button
                  type="button"
                  onClick={() => setPreviewMode("listing")}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-medium transition-all",
                    previewMode === "listing"
                      ? "bg-[#007FFF] text-white shadow-sm"
                      : "bg-white border border-zinc-200 text-zinc-500 hover:border-zinc-300 hover:text-zinc-700",
                  )}
                >
                  <Building2 className="h-3.5 w-3.5" />
                  Listing View
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewMode("booking")}
                  className={cn(
                    "flex-1 flex items-center justify-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-medium transition-all",
                    previewMode === "booking"
                      ? "bg-[#007FFF] text-white shadow-sm"
                      : "bg-white border border-zinc-200 text-zinc-500 hover:border-zinc-300 hover:text-zinc-700",
                  )}
                >
                  <CreditCard className="h-3.5 w-3.5" />
                  Booking Form View
                </button>
              </div>
            </div>

            {/* Preview content */}
            <div
              className="flex-1 overflow-y-auto bg-white"
              style={{ overscrollBehavior: "contain" }}
            >
              {/* ═══════════════════════════════════════════════
                    LISTING VIEW
                    ═══════════════════════════════════════════════ */}
              {previewMode === "listing" && (
                <>
                  {/* ── Gallery Hero ── */}
                  <div className="relative">
                    {photos.length > 0 ? (
                      <div className="relative">
                        <div className="h-[180px] overflow-hidden">
                          <img
                            src={photos[0].url}
                            alt={photos[0].name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        {photos.length > 1 && (
                          <div className="grid grid-cols-3 gap-[1px] bg-zinc-200">
                            {photos.slice(1, 4).map((p, idx) => (
                              <div
                                key={p.id}
                                className="relative h-[56px] overflow-hidden"
                              >
                                <img
                                  src={p.url}
                                  alt={p.name}
                                  className="w-full h-full object-cover"
                                />
                                {idx === 2 && photos.length > 4 && (
                                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                                    <span className="text-white text-[13px] font-semibold">
                                      +{photos.length - 4}
                                    </span>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="h-[180px] bg-zinc-50 flex flex-col items-center justify-center border-b border-zinc-100">
                        <ImageIcon className="h-8 w-8 text-zinc-200 mb-1.5" />
                        <p className="text-[13px] text-zinc-300">
                          No photos yet
                        </p>
                      </div>
                    )}
                  </div>

                  {/* ── Title Card ── */}
                  <div className="px-5 pt-5 pb-4 border-b border-zinc-100">
                    <div className="flex items-center gap-2 mb-2.5 flex-wrap">
                      {(() => {
                        {
                          console.log(location, "loc");
                        }
                        const TIcon = typeIcons[studioType];
                        return (
                          <span className="inline-flex items-center gap-1.5 rounded-[10px] px-2.5 py-1 text-[12px] font-semibold bg-zinc-900/8 text-zinc-700 border border-zinc-900/12">
                            <TIcon className="h-3.5 w-3.5" />
                            {studioType}
                          </span>
                        );
                      })()}
                      {subType
                        .filter((s) => !/full/i.test(s))
                        .slice(0, 3)
                        .map((s) => (
                          <span
                            key={s}
                            className="inline-flex rounded-[10px] bg-zinc-900/8 text-zinc-700 border border-zinc-900/12 text-[12px] font-semibold px-2.5 py-1"
                          >
                            {s}
                          </span>
                        ))}
                      {subType.filter((s) => !/full/i.test(s)).length > 3 && (
                        <span className="text-[12px] text-zinc-500">
                          +{subType.filter((s) => !/full/i.test(s)).length - 3}
                        </span>
                      )}
                    </div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <h3 className="text-[18px] font-semibold text-zinc-900 tracking-tight truncate">
                          {name || (
                            <span className="text-zinc-300 italic">
                              Studio Name
                            </span>
                          )}
                        </h3>

                        {(location || studioState) && (
                          <div className="flex items-center gap-1.5 mt-1">
                            <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                            <span className="text-[13px] text-zinc-500 truncate">
                              {[
                                cities?.filter(
                                  (item: any) => item?.id === location,
                                )?.[0]?.name,
                                studioState,
                              ]
                                .filter(Boolean)
                                .join(", ")}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Quick stats */}
                    {(responseTime ||
                      establishedYear ||
                      selectedIntegrations.length > 0) && (
                      <div className="flex items-center gap-2.5 mt-3.5 flex-wrap">
                        {responseTime && (
                          <div className="flex items-center gap-1.5 bg-zinc-100 rounded-md px-2.5 py-1">
                            <Zap className="h-3.5 w-3.5 text-zinc-500" />
                            <span className="text-[12px] text-zinc-600 font-medium">
                              {responseTime}
                            </span>
                          </div>
                        )}
                        {establishedYear && (
                          <div className="flex items-center gap-1.5 bg-zinc-100 rounded-md px-2.5 py-1">
                            <Calendar className="h-3.5 w-3.5 text-zinc-500" />
                            <span className="text-[12px] text-zinc-600 font-medium">
                              Est. {establishedYear}
                            </span>
                          </div>
                        )}
                        {selectedIntegrations.length > 0 && (
                          <div className="flex items-center gap-1.5 bg-zinc-100 rounded-md px-2.5 py-1">
                            <Cable className="h-3.5 w-3.5 text-zinc-500" />
                            <span className="text-[12px] text-zinc-600 font-medium">
                              {selectedIntegrations.length} integrations
                            </span>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* ── About ── */}
                  {about && (
                    <div className="px-5 pt-4 pb-4 border-b border-zinc-100">
                      <p className="text-[12px] text-zinc-400 uppercase tracking-[0.08em] font-semibold mb-2">
                        About
                      </p>
                      <p className="text-[14px] text-zinc-600 leading-relaxed line-clamp-4">
                        {about}
                      </p>
                    </div>
                  )}

                  {/* ── Amenities ── */}
                  {features.length > 0 && (
                    <div className="px-5 pt-4 pb-4 border-b border-zinc-100">
                      <p className="text-[12px] text-zinc-400 uppercase tracking-[0.08em] font-semibold mb-3">
                        Amenities
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {features.map((f) => (
                          <span
                            key={f}
                            className="inline-flex items-center gap-1.5 rounded-[10px] bg-zinc-50 border border-zinc-200 text-zinc-700 px-2 py-1 text-[13px]"
                          >
                            <Check className="h-3.5 w-3.5 text-[#007FFF]" />
                            {f}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ── Equipment ── */}
                  {equipmentSections.length > 0 && (
                    <div className="px-5 pt-4 pb-4 border-b border-zinc-100">
                      <p className="text-[12px] text-zinc-400 uppercase tracking-[0.08em] font-semibold mb-3">
                        Equipment & Specs
                      </p>
                      <div className="space-y-2.5">
                        {equipmentSections.slice(0, 5).map((sec) => (
                          <div
                            key={sec.id}
                            className="rounded-xl border border-zinc-200 overflow-hidden"
                          >
                            <div className="flex items-center gap-2 px-3.5 py-2.5 bg-zinc-50">
                              <div className="h-2 w-2 rounded-full bg-[#007FFF]" />
                              <span className="text-[13px] font-medium text-zinc-800 flex-1 truncate">
                                {sec.title}
                              </span>
                              <span className="text-[11px] text-zinc-400 bg-white rounded-full border border-zinc-200 px-2 py-0.5 font-medium">
                                {sec.fields.length}
                              </span>
                            </div>
                            <div className="px-3.5 py-2 bg-white">
                              {sec.fields.slice(0, 3).map((f) => (
                                <div
                                  key={f.id}
                                  className="flex items-baseline gap-2.5 py-1.5 border-b border-zinc-50 last:border-0"
                                >
                                  <span className="text-[12px] text-zinc-400 shrink-0 w-[100px] truncate">
                                    {f.label}
                                  </span>
                                  <span className="text-[13px] text-zinc-700 truncate">
                                    {f.value}
                                  </span>
                                </div>
                              ))}
                              {sec.fields.length > 3 && (
                                <p className="text-[12px] text-[#007FFF] py-1.5 font-medium">
                                  +{sec.fields.length - 3} more
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                        {equipmentSections.length > 5 && (
                          <p className="text-[13px] text-[#007FFF] font-medium text-center pt-1">
                            +{equipmentSections.length - 5} more sections
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ── Integrations ── */}
                  {selectedIntegrations.length > 0 && (
                    <div className="px-5 pt-4 pb-4 border-b border-zinc-100">
                      <p className="text-[12px] text-zinc-400 uppercase tracking-[0.08em] font-semibold mb-3">
                        Workflows
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {selectedIntegrations.map((intg) => (
                          <span
                            key={intg}
                            className="inline-flex items-center gap-1.5 rounded-full bg-[#007FFF]/6 border border-[#007FFF]/12 text-[13px] text-zinc-700 px-3 py-1.5"
                          >
                            <Globe className="h-3.5 w-3.5 text-[#007FFF]" />
                            {intg}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* ── Policies ── */}
                  {policies.length > 0 && (
                    <div className="px-5 pt-4 pb-4 border-b border-zinc-100">
                      <p className="text-[12px] text-zinc-400 uppercase tracking-[0.08em] font-semibold mb-3">
                        Policies
                      </p>
                      <div className="space-y-3">
                        {policies.slice(0, 4).map((p) => (
                          <div key={p.id} className="flex items-start gap-3">
                            <div className="mt-[7px] h-1.5 w-1.5 rounded-full bg-[#007FFF] shrink-0" />
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-zinc-800 text-[14px]">
                                {p.heading}
                              </p>
                              <p className="text-zinc-400 line-clamp-1 mt-0.5 text-[13px]">
                                {p.details}
                              </p>
                            </div>
                          </div>
                        ))}
                        {policies.length > 4 && (
                          <p className="text-[12px] text-[#007FFF] font-medium pl-8">
                            +{policies.length - 4} more policies
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* ── Empty state ── */}
                  {!name &&
                    !location &&
                    !studioState &&
                    !about &&
                    photos.length === 0 &&
                    subType.length === 0 &&
                    features.length === 0 &&
                    equipmentSections.length === 0 && (
                      <div className="flex flex-col items-center justify-center py-20 text-center px-6">
                        <div className="relative mb-5">
                          <div className="h-16 w-16 rounded-2xl bg-[#007FFF]/8 border border-[#007FFF]/10 flex items-center justify-center">
                            <Eye className="h-7 w-7 text-[#007FFF]/25" />
                          </div>
                          <div className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-[#007FFF]/15 animate-pulse" />
                        </div>
                        <h4 className="text-[15px] font-semibold text-zinc-400">
                          Your listing preview
                        </h4>
                        <p className="text-[13px] text-zinc-400 mt-1.5 max-w-[240px] leading-relaxed">
                          Start filling the form — your studio listing will
                          build up here in real-time.
                        </p>
                      </div>
                    )}
                </>
              )}

              {/* ═══════════════════════════════════════════════
                    BOOKING FORM VIEW
                    ═══════════════════════════════════════════════ */}
              {previewMode === "booking" &&
                (() => {
                  const enabledServices = serviceConfig[studioType].filter(
                    (sc) => services[sc.key]?.enabled,
                  );
                  const firstEnabled = enabledServices[0];
                  const activeSvc = firstEnabled
                    ? services[firstEnabled.key]
                    : null;
                  const activeLabel = firstEnabled?.label || "";

                  // Gather icons for service tabs
                  const svcIcons: Record<string, typeof Mic2> = {
                    voiceDialogue: Mic2,
                    soundDesign: Volume2,
                    mixMastering: Sliders,
                    fullSuite: Headphones,
                    editing: Scissors,
                    diColourist: Palette,
                    fullSuiteStudio: MonitorPlay,
                    compositing: Aperture,
                    animation3d: Box,
                    fullPipeline: Wand2,
                  };

                  if (enabledServices.length === 0) {
                    return (
                      <div className="flex flex-col items-center justify-center py-20 text-center px-6">
                        <div className="relative mb-5">
                          <div className="h-16 w-16 rounded-2xl bg-[#007FFF]/8 border border-[#007FFF]/10 flex items-center justify-center">
                            <CreditCard className="h-7 w-7 text-[#007FFF]/25" />
                          </div>
                          <div className="absolute -top-1 -right-1 h-3.5 w-3.5 rounded-full bg-[#007FFF]/15 animate-pulse" />
                        </div>
                        <h4 className="text-[14px] font-semibold text-zinc-400">
                          Booking form preview
                        </h4>
                        <p className="text-[12px] text-zinc-400 mt-1.5 max-w-[240px] leading-relaxed">
                          Enable services in the "Services & Payment" tab to see
                          how the producer booking form will appear.
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="px-4 py-4 space-y-4">
                      {/* ── SELECT SERVICE ── */}
                      <div>
                        <p className="text-[10px] text-zinc-900 uppercase tracking-[0.12em] font-semibold mb-2">
                          Select Service
                        </p>
                        <div className="flex gap-1.5 flex-wrap">
                          {enabledServices.map((sc, idx) => {
                            const SIcon = svcIcons[sc.key] || Layers;
                            const isFirst = idx === 0;
                            return (
                              <div
                                key={sc.key}
                                className={cn(
                                  "flex flex-col items-center gap-1 rounded-lg border px-3 py-2 min-w-[72px] text-center transition-all cursor-default",
                                  isFirst
                                    ? "border-zinc-900 bg-zinc-900 text-white shadow-sm"
                                    : "border-zinc-200 bg-white text-zinc-500 hover:border-zinc-300",
                                )}
                              >
                                <SIcon
                                  className={cn(
                                    "h-3.5 w-3.5",
                                    isFirst ? "text-white" : "text-zinc-400",
                                  )}
                                />
                                <span
                                  className={cn(
                                    "text-[9px] font-semibold leading-tight",
                                    isFirst ? "text-white" : "text-zinc-600",
                                  )}
                                >
                                  {sc.label
                                    .replace("Recording", "")
                                    .replace("Suite", "Suite")
                                    .replace("& Dialogue", "& Dialogue")
                                    .trim()
                                    .split(" ")
                                    .slice(0, 2)
                                    .join("\n")}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* ── SELECT RATE PLAN ── */}
                      {activeSvc && (
                        <div>
                          <p className="text-[10px] text-zinc-900 uppercase tracking-[0.12em] font-semibold mb-2">
                            Select Rate Plan
                          </p>

                          {/* Hourly Rate Card */}
                          {(activeSvc.rateType === "standard" ||
                            !activeSvc.rateType) &&
                            activeSvc.hourlyRate && (
                              <div className="rounded-lg border border-zinc-900 p-3 bg-white">
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-[10px] font-semibold text-zinc-900 uppercase tracking-wide">
                                    Hourly Rate
                                  </span>
                                  <span className="text-[9px] font-semibold bg-emerald-100 text-emerald-700 rounded-full px-1.5 py-0.5">
                                    Selected
                                  </span>
                                </div>
                                <div className="flex items-end justify-between">
                                  <div>
                                    <span className="text-[18px] font-semibold text-zinc-900">
                                      ₹{activeSvc.hourlyRate}
                                    </span>
                                    <span className="text-[10px] text-zinc-400 ml-1">
                                      Total Amt
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 bg-zinc-50">
                                    <span className="text-[13px] font-semibold text-zinc-900">
                                      2
                                    </span>
                                    <span className="text-[9px] text-zinc-400 uppercase tracking-wider">
                                      Hours
                                    </span>
                                  </div>
                                </div>
                              </div>
                            )}

                          {/* Per-minute Rate Card */}
                          {activeSvc.rateType === "minute_reel" &&
                            activeSvc.perMinuteRate && (
                              <div className="rounded-lg border border-zinc-900 p-3 bg-white">
                                <div className="flex items-center justify-between mb-1.5">
                                  <span className="text-[10px] font-semibold text-zinc-900 uppercase tracking-wide">
                                    Per Minute Rate
                                  </span>
                                  <span className="text-[9px] font-semibold bg-emerald-100 text-emerald-700 rounded-full px-1.5 py-0.5">
                                    Selected
                                  </span>
                                </div>
                                <div className="flex items-end justify-between">
                                  <div>
                                    <span className="text-[18px] font-semibold text-zinc-900">
                                      ₹{activeSvc.perMinuteRate}
                                    </span>
                                    <span className="text-[10px] text-zinc-400 ml-1">
                                      /min
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 bg-zinc-50">
                                    <span className="text-[13px] font-semibold text-zinc-900">
                                      30
                                    </span>
                                    <span className="text-[9px] text-zinc-400 uppercase tracking-wider">
                                      Mins
                                    </span>
                                  </div>
                                </div>
                              </div>
                            )}

                          {/* Mix & Master Format Cards */}
                          {activeSvc.rateType === "mix_master" &&
                            activeSvc.mixFormats &&
                            (() => {
                              const activeFormats = activeSvc.mixFormats.filter(
                                (f) => f.enabled,
                              );
                              const firstFmt = activeFormats[0];
                              if (!firstFmt) return null;
                              return (
                                <div className="rounded-lg border border-zinc-900 p-3 bg-white">
                                  <div className="flex items-center justify-between mb-1.5">
                                    <span className="text-[10px] font-semibold text-zinc-900 uppercase tracking-wide">
                                      {firstFmt.label}
                                    </span>
                                    <span className="text-[9px] font-semibold bg-emerald-100 text-emerald-700 rounded-full px-1.5 py-0.5">
                                      Selected
                                    </span>
                                  </div>
                                  <div className="flex items-end justify-between">
                                    <div>
                                      <span className="text-[18px] font-semibold text-zinc-900">
                                        ₹
                                        {firstFmt.perMinuteRate ||
                                          firstFmt.hourlyRate ||
                                          "—"}
                                      </span>
                                      <span className="text-[10px] text-zinc-400 ml-1">
                                        {firstFmt.perMinuteRate
                                          ? "/min"
                                          : "/hr"}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1 rounded-md border border-zinc-200 px-2 py-1 bg-zinc-50">
                                      <span className="text-[13px] font-semibold text-zinc-900">
                                        30
                                      </span>
                                      <span className="text-[9px] text-zinc-400 uppercase tracking-wider">
                                        {firstFmt.perMinuteRate
                                          ? "Mins"
                                          : "Hours"}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              );
                            })()}
                        </div>
                      )}

                      {/* ── REQUESTED SLOT ── */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-[10px] text-zinc-900 uppercase tracking-[0.12em] font-semibold">
                            Requested Slot
                          </p>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-zinc-400">
                              Multi-day
                            </span>
                            <div className="w-7 h-[16px] rounded-full bg-zinc-200 relative cursor-default">
                              <div className="absolute left-[2px] top-[2px] h-[12px] w-[12px] rounded-full bg-white shadow-sm transition-all" />
                            </div>
                          </div>
                        </div>

                        {/* Date */}
                        <div className="mb-2">
                          <p className="text-[9px] text-zinc-400 uppercase tracking-wider mb-1">
                            Date
                          </p>
                          <div className="flex items-center gap-2 rounded-lg border border-zinc-200 px-3 py-2 bg-white">
                            <CalendarDays className="h-3.5 w-3.5 text-zinc-400" />
                            <span className="text-[12px] text-zinc-700 flex-1">
                              11/12/2025
                            </span>
                            <Calendar className="h-3.5 w-3.5 text-zinc-300" />
                          </div>
                        </div>

                        {/* Start / End time */}
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <p className="text-[9px] text-zinc-400 uppercase tracking-wider mb-1">
                              Start Time
                            </p>
                            <div className="flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-2 bg-white">
                              <Clock className="h-3 w-3 text-zinc-400" />
                              <span className="text-[12px] text-zinc-700 flex-1">
                                11:00 AM
                              </span>
                            </div>
                          </div>
                          <div>
                            <p className="text-[9px] text-zinc-400 uppercase tracking-wider mb-1">
                              End Time
                            </p>
                            <div className="flex items-center gap-1.5 rounded-lg border border-zinc-200 px-3 py-2 bg-white">
                              <Clock className="h-3 w-3 text-zinc-400" />
                              <span className="text-[12px] text-zinc-700 flex-1">
                                01:00 PM
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* ── DAY SHIFT & PACKAGE CARDS ── */}
                      {activeSvc && (
                        <div className="space-y-2">
                          {activeSvc.dayShiftRate && (
                            <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                              <p className="text-[9px] text-zinc-400 uppercase tracking-wider font-semibold mb-0.5">
                                Daily Rate ({activeSvc.dayShiftDuration || "8"}{" "}
                                Hrs Shift)
                              </p>
                              <div className="flex items-baseline gap-1">
                                <span className="text-[16px] font-semibold text-zinc-900">
                                  ₹{activeSvc.dayShiftRate}
                                </span>
                                <span className="text-[10px] text-zinc-400">
                                  / day
                                </span>
                              </div>
                            </div>
                          )}
                          {activeSvc.fullPackagePrice && (
                            <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                              <p className="text-[9px] text-zinc-400 uppercase tracking-wider font-semibold mb-0.5">
                                Full Movie Package
                              </p>
                              <div className="flex items-baseline gap-1">
                                <span className="text-[16px] font-semibold text-zinc-900">
                                  ₹{activeSvc.fullPackagePrice}
                                </span>
                                <span className="text-[10px] text-zinc-400">
                                  / hr (bulk)
                                </span>
                              </div>
                              {activeSvc.fullPackageMaxDuration && (
                                <p className="text-[9px] text-zinc-400 mt-0.5">
                                  Up to {activeSvc.fullPackageMaxDuration} hrs
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      )}

                      {/* ── DELIVERABLES & MASTERING ── */}
                      {activeSvc &&
                        activeSvc.deliverables &&
                        activeSvc.deliverables.length > 0 && (
                          <div>
                            <p className="text-[10px] text-zinc-900 uppercase tracking-[0.12em] font-semibold mb-2">
                              Deliverables & Mastering
                            </p>
                            <div className="space-y-1.5">
                              {activeSvc.deliverables.map((del) => (
                                <div
                                  key={del.id}
                                  className="flex items-center gap-2.5 rounded-lg border border-zinc-100 bg-zinc-50/50 px-3 py-2"
                                >
                                  <div className="h-4 w-4 rounded-full border-2 border-zinc-300 shrink-0" />
                                  <div className="flex-1 min-w-0">
                                    <p className="text-[10px] font-semibold text-zinc-800 uppercase tracking-wide">
                                      {del.heading}
                                    </p>
                                    <p className="text-[9px] text-zinc-400 truncate">
                                      {del.description}
                                    </p>
                                  </div>
                                  {del.price && (
                                    <span className="text-[12px] font-semibold text-zinc-700 shrink-0">
                                      +₹{del.price}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                      {/* ── Mix Format Deliverables (for mix_master type) ── */}
                      {activeSvc?.rateType === "mix_master" &&
                        activeSvc.mixFormats &&
                        (() => {
                          const allDeliverables = activeSvc.mixFormats
                            .filter(
                              (f) =>
                                f.enabled &&
                                f.deliverables &&
                                f.deliverables.length > 0,
                            )
                            .flatMap((f) => f.deliverables || []);
                          if (allDeliverables.length === 0) return null;
                          return (
                            <div>
                              <p className="text-[10px] text-zinc-900 uppercase tracking-[0.12em] font-semibold mb-2">
                                Deliverables & Mastering
                              </p>
                              <div className="space-y-1.5">
                                {allDeliverables.map((del) => (
                                  <div
                                    key={del.id}
                                    className="flex items-center gap-2.5 rounded-lg border border-zinc-100 bg-zinc-50/50 px-3 py-2"
                                  >
                                    <div className="h-4 w-4 rounded-full border-2 border-zinc-300 shrink-0" />
                                    <div className="flex-1 min-w-0">
                                      <p className="text-[10px] font-semibold text-zinc-800 uppercase tracking-wide">
                                        {del.heading}
                                      </p>
                                      <p className="text-[9px] text-zinc-400 truncate">
                                        {del.description}
                                      </p>
                                    </div>
                                    {del.price && (
                                      <span className="text-[12px] font-semibold text-zinc-700 shrink-0">
                                        +₹{del.price}
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })()}

                      {/* ── Full Suite Breakdown ── */}
                      {activeSvc?.fullSuiteConfig && (
                        <div>
                          <p className="text-[10px] text-zinc-900 uppercase tracking-[0.12em] font-semibold mb-2">
                            Package Breakdown
                          </p>
                          <div className="space-y-1.5">
                            {activeSvc.fullSuiteConfig.dubbing?.enabled && (
                              <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="text-[10px] font-semibold text-zinc-700 uppercase tracking-wide">
                                      Dubbing / Voice
                                    </p>
                                    {activeSvc.fullSuiteConfig.dubbing
                                      .includedHours && (
                                      <p className="text-[9px] text-zinc-400 mt-0.5">
                                        {
                                          activeSvc.fullSuiteConfig.dubbing
                                            .includedHours
                                        }{" "}
                                        hrs included
                                        {activeSvc.fullSuiteConfig.dubbing
                                          .includedDays
                                          ? ` (~${activeSvc.fullSuiteConfig.dubbing.includedDays} days)`
                                          : ""}
                                      </p>
                                    )}
                                  </div>
                                  {activeSvc.fullSuiteConfig.dubbing.price && (
                                    <span className="text-[14px] font-semibold text-zinc-900">
                                      ₹{activeSvc.fullSuiteConfig.dubbing.price}
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                            {activeSvc.fullSuiteConfig.songRecording
                              ?.enabled && (
                              <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="text-[10px] font-semibold text-zinc-700 uppercase tracking-wide">
                                      Song Recording
                                    </p>
                                    {activeSvc.fullSuiteConfig.songRecording
                                      .songCount && (
                                      <p className="text-[9px] text-zinc-400 mt-0.5">
                                        {
                                          activeSvc.fullSuiteConfig
                                            .songRecording.songCount
                                        }{" "}
                                        songs
                                      </p>
                                    )}
                                  </div>
                                  {activeSvc.fullSuiteConfig.songRecording
                                    .price && (
                                    <span className="text-[14px] font-semibold text-zinc-900">
                                      ₹
                                      {
                                        activeSvc.fullSuiteConfig.songRecording
                                          .price
                                      }
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                            {activeSvc.fullSuiteConfig.soundDesign?.enabled && (
                              <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="text-[10px] font-semibold text-zinc-700 uppercase tracking-wide">
                                      Sound Design
                                    </p>
                                    {activeSvc.fullSuiteConfig.soundDesign
                                      .maxMinutes && (
                                      <p className="text-[9px] text-zinc-400 mt-0.5">
                                        Up to{" "}
                                        {
                                          activeSvc.fullSuiteConfig.soundDesign
                                            .maxMinutes
                                        }{" "}
                                        mins
                                      </p>
                                    )}
                                  </div>
                                  {activeSvc.fullSuiteConfig.soundDesign
                                    .price && (
                                    <span className="text-[14px] font-semibold text-zinc-900">
                                      ₹
                                      {
                                        activeSvc.fullSuiteConfig.soundDesign
                                          .price
                                      }
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                            {activeSvc.fullSuiteConfig.offlineEditing
                              ?.enabled && (
                              <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="text-[10px] font-semibold text-zinc-700 uppercase tracking-wide">
                                      Offline Editing
                                    </p>
                                    {activeSvc.fullSuiteConfig.offlineEditing
                                      .totalHours && (
                                      <p className="text-[9px] text-zinc-400 mt-0.5">
                                        {
                                          activeSvc.fullSuiteConfig
                                            .offlineEditing.totalHours
                                        }{" "}
                                        hrs total
                                        {Number(
                                          activeSvc.fullSuiteConfig
                                            .offlineEditing.totalHours,
                                        ) >= 8
                                          ? ` (~${Math.ceil(Number(activeSvc.fullSuiteConfig.offlineEditing.totalHours) / 8)} days)`
                                          : ""}
                                      </p>
                                    )}
                                  </div>
                                  {activeSvc.fullSuiteConfig.offlineEditing
                                    .price && (
                                    <span className="text-[14px] font-semibold text-zinc-900">
                                      ₹
                                      {
                                        activeSvc.fullSuiteConfig.offlineEditing
                                          .price
                                      }
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                            {activeSvc.fullSuiteConfig.diColorGrading
                              ?.enabled && (
                              <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5">
                                <div className="flex items-center justify-between">
                                  <div>
                                    <p className="text-[10px] font-semibold text-zinc-700 uppercase tracking-wide">
                                      DI & Colour Grading
                                    </p>
                                    {activeSvc.fullSuiteConfig.diColorGrading
                                      .totalMinutes && (
                                      <p className="text-[9px] text-zinc-400 mt-0.5">
                                        {
                                          activeSvc.fullSuiteConfig
                                            .diColorGrading.totalMinutes
                                        }{" "}
                                        mins total
                                      </p>
                                    )}
                                  </div>
                                  {activeSvc.fullSuiteConfig.diColorGrading
                                    .price && (
                                    <span className="text-[14px] font-semibold text-zinc-900">
                                      ₹
                                      {
                                        activeSvc.fullSuiteConfig.diColorGrading
                                          .price
                                      }
                                    </span>
                                  )}
                                </div>
                              </div>
                            )}
                            {activeSvc.fullSuiteConfig.mixMaster?.enabled &&
                              activeSvc.fullSuiteConfig.mixMaster.formats.some(
                                (f) => f.enabled,
                              ) && (
                                <div className="rounded-lg bg-zinc-50 border border-zinc-100 px-3 py-2.5 space-y-1.5">
                                  <p className="text-[10px] font-semibold text-zinc-700 uppercase tracking-wide">
                                    Mix & Mastering
                                  </p>
                                  {activeSvc.fullSuiteConfig.mixMaster.formats
                                    .filter((f) => f.enabled)
                                    .map((fmt) => (
                                      <div
                                        key={fmt.id}
                                        className="flex items-center justify-between pl-2 border-l-2 border-[#007FFF]/30"
                                      >
                                        <div>
                                          <p className="text-[10px] text-zinc-600">
                                            {fmt.label}
                                          </p>
                                          {fmt.maxMinutes && (
                                            <p className="text-[9px] text-zinc-400">
                                              {fmt.maxMinutes} mins
                                            </p>
                                          )}
                                        </div>
                                        {fmt.price && (
                                          <span className="text-[12px] font-semibold text-zinc-900">
                                            ₹{fmt.price}
                                          </span>
                                        )}
                                      </div>
                                    ))}
                                </div>
                              )}
                          </div>
                        </div>
                      )}

                      {/* Volume Discounts */}
                      {activeSvc &&
                        activeSvc.volumeDiscountTiers.length > 0 && (
                          <div>
                            <p className="text-[10px] text-zinc-900 uppercase tracking-[0.12em] font-semibold mb-2">
                              Volume Discounts
                            </p>
                            <div className="space-y-1">
                              {activeSvc.volumeDiscountTiers.map((tier) => (
                                <div
                                  key={tier.id}
                                  className="flex items-center justify-between rounded-md bg-emerald-50/50 border border-emerald-100 px-3 py-2"
                                >
                                  <span className="text-[10px] text-emerald-700">
                                    {tier.days}+ days booked
                                  </span>
                                  <span className="text-[10px] font-semibold text-emerald-700">
                                    {tier.percentOff}% off
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                    </div>
                  );
                })()}

              <div className="h-6" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Section Header helper ─────────────────────────────────

function SectionHeader({
  icon: Icon,
  title,
  subtitle,
}: {
  icon: typeof Layers;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-center gap-3">
      <div>
        <h3 className="font-semibold text-zinc-900 text-[16px]">{title}</h3>
        <p className="text-zinc-400 text-[12px]">{subtitle}</p>
      </div>
    </div>
  );
}
