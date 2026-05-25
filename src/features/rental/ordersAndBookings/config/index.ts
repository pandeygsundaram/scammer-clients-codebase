import {
  AlertCircle,
  Camera,
  CheckCircle2,
  Clapperboard,
  MapPin,
  Mic2,
  Moon,
  Shirt,
  Sun,
  Sunrise,
  Sunset,
  Timer,
  Truck,
  XCircle,
} from "lucide-react";
import { BookingStatus, PaymentStatus } from "../../studio/types/addStudio";
import { BookingLineItem, InventoryType } from "../types";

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
    Paid: {
      className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    },
    Pending: {
      className: "bg-amber-50 text-amber-700 border-amber-200",
    },
    Partial: {
      className: "bg-sky-50 text-sky-700 border-sky-200",
    },
    Refunded: {
      className: "bg-zinc-50 text-zinc-500 border-zinc-200",
    },
  };

export const inventoryTypeConfig: Record<
  InventoryType,
  {
    icon: React.ElementType;
    color: string;
    bg: string;
    border: string;
  }
> = {
  Studio: {
    icon: Mic2,
    color: "text-violet-600",
    bg: "bg-violet-50",
    border: "border-violet-200/60",
  },
  Equipment: {
    icon: Camera,
    color: "text-sky-600",
    bg: "bg-sky-50",
    border: "border-sky-200/60",
  },
  Vehicle: {
    icon: Truck,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200/60",
  },
  Location: {
    icon: MapPin,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-200/60",
  },
  Prop: {
    icon: Clapperboard,
    color: "text-rose-600",
    bg: "bg-rose-50",
    border: "border-rose-200/60",
  },
  Costume: {
    icon: Shirt,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
    border: "border-indigo-200/60",
  },
};

// ── Call Sheet Shifts (Equipment) ──────────────────────────
export const CALL_SHIFTS: {
  id: string;
  label: string;
  time: string;
  hours: number;
  icon: React.ElementType;
  color: string;
  bg: string;
  border: string;
}[] = [
  {
    id: "regular",
    label: "Regular",
    time: "07AM – 06PM",
    hours: 11,
    icon: Sun,
    color: "text-sky-600",
    bg: "bg-sky-50",
    border: "border-sky-200",
  },
  {
    id: "afternoon",
    label: "Afternoon",
    time: "02PM – 10PM",
    hours: 8,
    icon: Sunset,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
  },
  {
    id: "night",
    label: "Night",
    time: "07PM – 02AM",
    hours: 7,
    icon: Moon,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
  },
  {
    id: "early",
    label: "Early Morning",
    time: "04AM – 10AM",
    hours: 6,
    icon: Sunrise,
    color: "text-rose-600",
    bg: "bg-rose-50",
    border: "border-rose-200",
  },
];

