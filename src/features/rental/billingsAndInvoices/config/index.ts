import {
  AlertTriangle,
  ArrowRightLeft,
  BanknoteIcon,
  CheckCircle2,
  CircleDollarSign,
  Clock,
  CreditCard,
  FileText,
  Landmark,
  Receipt,
  Timer,
  Wallet,
  XCircle,
} from "lucide-react";
import { ExpenseCategory, InvoiceStatus, PaymentMethod } from "../types";

export const invoiceStatusConfig: Record<
  InvoiceStatus,
  { className: string; dot: string; icon: React.ElementType }
> = {
  Paid: {
    className: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    icon: CheckCircle2,
  },
  Pending: {
    className: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    icon: Clock,
  },
  Overdue: {
    className: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
    icon: AlertTriangle,
  },
  Partial: {
    className: "bg-sky-50 text-sky-700 border-sky-200",
    dot: "bg-sky-500",
    icon: Timer,
  },
  Draft: {
    className: "bg-zinc-50 text-zinc-500 border-zinc-200",
    dot: "bg-zinc-400",
    icon: FileText,
  },
  Cancelled: {
    className: "bg-red-50 text-red-600 border-red-200",
    dot: "bg-red-400",
    icon: XCircle,
  },
};

export const paymentMethodConfig: Record<
  PaymentMethod,
  { icon: React.ElementType; color: string }
> = {
  "Bank Transfer": { icon: Landmark, color: "text-blue-600" },
  UPI: { icon: ArrowRightLeft, color: "text-violet-600" },
  "Credit Card": { icon: CreditCard, color: "text-emerald-600" },
  Cheque: { icon: Receipt, color: "text-amber-600" },
  Cash: { icon: BanknoteIcon, color: "text-green-600" },
  PayTM: { icon: Wallet, color: "text-sky-600" },
  Razorpay: { icon: CircleDollarSign, color: "text-indigo-600" },
};

export const expenseCategoryConfig: Record<
  ExpenseCategory,
  { color: string; bg: string }
> = {
  Maintenance: { color: "text-amber-700", bg: "bg-amber-50" },
  Utilities: { color: "text-sky-700", bg: "bg-sky-50" },
  Insurance: { color: "text-violet-700", bg: "bg-violet-50" },
  Salaries: { color: "text-emerald-700", bg: "bg-emerald-50" },
  Marketing: { color: "text-rose-700", bg: "bg-rose-50" },
  Equipment: { color: "text-blue-700", bg: "bg-blue-50" },
  Rent: { color: "text-indigo-700", bg: "bg-indigo-50" },
  Miscellaneous: { color: "text-zinc-600", bg: "bg-zinc-50" },
};

// -- Mock Data ----------------------------------------------

export const clients = [
  {
    name: "Rahul Verma",
    company: "Sonic Sphere Productions",
    email: "rahul@sonicsphere.in",
    phone: "+91 98765 43210",
    gstin: "27AADCS1234F1Z5",
    address: "301, Film City Road, Goregaon East, Mumbai 400065",
  },
  {
    name: "Priya Deshmukh",
    company: "VizCraft Studios",
    email: "priya@vizcraft.co",
    phone: "+91 87654 32109",
    gstin: "29BBFPD5678G2Z3",
    address: "12, Indiranagar, Bengaluru 560038",
  },
  {
    name: "Arjun Mehta",
    company: "CineLux Films",
    email: "arjun@cinelux.in",
    phone: "+91 76543 21098",
    gstin: "07CCHAM9012H3Z1",
    address: "45, Connaught Place, New Delhi 110001",
  },
  {
    name: "Sneha Iyer",
    company: "AudioMint",
    email: "sneha@audiomint.com",
    phone: "+91 65432 10987",
    gstin: "33DDKSI3456J4Z9",
    address: "78, T. Nagar, Chennai 600017",
  },
  {
    name: "Vikram Singh",
    company: "PixelForge VFX",
    email: "vikram@pixelforge.co",
    phone: "+91 54321 09876",
    gstin: "27EEPVS7890K5Z7",
    address: "204, Andheri West, Mumbai 400058",
  },
  {
    name: "Ananya Das",
    company: "StoryArc Media",
    email: "ananya@storyarc.in",
    phone: "+91 43210 98765",
    gstin: "19FFRAD1234L6Z5",
    address: "56, Salt Lake, Kolkata 700091",
  },
  {
    name: "Kabir Joshi",
    company: "BeatLab Records",
    email: "kabir@beatlab.in",
    phone: "+91 32109 87654",
    gstin: "24GGBKJ5678M7Z3",
    address: "23, SG Highway, Ahmedabad 380054",
  },
  {
    name: "Meera Patel",
    company: "AdWave Digital",
    email: "meera@adwave.co",
    phone: "+91 21098 76543",
    gstin: "27HHAMP9012N8Z1",
    address: "89, Bandra Kurla Complex, Mumbai 400051",
  },
  {
    name: "Rohan Kapoor",
    company: "Skyline Productions",
    email: "rohan@skyline.film",
    phone: "+91 10987 65432",
    gstin: "06IISRK3456P9Z9",
    address: "101, DLF Cyber City, Gurugram 122002",
  },
  {
    name: "Divya Sharma",
    company: "Harmonic Audio",
    email: "divya@harmonic.in",
    phone: "+91 99887 76655",
    gstin: "27JJHDS7890Q1Z7",
    address: "67, Koregaon Park, Pune 411001",
  },
];

export const projects = [
  "Album Mastering - Midnight Echoes",
  "TV Commercial - Tata Motors",
  "Feature Film Post - Dharavi Dreams",
  "Podcast Recording - Tech Untold S3",
  "VFX Compositing - Mythic Wars",
  "Documentary Score - Ganges Rising",
  "Hip-Hop EP - Street Cipher",
  "Radio Jingle - Flipkart Diwali",
  "Web Series - Mumbai Noir S2",
  "Music Video - Neon Streets",
  "Corporate Film - Infosys Annual",
  "Short Film - Paper Boats",
];

export const invoiceItems = [
  {
    description: "Studio A - Full Day Rental",
    qty: 1,
    rate: 45000,
    total: 45000,
  },
  { description: "Sound Engineer (8hrs)", qty: 1, rate: 8000, total: 8000 },
  { description: "Mic Setup - Neumann U87", qty: 2, rate: 3000, total: 6000 },
  {
    description: "RED V-Raptor XL 8K - 3 Days",
    qty: 1,
    rate: 75000,
    total: 75000,
  },
  {
    description: "Vanity Van - 32ft Luxury",
    qty: 1,
    rate: 25000,
    total: 25000,
  },
  {
    description: "Heritage Bungalow - Alibaug (2 Days)",
    qty: 1,
    rate: 120000,
    total: 120000,
  },
  {
    description: "ARRI SkyPanel S60-C - 5 Days",
    qty: 3,
    rate: 12000,
    total: 36000,
  },
  {
    description: "DJI Ronin 4D Gimbal - 2 Days",
    qty: 1,
    rate: 18000,
    total: 18000,
  },
  {
    description: "Period Furniture Set - 1940s",
    qty: 1,
    rate: 15000,
    total: 15000,
  },
  { description: "Royal Sherwani Collection", qty: 1, rate: 8500, total: 8500 },
  {
    description: "Mixing & Mastering (Full Album)",
    qty: 1,
    rate: 65000,
    total: 65000,
  },
  { description: "Dolby Atmos Mix Session", qty: 1, rate: 35000, total: 35000 },
];
