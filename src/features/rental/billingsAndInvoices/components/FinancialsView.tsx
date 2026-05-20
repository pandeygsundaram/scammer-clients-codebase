import React, { useState, useMemo } from "react";
import {
  Search,
  IndianRupee,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Timer,
  Filter,
  TrendingUp,
  TrendingDown,
  Download,
  MoreHorizontal,
  CreditCard,
  Send,
  Plus,
  ChevronLeft,
  ChevronRight,
  Eye,
  Copy,
  X,
  ArrowUpRight,
  ArrowDownRight,
  SlidersHorizontal,
  FileText,
  Receipt,
  Wallet,
  PiggyBank,
  BarChart3,
  Clock,
  Calendar,
  Building2,
  User,
  Mail,
  Phone,
  Printer,
  ArrowRightLeft,
  BanknoteIcon,
  CircleDollarSign,
  AlertTriangle,
  CheckCheck,
  RefreshCw,
  Landmark,
  HandCoins,
  Percent,
  CalendarDays,
  ReceiptText,
  BadgeIndianRupee,
  ShieldCheck,
  Ban,
  Hash,
  ExternalLink,
  Layers,
  Smartphone,
  MapPin,
  Globe,
  Pencil,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Separator } from "@/app/components/ui/separator";
import { Progress } from "@/app/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/app/components/ui/tabs";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/app/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/app/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/app/components/ui/dialog";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { NewInvoiceDialog } from "./NewInvoiceDialog";
import type { InvoicePrefillFromBooking } from "./NewInvoiceDialog";
import { useCrossView } from "@/app/components/CrossViewContext";

// ── Types ──────────────────────────────────────────────────

type InvoiceStatus = "Paid" | "Pending" | "Overdue" | "Partial" | "Draft" | "Cancelled";
type PaymentMethod = "Bank Transfer" | "UPI" | "Credit Card" | "Cheque" | "Cash" | "PayTM" | "Razorpay";
type ExpenseCategory = "Maintenance" | "Utilities" | "Insurance" | "Salaries" | "Marketing" | "Equipment" | "Rent" | "Miscellaneous";

interface Invoice {
  id: string;
  invoiceNo: string;
  clientName: string;
  clientCompany: string;
  clientEmail: string;
  clientPhone: string;
  clientGstin: string;
  clientAddress: string;
  projectName: string;
  issueDate: string;
  dueDate: string;
  amount: number;
  paidAmount: number;
  taxAmount: number;
  status: InvoiceStatus;
  items: { description: string; qty: number; rate: number; total: number }[];
  notes: string;
  paymentMode?: "full" | "instalment";
  instalments?: { label: string; amount: number; dueDate: string; status: "Unpaid" | "Paid" }[];
  linkedBookingId?: string | null;
}

interface Payment {
  id: string;
  transactionId: string;
  invoiceId: string;
  clientName: string;
  clientCompany: string;
  amount: number;
  method: PaymentMethod;
  date: string;
  status: "Success" | "Processing" | "Failed" | "Refunded";
  reference: string;
}

interface Expense {
  id: string;
  description: string;
  category: ExpenseCategory;
  vendor: string;
  amount: number;
  date: string;
  status: "Approved" | "Pending" | "Rejected";
  receipt: boolean;
}

// ── Config ─────────────────────────────────────────────────