// ── Equipment Rental Bundles (multi-item orders) ───────────
export const EQUIPMENT_BUNDLES: BookingLineItem[][] = [
  [
    // Full Production Package (4 items) — Camera + Lights + Gimbal + Audio
    {
      id: "EQP-001",
      type: "Equipment",
      name: "RED V-Raptor XL 8K",
      location: "Warehouse A, Andheri",
      rate: "₹15,000/day",
      rateNum: 15000,
    },
    {
      id: "EQP-002",
      type: "Equipment",
      name: "ARRI SkyPanel S60-C",
      location: "Warehouse A, Andheri",
      rate: "₹8,000/day",
      rateNum: 8000,
    },
    {
      id: "EQP-003",
      type: "Equipment",
      name: "DJI Ronin 4D Gimbal",
      location: "Warehouse B, Goregaon",
      rate: "₹5,000/day",
      rateNum: 5000,
    },
    {
      id: "EQP-004",
      type: "Equipment",
      name: "Sennheiser MKH 416 Boom Kit",
      location: "Warehouse A, Andheri",
      rate: "₹3,500/day",
      rateNum: 3500,
    },
  ],
  [
    // Camera + Prime Lens Bundle (2 items)
    {
      id: "EQP-001",
      type: "Equipment",
      name: "RED V-Raptor XL 8K",
      location: "Warehouse A, Andheri",
      rate: "₹15,000/day",
      rateNum: 15000,
    },
    {
      id: "EQP-005",
      type: "Equipment",
      name: "Zeiss CP.3 Prime Lens Set",
      location: "Warehouse A, Andheri",
      rate: "₹12,000/day",
      rateNum: 12000,
    },
  ],
  [
    // Camera + Lighting Package (3 items)
    {
      id: "EQP-001",
      type: "Equipment",
      name: "RED V-Raptor XL 8K",
      location: "Warehouse A, Andheri",
      rate: "₹15,000/day",
      rateNum: 15000,
    },
    {
      id: "EQP-002",
      type: "Equipment",
      name: "ARRI SkyPanel S60-C",
      location: "Warehouse A, Andheri",
      rate: "₹8,000/day",
      rateNum: 8000,
    },
    {
      id: "EQP-006",
      type: "Equipment",
      name: "Aputure 600d Pro Light Kit",
      location: "Warehouse B, Goregaon",
      rate: "₹6,000/day",
      rateNum: 6000,
    },
  ],
];

// ── Mock Data ──────────────────────────────────────────────

export const clients = [
  {
    name: "Rahul Verma",
    email: "rahul@sonicsphere.in",
    phone: "+91 98765 43210",
    company: "Sonic Sphere Productions",
  },
  {
    name: "Priya Deshmukh",
    email: "priya@vizcraft.co",
    phone: "+91 87654 32109",
    company: "VizCraft Studios",
  },
  {
    name: "Arjun Mehta",
    email: "arjun@cinelux.in",
    phone: "+91 76543 21098",
    company: "CineLux Films",
  },
  {
    name: "Sneha Iyer",
    email: "sneha@audiomint.com",
    phone: "+91 65432 10987",
    company: "AudioMint",
  },
  {
    name: "Vikram Singh",
    email: "vikram@pixelforge.co",
    phone: "+91 54321 09876",
    company: "PixelForge VFX",
  },
  {
    name: "Ananya Das",
    email: "ananya@storyarc.in",
    phone: "+91 43210 98765",
    company: "StoryArc Media",
  },
  {
    name: "Kabir Joshi",
    email: "kabir@beatlab.in",
    phone: "+91 32109 87654",
    company: "BeatLab Records",
  },
  {
    name: "Meera Patel",
    email: "meera@adwave.co",
    phone: "+91 21098 76543",
    company: "AdWave Digital",
  },
  {
    name: "Rohan Kapoor",
    email: "rohan@skyline.film",
    phone: "+91 10987 65432",
    company: "Skyline Productions",
  },
  {
    name: "Divya Sharma",
    email: "divya@harmonic.in",
    phone: "+91 99887 76655",
    company: "Harmonic Audio",
  },
  {
    name: "Aditya Rao",
    email: "aditya@mediapulse.in",
    phone: "+91 88776 65544",
    company: "MediaPulse Creatives",
  },
  {
    name: "Neha Gupta",
    email: "neha@cinecraft.co",
    phone: "+91 77665 54433",
    company: "CineCraft Studios",
  },
];

export const inventoryItems: {
  type: InventoryType;
  id: string;
  name: string;
  location: string;
}[] = [
  {
    type: "Studio",
    id: "STD-001",
    name: "Harmony Sound Lab",
    location: "Andheri West, Mumbai",
  },
  {
    type: "Studio",
    id: "STD-002",
    name: "CineStage Alpha",
    location: "Film City, Goregaon",
  },
  {
    type: "Studio",
    id: "STD-003",
    name: "PixelForge Studio",
    location: "Powai, Mumbai",
  },
  {
    type: "Studio",
    id: "STD-005",
    name: "GreenBox Studio 9",
    location: "Chandivali, Mumbai",
  },
  {
    type: "Studio",
    id: "STD-006",
    name: "Vox Audio Suite",
    location: "Juhu, Mumbai",
  },
  {
    type: "Equipment",
    id: "EQP-001",
    name: "RED V-Raptor XL 8K",
    location: "Warehouse A, Andheri",
  },
  {
    type: "Equipment",
    id: "EQP-002",
    name: "ARRI SkyPanel S60-C",
    location: "Warehouse A, Andheri",
  },
  {
    type: "Equipment",
    id: "EQP-003",
    name: "DJI Ronin 4D Gimbal",
    location: "Warehouse B, Goregaon",
  },
  {
    type: "Equipment",
    id: "EQP-004",
    name: "Sennheiser MKH 416 Boom Kit",
    location: "Warehouse A, Andheri",
  },
  {
    type: "Equipment",
    id: "EQP-005",
    name: "Zeiss CP.3 Prime Lens Set",
    location: "Warehouse A, Andheri",
  },
  {
    type: "Equipment",
    id: "EQP-006",
    name: "Aputure 600d Pro Light Kit",
    location: "Warehouse B, Goregaon",
  },
  {
    type: "Vehicle",
    id: "VHC-001",
    name: "Vanity Van — 32 ft Luxury",
    location: "Film City Parking",
  },
  {
    type: "Vehicle",
    id: "VHC-002",
    name: "Production Truck — 20 ft",
    location: "Andheri Depot",
  },
  {
    type: "Vehicle",
    id: "VHC-003",
    name: "Camera Car — Mercedes Sprinter",
    location: "Goregaon Depot",
  },
  {
    type: "Location",
    id: "LOC-001",
    name: "Heritage Bungalow — Alibaug",
    location: "Alibaug, Maharashtra",
  },
  {
    type: "Location",
    id: "LOC-002",
    name: "Rooftop Terrace — BKC",
    location: "BKC, Mumbai",
  },
  {
    type: "Location",
    id: "LOC-003",
    name: "Railway Station Set",
    location: "Film City, Goregaon",
  },
  {
    type: "Prop",
    id: "PRP-001",
    name: "Period Furniture Set — 1940s",
    location: "Prop Store, Andheri",
  },
  {
    type: "Prop",
    id: "PRP-002",
    name: "Sci-Fi Console Panel",
    location: "Prop Store, Andheri",
  },
  {
    type: "Costume",
    id: "CST-001",
    name: "Royal Sherwani Collection",
    location: "Costume Dept, Film City",
  },
  {
    type: "Costume",
    id: "CST-002",
    name: "Victorian Era Ensemble",
    location: "Costume Dept, Film City",
  },
];

export const projects = [
  "Album Mastering — Midnight Echoes",
  "TV Commercial — Tata Motors",
  "Feature Film Post — Dharavi Dreams",
  "Podcast Recording — Tech Untold S3",
  "VFX Compositing — Mythic Wars",
  "Documentary Score — Ganges Rising",
  "Hip-Hop EP — Street Cipher",
  "Radio Jingle — Flipkart Diwali",
  "Web Series ADR — Broken Silence",
  "Audiobook — The Last Monsoon",
  "Music Video — Neon Nights",
  "Corporate Film — Reliance Q4",
  "Short Film — The Paper Boat",
  "Ad Film — Cadbury Valentine",
  "Feature Film — Monsoon Wedding 2",
  "Web Series S2 — Dark Corridor",
  "Product Launch — iPhone 18 India",
  "Fashion Film — Sabyasachi SS26",
];

export const engineers = [
  "Sanjay K.",
  "Ritika M.",
  "Farhan A.",
  "Kavitha S.",
  "Aditya R.",
  "Pradeep T.",
  "Nilesh G.",
];