const invoiceStatusConfig: Record<InvoiceStatus, { className: string; dot: string; icon: React.ElementType }> = {
  Paid: { className: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500", icon: CheckCircle2 },
  Pending: { className: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-500", icon: Clock },
  Overdue: { className: "bg-red-50 text-red-700 border-red-200", dot: "bg-red-500", icon: AlertTriangle },
  Partial: { className: "bg-sky-50 text-sky-700 border-sky-200", dot: "bg-sky-500", icon: Timer },
  Draft: { className: "bg-zinc-50 text-zinc-500 border-zinc-200", dot: "bg-zinc-400", icon: FileText },
  Cancelled: { className: "bg-red-50 text-red-600 border-red-200", dot: "bg-red-400", icon: XCircle },
};

const paymentMethodConfig: Record<PaymentMethod, { icon: React.ElementType; color: string }> = {
  "Bank Transfer": { icon: Landmark, color: "text-blue-600" },
  "UPI": { icon: ArrowRightLeft, color: "text-violet-600" },
  "Credit Card": { icon: CreditCard, color: "text-emerald-600" },
  "Cheque": { icon: Receipt, color: "text-amber-600" },
  "Cash": { icon: BanknoteIcon, color: "text-green-600" },
  "PayTM": { icon: Wallet, color: "text-sky-600" },
  "Razorpay": { icon: CircleDollarSign, color: "text-indigo-600" },
};

const expenseCategoryConfig: Record<ExpenseCategory, { color: string; bg: string }> = {
  Maintenance: { color: "text-amber-700", bg: "bg-amber-50" },
  Utilities: { color: "text-sky-700", bg: "bg-sky-50" },
  Insurance: { color: "text-violet-700", bg: "bg-violet-50" },
  Salaries: { color: "text-emerald-700", bg: "bg-emerald-50" },
  Marketing: { color: "text-rose-700", bg: "bg-rose-50" },
  Equipment: { color: "text-blue-700", bg: "bg-blue-50" },
  Rent: { color: "text-indigo-700", bg: "bg-indigo-50" },
  Miscellaneous: { color: "text-zinc-600", bg: "bg-zinc-50" },
};

// ── Mock Data ──────────────────────────────────────────────

const clients = [
  { name: "Rahul Verma", company: "Sonic Sphere Productions", email: "rahul@sonicsphere.in", phone: "+91 98765 43210", gstin: "27AADCS1234F1Z5", address: "301, Film City Road, Goregaon East, Mumbai 400065" },
  { name: "Priya Deshmukh", company: "VizCraft Studios", email: "priya@vizcraft.co", phone: "+91 87654 32109", gstin: "29BBFPD5678G2Z3", address: "12, Indiranagar, Bengaluru 560038" },
  { name: "Arjun Mehta", company: "CineLux Films", email: "arjun@cinelux.in", phone: "+91 76543 21098", gstin: "07CCHAM9012H3Z1", address: "45, Connaught Place, New Delhi 110001" },
  { name: "Sneha Iyer", company: "AudioMint", email: "sneha@audiomint.com", phone: "+91 65432 10987", gstin: "33DDKSI3456J4Z9", address: "78, T. Nagar, Chennai 600017" },
  { name: "Vikram Singh", company: "PixelForge VFX", email: "vikram@pixelforge.co", phone: "+91 54321 09876", gstin: "27EEPVS7890K5Z7", address: "204, Andheri West, Mumbai 400058" },
  { name: "Ananya Das", company: "StoryArc Media", email: "ananya@storyarc.in", phone: "+91 43210 98765", gstin: "19FFRAD1234L6Z5", address: "56, Salt Lake, Kolkata 700091" },
  { name: "Kabir Joshi", company: "BeatLab Records", email: "kabir@beatlab.in", phone: "+91 32109 87654", gstin: "24GGBKJ5678M7Z3", address: "23, SG Highway, Ahmedabad 380054" },
  { name: "Meera Patel", company: "AdWave Digital", email: "meera@adwave.co", phone: "+91 21098 76543", gstin: "27HHAMP9012N8Z1", address: "89, Bandra Kurla Complex, Mumbai 400051" },
  { name: "Rohan Kapoor", company: "Skyline Productions", email: "rohan@skyline.film", phone: "+91 10987 65432", gstin: "06IISRK3456P9Z9", address: "101, DLF Cyber City, Gurugram 122002" },
  { name: "Divya Sharma", company: "Harmonic Audio", email: "divya@harmonic.in", phone: "+91 99887 76655", gstin: "27JJHDS7890Q1Z7", address: "67, Koregaon Park, Pune 411001" },
];

const projects = [
  "Album Mastering — Midnight Echoes",
  "TV Commercial — Tata Motors",
  "Feature Film Post — Dharavi Dreams",
  "Podcast Recording — Tech Untold S3",
  "VFX Compositing — Mythic Wars",
  "Documentary Score — Ganges Rising",
  "Hip-Hop EP — Street Cipher",
  "Radio Jingle — Flipkart Diwali",
  "Web Series — Mumbai Noir S2",
  "Music Video — Neon Streets",
  "Corporate Film — Infosys Annual",
  "Short Film — Paper Boats",
];

const invoiceItems = [
  { description: "Studio A — Full Day Rental", qty: 1, rate: 45000, total: 45000 },
  { description: "Sound Engineer (8hrs)", qty: 1, rate: 8000, total: 8000 },
  { description: "Mic Setup — Neumann U87", qty: 2, rate: 3000, total: 6000 },
  { description: "RED V-Raptor XL 8K — 3 Days", qty: 1, rate: 75000, total: 75000 },
  { description: "Vanity Van — 32ft Luxury", qty: 1, rate: 25000, total: 25000 },
  { description: "Heritage Bungalow — Alibaug (2 Days)", qty: 1, rate: 120000, total: 120000 },
  { description: "ARRI SkyPanel S60-C — 5 Days", qty: 3, rate: 12000, total: 36000 },
  { description: "DJI Ronin 4D Gimbal — 2 Days", qty: 1, rate: 18000, total: 18000 },
  { description: "Period Furniture Set — 1940s", qty: 1, rate: 15000, total: 15000 },
  { description: "Royal Sherwani Collection", qty: 1, rate: 8500, total: 8500 },
  { description: "Mixing & Mastering (Full Album)", qty: 1, rate: 65000, total: 65000 },
  { description: "Dolby Atmos Mix Session", qty: 1, rate: 35000, total: 35000 },
];

function generateInvoices(): Invoice[] {
  const invoices: Invoice[] = [];
  const statuses: InvoiceStatus[] = ["Paid", "Pending", "Overdue", "Partial", "Draft", "Paid", "Paid", "Pending", "Overdue", "Partial"];
  const dates = [
    "2026-03-01", "2026-03-03", "2026-03-05", "2026-03-07", "2026-02-28",
    "2026-02-25", "2026-02-20", "2026-02-15", "2026-02-10", "2026-02-05",
    "2026-01-28", "2026-01-20", "2026-01-15", "2026-01-10", "2026-01-05",
    "2025-12-20", "2025-12-15", "2025-12-10", "2025-12-05", "2025-11-28",
  ];

  for (let i = 0; i < 20; i++) {
    const client = clients[i % clients.length];
    const status = statuses[i % statuses.length];
    const numItems = 1 + (i % 3);
    const items = [];
    let subtotal = 0;
    for (let j = 0; j < numItems; j++) {
      const item = invoiceItems[(i + j) % invoiceItems.length];
      items.push(item);
      subtotal += item.total;
    }
    const taxAmount = Math.round(subtotal * 0.18);
    const total = subtotal + taxAmount;
    const paidAmount = status === "Paid" ? total
      : status === "Partial" ? Math.round(total * 0.5)
      : 0;

    const issueDate = dates[i];
    const dueMs = new Date(issueDate).getTime() + 15 * 24 * 60 * 60 * 1000;
    const dueDate = new Date(dueMs).toISOString().split("T")[0];

    // Generate instalment data for "Partial" invoices
    const isInstalment = status === "Partial";
    const instalmentCount = isInstalment ? (i % 2 === 0 ? 2 : 3) : 0;
    let instalments: { label: string; amount: number; dueDate: string; status: "Unpaid" | "Paid" }[] | undefined;
    if (isInstalment && instalmentCount > 0) {
      const labels = ["1st Instalment", "2nd Instalment", "3rd Instalment"];
      instalments = [];
      for (let k = 0; k < instalmentCount; k++) {
        const instAmt = k < instalmentCount - 1 ? Math.floor(total / instalmentCount) : total - Math.floor(total / instalmentCount) * (instalmentCount - 1);
        const instDueMs = new Date(issueDate).getTime() + 15 * (k + 1) * 24 * 60 * 60 * 1000;
        const instDueDate = new Date(instDueMs).toISOString().split("T")[0];
        // First instalment is paid for Partial invoices
        instalments.push({
          label: labels[k],
          amount: instAmt,
          dueDate: instDueDate,
          status: k === 0 ? "Paid" : "Unpaid",
        });
      }
    }

    invoices.push({
      id: `inv-${i}`,
      invoiceNo: `INV-${2026}${String(i + 1).padStart(4, "0")}`,
      clientName: client.name,
      clientCompany: client.company,
      clientEmail: client.email,
      clientPhone: client.phone,
      clientGstin: client.gstin,
      clientAddress: client.address,
      projectName: projects[i % projects.length],
      issueDate,
      dueDate,
      amount: total,
      paidAmount,
      taxAmount,
      status,
      items,
      notes: i % 3 === 0 ? "Payment due within 15 days of issue date. Late fee of 2% per month applicable." : "",
      paymentMode: isInstalment ? "instalment" : "full",
      instalments,
      linkedBookingId: i % 4 !== 3 ? `ORD-${String((i * 2 + 1) % 42 + 1).padStart(4, "0")}` : null,
    });
  }
  return invoices;
}

function generatePayments(): Payment[] {
  const payments: Payment[] = [];
  const methods: PaymentMethod[] = ["Bank Transfer", "UPI", "Credit Card", "Cheque", "Cash", "Razorpay", "PayTM"];
  const statuses: ("Success" | "Processing" | "Failed" | "Refunded")[] = ["Success", "Success", "Success", "Processing", "Success", "Failed", "Success", "Success", "Refunded", "Success"];
  const dates = [
    "2026-03-13", "2026-03-12", "2026-03-11", "2026-03-10", "2026-03-09",
    "2026-03-08", "2026-03-07", "2026-03-05", "2026-03-03", "2026-03-01",
    "2026-02-28", "2026-02-25", "2026-02-20", "2026-02-15", "2026-02-10",
  ];

  for (let i = 0; i < 15; i++) {
    const client = clients[i % clients.length];
    payments.push({
      id: `pay-${i}`,
      transactionId: `TXN${String(900100 + i)}`,
      invoiceId: `INV-2026${String(i + 1).padStart(4, "0")}`,
      clientName: client.name,
      clientCompany: client.company,
      amount: [53100, 62540, 88560, 29500, 141600, 56640, 21240, 45000, 75000, 120000, 36000, 18000, 15000, 8500, 65000][i],
      method: methods[i % methods.length],
      date: dates[i],
      status: statuses[i % statuses.length],
      reference: `REF${String(Math.floor(Math.random() * 900000 + 100000))}`,
    });
  }
  return payments;
}

function generateExpenses(): Expense[] {
  const expenses: Expense[] = [];
  const categories: ExpenseCategory[] = ["Maintenance", "Utilities", "Insurance", "Salaries", "Marketing", "Equipment", "Rent", "Miscellaneous"];
  const vendors = ["Mumbai Electricals", "SafeGuard Insurance Co.", "Studio Maintenance Pro", "Google Ads India", "Godrej Interio", "AWS India", "BEST Electricity", "JK Cleaning Services"];
  const descriptions = [
    "Studio A — AC Servicing & Filters",
    "Electricity Bill — Feb 2026",
    "Equipment Insurance Premium — Q1",
    "Sound Engineer — Monthly Salary",
    "Google Ads Campaign — March",
    "Neumann U87 Mic — Replacement",
    "Office Rent — Andheri West",
    "Office Supplies & Stationery",
    "Studio B — Acoustic Panel Repair",
    "Internet & Broadband — Feb 2026",
    "Fire Insurance — Annual",
    "Receptionist — Monthly Salary",
    "Instagram Promotion — March",
    "DJI Ronin Gimbal — Spare Parts",
    "Warehouse Rent — Goregaon",
    "Courier & Shipping",
  ];
  const statuses: ("Approved" | "Pending" | "Rejected")[] = ["Approved", "Approved", "Pending", "Approved", "Approved", "Pending", "Approved", "Rejected"];
  const dates = [
    "2026-03-12", "2026-03-10", "2026-03-08", "2026-03-05", "2026-03-01",
    "2026-02-28", "2026-02-25", "2026-02-20", "2026-02-15", "2026-02-10",
    "2026-02-05", "2026-01-31", "2026-01-25", "2026-01-20", "2026-01-15",
    "2026-01-10",
  ];

  for (let i = 0; i < 16; i++) {
    expenses.push({
      id: `exp-${i}`,
      description: descriptions[i],
      category: categories[i % categories.length],
      vendor: vendors[i % vendors.length],
      amount: [12500, 45800, 78000, 55000, 28000, 185000, 120000, 3200, 18500, 12800, 92000, 35000, 15000, 24500, 95000, 4500][i],
      date: dates[i],
      status: statuses[i % statuses.length],
      receipt: i % 3 !== 2,
    });
  }
  return expenses;
}

const allInvoices = generateInvoices();
const allPayments = generatePayments();
const allExpenses = generateExpenses();

// Revenue chart data
const revenueChartData = [
  { month: "Aug", revenue: 680000, expenses: 320000 },
  { month: "Sep", revenue: 920000, expenses: 410000 },
  { month: "Oct", revenue: 780000, expenses: 350000 },
  { month: "Nov", revenue: 1050000, expenses: 480000 },
  { month: "Dec", revenue: 890000, expenses: 390000 },
  { month: "Jan", revenue: 1120000, expenses: 520000 },
  { month: "Feb", revenue: 1240000, expenses: 490000 },
  { month: "Mar", revenue: 860000, expenses: 380000 },
];

// Category-wise revenue
const categoryRevenueData = [
  { name: "Studios", value: 4820000, fill: "#007FFF" },
  { name: "Equipment", value: 2150000, fill: "#10B981" },
  { name: "Vehicles", value: 890000, fill: "#F59E0B" },
  { name: "Locations", value: 1680000, fill: "#8B5CF6" },
  { name: "Props", value: 420000, fill: "#EC4899" },
  { name: "Costumes", value: 310000, fill: "#06B6D4" },
];

// Payment method distribution
const paymentMethodData = [
  { name: "Bank Transfer", value: 42 },
  { name: "UPI", value: 28 },
  { name: "Credit Card", value: 15 },
  { name: "Razorpay", value: 8 },
  { name: "Others", value: 7 },
];

// Monthly cash flow
const cashFlowData = [
  { month: "Aug", inflow: 680000, outflow: 420000 },
  { month: "Sep", inflow: 920000, outflow: 510000 },
  { month: "Oct", inflow: 780000, outflow: 450000 },
  { month: "Nov", inflow: 1050000, outflow: 580000 },
  { month: "Dec", inflow: 890000, outflow: 490000 },
  { month: "Jan", inflow: 1120000, outflow: 620000 },
  { month: "Feb", inflow: 1240000, outflow: 590000 },
  { month: "Mar", inflow: 860000, outflow: 480000 },
];

// ── Helpers ────────────────────────────────────────────────

const formatCurrency = (n: number) => {
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n.toLocaleString("en-IN")}`;
};

const formatFullCurrency = (n: number) => `₹${n.toLocaleString("en-IN")}`;

const formatDate = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });

const formatShortDate = (d: string) =>
  new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short" });

// ── KPI Card Component ─────────────────────────────────────

function KpiCard({
  title, value, change, changeLabel, trend, icon: Icon, accent,
}: {
  title: string; value: string; change: string; changeLabel: string;
  trend: "up" | "down"; icon: React.ElementType; accent: string;
}) {
  return (
    <Card className="rounded-xl border-zinc-200/80 overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] text-zinc-500 tracking-wide uppercase">{title}</p>
            <p className="text-[22px] text-zinc-900 mt-1" style={{ fontWeight: 700 }}>{value}</p>
          </div>
          <div
            className="h-9 w-9 rounded-xl flex items-center justify-center"
            style={{ backgroundColor: `${accent}12` }}
          >
            <Icon className="h-4.5 w-4.5" style={{ color: accent }} />
          </div>
        </div>
        <div className="flex items-center gap-1.5 mt-2">
          <div className={cn(
            "flex items-center gap-0.5 text-[11px] px-1.5 py-0.5 rounded-md",
            trend === "up" ? "text-emerald-700 bg-emerald-50" : "text-red-600 bg-red-50"
          )} style={{ fontWeight: 500 }}>
            {trend === "up" ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownRight className="h-3 w-3" />}
            {change}
          </div>
          <span className="text-[11px] text-zinc-400">{changeLabel}</span>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Invoice Row Component ──────────────────────────────────

function InvoiceRow({
  invoice, isExpanded, onToggle, onViewInvoice, onDuplicate, onMarkAsPaid, onToggleInstalmentPaid, onViewBooking, linkedBookingId,
  paymentMethod, paymentStatus, transactionId,
}: {
  invoice: Invoice; isExpanded: boolean; onToggle: () => void;
  onViewInvoice: (invoice: Invoice) => void;
  onDuplicate: (invoice: Invoice) => void;
  onMarkAsPaid: (invoice: Invoice) => void;
  onToggleInstalmentPaid?: (invoiceId: string, instalmentIndex: number) => void;
  onViewBooking?: (bookingId: string) => void;
  linkedBookingId?: string | null;
  paymentMethod?: string | null;
  paymentStatus?: string | null;
  transactionId?: string | null;
}) {
  const conf = invoiceStatusConfig[invoice.status];
  const StatusIcon = conf.icon;
  const overdue = invoice.status === "Overdue";
  const isPast = invoice.status === "Paid" || invoice.status === "Cancelled";

  return (
    <>
      <tr
        className={cn(
          "group transition-colors cursor-pointer",
          isExpanded ? "bg-[#007FFF]/[0.04]" : "hover:bg-zinc-50/80",
          isPast && !isExpanded && "opacity-70"
        )}
        onClick={onToggle}
      >
        <td className="py-3 px-4 align-middle border-b border-zinc-100">
          <div className="flex items-center gap-1.5">
            <ChevronDown className={cn("h-3.5 w-3.5 text-zinc-400 transition-transform", isExpanded && "rotate-180")} />
            <div className="min-w-0">
              <span className="text-[11px] font-mono text-zinc-900 whitespace-nowrap">{invoice.invoiceNo}</span>
              {linkedBookingId ? (
                <span className="flex items-center gap-0.5 text-[9px] text-zinc-500 mt-0.5 whitespace-nowrap" style={{ fontWeight: 500 }}>
                  <Globe className="h-2.5 w-2.5" />
                  Online Booking
                </span>
              ) : (
                <span className="flex items-center gap-0.5 text-[9px] text-[#007FFF] mt-0.5 whitespace-nowrap" style={{ fontWeight: 500 }}>
                  <Pencil className="h-2.5 w-2.5" />
                  Manual
                </span>
              )}
            </div>
          </div>
        </td>
        <td className="py-3 px-4 align-middle border-b border-zinc-100">
          {linkedBookingId ? (
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onViewBooking?.(linkedBookingId); }}
              className="flex items-center gap-1 text-[11px] font-mono hover:text-[#005FCC] transition-colors whitespace-nowrap"
              style={{ fontWeight: 500 }}
            >
              <ExternalLink className="h-3 w-3 text-[#007FFF]" />
              <span className="text-zinc-900">{linkedBookingId}</span>
            </button>
          ) : (
            <span className="text-[11px] text-zinc-300">—</span>
          )}
        </td>
        <td className="py-3 px-4 align-middle border-b border-zinc-100">
          <div className="min-w-0">
            <p className="text-[12px] text-zinc-900 truncate" style={{ fontWeight: 500 }}>{invoice.clientCompany}</p>
            <p className="text-[10px] text-zinc-500 truncate">{invoice.clientName}</p>
          </div>
        </td>
        <td className="py-3 px-4 align-middle border-b border-zinc-100">
          <p className="text-[12px] text-zinc-700 truncate" style={{ fontWeight: 500 }}>{invoice.projectName}</p>
        </td>
        <td className="py-3 px-4 align-middle border-b border-zinc-100">
          <p className="text-[12px] text-zinc-700 whitespace-nowrap">{formatShortDate(invoice.issueDate)}</p>
          <p className={cn("text-[10px] whitespace-nowrap", overdue ? "text-red-500" : "text-zinc-500")}>
            Due: {formatShortDate(invoice.dueDate)}
          </p>
        </td>
        <td className="py-3 px-4 align-middle border-b border-zinc-100 text-right">
          <p className="text-[12px] text-zinc-900" style={{ fontWeight: 600 }}>{formatFullCurrency(invoice.amount)}</p>
          {invoice.status === "Partial" && (
            <p className="text-[10px] text-emerald-600">Paid: {formatFullCurrency(invoice.paidAmount)}</p>
          )}
        </td>
        <td className="py-3 px-4 align-middle border-b border-zinc-100">
          {paymentMethod ? (
            <div className="min-w-0">
              <p className="text-[11px] text-zinc-800 truncate" style={{ fontWeight: 500 }}>{paymentMethod}</p>
              {transactionId && (
                <p className={`text-[9px] truncate ${paymentStatus === "Success" ? "text-emerald-500" : paymentStatus === "Failed" ? "text-red-500" : paymentStatus === "Refunded" ? "text-amber-500" : "text-zinc-400"}`} style={{ fontWeight: 500 }}>{paymentStatus || "—"}</p>
              )}
            </div>
          ) : (
            <span className="text-[11px] text-zinc-300">—</span>
          )}
        </td>

        <td className="py-3 px-4 align-middle border-b border-zinc-100">
          <div className="flex flex-col items-start gap-1">
            <Badge variant="outline" className={cn("text-[10px] px-2 py-0.5 rounded-full gap-1", conf.className)}>
              <span className={cn("h-1.5 w-1.5 rounded-full", conf.dot)} />
              {invoice.status}
            </Badge>
            {invoice.paymentMode === "instalment" && invoice.instalments && invoice.instalments.length > 0 && (
              <span className="text-[9px] text-[#007FFF] flex items-center gap-1" style={{ fontWeight: 500 }}>
                <Layers className="h-2.5 w-2.5" />
                {invoice.instalments.filter(inst => inst.status === "Paid").length}/{invoice.instalments.length} Paid
              </span>
            )}
          </div>
        </td>
      </tr>

      {/* Expanded Details */}
      {isExpanded && (
        <tr>
          <td colSpan={8} className="bg-[#007FFF]/[0.02] border-b border-zinc-100 px-0">
            <div className="px-6 py-5">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Client Details */}
                <div className="space-y-3">
                  <p className="text-[11px] text-zinc-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Client Details</p>
                  <div className="space-y-2 bg-white rounded-xl p-3 border border-zinc-200">
                    <div className="flex items-center gap-2 text-[12px]">
                      <Building2 className="h-3.5 w-3.5 text-zinc-400" />
                      <span className="text-zinc-900">{invoice.clientCompany}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[12px]">
                      <User className="h-3.5 w-3.5 text-zinc-400" />
                      <span className="text-zinc-700">{invoice.clientName}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[12px]">
                      <Mail className="h-3.5 w-3.5 text-zinc-400" />
                      <span className="text-zinc-700">{invoice.clientEmail}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[12px]">
                      <Phone className="h-3.5 w-3.5 text-zinc-400" />
                      <span className="text-zinc-700">{invoice.clientPhone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[12px]">
                      <Hash className="h-3.5 w-3.5 text-zinc-400" />
                      <span className="text-zinc-700 font-mono text-[11px]">{invoice.clientGstin}</span>
                    </div>
                    <div className="flex items-start gap-2 text-[12px]">
                      <MapPin className="h-3.5 w-3.5 text-zinc-400 mt-0.5 shrink-0" />
                      <span className="text-zinc-700">{invoice.clientAddress}</span>
                    </div>
                  </div>

                  {/* Payment Details */}
                  <div className="mt-4 pt-4 border-t border-zinc-100 space-y-3">
                    <p className="text-[11px] text-zinc-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Payment Details</p>
                    <div className="space-y-2 bg-white rounded-xl p-3 border border-zinc-200">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-zinc-500 flex items-center gap-1.5">
                          <CreditCard className="h-3.5 w-3.5 text-zinc-400" />
                          Method
                        </span>
                        <span className="text-zinc-900" style={{ fontWeight: 500 }}>{paymentMethod || "—"}</span>
                      </div>
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-zinc-500 flex items-center gap-1.5">
                          <Hash className="h-3.5 w-3.5 text-zinc-400" />
                          Transaction ID
                        </span>
                        <span className="text-zinc-700 font-mono text-[11px] max-w-[120px] truncate" title={transactionId || ""}>{transactionId || "—"}</span>
                      </div>
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-zinc-500 flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 text-zinc-400" />
                          Paid On
                        </span>
                        <span className="text-zinc-700">{invoice.status === "Paid" ? formatShortDate(invoice.dueDate) : "—"}</span>
                      </div>
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-zinc-500 flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5 text-zinc-400" />
                          Reference
                        </span>
                        <span className="text-zinc-700">{invoice.invoiceNo}</span>
                      </div>
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="text-zinc-500 flex items-center gap-1.5">
                          <ShieldCheck className="h-3.5 w-3.5 text-zinc-400" />
                          Status
                        </span>
                        <Badge variant="outline" className={cn("px-1.5 py-0 rounded-full text-[10px]", paymentStatus === "Success" ? "bg-emerald-50 text-emerald-700 border-emerald-200" :
    paymentStatus === "Failed" ? "bg-red-50 text-red-600 border-red-200" :
        paymentStatus === "Refunded" ? "bg-amber-50 text-amber-700 border-amber-200" :
            "bg-zinc-50 text-zinc-500 border-zinc-200")}>
                          {paymentStatus || "Pending"}
                        </Badge>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Line Items */}
                <div className="lg:col-span-2 space-y-3">
                  <p className="text-[11px] text-zinc-500 uppercase tracking-wider" style={{ fontWeight: 600 }}>Line Items</p>
                  <div className="bg-white rounded-lg border border-zinc-200 overflow-hidden">
                    <table className="w-full">
                      <thead>
                        <tr className="bg-zinc-50/80">
                          <th className="text-left text-[10px] text-zinc-500 py-2 px-3 uppercase tracking-wider" style={{ fontWeight: 600 }}>Item</th>
                          <th className="text-center text-[10px] text-zinc-500 py-2 px-3 uppercase tracking-wider" style={{ fontWeight: 600 }}>Qty</th>
                          <th className="text-right text-[10px] text-zinc-500 py-2 px-3 uppercase tracking-wider" style={{ fontWeight: 600 }}>Rate</th>
                          <th className="text-right text-[10px] text-zinc-500 py-2 px-3 uppercase tracking-wider" style={{ fontWeight: 600 }}>Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {invoice.items.map((item, idx) => (
                          <tr key={idx} className="border-t border-zinc-100">
                            <td className="text-[12px] text-zinc-800 py-2 px-3">{item.description}</td>
                            <td className="text-[12px] text-zinc-600 py-2 px-3 text-center">{item.qty}</td>
                            <td className="text-[12px] text-zinc-600 py-2 px-3 text-right">{formatFullCurrency(item.rate)}</td>
                            <td className="text-[12px] text-zinc-900 py-2 px-3 text-right" style={{ fontWeight: 500 }}>{formatFullCurrency(item.total)}</td>
                          </tr>
                        ))}
                      </tbody>
                      <tfoot>
                        <tr className="border-t border-zinc-200 bg-zinc-50/50">
                          <td colSpan={3} className="text-[11px] text-zinc-600 py-2 px-3 text-right" style={{ fontWeight: 500 }}>Subtotal</td>
                          <td className="text-[12px] text-zinc-900 py-2 px-3 text-right" style={{ fontWeight: 500 }}>{formatFullCurrency(invoice.amount - invoice.taxAmount)}</td>
                        </tr>
                        <tr className="bg-zinc-50/50">
                          <td colSpan={3} className="text-[11px] text-zinc-600 py-1.5 px-3 text-right" style={{ fontWeight: 500 }}>GST (18%)</td>
                          <td className="text-[12px] text-zinc-700 py-1.5 px-3 text-right">{formatFullCurrency(invoice.taxAmount)}</td>
                        </tr>
                        <tr className="border-t border-zinc-300 bg-zinc-50">
                          <td colSpan={3} className="text-[12px] text-zinc-900 py-2 px-3 text-right" style={{ fontWeight: 700 }}>Total</td>
                          <td className="text-[13px] text-zinc-900 py-2 px-3 text-right" style={{ fontWeight: 700 }}>{formatFullCurrency(invoice.amount)}</td>
                        </tr>
                        {invoice.status === "Partial" && (
                          <>
                            <tr className="bg-emerald-50/50">
                              <td colSpan={3} className="text-[11px] text-emerald-700 py-1.5 px-3 text-right" style={{ fontWeight: 500 }}>Paid</td>
                              <td className="text-[12px] text-emerald-700 py-1.5 px-3 text-right" style={{ fontWeight: 500 }}>{formatFullCurrency(invoice.paidAmount)}</td>
                            </tr>
                            <tr className="bg-amber-50/50">
                              <td colSpan={3} className="text-[11px] text-amber-700 py-1.5 px-3 text-right" style={{ fontWeight: 600 }}>Balance Due</td>
                              <td className="text-[12px] text-amber-700 py-1.5 px-3 text-right" style={{ fontWeight: 600 }}>{formatFullCurrency(invoice.amount - invoice.paidAmount)}</td>
                            </tr>
                          </>
                        )}
                      </tfoot>
                    </table>
                  </div>
                  {invoice.notes && (
                    <p className="text-[11px] text-zinc-500 italic mt-2">Note: {invoice.notes}</p>
                  )}

                  {/* Instalment schedule in expanded row */}
                  {invoice.paymentMode === "instalment" && invoice.instalments && invoice.instalments.length > 0 && (
                    <div className="mt-4">
                      <div className="flex items-center gap-1.5 mb-2">
                        <Layers className="h-3 w-3 text-[#007FFF]" />
                        <p className="text-[10px] text-[#007FFF] uppercase tracking-wider" style={{ fontWeight: 600 }}>Instalments</p>
                        <span className="text-[9px] text-zinc-400 ml-1">
                          ({invoice.instalments.filter(inst => inst.status === "Paid").length}/{invoice.instalments.length} paid)
                        </span>
                      </div>
                      <div className="flex gap-2">
                        {invoice.instalments.map((inst, idx) => {
                          const isPaid = inst.status === "Paid";
                          const isOverdue = !isPaid && new Date(inst.dueDate) < new Date();
                          return (
                            <div key={idx} className={cn(
                              "flex-1 rounded-lg border px-3 py-2",
                              isPaid ? "border-emerald-200 bg-emerald-50/50" : isOverdue ? "border-red-200 bg-red-50/30" : "border-zinc-200 bg-white"
                            )}>
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-[10px] text-zinc-500" style={{ fontWeight: 500 }}>{inst.label}</span>
                                <Badge variant="outline" className={cn(
                                  "text-[8px] px-1.5 py-0 rounded-full",
                                  isPaid ? "bg-emerald-50 text-emerald-700 border-emerald-200" : isOverdue ? "bg-red-50 text-red-600 border-red-200" : "bg-amber-50 text-amber-700 border-amber-200"
                                )}>
                                  {isPaid ? "Paid" : isOverdue ? "Overdue" : "Unpaid"}
                                </Badge>
                              </div>
                              <p className="text-[12px] text-zinc-900" style={{ fontWeight: 600 }}>{formatFullCurrency(inst.amount)}</p>
                              <p className="text-[9px] text-zinc-400 mt-0.5">Due {formatShortDate(inst.dueDate)}</p>
                              {onToggleInstalmentPaid && (
                                <button
                                  type="button"
                                  onClick={(e) => { e.stopPropagation(); onToggleInstalmentPaid(invoice.id, idx); }}
                                  className={cn(
                                    "mt-1.5 h-6 w-full rounded-md border text-[9px] transition-all flex items-center justify-center gap-1",
                                    isPaid
                                      ? "border-emerald-200 text-emerald-600 hover:bg-emerald-100"
                                      : "border-zinc-200 text-zinc-500 hover:border-[#007FFF]/40 hover:text-[#007FFF]"
                                  )}
                                  style={{ fontWeight: 500 }}
                                >
                                  {isPaid ? <><CheckCircle2 className="h-2.5 w-2.5" /> Paid</> : "Mark Paid"}
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 mt-5 pt-4 border-t border-zinc-200/60">
                <Button size="sm" variant="outline" className="h-8 rounded-lg text-[12px] gap-1.5 bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50" onClick={() => onViewInvoice(invoice)}>
                  <Eye className="h-3.5 w-3.5" /> View Invoice
                </Button>
                <Button size="sm" variant="outline" className="h-8 rounded-lg text-[12px] gap-1.5 bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50">
                  <Download className="h-3.5 w-3.5" /> Download PDF
                </Button>
                <Button size="sm" variant="outline" className="h-8 rounded-lg text-[12px] gap-1.5 bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50">
                  <Send className="h-3.5 w-3.5" /> Send to Client
                </Button>
                <Button size="sm" variant="outline" className="h-8 rounded-lg text-[12px] gap-1.5 bg-white border-zinc-200 text-zinc-700 hover:bg-zinc-50">
                  <Printer className="h-3.5 w-3.5" /> Print
                </Button>
                {invoice.status !== "Paid" && invoice.status !== "Cancelled" && (
                  <Button size="sm" variant="outline" className="h-8 rounded-lg text-[12px] gap-1.5 bg-white border-emerald-200 text-emerald-700 hover:bg-emerald-50 ml-auto">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Record Payment
                  </Button>
                )}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

// ── Payment Row Component ──────────────────────────────────

function PaymentRow({ payment }: { payment: Payment }) {
  const methodConf = paymentMethodConfig[payment.method];
  const MethodIcon = methodConf.icon;
  const statusColors: Record<string, string> = {
    Success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Processing: "bg-amber-50 text-amber-700 border-amber-200",
    Failed: "bg-red-50 text-red-700 border-red-200",
    Refunded: "bg-zinc-100 text-zinc-600 border-zinc-200",
  };

  return (
    <tr className="group transition-colors hover:bg-zinc-50/80">
      <td className="py-3 px-4 align-middle border-b border-zinc-100">
        <span className="text-[11px] font-mono text-zinc-900">{payment.transactionId}</span>
      </td>
      <td className="py-3 px-4 align-middle border-b border-zinc-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar className="h-7 w-7 shrink-0">
            <AvatarFallback className="text-[10px] bg-zinc-100 text-zinc-600">
              {payment.clientName.split(" ").map(n => n[0]).join("")}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <p className="text-[12px] text-zinc-900 truncate" style={{ fontWeight: 500 }}>{payment.clientName}</p>
            <p className="text-[10px] text-zinc-500 truncate">{payment.clientCompany}</p>
          </div>
        </div>
      </td>
      <td className="py-3 px-4 align-middle border-b border-zinc-100">
        <span className="text-[11px] font-mono text-[#007FFF]">{payment.invoiceId}</span>
      </td>
      <td className="py-3 px-4 align-middle border-b border-zinc-100 text-right">
        <p className="text-[12px] text-zinc-900" style={{ fontWeight: 600 }}>{formatFullCurrency(payment.amount)}</p>
      </td>
      <td className="py-3 px-4 align-middle border-b border-zinc-100">
        <div className="flex items-center gap-1.5">
          <MethodIcon className={cn("h-3.5 w-3.5", methodConf.color)} />
          <span className="text-[12px] text-zinc-700">{payment.method}</span>
        </div>
      </td>
      <td className="py-3 px-4 align-middle border-b border-zinc-100">
        <p className="text-[12px] text-zinc-700">{formatShortDate(payment.date)}</p>
      </td>
      <td className="py-3 px-4 align-middle border-b border-zinc-100">
        <Badge variant="outline" className={cn("text-[10px] px-2 py-0.5 rounded-full", statusColors[payment.status])}>
          {payment.status}
        </Badge>
      </td>
      <td className="py-3 px-4 align-middle border-b border-zinc-100">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className="h-7 w-7 rounded-lg flex items-center justify-center bg-transparent hover:bg-zinc-100 transition-colors"
            >
              <Eye className="h-3.5 w-3.5 text-zinc-400" />
            </button>
          </TooltipTrigger>
          <TooltipContent className="rounded-lg text-[11px]">View Receipt</TooltipContent>
        </Tooltip>
      </td>
    </tr>
  );
}

// ── Expense Row Component ──────────────────────────────────

function ExpenseRow({ expense }: { expense: Expense }) {
  const catConf = expenseCategoryConfig[expense.category];
  const statusColors: Record<string, string> = {
    Approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
    Pending: "bg-amber-50 text-amber-700 border-amber-200",
    Rejected: "bg-red-50 text-red-700 border-red-200",
  };

  return (
    <tr className="group transition-colors hover:bg-zinc-50/80">
      <td className="py-3 px-4 align-middle border-b border-zinc-100">
        <p className="text-[12px] text-zinc-900 truncate" style={{ fontWeight: 500 }}>{expense.description}</p>
        <p className="text-[10px] text-zinc-500 truncate">{expense.vendor}</p>
      </td>
      <td className="py-3 px-4 align-middle border-b border-zinc-100">
        <Badge variant="outline" className={cn("text-[10px] px-2 py-0.5 rounded-full border", catConf.bg, catConf.color)}>
          {expense.category}
        </Badge>
      </td>
      <td className="py-3 px-4 align-middle border-b border-zinc-100 text-right">
        <p className="text-[12px] text-zinc-900" style={{ fontWeight: 600 }}>{formatFullCurrency(expense.amount)}</p>
      </td>
      <td className="py-3 px-4 align-middle border-b border-zinc-100">
        <p className="text-[12px] text-zinc-700">{formatShortDate(expense.date)}</p>
      </td>
      <td className="py-3 px-4 align-middle border-b border-zinc-100">
        <Badge variant="outline" className={cn("text-[10px] px-2 py-0.5 rounded-full", statusColors[expense.status])}>
          {expense.status}
        </Badge>
      </td>
      <td className="py-3 px-4 align-middle border-b border-zinc-100">
        {expense.receipt ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                className="h-7 w-7 rounded-lg flex items-center justify-center bg-transparent hover:bg-zinc-100 transition-colors"
              >
                <FileText className="h-3.5 w-3.5 text-[#007FFF]" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="rounded-lg text-[11px]">View Receipt</TooltipContent>
          </Tooltip>
        ) : (
          <span className="text-[10px] text-zinc-400">—</span>
        )}
      </td>
    </tr>
  );
}

// ── Main Component ─────────────────────────────────────────

export function FinancialsView() {
  const crossView = useCrossView();
  const [activeTab, setActiveTab] = useState<string>(() => {
    try { return sessionStorage.getItem("financials_tab") || "invoices"; } catch { return "invoices"; }
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [invoiceFilter, setInvoiceFilter] = useState("All");
  const [paymentFilter, setPaymentFilter] = useState("All");
  const [expenseFilter, setExpenseFilter] = useState("All");
  const [methodFilter, setMethodFilter] = useState("All");
  const [dateFilter, setDateFilter] = useState("All");
  const [invoicePage, setInvoicePage] = useState(1);
  const [paymentPage, setPaymentPage] = useState(1);
  const [expensePage, setExpensePage] = useState(1);
  const [expandedInvoice, setExpandedInvoice] = useState<string | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>(allInvoices);
  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);
  const [newInvoiceOpen, setNewInvoiceOpen] = useState(false);
  const [invoicePrefill, setInvoicePrefill] = useState<InvoicePrefillFromBooking | null>(null);
  const pageSize = 8;

  // ── Handle pending prefill from Orders view ──��───────────
  React.useEffect(() => {
    if (crossView.pendingInvoicePrefill) {
      setInvoicePrefill(crossView.pendingInvoicePrefill);
      setActiveTab("invoices");
      setNewInvoiceOpen(true);
      crossView.clearPrefill();
    }
  }, [crossView.pendingInvoicePrefill]);

  // Persist tab
  React.useEffect(() => {
    try { sessionStorage.setItem("financials_tab", activeTab); } catch {}
  }, [activeTab]);

  // ── Auto-invoice for Online payment bookings ────────────
  React.useEffect(() => {
    if (!crossView.pendingAutoInvoice) return;
    const req = crossView.pendingAutoInvoice;
    crossView.clearAutoInvoice();

    // Don't duplicate — if this booking already has an invoice, skip
    if (crossView.bookingInvoiceLinks[req.bookingId]) return;

    const count = invoices.length + 1;
    const invoiceNo = `INV-2026${String(count).padStart(4, "0")}`;
    const today = new Date().toISOString().split("T")[0];
    const dueDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split("T")[0];
    const taxAmount = Math.round(req.amount * 0.18);

    const autoInvoice: Invoice = {
      id: `inv-auto-${Date.now()}`,
      invoiceNo,
      clientName: req.clientName,
      clientCompany: req.clientCompany,
      clientEmail: req.clientEmail,
      clientPhone: req.clientPhone,
      clientGstin: "",
      clientAddress: "",
      projectName: req.projectName,
      issueDate: today,
      dueDate,
      amount: req.amount + taxAmount,
      paidAmount: 0,
      taxAmount,
      status: "Pending",
      items: [
        {
          description: `${req.inventoryName} — ${req.inventoryType} Booking (${req.duration})`,
          qty: 1,
          rate: req.amount,
          total: req.amount,
        },
      ],
      notes: `Auto-generated from booking ${req.bookingId}. Online payment pending.`,
      paymentMode: "full",
      linkedBookingId: req.bookingId,
    };

    setInvoices(prev => [autoInvoice, ...prev]);
    crossView.addBookingInvoiceLink(req.bookingId, invoiceNo);

    toast.success(`Invoice ${invoiceNo} auto-generated`, {
      description: `Linked to booking ${req.bookingId} • ₹${(req.amount + taxAmount).toLocaleString("en-IN")} (incl. 18% GST) • Payment link ready to send`,
      duration: 6000,
    });
  }, [crossView.pendingAutoInvoice]);

  // ── Invoice Action Handlers ────────���────────────────────

  const handleNewInvoiceCreated = (newInvoice: Invoice) => {
    setInvoices(prev => [newInvoice, ...prev]);
    setActiveTab("invoices");
    setInvoiceFilter("All");
    setMethodFilter("All");
    setDateFilter("All");
    setSearchQuery("");
    setInvoicePage(1);
    setExpandedInvoice(newInvoice.id);
    // Register booking ↔ invoice link
    if (newInvoice.linkedBookingId) {
      crossView.addBookingInvoiceLink(newInvoice.linkedBookingId, newInvoice.invoiceNo);
    }
    setInvoicePrefill(null);
  };

  const handleViewInvoice = (invoice: Invoice) => {
    setViewingInvoice(invoice);
  };

  const handleDuplicate = (invoice: Invoice) => {
    const newId = `inv-dup-${Date.now()}`;
    const count = invoices.length + 1;
    const newInvoice: Invoice = {
      ...invoice,
      id: newId,
      invoiceNo: `INV-2026${String(count).padStart(4, "0")}`,
      status: "Draft",
      paidAmount: 0,
      issueDate: new Date().toISOString().split("T")[0],
      dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
    };
    setInvoices(prev => [newInvoice, ...prev]);
    toast.success(`Invoice duplicated as ${newInvoice.invoiceNo}`, {
      description: "New draft invoice created at the top of the list.",
    });
    setInvoicePage(1);
  };

  const handleToggleInstalmentPaid = (invoiceId: string, instalmentIndex: number) => {
    setInvoices(prev =>
      prev.map(inv => {
        if (inv.id !== invoiceId || !inv.instalments) return inv;
        const updatedInstalments = inv.instalments.map((inst, idx) =>
          idx === instalmentIndex
            ? { ...inst, status: (inst.status === "Paid" ? "Unpaid" : "Paid") as "Paid" | "Unpaid" }
            : inst
        );
        const paidCount = updatedInstalments.filter(inst => inst.status === "Paid").length;
        const totalCount = updatedInstalments.length;
        const paidAmount = updatedInstalments
          .filter(inst => inst.status === "Paid")
          .reduce((sum, inst) => sum + inst.amount, 0);

        let newStatus: InvoiceStatus = inv.status;
        if (paidCount === totalCount) {
          newStatus = "Paid";
        } else if (paidCount > 0) {
          newStatus = "Partial";
        } else {
          // Check if overdue
          const now = new Date();
          const due = new Date(inv.dueDate);
          newStatus = now > due ? "Overdue" : "Pending";
        }

        return {
          ...inv,
          instalments: updatedInstalments,
          paidAmount,
          status: newStatus,
        };
      })
    );
    // Also update viewing invoice if it's the same one
    setViewingInvoice(prev => {
      if (!prev || prev.id !== invoiceId || !prev.instalments) return prev;
      const updatedInstalments = prev.instalments.map((inst, idx) =>
        idx === instalmentIndex
          ? { ...inst, status: (inst.status === "Paid" ? "Unpaid" : "Paid") as "Paid" | "Unpaid" }
          : inst
      );
      const paidCount = updatedInstalments.filter(inst => inst.status === "Paid").length;
      const totalCount = updatedInstalments.length;
      const paidAmount = updatedInstalments
        .filter(inst => inst.status === "Paid")
        .reduce((sum, inst) => sum + inst.amount, 0);

      let newStatus: InvoiceStatus = prev.status;
      if (paidCount === totalCount) {
        newStatus = "Paid";
      } else if (paidCount > 0) {
        newStatus = "Partial";
      } else {
        const now = new Date();
        const due = new Date(prev.dueDate);
        newStatus = now > due ? "Overdue" : "Pending";
      }

      return { ...prev, instalments: updatedInstalments, paidAmount, status: newStatus };
    });
  };

  const handleMarkAsPaid = (invoice: Invoice) => {
    setInvoices(prev =>
      prev.map(inv =>
        inv.id === invoice.id
          ? {
              ...inv,
              status: "Paid" as InvoiceStatus,
              paidAmount: inv.amount,
              instalments: inv.instalments?.map(inst => ({ ...inst, status: "Paid" as const })),
            }
          : inv
      )
    );
    toast.success(`${invoice.invoiceNo} marked as Paid`, {
      description: `Payment of ${formatFullCurrency(invoice.amount)} recorded for ${invoice.clientName}.`,
    });
  };

  // ── Filtered Data ────────────────────────────────────────

  const filteredInvoices = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    const startOf3Months = new Date(now.getFullYear(), now.getMonth() - 3, 1);
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    return invoices.filter(inv => {
      const matchSearch = !searchQuery ||
        inv.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.clientCompany.toLowerCase().includes(searchQuery.toLowerCase()) ||
        inv.projectName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchFilter = invoiceFilter === "All" || inv.status === invoiceFilter;

      // Pay Method filter
      let matchMethod = true;
      if (methodFilter !== "All") {
        const linkedPayment = allPayments.find(p => p.invoiceId === inv.invoiceNo);
        matchMethod = linkedPayment?.method === methodFilter;
      }

      // Date filter
      let matchDate = true;
      if (dateFilter !== "All") {
        const invDate = new Date(inv.issueDate);
        switch (dateFilter) {
          case "This Week": matchDate = invDate >= startOfWeek; break;
          case "This Month": matchDate = invDate >= startOfMonth; break;
          case "Last Month": matchDate = invDate >= startOfLastMonth && invDate <= endOfLastMonth; break;
          case "Last 3 Months": matchDate = invDate >= startOf3Months; break;
          case "This Year": matchDate = invDate >= startOfYear; break;
        }
      }

      return matchSearch && matchFilter && matchMethod && matchDate;
    });
  }, [searchQuery, invoiceFilter, methodFilter, dateFilter, invoices]);

  const filteredPayments = useMemo(() => {
    return allPayments.filter(pay => {
      const matchSearch = !searchQuery ||
        pay.transactionId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pay.clientName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        pay.invoiceId.toLowerCase().includes(searchQuery.toLowerCase());
      const matchFilter = paymentFilter === "All" || pay.status === paymentFilter;
      return matchSearch && matchFilter;
    });
  }, [searchQuery, paymentFilter]);

  const filteredExpenses = useMemo(() => {
    return allExpenses.filter(exp => {
      const matchSearch = !searchQuery ||
        exp.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        exp.vendor.toLowerCase().includes(searchQuery.toLowerCase());
      const matchFilter = expenseFilter === "All" || exp.category === expenseFilter;
      return matchSearch && matchFilter;
    });
  }, [searchQuery, expenseFilter]);

  // ── Pagination ───────────────────────────────────────────

  const invoiceTotalPages = Math.ceil(filteredInvoices.length / pageSize);
  const paginatedInvoices = filteredInvoices.slice((invoicePage - 1) * pageSize, invoicePage * pageSize);

  const paymentTotalPages = Math.ceil(filteredPayments.length / pageSize);
  const paginatedPayments = filteredPayments.slice((paymentPage - 1) * pageSize, paymentPage * pageSize);

  const expenseTotalPages = Math.ceil(filteredExpenses.length / pageSize);
  const paginatedExpenses = filteredExpenses.slice((expensePage - 1) * pageSize, expensePage * pageSize);

  // ── KPI Calculations ────────────────────────────────────

  const totalRevenue = invoices.filter(i => i.status === "Paid").reduce((s, i) => s + i.amount, 0) +
    invoices.filter(i => i.status === "Partial").reduce((s, i) => s + i.paidAmount, 0);
  const outstanding = invoices
    .filter(i => i.status === "Pending" || i.status === "Partial" || i.status === "Overdue")
    .reduce((s, i) => s + (i.amount - i.paidAmount), 0);
  const overdueAmount = invoices.filter(i => i.status === "Overdue").reduce((s, i) => s + i.amount, 0);
  const totalInvoices = invoices.length;

  const kpiData = [
    {
      title: "Total Revenue",
      value: formatCurrency(totalRevenue),
      change: "+14.2%",
      changeLabel: "from last month",
      trend: "up" as const,
      icon: IndianRupee,
      accent: "#007FFF",
    },
    {
      title: "Outstanding",
      value: formatCurrency(outstanding),
      change: "-8%",
      changeLabel: "from last month",
      trend: "down" as const,
      icon: HandCoins,
      accent: "#F59E0B",
    },
    {
      title: "Overdue",
      value: formatCurrency(overdueAmount),
      change: "+5%",
      changeLabel: "from last month",
      trend: "up" as const,
      icon: AlertTriangle,
      accent: "#EF4444",
    },
    {
      title: "Total Invoices",
      value: totalInvoices.toString(),
      change: "+12%",
      changeLabel: "from last month",
      trend: "up" as const,
      icon: FileText,
      accent: "#8B5CF6",
    },
  ];

  // ── Custom Recharts Tooltip ──────────────────────────────

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-white rounded-lg shadow-lg border border-zinc-200 p-3 text-[11px]">
        <p className="text-zinc-500 mb-1.5" style={{ fontWeight: 600 }}>{label}</p>
        {payload.map((entry: any, i: number) => (
          <div key={i} className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: entry.color }} />
            <span className="text-zinc-600">{entry.name}:</span>
            <span className="text-zinc-900" style={{ fontWeight: 600 }}>{formatCurrency(entry.value)}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* ── Header ──────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border border-zinc-200 rounded-xl shadow-sm p-4 bg-white">
        <div>
          <h1 className="text-[20px] text-zinc-900" style={{ fontWeight: 700 }}>Billing & Invoices</h1>
          <p className="text-[13px] text-zinc-500 mt-0.5">Create, manage, and track all your billing and invoices</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" className="h-9 text-[12px] gap-1.5 rounded-xl border-zinc-200" onClick={() => toast.info("Export", { description: "Exporting financial data as CSV..." })}>
            <Download className="h-3.5 w-3.5" /> Export
          </Button>
          <Button className="h-9 text-[12px] gap-1.5 rounded-xl bg-[#007FFF] hover:bg-[#006FEF]" onClick={() => setNewInvoiceOpen(true)}>
            <Plus className="h-3.5 w-3.5" /> New Invoice
          </Button>
        </div>
      </div>

      {/* ── KPI Cards ───────────────────────────────────── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi, idx) => (
          <KpiCard key={idx} {...kpi} />
        ))}
      </div>

      {/* ── Tabs & Data Tables ──────────────────────────── */}
      <Card className="rounded-xl border-zinc-200/80">
        <div className="px-5 pt-4 pb-0 space-y-2.5">
          

          {/* Search + Filters Row */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
            <div className="relative flex-1 min-w-0">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
              <Input
                placeholder="Search invoices..."
                value={searchQuery}
                onChange={(e) => { setSearchQuery(e.target.value); setInvoicePage(1); }}
                className="h-8 pl-8 text-[12px] rounded-lg border-zinc-200 max-w-[260px]"
              />
            </div>

            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              {/* Status Filter */}
              <Select value={invoiceFilter} onValueChange={(v) => { setInvoiceFilter(v); setInvoicePage(1); }}>
                <SelectTrigger className="h-8 w-[120px] rounded-lg text-[11px] border-zinc-200 gap-1">
                  <Filter className="h-3 w-3 mr-1 text-zinc-400" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl z-[200]">
                  <SelectItem value="All" className="text-[11px]">All Status</SelectItem>
                  <SelectItem value="Paid" className="text-[11px]">Paid</SelectItem>
                  <SelectItem value="Pending" className="text-[11px]">Pending</SelectItem>
                  <SelectItem value="Overdue" className="text-[11px]">Overdue</SelectItem>
                  <SelectItem value="Partial" className="text-[11px]">Partial</SelectItem>
                  <SelectItem value="Draft" className="text-[11px]">Draft</SelectItem>
                </SelectContent>
              </Select>

              {/* Pay Method Filter */}
              <Select value={methodFilter} onValueChange={(v) => { setMethodFilter(v); setInvoicePage(1); }}>
                <SelectTrigger className="h-8 w-[130px] rounded-lg text-[11px] border-zinc-200 gap-1">
                  <CreditCard className="h-3 w-3 mr-1 text-zinc-400" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl z-[200]">
                  <SelectItem value="All" className="text-[11px]">All Methods</SelectItem>
                  <SelectItem value="Bank Transfer" className="text-[11px]">Bank Transfer</SelectItem>
                  <SelectItem value="UPI" className="text-[11px]">UPI</SelectItem>
                  <SelectItem value="Credit Card" className="text-[11px]">Credit Card</SelectItem>
                  <SelectItem value="Cheque" className="text-[11px]">Cheque</SelectItem>
                  <SelectItem value="Cash" className="text-[11px]">Cash</SelectItem>
                  <SelectItem value="Razorpay" className="text-[11px]">Razorpay</SelectItem>
                  <SelectItem value="PayTM" className="text-[11px]">PayTM</SelectItem>
                </SelectContent>
              </Select>

              {/* Date Filter */}
              <Select value={dateFilter} onValueChange={(v) => { setDateFilter(v); setInvoicePage(1); }}>
                <SelectTrigger className="h-8 w-[130px] rounded-lg text-[11px] border-zinc-200 gap-1">
                  <CalendarDays className="h-3 w-3 mr-1 text-zinc-400" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xl z-[200]">
                  <SelectItem value="All" className="text-[11px]">All Dates</SelectItem>
                  <SelectItem value="This Week" className="text-[11px]">This Week</SelectItem>
                  <SelectItem value="This Month" className="text-[11px]">This Month</SelectItem>
                  <SelectItem value="Last Month" className="text-[11px]">Last Month</SelectItem>
                  <SelectItem value="Last 3 Months" className="text-[11px]">Last 3 Months</SelectItem>
                  <SelectItem value="This Year" className="text-[11px]">This Year</SelectItem>
                </SelectContent>
              </Select>

            </div>
          </div>

          {/* Active Filters Row */}
          {(invoiceFilter !== "All" || methodFilter !== "All" || dateFilter !== "All" || searchQuery) && (
            <div className="flex items-center gap-2 flex-wrap pt-0.5">
              <span className="text-[10px] text-zinc-400 uppercase tracking-wider shrink-0" style={{ fontWeight: 500 }}>Active:</span>

              {searchQuery && (
                <span className="inline-flex items-center gap-1 bg-zinc-100 text-zinc-700 text-[10px] pl-2 pr-1 py-0.5 rounded-md border border-zinc-200/80">
                  Search: &quot;{searchQuery.length > 20 ? searchQuery.slice(0, 20) + "…" : searchQuery}&quot;
                  <button
                    className="h-4 w-4 rounded hover:bg-zinc-200 flex items-center justify-center transition-colors cursor-pointer"
                    onClick={() => { setSearchQuery(""); setInvoicePage(1); }}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              )}

              {invoiceFilter !== "All" && (
                <span className={cn(
                  "inline-flex items-center gap-1 text-[10px] pl-2 pr-1 py-0.5 rounded-md border",
                  invoiceStatusConfig[invoiceFilter as InvoiceStatus]?.className || "bg-zinc-100 text-zinc-700 border-zinc-200"
                )}>
                  <span className={cn("h-1.5 w-1.5 rounded-full", invoiceStatusConfig[invoiceFilter as InvoiceStatus]?.dot)} />
                  {invoiceFilter}
                  <button
                    className="h-4 w-4 rounded hover:bg-black/5 flex items-center justify-center transition-colors cursor-pointer"
                    onClick={() => { setInvoiceFilter("All"); setInvoicePage(1); }}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              )}

              {methodFilter !== "All" && (
                <span className="inline-flex items-center gap-1 bg-blue-50 text-blue-700 text-[10px] pl-2 pr-1 py-0.5 rounded-md border border-blue-200">
                  <CreditCard className="h-3 w-3" />
                  {methodFilter}
                  <button
                    className="h-4 w-4 rounded hover:bg-blue-100 flex items-center justify-center transition-colors cursor-pointer"
                    onClick={() => { setMethodFilter("All"); setInvoicePage(1); }}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              )}

              {dateFilter !== "All" && (
                <span className="inline-flex items-center gap-1 bg-zinc-100 text-zinc-700 text-[10px] pl-2 pr-1 py-0.5 rounded-md border border-zinc-200/80">
                  <CalendarDays className="h-3 w-3" />
                  {dateFilter}
                  <button
                    className="h-4 w-4 rounded hover:bg-zinc-200 flex items-center justify-center transition-colors cursor-pointer"
                    onClick={() => { setDateFilter("All"); setInvoicePage(1); }}
                  >
                    <X className="h-2.5 w-2.5" />
                  </button>
                </span>
              )}

              <Separator orientation="vertical" className="h-4 mx-0.5" />

              <button
                className="inline-flex items-center gap-1 text-[10px] text-[#007FFF] hover:text-[#0066CC] cursor-pointer px-1.5 py-0.5 rounded-md hover:bg-[#007FFF]/5 transition-colors"
                onClick={() => { setInvoiceFilter("All"); setMethodFilter("All"); setDateFilter("All"); setSearchQuery(""); setInvoicePage(1); }}
              >
                <X className="h-3 w-3" />
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* ── Invoices Table ──────────────────────────────── */}
          <div className="mt-3">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-zinc-50/80 border-y border-zinc-100">
                    <th className="text-left text-[10px] text-zinc-500 py-2.5 px-4 uppercase tracking-wider" style={{ fontWeight: 600 }}>Invoice #</th>
                    <th className="text-left text-[10px] text-zinc-500 py-2.5 px-4 uppercase tracking-wider" style={{ fontWeight: 600 }}>Order #</th>
                    <th className="text-left text-[10px] text-zinc-500 py-2.5 px-4 uppercase tracking-wider" style={{ fontWeight: 600 }}>Client</th>
                    <th className="text-left text-[10px] text-zinc-500 py-2.5 px-4 uppercase tracking-wider" style={{ fontWeight: 600 }}>Project</th>
                    <th className="text-left text-[10px] text-zinc-500 py-2.5 px-4 uppercase tracking-wider" style={{ fontWeight: 600 }}>Date</th>
                    <th className="text-right text-[10px] text-zinc-500 py-2.5 px-4 uppercase tracking-wider" style={{ fontWeight: 600 }}>Amount</th>
                    <th className="text-left text-[10px] text-zinc-500 py-2.5 px-4 uppercase tracking-wider" style={{ fontWeight: 600 }}>Pay Method</th>
                    <th className="text-left text-[10px] text-zinc-500 py-2.5 px-4 uppercase tracking-wider" style={{ fontWeight: 600 }}>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedInvoices.map(inv => {
                    const linkedPayment = allPayments.find(p => p.invoiceId === inv.invoiceNo);
                    return (
                      <InvoiceRow
                        key={inv.id}
                        invoice={inv}
                        isExpanded={expandedInvoice === inv.id}
                        onToggle={() => setExpandedInvoice(expandedInvoice === inv.id ? null : inv.id)}
                        onViewInvoice={handleViewInvoice}
                        onDuplicate={handleDuplicate}
                        onMarkAsPaid={handleMarkAsPaid}
                        onToggleInstalmentPaid={handleToggleInstalmentPaid}
                        onViewBooking={(bookingId) => crossView.viewBookingById(bookingId)}
                        linkedBookingId={inv.linkedBookingId || crossView.invoiceBookingLinks[inv.invoiceNo] || null}
                        paymentMethod={linkedPayment?.method || null}
                        paymentStatus={linkedPayment?.status || null}
                        transactionId={linkedPayment?.transactionId || null}
                      />
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-5 py-3 border-t border-zinc-100">
              <p className="text-[11px] text-zinc-500">
                Showing {((invoicePage - 1) * pageSize) + 1}–{Math.min(invoicePage * pageSize, filteredInvoices.length)} of {filteredInvoices.length}
              </p>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="icon" className="h-7 w-7 rounded-lg" disabled={invoicePage <= 1} onClick={() => setInvoicePage(p => p - 1)}>
                  <ChevronLeft className="h-3.5 w-3.5" />
                </Button>
                {Array.from({ length: invoiceTotalPages }, (_, i) => i + 1).map(p => (
                  <Button
                    key={p}
                    variant={p === invoicePage ? "default" : "outline"}
                    size="icon"
                    className={cn("h-7 w-7 rounded-lg text-[11px]", p === invoicePage && "bg-[#007FFF] hover:bg-[#006FEF]")}
                    onClick={() => setInvoicePage(p)}
                  >
                    {p}
                  </Button>
                ))}
                <Button variant="outline" size="icon" className="h-7 w-7 rounded-lg" disabled={invoicePage >= invoiceTotalPages} onClick={() => setInvoicePage(p => p + 1)}>
                  <ChevronRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </div>

      </Card>

      {/* ── View Invoice Detail Modal ───────────────────── */}
      <Dialog open={!!viewingInvoice} onOpenChange={(open) => { if (!open) setViewingInvoice(null); }}>
        <DialogContent className="max-w-2xl rounded-xl p-0 gap-0 overflow-hidden">
          {viewingInvoice && (() => {
            const inv = viewingInvoice;
            const conf = invoiceStatusConfig[inv.status];
            const StatusIcon = conf.icon;
            return (
              <>
                {/* Header */}
                <div className="bg-[#007FFF]/[0.04] px-6 pt-6 pb-4 border-b border-zinc-100">
                  <DialogHeader className="space-y-1">
                    <div className="flex items-center justify-between">
                      <DialogTitle className="text-[16px] text-zinc-900" style={{ fontWeight: 700 }}>
                        {inv.invoiceNo}
                      </DialogTitle>
                      <Badge variant="outline" className={cn("text-[10px] px-2.5 py-0.5 rounded-full gap-1", conf.className)}>
                        <StatusIcon className="h-3 w-3" />
                        {inv.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <DialogDescription className="text-[12px] text-zinc-500">
                        {inv.projectName}
                      </DialogDescription>
                      {(inv.linkedBookingId || crossView.invoiceBookingLinks[inv.invoiceNo]) && (
                        <button
                          type="button"
                          onClick={() => {
                            const bookingId = inv.linkedBookingId || crossView.invoiceBookingLinks[inv.invoiceNo];
                            if (bookingId) {
                              setViewingInvoice(null);
                              crossView.viewBookingById(bookingId);
                            }
                          }}
                          className="inline-flex items-center gap-1 text-[10px] text-violet-600 hover:text-violet-800 bg-violet-50 border border-violet-200 rounded-full px-2 py-0.5 transition-colors shrink-0"
                          style={{ fontWeight: 500 }}
                        >
                          <ExternalLink className="h-2.5 w-2.5" />
                          {inv.linkedBookingId || crossView.invoiceBookingLinks[inv.invoiceNo]}
                        </button>
                      )}
                    </div>
                  </DialogHeader>
                </div>

                {/* Body */}
                <div className="px-6 py-5 space-y-5 max-h-[65vh] overflow-y-auto">
                  {/* Client & Dates Row */}
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2.5">
                      <p className="text-[10px] text-zinc-400 uppercase tracking-wider" style={{ fontWeight: 600 }}>Bill To</p>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-[12px]">
                          <User className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                          <span className="text-zinc-900" style={{ fontWeight: 500 }}>{inv.clientName}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[12px]">
                          <Building2 className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                          <span className="text-zinc-700">{inv.clientCompany}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[12px]">
                          <Mail className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                          <span className="text-zinc-700">{inv.clientEmail}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[12px]">
                          <Phone className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                          <span className="text-zinc-700">{inv.clientPhone}</span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2.5">
                      <p className="text-[10px] text-zinc-400 uppercase tracking-wider" style={{ fontWeight: 600 }}>Invoice Details</p>
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-[12px]">
                          <Hash className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                          <span className="text-zinc-500">Invoice No:</span>
                          <span className="text-zinc-900 font-mono" style={{ fontWeight: 500 }}>{inv.invoiceNo}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[12px]">
                          <Calendar className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                          <span className="text-zinc-500">Issue Date:</span>
                          <span className="text-zinc-900">{formatDate(inv.issueDate)}</span>
                        </div>
                        <div className="flex items-center gap-2 text-[12px]">
                          <CalendarDays className="h-3.5 w-3.5 text-zinc-400 shrink-0" />
                          <span className="text-zinc-500">Due Date:</span>
                          <span className={cn("", inv.status === "Overdue" ? "text-red-600" : "text-zinc-900")} style={{ fontWeight: inv.status === "Overdue" ? 500 : 400 }}>{formatDate(inv.dueDate)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Separator />

                  {/* Line Items Table */}
                  <div>
                    <p className="text-[10px] text-zinc-400 uppercase tracking-wider mb-2.5" style={{ fontWeight: 600 }}>Line Items</p>
                    <div className="bg-white rounded-lg border border-zinc-200 overflow-hidden">
                      <table className="w-full">
                        <thead>
                          <tr className="bg-zinc-50/80">
                            <th className="text-left text-[10px] text-zinc-500 py-2 px-3 uppercase tracking-wider" style={{ fontWeight: 600 }}>Description</th>
                            <th className="text-center text-[10px] text-zinc-500 py-2 px-3 uppercase tracking-wider" style={{ fontWeight: 600 }}>Qty</th>
                            <th className="text-right text-[10px] text-zinc-500 py-2 px-3 uppercase tracking-wider" style={{ fontWeight: 600 }}>Rate</th>
                            <th className="text-right text-[10px] text-zinc-500 py-2 px-3 uppercase tracking-wider" style={{ fontWeight: 600 }}>Total</th>
                          </tr>
                        </thead>
                        <tbody>
                          {inv.items.map((item, idx) => (
                            <tr key={idx} className="border-t border-zinc-100">
                              <td className="text-[12px] text-zinc-800 py-2 px-3">{item.description}</td>
                              <td className="text-[12px] text-zinc-600 py-2 px-3 text-center">{item.qty}</td>
                              <td className="text-[12px] text-zinc-600 py-2 px-3 text-right">{formatFullCurrency(item.rate)}</td>
                              <td className="text-[12px] text-zinc-900 py-2 px-3 text-right" style={{ fontWeight: 500 }}>{formatFullCurrency(item.total)}</td>
                            </tr>
                          ))}
                        </tbody>
                        <tfoot>
                          <tr className="border-t border-zinc-200 bg-zinc-50/50">
                            <td colSpan={3} className="text-[11px] text-zinc-600 py-2 px-3 text-right" style={{ fontWeight: 500 }}>Subtotal</td>
                            <td className="text-[12px] text-zinc-900 py-2 px-3 text-right" style={{ fontWeight: 500 }}>{formatFullCurrency(inv.amount - inv.taxAmount)}</td>
                          </tr>
                          <tr className="bg-zinc-50/50">
                            <td colSpan={3} className="text-[11px] text-zinc-600 py-1.5 px-3 text-right" style={{ fontWeight: 500 }}>GST (18%)</td>
                            <td className="text-[12px] text-zinc-700 py-1.5 px-3 text-right">{formatFullCurrency(inv.taxAmount)}</td>
                          </tr>
                          <tr className="border-t border-zinc-300 bg-[#007FFF]/[0.04]">
                            <td colSpan={3} className="text-[12px] text-zinc-900 py-2 px-3 text-right" style={{ fontWeight: 700 }}>Grand Total</td>
                            <td className="text-[14px] text-[#007FFF] py-2 px-3 text-right" style={{ fontWeight: 700 }}>{formatFullCurrency(inv.amount)}</td>
                          </tr>
                          {inv.status === "Partial" && (
                            <>
                              <tr className="bg-emerald-50/50">
                                <td colSpan={3} className="text-[11px] text-emerald-700 py-1.5 px-3 text-right" style={{ fontWeight: 500 }}>Paid</td>
                                <td className="text-[12px] text-emerald-700 py-1.5 px-3 text-right" style={{ fontWeight: 500 }}>{formatFullCurrency(inv.paidAmount)}</td>
                              </tr>
                              <tr className="bg-amber-50/50">
                                <td colSpan={3} className="text-[11px] text-amber-700 py-1.5 px-3 text-right" style={{ fontWeight: 600 }}>Balance Due</td>
                                <td className="text-[12px] text-amber-700 py-1.5 px-3 text-right" style={{ fontWeight: 600 }}>{formatFullCurrency(inv.amount - inv.paidAmount)}</td>
                              </tr>
                            </>
                          )}
                        </tfoot>
                      </table>
                    </div>
                  </div>

                  {/* Instalment Schedule */}
                  {inv.paymentMode === "instalment" && inv.instalments && inv.instalments.length > 0 && (
                    <>
                      <Separator />
                      <div>
                        <div className="flex items-center justify-between mb-2.5">
                          <div className="flex items-center gap-1.5">
                            <Layers className="h-3.5 w-3.5 text-[#007FFF]" />
                            <p className="text-[10px] text-[#007FFF] uppercase tracking-wider" style={{ fontWeight: 600 }}>Instalment Schedule</p>
                          </div>
                          <span className="text-[10px] text-zinc-500">
                            {inv.instalments.filter(inst => inst.status === "Paid").length} of {inv.instalments.length} paid
                          </span>
                        </div>
                        <div className="bg-white rounded-lg border border-[#007FFF]/20 overflow-hidden divide-y divide-zinc-100">
                          {inv.instalments.map((inst, idx) => {
                            const isPaid = inst.status === "Paid";
                            const isOverdue = !isPaid && new Date(inst.dueDate) < new Date();
                            return (
                              <div key={idx} className={cn(
                                "flex items-center gap-3 px-3.5 py-3 transition-colors",
                                isPaid && "bg-emerald-50/30"
                              )}>
                                {/* Badge number */}
                                <div className={cn(
                                  "h-6 w-6 rounded-md flex items-center justify-center text-[10px] shrink-0",
                                  isPaid ? "bg-emerald-100 text-emerald-700" : isOverdue ? "bg-red-100 text-red-700" : "bg-[#007FFF]/10 text-[#007FFF]"
                                )} style={{ fontWeight: 700 }}>
                                  {idx + 1}
                                </div>
                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                  <p className={cn("text-[12px]", isPaid ? "text-emerald-800" : "text-zinc-900")} style={{ fontWeight: 500 }}>
                                    {inst.label}
                                  </p>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <span className="text-[11px] text-zinc-700" style={{ fontWeight: 600 }}>{formatFullCurrency(inst.amount)}</span>
                                    <span className="text-[10px] text-zinc-400">•</span>
                                    <span className={cn("text-[10px]", isOverdue ? "text-red-500" : "text-zinc-500")}>
                                      Due {formatDate(inst.dueDate)}
                                    </span>
                                  </div>
                                </div>
                                {/* Status badge */}
                                <Badge variant="outline" className={cn(
                                  "text-[9px] px-2 py-0.5 rounded-full shrink-0",
                                  isPaid
                                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                    : isOverdue
                                      ? "bg-red-50 text-red-700 border-red-200"
                                      : "bg-amber-50 text-amber-700 border-amber-200"
                                )}>
                                  {isPaid ? "Paid" : isOverdue ? "Overdue" : "Unpaid"}
                                </Badge>
                                {/* Toggle button */}
                                <button
                                  type="button"
                                  onClick={() => handleToggleInstalmentPaid(inv.id, idx)}
                                  className={cn(
                                    "h-7 px-2.5 rounded-lg border text-[10px] transition-all flex items-center gap-1",
                                    isPaid
                                      ? "border-emerald-300 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                      : "border-zinc-200 text-zinc-500 hover:border-[#007FFF]/40 hover:text-[#007FFF]"
                                  )}
                                  style={{ fontWeight: 500 }}
                                >
                                  {isPaid ? (
                                    <>
                                      <CheckCircle2 className="h-3 w-3" /> Paid
                                    </>
                                  ) : (
                                    <>
                                      <span className="h-3 w-3 rounded-full border border-zinc-300 shrink-0" />
                                      Mark Paid
                                    </>
                                  )}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                        {/* Progress bar */}
                        <div className="mt-2">
                          <Progress
                            value={(inv.instalments.filter(inst => inst.status === "Paid").length / inv.instalments.length) * 100}
                            className="h-1.5 bg-zinc-100"
                          />
                          <p className="text-[10px] text-zinc-500 mt-1">
                            {formatFullCurrency(inv.instalments.filter(inst => inst.status === "Paid").reduce((s, inst) => s + inst.amount, 0))} received of {formatFullCurrency(inv.amount)}
                          </p>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Notes */}
                  {inv.notes && (
                    <div className="bg-amber-50/50 border border-amber-200/60 rounded-lg px-3.5 py-2.5">
                      <p className="text-[10px] text-amber-600 uppercase tracking-wider mb-1" style={{ fontWeight: 600 }}>Note</p>
                      <p className="text-[12px] text-amber-800">{inv.notes}</p>
                    </div>
                  )}
                </div>

                {/* Footer Actions */}
                <div className="flex items-center gap-2 px-6 py-4 border-t border-zinc-100 bg-zinc-50/50">
                  <Button size="sm" className="h-8 rounded-lg text-[12px] gap-1.5 bg-[#007FFF] hover:bg-[#006FEF]"
                    onClick={() => { toast.success(`Downloading ${inv.invoiceNo}.pdf`, { description: "Your PDF will be ready in a moment." }); }}>
                    <Download className="h-3.5 w-3.5" /> Download PDF
                  </Button>
                  <Button size="sm" variant="outline" className="h-8 rounded-lg text-[12px] gap-1.5 border-zinc-200"
                    onClick={() => { toast.success(`Invoice sent to ${inv.clientName}`, { description: `Email sent to ${inv.clientEmail}` }); }}>
                    <Send className="h-3.5 w-3.5" /> Send to Client
                  </Button>
                  <Button size="sm" variant="outline" className="h-8 rounded-lg text-[12px] gap-1.5 border-zinc-200"
                    onClick={() => window.print()}>
                    <Printer className="h-3.5 w-3.5" /> Print
                  </Button>
                  {(inv.linkedBookingId || crossView.invoiceBookingLinks[inv.invoiceNo]) && (
                    <Button size="sm" variant="outline"
                      className="h-8 rounded-lg text-[12px] gap-1.5 border-violet-200 text-violet-700 hover:bg-violet-50"
                      onClick={() => {
                        const bookingId = inv.linkedBookingId || crossView.invoiceBookingLinks[inv.invoiceNo];
                        if (bookingId) {
                          setViewingInvoice(null);
                          crossView.viewBookingById(bookingId);
                        }
                      }}>
                      <ExternalLink className="h-3.5 w-3.5" /> View Booking
                    </Button>
                  )}
                  {inv.status !== "Paid" && inv.status !== "Cancelled" && (
                    <Button size="sm" variant="outline"
                      className="h-8 rounded-lg text-[12px] gap-1.5 border-emerald-200 text-emerald-700 hover:bg-emerald-50 ml-auto"
                      onClick={() => { handleMarkAsPaid(inv); setViewingInvoice(null); }}>
                      <CheckCircle2 className="h-3.5 w-3.5" /> Mark as Paid
                    </Button>
                  )}
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>

      {/* ── New Invoice Dialog ──────────────────────────── */}
      <NewInvoiceDialog
        open={newInvoiceOpen}
        onOpenChange={(v) => { setNewInvoiceOpen(v); if (!v) setInvoicePrefill(null); }}
        onInvoiceCreated={handleNewInvoiceCreated}
        existingInvoiceCount={invoices.length}
        prefillData={invoicePrefill}
        onPrefillConsumed={() => setInvoicePrefill(null)}
        availableBookings={crossView.availableBookings}
        existingBookingLinks={crossView.bookingInvoiceLinks}
      />
    </div>
  );
}