export const notesArr = [
  "Client requested additional setup. Priority booking — handle with care.",
  "Full-day block with catering included. Recurring client.",
  "Rescheduled from original date. Needs specific item configuration.",
  "First-time client. Referred by Priya Deshmukh. 10% introductory discount applied.",
  "Recurring weekly session. Auto-renews until March end.",
  "Late cancellation — 50% cancellation fee applied per policy.",
  "Additional accessories included. Added to invoice.",
  "Production team arriving with external drives and custom setup.",
  "Large crew expected. Additional insurance coverage confirmed.",
  "",
  "Custom delivery and pickup arranged. Confirm logistics 24h before.",
  "Location access restricted after 8 PM. Security deposit collected.",
  "",
];

export const statuses: BookingStatus[] = [
  "Confirmed",
  "Pending",
  "Completed",
  "Cancelled",
  "In Progress",
];

export const payStatuses: PaymentStatus[] = [
  "Paid",
  "Pending",
  "Partial",
  "Refunded",
];

export const dates = [
  "2026-01-15",
  "2026-01-18",
  "2026-01-22",
  "2026-01-25",
  "2026-01-28",
  "2026-02-01",
  "2026-02-03",
  "2026-02-05",
  "2026-02-07",
  "2026-02-08",
  "2026-02-10",
  "2026-02-11",
  "2026-02-12",
  "2026-02-14",
  "2026-02-16",
  "2026-02-18",
  "2026-02-20",
  "2026-02-22",
  "2026-02-24",
  "2026-02-26",
  "2026-02-28",
  "2026-03-02",
  "2026-03-05",
  "2026-03-08",
];

export const timeSlots = [
  { start: "09:00 AM", end: "12:00 PM", dur: "3 hrs" },
  { start: "10:00 AM", end: "02:00 PM", dur: "4 hrs" },
  { start: "01:00 PM", end: "05:00 PM", dur: "4 hrs" },
  { start: "02:00 PM", end: "06:00 PM", dur: "4 hrs" },
  { start: "06:00 PM", end: "10:00 PM", dur: "4 hrs" },
  { start: "09:00 AM", end: "06:00 PM", dur: "9 hrs" },
  { start: "10:00 AM", end: "01:00 PM", dur: "3 hrs" },
  { start: "03:00 PM", end: "08:00 PM", dur: "5 hrs" },
  { start: "07:00 AM", end: "07:00 PM", dur: "12 hrs" },
];

export const amounts = [
  2500, 3500, 5000, 7000, 8500, 10500, 14000, 15000, 22000, 28000, 35000, 45000,
  60000, 80000, 120000,
];

export const timeOptions = [
  "06:00 AM",
  "07:00 AM",
  "08:00 AM",
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
  "06:00 PM",
  "07:00 PM",
  "08:00 PM",
  "09:00 PM",
  "10:00 PM",
];

export const inventoryCategories: {
  type: InventoryType;
  icon: React.ElementType;
  color: string;
  bg: string;
  border: string;
  description: string;
}[] = [
  {
    type: "Studio",
    icon: Mic2,
    color: "text-violet-600",
    bg: "bg-violet-50",
    border: "border-violet-200",
    description: "Sound studios, recording rooms, green screens",
  },
  {
    type: "Equipment",
    icon: Camera,
    color: "text-sky-600",
    bg: "bg-sky-50",
    border: "border-sky-200",
    description: "Cameras, lights, gimbals, audio gear",
  },
  {
    type: "Vehicle",
    icon: Truck,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
    description: "Vanity vans, production trucks, camera cars",
  },
  {
    type: "Location",
    icon: MapPin,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-200",
    description: "Shoot locations, sets, outdoor spaces",
  },
  {
    type: "Prop",
    icon: Clapperboard,
    color: "text-rose-600",
    bg: "bg-rose-50",
    border: "border-rose-200",
    description: "Period furniture, sci-fi consoles, set pieces",
  },
  {
    type: "Costume",
    icon: Shirt,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
    description: "Wardrobe collections, traditional & period wear",
  },
];

export const existingClients = [
  {
    name: "Rahul Verma",
    email: "rahul@sonicsphere.in",
    phone: "+91 98765 43210",
    company: "Sonic Sphere Productions",
  },
  {
    name: "Priya Deshmukh",
    email: "priya@vizcraft.co",
    phone: "+91 87654 32109",
    company: "VizCraft Studios",
  },
  {
    name: "Arjun Mehta",
    email: "arjun@cinelux.in",
    phone: "+91 76543 21098",
    company: "CineLux Films",
  },
  {
    name: "Sneha Iyer",
    email: "sneha@audiomint.com",
    phone: "+91 65432 10987",
    company: "AudioMint",
  },
  {
    name: "Vikram Singh",
    email: "vikram@pixelforge.co",
    phone: "+91 54321 09876",
    company: "PixelForge VFX",
  },
  {
    name: "Ananya Das",
    email: "ananya@storyarc.in",
    phone: "+91 43210 98765",
    company: "StoryArc Media",
  },
  {
    name: "Kabir Joshi",
    email: "kabir@beatlab.in",
    phone: "+91 32109 87654",
    company: "BeatLab Records",
  },
  {
    name: "Meera Patel",
    email: "meera@adwave.co",
    phone: "+91 21098 76543",
    company: "AdWave Digital",
  },
  {
    name: "Rohan Kapoor",
    email: "rohan@skyline.film",
    phone: "+91 10987 65432",
    company: "Skyline Productions",
  },
  {
    name: "Divya Sharma",
    email: "divya@harmonic.in",
    phone: "+91 99887 76655",
    company: "Harmonic Audio",
  },
];

export const inventoryItemsNewBooking: {
  type: InventoryType;
  id: string;
  name: string;
  location: string;
  rate: string;
  rateNum: number;
}[] = [
  {
    type: "Studio",
    id: "STD-001",
    name: "Harmony Sound Lab",
    location: "Andheri West, Mumbai",
    rate: "₹5,000/hr",
    rateNum: 5000,
  },
  {
    type: "Studio",
    id: "STD-002",
    name: "CineStage Alpha",
    location: "Film City, Goregaon",
    rate: "₹8,000/hr",
    rateNum: 8000,
  },
  {
    type: "Studio",
    id: "STD-003",
    name: "PixelForge Studio",
    location: "Powai, Mumbai",
    rate: "₹6,500/hr",
    rateNum: 6500,
  },
  {
    type: "Studio",
    id: "STD-005",
    name: "GreenBox Studio 9",
    location: "Chandivali, Mumbai",
    rate: "₹7,000/hr",
    rateNum: 7000,
  },
  {
    type: "Studio",
    id: "STD-006",
    name: "Vox Audio Suite",
    location: "Juhu, Mumbai",
    rate: "₹4,500/hr",
    rateNum: 4500,
  },
  {
    type: "Equipment",
    id: "EQP-001",
    name: "RED V-Raptor XL 8K",
    location: "Warehouse A, Andheri",
    rate: "₹15,000/day",
    rateNum: 15000,
  },
  {
    type: "Equipment",
    id: "EQP-002",
    name: "ARRI SkyPanel S60-C",
    location: "Warehouse A, Andheri",
    rate: "₹8,000/day",
    rateNum: 8000,
  },
  {
    type: "Equipment",
    id: "EQP-003",
    name: "DJI Ronin 4D Gimbal",
    location: "Warehouse B, Goregaon",
    rate: "₹5,000/day",
    rateNum: 5000,
  },
  {
    type: "Equipment",
    id: "EQP-004",
    name: "Sennheiser MKH 416 Boom Kit",
    location: "Warehouse A, Andheri",
    rate: "₹3,500/day",
    rateNum: 3500,
  },
  {
    type: "Vehicle",
    id: "VHC-001",
    name: "Vanity Van — 32 ft Luxury",
    location: "Film City Parking",
    rate: "₹25,000/day",
    rateNum: 25000,
  },
  {
    type: "Vehicle",
    id: "VHC-002",
    name: "Production Truck — 20 ft",
    location: "Andheri Depot",
    rate: "₹12,000/day",
    rateNum: 12000,
  },
  {
    type: "Vehicle",
    id: "VHC-003",
    name: "Camera Car — Mercedes Sprinter",
    location: "Goregaon Depot",
    rate: "₹18,000/day",
    rateNum: 18000,
  },
  {
    type: "Location",
    id: "LOC-001",
    name: "Heritage Bungalow — Alibaug",
    location: "Alibaug, Maharashtra",
    rate: "₹50,000/day",
    rateNum: 50000,
  },
  {
    type: "Location",
    id: "LOC-002",
    name: "Rooftop Terrace — BKC",
    location: "BKC, Mumbai",
    rate: "₹35,000/day",
    rateNum: 35000,
  },
  {
    type: "Location",
    id: "LOC-003",
    name: "Railway Station Set",
    location: "Film City, Goregaon",
    rate: "₹20,000/day",
    rateNum: 20000,
  },
  {
    type: "Prop",
    id: "PRP-001",
    name: "Period Furniture Set — 1940s",
    location: "Prop Store, Andheri",
    rate: "₹10,000/day",
    rateNum: 10000,
  },
  {
    type: "Prop",
    id: "PRP-002",
    name: "Sci-Fi Console Panel",
    location: "Prop Store, Andheri",
    rate: "₹8,000/day",
    rateNum: 8000,
  },
  {
    type: "Costume",
    id: "CST-001",
    name: "Royal Sherwani Collection",
    location: "Costume Dept, Film City",
    rate: "₹7,000/day",
    rateNum: 7000,
  },
  {
    type: "Costume",
    id: "CST-002",
    name: "Victorian Era Ensemble",
    location: "Costume Dept, Film City",
    rate: "₹12,000/day",
    rateNum: 12000,
  },
];

export const CALL_SHIFTS_NEW_BOOKING: {
  id: string;
  label: string;
  time: string;
  start: string;
  end: string;
  hours: number;
  icon: React.ElementType;
  color: string;
  bg: string;
  border: string;
}[] = [
  {
    id: "regular",
    label: "Regular",
    time: "07AM – 06PM",
    start: "07:00 AM",
    end: "06:00 PM",
    hours: 11,
    icon: Sun,
    color: "text-sky-600",
    bg: "bg-sky-50",
    border: "border-sky-200",
  },
  {
    id: "afternoon",
    label: "Afternoon",
    time: "02PM – 10PM",
    start: "02:00 PM",
    end: "10:00 PM",
    hours: 8,
    icon: Sunset,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-200",
  },
  {
    id: "night",
    label: "Night",
    time: "07PM – 02AM",
    start: "07:00 PM",
    end: "02:00 AM",
    hours: 7,
    icon: Moon,
    color: "text-indigo-600",
    bg: "bg-indigo-50",
    border: "border-indigo-200",
  },
  {
    id: "early",
    label: "Early Morning",
    time: "04AM – 10AM",
    start: "04:00 AM",
    end: "10:00 AM",
    hours: 6,
    icon: Sunrise,
    color: "text-rose-600",
    bg: "bg-rose-50",
    border: "border-rose-200",
  },
];

export const timeSlotsNewBooking = [
  "02:00 AM",
  "04:00 AM",
  "06:00 AM",
  "07:00 AM",
  "08:00 AM",
  "09:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "01:00 PM",
  "02:00 PM",
  "03:00 PM",
  "04:00 PM",
  "05:00 PM",
  "06:00 PM",
  "07:00 PM",
  "08:00 PM",
  "09:00 PM",
  "10:00 PM",
];

export const projectSuggestions = [
  "Album Mastering",
  "TV Commercial",
  "Feature Film Post",
  "Podcast Recording",
  "VFX Compositing",
  "Documentary Score",
  "Music Video",
  "Corporate Film",
  "Short Film",
  "Ad Film",
  "Web Series",
  "Product Launch",
  "Fashion Film",
];
