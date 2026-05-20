import React, { useState, useMemo } from "react";
import {
  Mic2,
  Camera,
  Truck,
  MapPin,
  Clapperboard,
  Shirt,
  ChevronRight,
  ChevronLeft,
  Plus,
  CheckCircle2,
  User,
  Building2,
  Mail,
  Phone,
  Calendar as CalendarIcon,
  Clock,
  FileText,
  IndianRupee,
  CreditCard,
  Banknote,
  Search,
  Sparkles,
  ArrowRight,
  CircleCheck,
  Loader2,
  X,
  Sun,
  Sunset,
  Moon,
  Sunrise,
  UserCog,
  Package,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Label } from "@/app/components/ui/label";
import { Textarea } from "@/app/components/ui/textarea";
import { Badge } from "@/app/components/ui/badge";
import { Separator } from "@/app/components/ui/separator";
import { ScrollArea } from "@/app/components/ui/scroll-area";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/app/components/ui/select";
import { Calendar } from "@/app/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/app/components/ui/popover";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";

// ── Types ──────────────────────────────────────────────────

type InventoryType = "Studio" | "Equipment" | "Vehicle" | "Location" | "Prop" | "Costume";
type PaymentMethod = "Online" | "Cash";

interface BookingLineItem {
  id: string;
  type: InventoryType;
  name: string;
  location: string;
  rate: string;
  rateNum: number;
}

interface OrderBooking {
  id: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  clientCompany: string;
  projectName: string;
  inventoryType: InventoryType;
  inventoryId: string;
  inventoryName: string;
  inventoryLocation: string;
  date: string;
  endDate?: string;
  startTime: string;
  endTime: string;
  duration: string;
  amount: string;
  amountNum: number;
  status: "Confirmed" | "Pending";
  paymentStatus: "Paid" | "Pending";
  paymentMethod: PaymentMethod;
  bookingOTP: string;
  closeOTP: string;
  bookingOTPVerified: boolean;
  closeOTPVerified: boolean;
  notes: string;
  createdAt: string;
  engineer?: string;
  source?: "manual" | "online";
  callShift?: string;
  items?: BookingLineItem[];
}

// ── Config ─────────────────────────────────────────────────

const inventoryCategories: {
  type: InventoryType;
  icon: React.ElementType;
  color: string;
  bg: string;
  border: string;
  description: string;
}[] = [
  { type: "Studio", icon: Mic2, color: "text-violet-600", bg: "bg-violet-50", border: "border-violet-200", description: "Sound studios, recording rooms, green screens" },
  { type: "Equipment", icon: Camera, color: "text-sky-600", bg: "bg-sky-50", border: "border-sky-200", description: "Cameras, lights, gimbals, audio gear" },
  { type: "Vehicle", icon: Truck, color: "text-amber-600", bg: "bg-amber-50", border: "border-amber-200", description: "Vanity vans, production trucks, camera cars" },
  { type: "Location", icon: MapPin, color: "text-emerald-600", bg: "bg-emerald-50", border: "border-emerald-200", description: "Shoot locations, sets, outdoor spaces" },
  { type: "Prop", icon: Clapperboard, color: "text-rose-600", bg: "bg-rose-50", border: "border-rose-200", description: "Period furniture, sci-fi consoles, set pieces" },
  { type: "Costume", icon: Shirt, color: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-200", description: "Wardrobe collections, traditional & period wear" },
];

const inventoryItems: { type: InventoryType; id: string; name: string; location: string; rate: string; rateNum: number }[] = [
  { type: "Studio", id: "STD-001", name: "Harmony Sound Lab", location: "Andheri West, Mumbai", rate: "₹5,000/hr", rateNum: 5000 },
  { type: "Studio", id: "STD-002", name: "CineStage Alpha", location: "Film City, Goregaon", rate: "₹8,000/hr", rateNum: 8000 },
  { type: "Studio", id: "STD-003", name: "PixelForge Studio", location: "Powai, Mumbai", rate: "₹6,500/hr", rateNum: 6500 },
  { type: "Studio", id: "STD-005", name: "GreenBox Studio 9", location: "Chandivali, Mumbai", rate: "₹7,000/hr", rateNum: 7000 },
  { type: "Studio", id: "STD-006", name: "Vox Audio Suite", location: "Juhu, Mumbai", rate: "₹4,500/hr", rateNum: 4500 },
  { type: "Equipment", id: "EQP-001", name: "RED V-Raptor XL 8K", location: "Warehouse A, Andheri", rate: "₹15,000/day", rateNum: 15000 },
  { type: "Equipment", id: "EQP-002", name: "ARRI SkyPanel S60-C", location: "Warehouse A, Andheri", rate: "₹8,000/day", rateNum: 8000 },
  { type: "Equipment", id: "EQP-003", name: "DJI Ronin 4D Gimbal", location: "Warehouse B, Goregaon", rate: "₹5,000/day", rateNum: 5000 },
  { type: "Equipment", id: "EQP-004", name: "Sennheiser MKH 416 Boom Kit", location: "Warehouse A, Andheri", rate: "₹3,500/day", rateNum: 3500 },
  { type: "Vehicle", id: "VHC-001", name: "Vanity Van — 32 ft Luxury", location: "Film City Parking", rate: "₹25,000/day", rateNum: 25000 },
  { type: "Vehicle", id: "VHC-002", name: "Production Truck — 20 ft", location: "Andheri Depot", rate: "₹12,000/day", rateNum: 12000 },
  { type: "Vehicle", id: "VHC-003", name: "Camera Car — Mercedes Sprinter", location: "Goregaon Depot", rate: "₹18,000/day", rateNum: 18000 },
  { type: "Location", id: "LOC-001", name: "Heritage Bungalow — Alibaug", location: "Alibaug, Maharashtra", rate: "₹50,000/day", rateNum: 50000 },
  { type: "Location", id: "LOC-002", name: "Rooftop Terrace — BKC", location: "BKC, Mumbai", rate: "₹35,000/day", rateNum: 35000 },
  { type: "Location", id: "LOC-003", name: "Railway Station Set", location: "Film City, Goregaon", rate: "₹20,000/day", rateNum: 20000 },
  { type: "Prop", id: "PRP-001", name: "Period Furniture Set — 1940s", location: "Prop Store, Andheri", rate: "₹10,000/day", rateNum: 10000 },
  { type: "Prop", id: "PRP-002", name: "Sci-Fi Console Panel", location: "Prop Store, Andheri", rate: "₹8,000/day", rateNum: 8000 },
  { type: "Costume", id: "CST-001", name: "Royal Sherwani Collection", location: "Costume Dept, Film City", rate: "₹7,000/day", rateNum: 7000 },
  { type: "Costume", id: "CST-002", name: "Victorian Era Ensemble", location: "Costume Dept, Film City", rate: "₹12,000/day", rateNum: 12000 },
];

const existingClients = [
  { name: "Rahul Verma", email: "rahul@sonicsphere.in", phone: "+91 98765 43210", company: "Sonic Sphere Productions" },
  { name: "Priya Deshmukh", email: "priya@vizcraft.co", phone: "+91 87654 32109", company: "VizCraft Studios" },
  { name: "Arjun Mehta", email: "arjun@cinelux.in", phone: "+91 76543 21098", company: "CineLux Films" },
  { name: "Sneha Iyer", email: "sneha@audiomint.com", phone: "+91 65432 10987", company: "AudioMint" },
  { name: "Vikram Singh", email: "vikram@pixelforge.co", phone: "+91 54321 09876", company: "PixelForge VFX" },
  { name: "Ananya Das", email: "ananya@storyarc.in", phone: "+91 43210 98765", company: "StoryArc Media" },
  { name: "Kabir Joshi", email: "kabir@beatlab.in", phone: "+91 32109 87654", company: "BeatLab Records" },
  { name: "Meera Patel", email: "meera@adwave.co", phone: "+91 21098 76543", company: "AdWave Digital" },
  { name: "Rohan Kapoor", email: "rohan@skyline.film", phone: "+91 10987 65432", company: "Skyline Productions" },
  { name: "Divya Sharma", email: "divya@harmonic.in", phone: "+91 99887 76655", company: "Harmonic Audio" },
];

const timeSlots = [
  "02:00 AM", "04:00 AM",
  "06:00 AM", "07:00 AM", "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM",
  "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM",
  "06:00 PM", "07:00 PM", "08:00 PM", "09:00 PM", "10:00 PM",
];

// ── Call Sheet Shifts (Equipment / Crew) ──────────────────────
const CALL_SHIFTS: {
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
  { id: "regular",   label: "Regular",      time: "07AM – 06PM", start: "07:00 AM", end: "06:00 PM", hours: 11, icon: Sun,     color: "text-sky-600",    bg: "bg-sky-50",    border: "border-sky-200"    },
  { id: "afternoon", label: "Afternoon",     time: "02PM – 10PM", start: "02:00 PM", end: "10:00 PM", hours: 8,  icon: Sunset,  color: "text-amber-600",  bg: "bg-amber-50",  border: "border-amber-200"  },
  { id: "night",     label: "Night",         time: "07PM – 02AM", start: "07:00 PM", end: "02:00 AM", hours: 7,  icon: Moon,    color: "text-indigo-600", bg: "bg-indigo-50", border: "border-indigo-200" },
  { id: "early",     label: "Early Morning", time: "04AM – 10AM", start: "04:00 AM", end: "10:00 AM", hours: 6,  icon: Sunrise, color: "text-rose-600",   bg: "bg-rose-50",   border: "border-rose-200"   },
];

const projectSuggestions = [
  "Album Mastering", "TV Commercial", "Feature Film Post", "Podcast Recording",
  "VFX Compositing", "Documentary Score", "Music Video", "Corporate Film",
  "Short Film", "Ad Film", "Web Series", "Product Launch", "Fashion Film",
];

const engineers = ["Sanjay K.", "Ritika M.", "Farhan A.", "Kavitha S.", "Aditya R.", "Pradeep T.", "Nilesh G."];

// ── Step Indicator ─────────────────────────────────────────

const steps = [
  { num: 1, label: "Category" },
  { num: 2, label: "Item" },
  { num: 3, label: "Client" },
  { num: 4, label: "Schedule" },
  { num: 5, label: "Payment" },
  { num: 6, label: "Review" },
];

function StepIndicator({ current }: { current: number }) {
  return (
    <div className="flex items-center gap-1 px-1">
      {steps.map((s, i) => {
        const isActive = s.num === current;
        const isDone = s.num < current;
        return (
          <React.Fragment key={s.num}>
            <div className="flex items-center gap-1.5">
              <div
                className={cn(
                  "h-6 w-6 rounded-full flex items-center justify-center text-[10px] transition-all duration-300",
                  isActive
                    ? "bg-[#007FFF] text-white shadow-md shadow-blue-200"
                    : isDone
                    ? "bg-emerald-500 text-white"
                    : "bg-zinc-100 text-zinc-400"
                )}
                style={{ fontWeight: isActive || isDone ? 600 : 400 }}
              >
                {isDone ? <CheckCircle2 className="h-3.5 w-3.5" /> : s.num}
              </div>
              <span
                className={cn(
                  "text-[11px] hidden sm:inline transition-colors duration-300",
                  isActive ? "text-[#007FFF]" : isDone ? "text-emerald-600" : "text-zinc-400"
                )}
                style={{ fontWeight: isActive ? 600 : 400 }}
              >
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={cn(
                  "h-[1.5px] w-4 sm:w-6 rounded-full transition-colors duration-300",
                  s.num < current ? "bg-emerald-400" : "bg-zinc-200"
                )}
              />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}

// ── Helper: Duration calc ──────────────────────────────────

function parseTo24(t: string) {
  const [time, mod] = t.split(" ");
  let [h, m] = time.split(":").map(Number);
  if (mod === "PM" && h !== 12) h += 12;
  if (mod === "AM" && h === 12) h = 0;
  return h * 60 + m;
}

function calcDuration(start: string, end: string): string {
  const s = parseTo24(start);
  let e = parseTo24(end);
  if (e < s) e += 24 * 60; // cross-midnight (e.g. Night 07PM→02AM)
  if (e === s) return "—";
  const diff = e - s;
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  return mins > 0 ? `${hours}h ${mins}m` : `${hours} hrs`;
}

function calcDurationHours(start: string, end: string): number {
  const s = parseTo24(start);
  let e = parseTo24(end);
  if (e < s) e += 24 * 60; // cross-midnight
  if (e === s) return 0;
  return (e - s) / 60;
}

// ── Main Component ─────────────────────────────────────────

interface NewBookingDialogProps {
  onBookingCreated: (booking: OrderBooking) => void;
  bookingCount: number;
}

export function NewBookingDialog({ onBookingCreated, bookingCount }: NewBookingDialogProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Step 1: Category
  const [selectedCategory, setSelectedCategory] = useState<InventoryType | null>(null);

  // Step 2: Items (multi-select)
  const [selectedItemIds, setSelectedItemIds] = useState<string[]>([]);
  const [itemSearch, setItemSearch] = useState("");

  // Step 3: Client
  const [clientMode, setClientMode] = useState<"existing" | "new">("existing");
  const [selectedClientIdx, setSelectedClientIdx] = useState<number | null>(null);
  const [clientSearch, setClientSearch] = useState("");
  const [newClient, setNewClient] = useState({ name: "", email: "", phone: "", company: "" });

  // Step 4: Schedule
  const [bookingDate, setBookingDate] = useState<Date | undefined>(undefined);
  const [bookingEndDate, setBookingEndDate] = useState<Date | undefined>(undefined);
  const [isMultiDay, setIsMultiDay] = useState(false);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [projectName, setProjectName] = useState("");
  const [engineer, setEngineer] = useState("");
  const [notes, setNotes] = useState("");
  // Equipment call-sheet / operator
  const [withOperator, setWithOperator] = useState(false);
  const [operatorShift, setOperatorShift] = useState("");

  // Step 5: Payment
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("Online");
  const [customAmount, setCustomAmount] = useState("");
  const [useAutoCalc, setUseAutoCalc] = useState(true);
  const [discountPct, setDiscountPct] = useState<number | "">(0);

  // Derived data
  const selectedItems = selectedItemIds.map(id => inventoryItems.find(i => i.id === id)!).filter(Boolean);
  const selectedItem = selectedItems[0] ?? null;
  const filteredItems = useMemo(() => {
    if (!selectedCategory) return [];
    let items = inventoryItems.filter(i => i.type === selectedCategory);
    if (itemSearch) {
      const q = itemSearch.toLowerCase();
      items = items.filter(i => i.name.toLowerCase().includes(q) || i.id.toLowerCase().includes(q) || i.location.toLowerCase().includes(q));
    }
    return items;
  }, [selectedCategory, itemSearch]);

  const filteredClients = useMemo(() => {
    if (!clientSearch) return existingClients;
    const q = clientSearch.toLowerCase();
    return existingClients.filter(c => c.name.toLowerCase().includes(q) || c.company.toLowerCase().includes(q) || c.email.toLowerCase().includes(q));
  }, [clientSearch]);

  const clientData = clientMode === "existing" && selectedClientIdx !== null
    ? existingClients[selectedClientIdx]
    : clientMode === "new" ? newClient : null;

  const multiDayCount = isMultiDay && bookingDate && bookingEndDate
    ? Math.ceil((bookingEndDate.getTime() - bookingDate.getTime()) / (1000 * 60 * 60 * 24)) + 1
    : 0;
  // Equipment is billed per-day (flat); all other types are billed hourly
  const isEquipment = selectedCategory === "Equipment";
  // Equipment has no time picker — duration is expressed in days only
  const duration = isEquipment
    ? (isMultiDay && multiDayCount > 0 ? `${multiDayCount} day${multiDayCount > 1 ? "s" : ""}` : "1 day")
    : isMultiDay
      ? (multiDayCount > 0 ? `${multiDayCount} days` : "")
      : (startTime && endTime ? calcDuration(startTime, endTime) : "");
  const durationHours = startTime && endTime ? calcDurationHours(startTime, endTime) : 0;

  const totalRateNum = selectedItems.reduce((s, si) => s + si.rateNum, 0);
  const autoAmount = isEquipment
    ? totalRateNum * (isMultiDay && multiDayCount > 0 ? multiDayCount : 1)
    : isMultiDay
      ? (selectedItems.length > 0 && multiDayCount > 0
          ? Math.round(totalRateNum * multiDayCount * (durationHours > 0 ? durationHours : 1))
          : totalRateNum)
      : (selectedItems.length > 0 && durationHours > 0
          ? Math.round(totalRateNum * durationHours)
          : totalRateNum);

  const baseAmount = useAutoCalc ? autoAmount : (parseInt(customAmount.replace(/[^0-9]/g, "")) || 0);
  const discountAmount = discountPct ? Math.round(baseAmount * (Number(discountPct) / 100)) : 0;
  const finalAmount = baseAmount - discountAmount;

  // Validation per step
  const canNext = (s: number): boolean => {
    switch (s) {
      case 1: return !!selectedCategory;
      case 2: return selectedItemIds.length > 0;
      case 3:
        if (clientMode === "existing") return selectedClientIdx !== null;
        return !!(newClient.name && newClient.phone);
      case 4: return isEquipment
        ? !!(bookingDate && projectName && operatorShift && (isMultiDay ? (bookingEndDate && multiDayCount > 0) : true))
        : !!(bookingDate && startTime && endTime && projectName && (isMultiDay ? (bookingEndDate && multiDayCount > 0) : durationHours > 0));
      case 5: return finalAmount > 0;
      default: return true;
    }
  };

  const resetForm = () => {
    setStep(1);
    setSelectedCategory(null);
    setSelectedItemIds([]);
    setItemSearch("");
    setClientMode("existing");
    setSelectedClientIdx(null);
    setClientSearch("");
    setNewClient({ name: "", email: "", phone: "", company: "" });
    setBookingDate(undefined);
    setBookingEndDate(undefined);
    setIsMultiDay(false);
    setStartTime("");
    setEndTime("");
    setProjectName("");
    setEngineer("");
    setNotes("");
    setPaymentMethod("Online");
    setCustomAmount("");
    setUseAutoCalc(true);
    setDiscountPct(0);
    setWithOperator(false);
    setOperatorShift("");
    setIsSubmitting(false);
  };

  const handleSubmit = () => {
    if (!selectedItems.length || !clientData || !bookingDate) return;
    setIsSubmitting(true);

    setTimeout(() => {
      const dateStr = bookingDate.toISOString().split("T")[0];
      const genOTP = () => String(100000 + Math.floor(Math.random() * 900000));
      const isCash = paymentMethod === "Cash";

      // Build line items for multi-item orders
      const orderLineItems: BookingLineItem[] = selectedItems.map(si => ({
        id: si.id,
        type: si.type,
        name: si.name,
        location: si.location,
        rate: si.rate,
        rateNum: si.rateNum,
      }));

      const newBooking: OrderBooking = {
        id: `ORD-${String(bookingCount + 1).padStart(4, "0")}`,
        clientName: clientData.name,
        clientEmail: clientData.email,
        clientPhone: clientData.phone,
        clientCompany: clientData.company,
        projectName,
        inventoryType: selectedItem!.type,
        inventoryId: selectedItem!.id,
        inventoryName: selectedItem!.name,
        inventoryLocation: selectedItem!.location,
        date: dateStr,
        endDate: isMultiDay && bookingEndDate ? bookingEndDate.toISOString().split("T")[0] : undefined,
        startTime,
        endTime,
        duration,
        amount: `₹${finalAmount.toLocaleString("en-IN")}`,
        amountNum: finalAmount,
        status: "Pending",
        paymentStatus: "Pending",
        paymentMethod,
        bookingOTP: isCash ? genOTP() : "",
        closeOTP: isCash ? genOTP() : "",
        bookingOTPVerified: false,
        closeOTPVerified: false,
        notes: notes + (isEquipment && operatorShift
          ? `${notes ? "\n" : ""}Call Sheet: ${CALL_SHIFTS.find(s => s.id === operatorShift)?.label ?? ""} (${CALL_SHIFTS.find(s => s.id === operatorShift)?.time ?? ""})${withOperator ? " — With Operator" : ""}`
          : withOperator && operatorShift
          ? `${notes ? "\n" : ""}Operator shift: ${CALL_SHIFTS.find(s => s.id === operatorShift)?.label ?? ""} (${CALL_SHIFTS.find(s => s.id === operatorShift)?.time ?? ""})`
          : ""),
        createdAt: new Date().toISOString().split("T")[0],
        engineer: engineer || undefined,
        source: "manual",
        callShift: isEquipment && operatorShift ? operatorShift : undefined,
        items: orderLineItems.length > 1 ? orderLineItems : undefined,
      };

      onBookingCreated(newBooking);
      setIsSubmitting(false);
      setOpen(false);
      resetForm();

      toast.success("Booking Created Successfully!", {
        description: `${newBooking.id} — ${selectedItems.map(si => si.name).join(", ")} for ${clientData.name} ${isMultiDay && bookingEndDate ? `from ${bookingDate.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} – ${bookingEndDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} (${multiDayCount} days)` : `on ${bookingDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`}`,
      });

      if (paymentMethod === "Online") {
        setTimeout(() => {
          toast.info("Invoice auto-generating…", {
            description: `An invoice for ${newBooking.id} will appear in Financials with a payment link ready to send.`,
            duration: 4000,
          });
        }, 800);
      }
    }, 1500);
  };

  const catConf = selectedCategory ? inventoryCategories.find(c => c.type === selectedCategory) : null;

  // ── Render Steps ───────────────────────────────────────────

  const renderStep = () => {
    switch (step) {
      // ─── STEP 1: Category ────────────────────────
      case 1:
        return (
          <div className="space-y-3">
            <div>
              <p className="text-[13px] text-zinc-900" style={{ fontWeight: 600 }}>What would you like to book?</p>
              <p className="text-[11px] text-zinc-500 mt-0.5">Select the category of inventory for this booking</p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {inventoryCategories.map(cat => {
                const Icon = cat.icon;
                const isSelected = selectedCategory === cat.type;
                return (
                  <button
                    key={cat.type}
                    onClick={() => { setSelectedCategory(cat.type); setSelectedItemIds([]); setItemSearch(""); }}
                    className={cn(
                      "flex flex-col items-start gap-2 p-3.5 rounded-xl border-2 transition-all duration-200 text-left group",
                      isSelected
                        ? "border-[#007FFF] bg-blue-50/50 shadow-md shadow-blue-100"
                        : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50"
                    )}
                  >
                    <div className={cn(
                      "h-9 w-9 rounded-lg flex items-center justify-center transition-all",
                      isSelected ? "bg-[#007FFF] text-white" : `${cat.bg} ${cat.color}`
                    )}>
                      <Icon className="h-4.5 w-4.5" />
                    </div>
                    <div>
                      <p className={cn(
                        "text-[13px]",
                        isSelected ? "text-[#007FFF]" : "text-zinc-900"
                      )} style={{ fontWeight: 600 }}>{cat.type}</p>
                      <p className="text-[10px] text-zinc-500 mt-0.5 line-clamp-2">{cat.description}</p>
                    </div>
                    {isSelected && (
                      <div className="absolute top-2 right-2">
                        <CircleCheck className="h-4 w-4 text-[#007FFF]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        );

      // ─── STEP 2: Item Selection ──────────────────
      case 2:
        return (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[13px] text-zinc-900" style={{ fontWeight: 600 }}>Select {selectedCategory}</p>
                <p className="text-[11px] text-zinc-500 mt-0.5">Choose the specific item to book</p>
              </div>
              {catConf && (
                <Badge className={cn("text-[10px] py-0.5 px-2 rounded-lg border", catConf.bg, catConf.color, catConf.border)}>
                  {selectedCategory}
                </Badge>
              )}
            </div>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
              <Input
                placeholder={`Search ${selectedCategory?.toLowerCase()}s...`}
                className="h-8 pl-8 text-[12px] rounded-lg border-zinc-200"
                value={itemSearch}
                onChange={e => setItemSearch(e.target.value)}
              />
            </div>
            <ScrollArea className="h-[240px] pr-2">
              <div className="space-y-2">
                {filteredItems.length === 0 ? (
                  <div className="text-center py-8 text-zinc-400 text-[12px]">No items found</div>
                ) : (
                  filteredItems.map(item => {
                    const isSelected = selectedItemIds.includes(item.id);
                    const conf = inventoryCategories.find(c => c.type === item.type)!;
                    const Icon = conf.icon;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setSelectedItemIds(prev => prev.includes(item.id) ? prev.filter(id => id !== item.id) : [...prev, item.id])}
                        className={cn(
                          "w-full flex items-center gap-3 p-3 rounded-xl border-2 transition-all text-left",
                          isSelected
                            ? "border-[#007FFF] bg-blue-50/50 shadow-sm"
                            : "border-zinc-100 hover:border-zinc-200 hover:bg-zinc-50"
                        )}
                      >
                        <div className={cn(
                          "h-10 w-10 rounded-xl flex items-center justify-center shrink-0",
                          isSelected ? "bg-[#007FFF] text-white" : `${conf.bg} ${conf.color}`
                        )}>
                          <Icon className="h-4.5 w-4.5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[12px] text-zinc-900 truncate" style={{ fontWeight: 600 }}>{item.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] text-zinc-500">{item.id}</span>
                            <span className="text-[10px] text-zinc-300">|</span>
                            <span className="text-[10px] text-zinc-500 truncate">{item.location}</span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="text-[12px] text-[#007FFF]" style={{ fontWeight: 600 }}>{item.rate}</p>
                        </div>
                        {isSelected && <CircleCheck className="h-4.5 w-4.5 text-[#007FFF] shrink-0" />}
                      </button>
                    );
                  })
                )}
              </div>
            </ScrollArea>
          </div>
        );

      // ─── STEP 3: Client Details ──────────────────
      case 3:
        return (
          <div className="space-y-3">
            <div>
              <p className="text-[13px] text-zinc-900" style={{ fontWeight: 600 }}>Client Information</p>
              <p className="text-[11px] text-zinc-500 mt-0.5">Select an existing client or add a new one</p>
            </div>

            {/* Toggle */}
            <div className="flex gap-2">
              <button
                onClick={() => setClientMode("existing")}
                className={cn(
                  "flex-1 py-2 rounded-lg text-[12px] border-2 transition-all",
                  clientMode === "existing"
                    ? "border-[#007FFF] bg-blue-50/50 text-[#007FFF]"
                    : "border-zinc-200 text-zinc-500 hover:border-zinc-300"
                )}
                style={{ fontWeight: clientMode === "existing" ? 600 : 400 }}
              >
                <User className="inline h-3.5 w-3.5 mr-1.5" />
                Existing Client
              </button>
              <button
                onClick={() => setClientMode("new")}
                className={cn(
                  "flex-1 py-2 rounded-lg text-[12px] border-2 transition-all",
                  clientMode === "new"
                    ? "border-[#007FFF] bg-blue-50/50 text-[#007FFF]"
                    : "border-zinc-200 text-zinc-500 hover:border-zinc-300"
                )}
                style={{ fontWeight: clientMode === "new" ? 600 : 400 }}
              >
                <Plus className="inline h-3.5 w-3.5 mr-1.5" />
                New Client
              </button>
            </div>

            {clientMode === "existing" ? (
              <>
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                  <Input
                    placeholder="Search clients..."
                    className="h-8 pl-8 text-[12px] rounded-lg border-zinc-200"
                    value={clientSearch}
                    onChange={e => setClientSearch(e.target.value)}
                  />
                </div>
                <ScrollArea className="h-[200px] pr-2">
                  <div className="space-y-1.5">
                    {filteredClients.map((c, idx) => {
                      const origIdx = existingClients.indexOf(c);
                      const isSelected = selectedClientIdx === origIdx;
                      return (
                        <button
                          key={origIdx}
                          onClick={() => setSelectedClientIdx(origIdx)}
                          className={cn(
                            "w-full flex items-center gap-3 p-2.5 rounded-xl border-2 transition-all text-left",
                            isSelected
                              ? "border-[#007FFF] bg-blue-50/50"
                              : "border-transparent hover:bg-zinc-50"
                          )}
                        >
                          <div className={cn(
                            "h-9 w-9 rounded-full flex items-center justify-center text-[11px] shrink-0",
                            isSelected ? "bg-[#007FFF] text-white" : "bg-zinc-100 text-zinc-600"
                          )} style={{ fontWeight: 600 }}>
                            {c.name.split(" ").map(n => n[0]).join("")}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[12px] text-zinc-900 truncate" style={{ fontWeight: 500 }}>{c.name}</p>
                            <p className="text-[10px] text-zinc-500 truncate">{c.company}</p>
                          </div>
                          {isSelected && <CircleCheck className="h-4 w-4 text-[#007FFF] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </ScrollArea>
              </>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-[11px] text-zinc-600">Full Name *</Label>
                    <div className="relative">
                      <User className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                      <Input
                        placeholder="e.g. Rahul Verma"
                        className="h-8 pl-8 text-[12px] rounded-lg"
                        value={newClient.name}
                        onChange={e => setNewClient(p => ({ ...p, name: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[11px] text-zinc-600">Company</Label>
                    <div className="relative">
                      <Building2 className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                      <Input
                        placeholder="e.g. Sonic Sphere"
                        className="h-8 pl-8 text-[12px] rounded-lg"
                        value={newClient.company}
                        onChange={e => setNewClient(p => ({ ...p, company: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-[11px] text-zinc-600">Phone *</Label>
                    <div className="relative">
                      <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                      <Input
                        placeholder="+91 98765 43210"
                        className="h-8 pl-8 text-[12px] rounded-lg"
                        value={newClient.phone}
                        onChange={e => setNewClient(p => ({ ...p, phone: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[11px] text-zinc-600">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                      <Input
                        placeholder="email@company.com"
                        className="h-8 pl-8 text-[12px] rounded-lg"
                        value={newClient.email}
                        onChange={e => setNewClient(p => ({ ...p, email: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      // ─── STEP 4: Schedule ────────────────────────
      case 4:
        return (
          <div className="space-y-3">
            <div>
              <p className="text-[13px] text-zinc-900" style={{ fontWeight: 600 }}>Booking Schedule</p>
              <p className="text-[11px] text-zinc-500 mt-0.5">Set the date, time, project, and additional details</p>
            </div>

            {/* Multi-Day Toggle */}
            <button
              type="button"
              onClick={() => {
                if (isMultiDay) {
                  setBookingEndDate(undefined);
                }
                setIsMultiDay(prev => !prev);
              }}
              className={cn(
                "w-full flex items-center justify-between px-3 py-2 rounded-xl border transition-all",
                isMultiDay
                  ? "border-[#007FFF] bg-blue-50/50"
                  : "border-zinc-200 bg-zinc-50/30 hover:border-zinc-300"
              )}
            >
              <div className="flex items-center gap-2">
                <CalendarIcon className={cn("h-3.5 w-3.5", isMultiDay ? "text-[#007FFF]" : "text-zinc-400")} />
                <span className={cn("text-[11px]", isMultiDay ? "text-[#007FFF]" : "text-zinc-600")} style={{ fontWeight: 500 }}>
                  Multi-Day Booking
                </span>
              </div>
              <div className={cn(
                "h-5 w-9 rounded-full transition-colors relative",
                isMultiDay ? "bg-[#007FFF]" : "bg-zinc-300"
              )}>
                <div className={cn(
                  "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
                  isMultiDay ? "translate-x-4" : "translate-x-0.5"
                )} />
              </div>
            </button>

            {/* Date Picker(s) */}
            <div className={cn("grid gap-3", isMultiDay ? "grid-cols-2" : "grid-cols-1")}>
              <div className="space-y-1.5">
                <Label className="text-[11px] text-zinc-600">{isMultiDay ? "Start Date *" : "Booking Date *"}</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full h-8 text-[12px] rounded-lg justify-start gap-2",
                        !bookingDate && "text-zinc-400"
                      )}
                    >
                      <CalendarIcon className="h-3.5 w-3.5" />
                      {bookingDate
                        ? bookingDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                        : "Select date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0 z-[300]" align="start">
                    <Calendar
                      mode="single"
                      selected={bookingDate}
                      onSelect={(d) => {
                        setBookingDate(d);
                        if (isMultiDay && bookingEndDate && d && d >= bookingEndDate) {
                          setBookingEndDate(undefined);
                        }
                      }}
                      disabled={(date) => date < new Date("2026-03-14")}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {isMultiDay && (
                <div className="space-y-1.5">
                  <Label className="text-[11px] text-zinc-600">End Date *</Label>
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full h-8 text-[12px] rounded-lg justify-start gap-2",
                          !bookingEndDate && "text-zinc-400"
                        )}
                      >
                        <CalendarIcon className="h-3.5 w-3.5" />
                        {bookingEndDate
                          ? bookingEndDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                          : "Select end date"}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0 z-[300]" align="start">
                      <Calendar
                        mode="single"
                        selected={bookingEndDate}
                        onSelect={setBookingEndDate}
                        disabled={(date) => !bookingDate || date <= bookingDate}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                </div>
              )}
            </div>

            {/* Multi-Day Summary Badge */}
            {isMultiDay && multiDayCount > 0 && (
              <div className="flex items-center gap-2 px-3 py-2 bg-blue-50/60 rounded-lg border border-blue-100">
                <CalendarIcon className="h-3.5 w-3.5 text-[#007FFF]" />
                <span className="text-[11px] text-[#007FFF]" style={{ fontWeight: 500 }}>
                  {multiDayCount} day{multiDayCount > 1 ? "s" : ""}: {bookingDate?.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} – {bookingEndDate?.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                </span>
              </div>
            )}

            {/* ── EQUIPMENT: Call Sheet Selector ── */}
            {isEquipment ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-[11px] text-zinc-600">Call Sheet — Work Shift *</Label>
                  <span className="text-[10px] text-zinc-400">Select the shooting shift for this booking</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {CALL_SHIFTS.map(shift => {
                    const ShiftIcon = shift.icon;
                    const isSel = operatorShift === shift.id;
                    return (
                      <button
                        key={shift.id}
                        type="button"
                        onClick={() => {
                          setOperatorShift(shift.id);
                          setStartTime(shift.start);
                          setEndTime(shift.end);
                        }}
                        className={cn(
                          "flex items-start gap-3 p-3.5 rounded-xl border-2 text-left transition-all duration-200 group",
                          isSel
                            ? "border-[#007FFF] bg-blue-50/60 shadow-md shadow-blue-100"
                            : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50"
                        )}
                      >
                        <div className={cn(
                          "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-all",
                          isSel ? "bg-[#007FFF] text-white" : `${shift.bg} ${shift.color}`
                        )}>
                          <ShiftIcon className="h-5 w-5" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={cn("text-[13px]", isSel ? "text-[#007FFF]" : "text-zinc-900")} style={{ fontWeight: 600 }}>
                            {shift.label}
                          </p>
                          <p className="text-[11px] text-zinc-500 mt-0.5">{shift.time}</p>
                          <p className="text-[10px] text-zinc-400 mt-0.5">{shift.hours} hrs</p>
                        </div>
                        {isSel && <CircleCheck className="h-4.5 w-4.5 text-[#007FFF] shrink-0 mt-0.5" />}
                      </button>
                    );
                  })}
                </div>

                {/* With Operator toggle */}
                <button
                  type="button"
                  onClick={() => setWithOperator(prev => !prev)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all mt-1",
                    withOperator
                      ? "border-sky-300 bg-sky-50/60"
                      : "border-zinc-200 bg-zinc-50/30 hover:border-zinc-300"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <UserCog className={cn("h-3.5 w-3.5", withOperator ? "text-sky-600" : "text-zinc-400")} />
                    <div className="text-left">
                      <span className={cn("text-[11px]", withOperator ? "text-sky-700" : "text-zinc-600")} style={{ fontWeight: 500 }}>
                        Include Equipment Operator / Film Worker
                      </span>
                      <p className="text-[10px] text-zinc-400">Technician operates the equipment on-site during the shift</p>
                    </div>
                  </div>
                  <div className={cn("h-5 w-9 rounded-full transition-colors relative shrink-0",
                    withOperator ? "bg-sky-500" : "bg-zinc-300"
                  )}>
                    <div className={cn("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform",
                      withOperator ? "translate-x-4" : "translate-x-0.5"
                    )} />
                  </div>
                </button>

                {/* Call Sheet + Estimate Summary */}
                {operatorShift && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-blue-50/60 rounded-lg border border-blue-100">
                    {(() => { const s = CALL_SHIFTS.find(x => x.id === operatorShift)!; const Icon = s.icon; return <Icon className="h-3.5 w-3.5 text-[#007FFF]" />; })()}
                    <span className="text-[11px] text-[#007FFF]" style={{ fontWeight: 500 }}>
                      {CALL_SHIFTS.find(x => x.id === operatorShift)?.label} shift · {CALL_SHIFTS.find(x => x.id === operatorShift)?.time}
                    </span>
                    {selectedItems.length > 0 && (
                      <>
                        <span className="text-[11px] text-blue-300">|</span>
                        <span className="text-[11px] text-[#007FFF]" style={{ fontWeight: 500 }}>
                          Est. ₹{autoAmount.toLocaleString("en-IN")} {isMultiDay && multiDayCount > 0 ? `(${multiDayCount} days)` : "(1 day)"}
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <>
                {/* Non-Equipment: Standard Time Pickers */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label className="text-[11px] text-zinc-600">{isMultiDay ? "Daily Start Time *" : "Start Time *"}</Label>
                    <Select value={startTime} onValueChange={setStartTime}>
                      <SelectTrigger className="h-8 text-[12px] rounded-lg">
                        <Clock className="h-3 w-3 mr-1 text-zinc-400" />
                        <SelectValue placeholder="Start" />
                      </SelectTrigger>
                      <SelectContent className="z-[300]">
                        {timeSlots.map(t => (
                          <SelectItem key={t} value={t} className="text-[12px]">{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-[11px] text-zinc-600">{isMultiDay ? "Daily End Time *" : "End Time *"}</Label>
                    <Select value={endTime} onValueChange={setEndTime}>
                      <SelectTrigger className="h-8 text-[12px] rounded-lg">
                        <Clock className="h-3 w-3 mr-1 text-zinc-400" />
                        <SelectValue placeholder="End" />
                      </SelectTrigger>
                      <SelectContent className="z-[300]">
                        {timeSlots.filter(t => !startTime || parseTo24(t) > parseTo24(startTime)).map(t => (
                          <SelectItem key={t} value={t} className="text-[12px]">{t}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Duration / Estimate Summary */}
                {!isMultiDay && duration && durationHours > 0 && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-blue-50/60 rounded-lg border border-blue-100">
                    <Clock className="h-3.5 w-3.5 text-[#007FFF]" />
                    <span className="text-[11px] text-[#007FFF]" style={{ fontWeight: 500 }}>Duration: {duration}</span>
                    {selectedItems.length > 0 && (
                      <>
                        <span className="text-[11px] text-blue-300">|</span>
                        <span className="text-[11px] text-[#007FFF]" style={{ fontWeight: 500 }}>
                          Est. ₹{autoAmount.toLocaleString("en-IN")}
                        </span>
                      </>
                    )}
                  </div>
                )}
                {isMultiDay && multiDayCount > 0 && durationHours > 0 && selectedItems.length > 0 && (
                  <div className="flex items-center gap-2 px-3 py-2 bg-blue-50/60 rounded-lg border border-blue-100">
                    <Clock className="h-3.5 w-3.5 text-[#007FFF]" />
                    <span className="text-[11px] text-[#007FFF]" style={{ fontWeight: 500 }}>
                      {durationHours} hrs/day × {multiDayCount} days
                    </span>
                    <span className="text-[11px] text-blue-300">|</span>
                    <span className="text-[11px] text-[#007FFF]" style={{ fontWeight: 500 }}>
                      Est. ₹{autoAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}
              </>
            )}

            {/* Project Name */}
            <div className="space-y-1.5">
              <Label className="text-[11px] text-zinc-600">Project Name *</Label>
              <div className="relative">
                <FileText className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                <Input
                  placeholder="e.g. Feature Film Post — Dharavi Dreams"
                  className="h-8 pl-8 text-[12px] rounded-lg"
                  value={projectName}
                  onChange={e => setProjectName(e.target.value)}
                />
              </div>
              {!projectName && (
                <div className="flex flex-wrap gap-1 mt-1">
                  {projectSuggestions.slice(0, 5).map(p => (
                    <button
                      key={p}
                      onClick={() => setProjectName(p)}
                      className="text-[10px] px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-500 hover:bg-zinc-200 transition-colors"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Engineer & Notes */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-[11px] text-zinc-600">Assign Engineer</Label>
                <Select value={engineer} onValueChange={setEngineer}>
                  <SelectTrigger className="h-8 text-[12px] rounded-lg">
                    <SelectValue placeholder="Optional" />
                  </SelectTrigger>
                  <SelectContent className="z-[300]">
                    <SelectItem value="none" className="text-[12px]">None</SelectItem>
                    {engineers.map(e => (
                      <SelectItem key={e} value={e} className="text-[12px]">{e}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-[11px] text-zinc-600">Notes</Label>
                <Input
                  placeholder="Any special requirements"
                  className="h-8 text-[12px] rounded-lg"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                />
              </div>
            </div>
          </div>
        );

      // ─── STEP 5: Payment ─────────────────────────
      case 5:
        return (
          <div className="space-y-3">
            <div>
              <p className="text-[13px] text-zinc-900" style={{ fontWeight: 600 }}>Payment Details</p>
              <p className="text-[11px] text-zinc-500 mt-0.5">Choose payment method and confirm the amount</p>
            </div>

            {/* Payment Method */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={() => setPaymentMethod("Online")}
                className={cn(
                  "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all",
                  paymentMethod === "Online"
                    ? "border-[#007FFF] bg-blue-50/50 shadow-md shadow-blue-100"
                    : "border-zinc-200 hover:border-zinc-300"
                )}
              >
                <div className={cn(
                  "h-10 w-10 rounded-xl flex items-center justify-center",
                  paymentMethod === "Online" ? "bg-[#007FFF] text-white" : "bg-zinc-100 text-zinc-500"
                )}>
                  <CreditCard className="h-5 w-5" />
                </div>
                <div className="text-center">
                  <p className={cn(
                    "text-[12px]",
                    paymentMethod === "Online" ? "text-[#007FFF]" : "text-zinc-700"
                  )} style={{ fontWeight: 600 }}>Online</p>
                  <p className="text-[10px] text-zinc-500">UPI / Card / Net Banking</p>
                </div>
              </button>
              <button
                onClick={() => setPaymentMethod("Cash")}
                className={cn(
                  "flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all",
                  paymentMethod === "Cash"
                    ? "border-orange-400 bg-orange-50/50 shadow-md shadow-orange-100"
                    : "border-zinc-200 hover:border-zinc-300"
                )}
              >
                <div className={cn(
                  "h-10 w-10 rounded-xl flex items-center justify-center",
                  paymentMethod === "Cash" ? "bg-orange-500 text-white" : "bg-zinc-100 text-zinc-500"
                )}>
                  <Banknote className="h-5 w-5" />
                </div>
                <div className="text-center">
                  <p className={cn(
                    "text-[12px]",
                    paymentMethod === "Cash" ? "text-orange-600" : "text-zinc-700"
                  )} style={{ fontWeight: 600 }}>Cash</p>
                  <p className="text-[10px] text-zinc-500">Booking OTP + Close OTP</p>
                </div>
              </button>
            </div>

            <Separator />

            {/* Amount */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-[11px] text-zinc-600">Booking Amount</Label>
                <button
                  onClick={() => setUseAutoCalc(!useAutoCalc)}
                  className={cn(
                    "text-[10px] px-2 py-0.5 rounded-md transition-colors",
                    useAutoCalc ? "bg-emerald-50 text-emerald-600" : "bg-zinc-100 text-zinc-500"
                  )}
                  style={{ fontWeight: 500 }}
                >
                  {useAutoCalc ? "Auto-calculated" : "Custom"}
                </button>
              </div>

              {useAutoCalc ? (
                <div className="p-3 bg-zinc-50 rounded-xl border border-zinc-100">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[11px] text-zinc-500">{selectedItems.length > 1 ? `${selectedItems.length} items` : (selectedItem?.rate || "—")} × {duration || "—"}</p>
                      <p className="text-[10px] text-zinc-400 mt-0.5">{selectedItems.length > 0 ? selectedItems.map(si => si.name).join(", ") : "—"}</p>
                    </div>
                    <p className="text-[18px] text-zinc-900" style={{ fontWeight: 700 }}>
                      ₹{autoAmount.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative">
                  <IndianRupee className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                  <Input
                    placeholder="Enter amount"
                    className="h-9 pl-8 text-[13px] rounded-lg"
                    style={{ fontWeight: 600 }}
                    value={customAmount}
                    onChange={e => setCustomAmount(e.target.value)}
                  />
                </div>
              )}
            </div>

            {paymentMethod === "Cash" && (
              <div className="p-3 bg-orange-50/60 rounded-xl border border-orange-100">
                <div className="flex items-start gap-2">
                  <Sparkles className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] text-orange-700" style={{ fontWeight: 600 }}>Cash Booking OTP Flow</p>
                    <p className="text-[10px] text-orange-600 mt-0.5">
                      A Booking OTP will be generated and sent to the client. The client must present this OTP to confirm the booking on arrival. A separate Close OTP is used to mark session completion.
                    </p>
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === "Online" && (
              <div className="p-3 bg-blue-50/60 rounded-xl border border-blue-100">
                <div className="flex items-start gap-2">
                  <CreditCard className="h-4 w-4 text-[#007FFF] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[11px] text-blue-700" style={{ fontWeight: 600 }}>Online Payment</p>
                    <p className="text-[10px] text-blue-600 mt-0.5">
                      A payment link will be sent to the client. Payment can be completed via UPI, Credit/Debit Card, or Net Banking through the payment gateway.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        );

      // ─── STEP 6: Review & Confirm ────────────────
      case 6:
        return (
          <div className="space-y-3">
            <div>
              <p className="text-[13px] text-zinc-900" style={{ fontWeight: 600 }}>Review Booking</p>
              <p className="text-[11px] text-zinc-500 mt-0.5">Verify all details before creating the booking</p>
            </div>

            <div className="space-y-2.5">
              {/* Item */}
              {selectedItems.length > 0 && (
                <div className="rounded-xl border border-zinc-200 bg-zinc-50/50 divide-y divide-zinc-100 overflow-hidden">
                  {selectedItems.map(si => {
                    const sConf = inventoryCategories.find(c => c.type === si.type)!;
                    return (
                      <div key={si.id} className="flex items-center gap-3 p-3">
                        <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0", sConf.bg, sConf.color)}>
                          {React.createElement(sConf.icon, { className: "h-4.5 w-4.5" })}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[12px] text-zinc-900" style={{ fontWeight: 600 }}>{si.name}</p>
                          <p className="text-[10px] text-zinc-500">{si.id} • {si.location}</p>
                        </div>
                        <Badge className={cn("text-[10px] rounded-lg border", sConf.bg, sConf.color, sConf.border)}>
                          {si.type}
                        </Badge>
                        <p className="text-[11px] text-[#007FFF] shrink-0" style={{ fontWeight: 600 }}>{si.rate}</p>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Client */}
              {clientData && (
                <div className="p-3 rounded-xl border border-zinc-200 bg-zinc-50/50">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-[#007FFF] text-white flex items-center justify-center text-[11px]" style={{ fontWeight: 600 }}>
                      {clientData.name.split(" ").map(n => n[0]).join("")}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[12px] text-zinc-900" style={{ fontWeight: 600 }}>{clientData.name}</p>
                      <p className="text-[10px] text-zinc-500">{clientData.company || "—"} • {clientData.phone}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Schedule */}
              <div className="p-3 rounded-xl border border-zinc-200 bg-zinc-50/50">
                <div className="grid grid-cols-2 gap-y-2 gap-x-4">
                  <div>
                    <p className="text-[10px] text-zinc-400">{isMultiDay ? "Date Range" : "Date"}</p>
                    <p className="text-[11px] text-zinc-900" style={{ fontWeight: 500 }}>
                      {isMultiDay && bookingDate && bookingEndDate
                        ? `${bookingDate.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} – ${bookingEndDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`
                        : bookingDate?.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) || "—"}
                    </p>
                    {isMultiDay && multiDayCount > 0 && (
                      <Badge variant="outline" className="text-[9px] px-1.5 py-0 mt-0.5 bg-blue-50 text-blue-700 border-blue-200">
                        {multiDayCount} days
                      </Badge>
                    )}
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-400">{isEquipment ? "Call Sheet" : isMultiDay ? "Daily Time" : "Time"}</p>
                    {isEquipment && operatorShift ? (
                      (() => {
                        const s = CALL_SHIFTS.find(x => x.id === operatorShift)!;
                        const Icon = s.icon;
                        return (
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <Icon className={cn("h-3.5 w-3.5 shrink-0", s.color)} />
                            <p className="text-[11px] text-zinc-900" style={{ fontWeight: 500 }}>{s.label}</p>
                            <span className={cn("text-[10px] px-1.5 py-0.5 rounded-full border", s.bg, s.color, s.border)} style={{ fontWeight: 500 }}>{s.time}</span>
                          </div>
                        );
                      })()
                    ) : (
                      <p className="text-[11px] text-zinc-900" style={{ fontWeight: 500 }}>
                        {startTime} — {endTime}{!isMultiDay && duration ? ` (${duration})` : ""}
                      </p>
                    )}
                    {isEquipment && withOperator && (
                      <p className="text-[10px] text-sky-600 mt-0.5" style={{ fontWeight: 500 }}>+ Operator included</p>
                    )}
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-400">Project</p>
                    <p className="text-[11px] text-zinc-900 truncate" style={{ fontWeight: 500 }}>{projectName}</p>
                  </div>
                  {engineer && engineer !== "none" && (
                    <div>
                      <p className="text-[10px] text-zinc-400">Engineer</p>
                      <p className="text-[11px] text-zinc-900" style={{ fontWeight: 500 }}>{engineer}</p>
                    </div>
                  )}
                </div>
                {notes && (
                  <div className="mt-2 pt-2 border-t border-zinc-100">
                    <p className="text-[10px] text-zinc-400">Notes</p>
                    <p className="text-[11px] text-zinc-600">{notes}</p>
                  </div>
                )}
              </div>

              {/* Payment Summary */}
              <div className={cn(
                "p-3 rounded-xl border",
                paymentMethod === "Online" ? "border-blue-200 bg-blue-50/50" : "border-orange-200 bg-orange-50/50"
              )}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {paymentMethod === "Online" ? (
                      <CreditCard className="h-4 w-4 text-[#007FFF]" />
                    ) : (
                      <Banknote className="h-4 w-4 text-orange-500" />
                    )}
                    <div>
                      <p className="text-[11px] text-zinc-900" style={{ fontWeight: 600 }}>
                        {paymentMethod} Payment
                      </p>
                      <p className="text-[10px] text-zinc-500">Status: Pending</p>
                    </div>
                  </div>
                  <p className="text-[18px] text-zinc-900" style={{ fontWeight: 700 }}>
                    ₹{finalAmount.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      <Button
        className="h-9 text-[12px] gap-1.5 rounded-xl bg-[#007FFF] hover:bg-[#0066CC]"
        onClick={() => { resetForm(); setOpen(true); }}
      >
        <Plus className="h-3.5 w-3.5" />
        New Booking
      </Button>

      <Dialog open={open} onOpenChange={(o) => { if (!o) resetForm(); setOpen(o); }}>
        <DialogContent className="sm:max-w-[720px] p-0 rounded-2xl overflow-hidden gap-0 border-zinc-200 max-h-[92vh] flex flex-col">
          {/* ── Header ─── */}
          <div className="bg-[#007FFF]/[0.04] px-6 pt-5 pb-4 border-b border-zinc-100 shrink-0">
            <DialogHeader className="space-y-2.5">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <DialogTitle className="text-[16px] text-zinc-900" style={{ fontWeight: 700 }}>
                    <CalendarIcon className="h-4.5 w-4.5 inline -mt-0.5 mr-2 text-[#007FFF]" />
                    New Booking
                  </DialogTitle>
                  <DialogDescription className="text-[12px] text-zinc-500">
                    Fill in all details below to create a new booking order
                  </DialogDescription>
                </div>
                <div className="bg-white border border-[#007FFF]/20 rounded-lg px-3 py-1.5 shrink-0 shadow-sm mr-10">
                  <p className="text-zinc-400 uppercase tracking-wider mb-0.5 text-[10px]" style={{ fontWeight: 600 }}>Booking No.</p>
                  <p className="text-[#007FFF] font-mono text-[12px]" style={{ fontWeight: 700 }}>{`ORD-${String(bookingCount + 1).padStart(4, "0")}`}</p>
                </div>
              </div>
            </DialogHeader>
          </div>

          {/* ── Scrollable Body ─── */}
          <div className="flex-1 overflow-y-auto min-h-0 px-6 py-5 space-y-5">

            {/* ═══ SECTION 1: CATEGORY & ITEM ═══ */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <div className="text-zinc-900 text-[14px]" style={{ fontWeight: 700 }}>1.</div>
                <span className="text-[14px] text-zinc-800 uppercase tracking-wider" style={{ fontWeight: 600 }}>Inventory</span>
              </div>

              {/* Category grid */}
              <p className="text-[12px] text-zinc-500 mb-2">Select category</p>
              <div className="grid grid-cols-3 gap-2 mb-3">
                {inventoryCategories.map(cat => {
                  const Icon = cat.icon;
                  const isSelected = selectedCategory === cat.type;
                  return (
                    <button
                      key={cat.type}
                      onClick={() => { setSelectedCategory(cat.type); setSelectedItemIds([]); setItemSearch(""); }}
                      className={cn(
                        "flex items-center gap-2.5 p-2.5 rounded-xl border-2 transition-all text-left",
                        isSelected
                          ? "border-[#007FFF] bg-blue-50/50 shadow-sm shadow-blue-100"
                          : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50"
                      )}
                    >
                      <div className={cn(
                        "h-8 w-8 rounded-lg flex items-center justify-center shrink-0 transition-all",
                        isSelected ? "bg-[#007FFF] text-white" : `${cat.bg} ${cat.color}`
                      )}>
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <div className="min-w-0">
                        <p className={cn("truncate text-[14px]", isSelected ? "text-[#007FFF]" : "text-zinc-900")} style={{ fontWeight: 600 }}>{cat.type}</p>
                        <p className="text-[10px] text-zinc-400 truncate">{cat.description.split(",")[0]}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Item selection (shows when category picked) */}
              {selectedCategory && (
                <div className="space-y-2 mt-2">
                  <div className="flex items-center justify-between">
                    <p className="text-[12px] text-zinc-500">Select {selectedCategory.toLowerCase()}s <span className="text-[#007FFF]" style={{ fontWeight: 500 }}>— pick as many as needed</span></p>
                    {selectedItemIds.length > 0 && (
                      <button onClick={() => setSelectedItemIds([])} className="text-[10px] text-zinc-400 hover:text-red-500 transition-colors">Clear all</button>
                    )}
                  </div>

                  {/* Selected item chips */}
                  {selectedItemIds.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedItems.map(si => {
                        const sConf = inventoryCategories.find(c => c.type === si.type)!;
                        const SIcon = sConf.icon;
                        return (
                          <div key={si.id} className="flex items-center gap-1.5 pl-1.5 pr-1 py-1 rounded-lg border border-[#007FFF]/30 bg-blue-50/60 max-w-[180px]">
                            <div className={cn("h-5 w-5 rounded-md flex items-center justify-center shrink-0", sConf.bg, sConf.color)}>
                              <SIcon className="h-3 w-3" />
                            </div>
                            <span className="text-[10px] text-zinc-800 truncate" style={{ fontWeight: 600 }}>{si.name}</span>
                            <span className="text-[10px] text-[#007FFF] shrink-0" style={{ fontWeight: 600 }}>{si.rate}</span>
                            <button
                              onClick={() => setSelectedItemIds(prev => prev.filter(id => id !== si.id))}
                              className="h-4 w-4 rounded-full flex items-center justify-center text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-all shrink-0"
                            >
                              <X className="h-2.5 w-2.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="relative">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                    <Input
                      placeholder={`Search ${selectedCategory.toLowerCase()}s...`}
                      className="h-9 pl-8 text-[14px] rounded-lg border-zinc-200"
                      value={itemSearch}
                      onChange={e => setItemSearch(e.target.value)}
                    />
                  </div>
                  <div className="max-h-[160px] overflow-y-auto space-y-0.5 border border-zinc-200 rounded-xl p-1.5">
                    {filteredItems.length === 0 ? (
                      <div className="text-center py-4 text-zinc-400 text-[14px]">No items found</div>
                    ) : (
                      filteredItems.map(item => {
                        const isSelected = selectedItemIds.includes(item.id);
                        const conf = inventoryCategories.find(c => c.type === item.type)!;
                        const Icon = conf.icon;
                        return (
                          <button
                            key={item.id}
                            onClick={() => setSelectedItemIds(prev => prev.includes(item.id) ? prev.filter(id => id !== item.id) : [...prev, item.id])}
                            className={cn(
                              "w-full flex items-center gap-3 p-2.5 rounded-lg transition-all text-left",
                              isSelected
                                ? "bg-blue-50/80"
                                : "hover:bg-zinc-50"
                            )}
                          >
                            <div className={cn(
                              "h-8 w-8 rounded-lg flex items-center justify-center shrink-0",
                              isSelected ? "bg-[#007FFF] text-white" : `${conf.bg} ${conf.color}`
                            )}>
                              <Icon className="h-3.5 w-3.5" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-[12px] text-zinc-900 truncate" style={{ fontWeight: 600 }}>{item.name}</p>
                              <p className="text-[10px] text-zinc-500 truncate">{item.id} • {item.location}</p>
                            </div>
                            <p className="text-[12px] text-[#007FFF] shrink-0" style={{ fontWeight: 600 }}>{item.rate}</p>
                            {isSelected && <CircleCheck className="h-4 w-4 text-[#007FFF] shrink-0" />}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </section>

            <Separator />

            {/* ═══ SECTION 2: CLIENT ═══ */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <div className="text-zinc-900 text-[14px]" style={{ fontWeight: 700 }}>2.</div>
                <span className="text-[14px] text-zinc-800 uppercase tracking-wider" style={{ fontWeight: 600 }}>Client</span>
              </div>

              {/* Toggle */}
              <div className="flex gap-2 mb-3">
                <button
                  onClick={() => setClientMode("existing")}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-[12px] transition-all",
                    clientMode === "existing"
                      ? "border-[#007FFF] bg-[#007FFF]/[0.06] text-[#007FFF] ring-1 ring-[#007FFF]/20"
                      : "border-zinc-200 text-zinc-500 hover:border-zinc-300"
                  )}
                  style={{ fontWeight: 500 }}
                >
                  <User className="h-3 w-3 inline mr-1 -mt-0.5" />
                  Existing Client
                </button>
                <button
                  onClick={() => setClientMode("new")}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-[12px] transition-all",
                    clientMode === "new"
                      ? "border-[#007FFF] bg-[#007FFF]/[0.06] text-[#007FFF] ring-1 ring-[#007FFF]/20"
                      : "border-zinc-200 text-zinc-500 hover:border-zinc-300"
                  )}
                  style={{ fontWeight: 500 }}
                >
                  <Plus className="h-3 w-3 inline mr-1 -mt-0.5" />
                  New Client
                </button>
              </div>

              {clientMode === "existing" ? (
                <>
                  {/* Selected client preview chip */}
                  {selectedClientIdx !== null && (() => {
                    const sc = existingClients[selectedClientIdx];
                    const logoColors = [
                      { bg: "bg-violet-100", text: "text-violet-700", ring: "ring-violet-200" },
                      { bg: "bg-blue-100",   text: "text-blue-700",   ring: "ring-blue-200" },
                      { bg: "bg-emerald-100",text: "text-emerald-700",ring: "ring-emerald-200" },
                      { bg: "bg-rose-100",   text: "text-rose-700",   ring: "ring-rose-200" },
                      { bg: "bg-amber-100",  text: "text-amber-700",  ring: "ring-amber-200" },
                      { bg: "bg-sky-100",    text: "text-sky-700",    ring: "ring-sky-200" },
                      { bg: "bg-pink-100",   text: "text-pink-700",   ring: "ring-pink-200" },
                      { bg: "bg-teal-100",   text: "text-teal-700",   ring: "ring-teal-200" },
                    ];
                    const col = logoColors[selectedClientIdx % logoColors.length];
                    const initials = sc.company.split(" ").filter((w: string) => w.length > 0).slice(0, 2).map((w: string) => w[0].toUpperCase()).join("");
                    return (
                      <div className="flex items-center gap-2.5 p-2.5 mb-2 rounded-xl border border-[#007FFF]/30 bg-blue-50/60">
                        <div className={cn("h-9 w-9 rounded-xl flex items-center justify-center shrink-0 ring-1", col.bg, col.text, col.ring)} style={{ fontWeight: 700, fontSize: "11px", letterSpacing: "0.04em" }}>
                          {initials}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[12px] text-zinc-900 truncate leading-tight" style={{ fontWeight: 700 }}>{sc.company}</p>
                          <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
                            <p className="text-[10px] text-zinc-500 truncate leading-tight shrink-0 max-w-[50%]">{sc.name}</p>
                            <span className="text-[9px] text-zinc-300 shrink-0">•</span>
                            <Phone className="h-2.5 w-2.5 text-zinc-400 shrink-0" />
                            <p className="text-[10px] text-zinc-400 truncate leading-tight">{sc.phone}</p>
                          </div>
                        </div>
                        <CircleCheck className="h-4 w-4 text-[#007FFF] shrink-0" />
                        <button
                          onClick={() => setSelectedClientIdx(null)}
                          className="h-5 w-5 rounded-full flex items-center justify-center text-zinc-400 hover:text-zinc-600 hover:bg-zinc-200 transition-all shrink-0"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    );
                  })()}
                  <div className="relative mb-2">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                    <Input
                      placeholder="Search clients..."
                      className="h-9 pl-8 text-[14px] rounded-lg border-zinc-200"
                      value={clientSearch}
                      onChange={e => setClientSearch(e.target.value)}
                    />
                  </div>
                  <div className="max-h-[150px] overflow-y-auto space-y-0.5 border border-zinc-200 rounded-xl p-1.5">
                    {filteredClients.map((c) => {
                      const origIdx = existingClients.indexOf(c);
                      const isSelected = selectedClientIdx === origIdx;
                      return (
                        <button
                          key={origIdx}
                          onClick={() => setSelectedClientIdx(origIdx)}
                          className={cn(
                            "w-full flex items-center gap-2.5 p-2.5 rounded-lg transition-all text-left",
                            isSelected
                              ? "bg-blue-50/80"
                              : "hover:bg-zinc-50"
                          )}
                        >
                          {/* Company logo tile */}
                          {(() => {
                            const logoColors = [
                              { bg: "bg-violet-100", text: "text-violet-700", ring: "ring-violet-200" },
                              { bg: "bg-blue-100",   text: "text-blue-700",   ring: "ring-blue-200" },
                              { bg: "bg-emerald-100",text: "text-emerald-700",ring: "ring-emerald-200" },
                              { bg: "bg-rose-100",   text: "text-rose-700",   ring: "ring-rose-200" },
                              { bg: "bg-amber-100",  text: "text-amber-700",  ring: "ring-amber-200" },
                              { bg: "bg-sky-100",    text: "text-sky-700",    ring: "ring-sky-200" },
                              { bg: "bg-pink-100",   text: "text-pink-700",   ring: "ring-pink-200" },
                              { bg: "bg-teal-100",   text: "text-teal-700",   ring: "ring-teal-200" },
                            ];
                            const col = isSelected
                              ? { bg: "bg-[#007FFF]", text: "text-white", ring: "ring-blue-300" }
                              : logoColors[origIdx % logoColors.length];
                            const companyInitials = c.company
                              .split(" ")
                              .filter((w: string) => w.length > 0)
                              .slice(0, 2)
                              .map((w: string) => w[0].toUpperCase())
                              .join("");
                            return (
                              <div className={cn(
                                "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 ring-1",
                                col.bg, col.text, col.ring
                              )} style={{ fontWeight: 700, fontSize: "11px", letterSpacing: "0.04em" }}>
                                {companyInitials}
                              </div>
                            );
                          })()}
                          {/* Text content */}
                          <div className="flex-1 min-w-0">
                            <p className="text-[12px] text-zinc-900 truncate leading-tight" style={{ fontWeight: 700 }}>
                              {c.company}
                            </p>
                            <div className="flex items-center gap-1.5 mt-0.5 min-w-0">
                              <p className="text-[10px] text-zinc-500 truncate leading-tight shrink-0 max-w-[50%]">
                                {c.name}
                              </p>
                              <span className="text-[9px] text-zinc-300 shrink-0">•</span>
                              <Phone className="h-2.5 w-2.5 text-zinc-400 shrink-0" />
                              <p className="text-[10px] text-zinc-400 truncate leading-tight">{c.phone}</p>
                            </div>
                          </div>
                          {isSelected && <CircleCheck className="h-3.5 w-3.5 text-[#007FFF] shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <Label className="text-[11px] text-zinc-400">Full Name *</Label>
                    <div className="relative">
                      <User className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-400" />
                      <Input
                        placeholder="e.g. Rahul Verma"
                        className="h-9 pl-7 text-[14px] rounded-lg border-zinc-200"
                        value={newClient.name}
                        onChange={e => setNewClient(p => ({ ...p, name: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-zinc-400">Company</Label>
                    <div className="relative">
                      <Building2 className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-400" />
                      <Input
                        placeholder="e.g. Sonic Sphere"
                        className="h-9 pl-7 text-[14px] rounded-lg border-zinc-200"
                        value={newClient.company}
                        onChange={e => setNewClient(p => ({ ...p, company: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-zinc-400">Phone *</Label>
                    <div className="relative">
                      <Phone className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-400" />
                      <Input
                        placeholder="+91 98765 43210"
                        className="h-9 pl-7 text-[14px] rounded-lg border-zinc-200"
                        value={newClient.phone}
                        onChange={e => setNewClient(p => ({ ...p, phone: e.target.value }))}
                      />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-zinc-400">Email</Label>
                    <div className="relative">
                      <Mail className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-400" />
                      <Input
                        placeholder="email@company.com"
                        className="h-9 pl-7 text-[14px] rounded-lg border-zinc-200"
                        value={newClient.email}
                        onChange={e => setNewClient(p => ({ ...p, email: e.target.value }))}
                      />
                    </div>
                  </div>
                </div>
              )}
            </section>

            <Separator />

            {/* ═══ SECTION 3: SCHEDULE ═══ */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <div className="text-zinc-900 text-[14px]" style={{ fontWeight: 700 }}>3.</div>
                <span className="text-[14px] text-zinc-800 uppercase tracking-wider" style={{ fontWeight: 600 }}>Schedule</span>
              </div>

              <div className="space-y-2.5">
                {/* Multi-Day Toggle */}
                <button
                  type="button"
                  onClick={() => {
                    if (isMultiDay) {
                      setBookingEndDate(undefined);
                    }
                    setIsMultiDay(prev => !prev);
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-1.5 rounded-xl border transition-all",
                    isMultiDay
                      ? "border-[#007FFF] bg-blue-50/50"
                      : "border-zinc-200 bg-zinc-50/30 hover:border-zinc-300"
                  )}
                >
                  <div className="flex items-center gap-2">
                    <CalendarIcon className={cn("h-3 w-3", isMultiDay ? "text-[#007FFF]" : "text-zinc-400")} />
                    <span className={cn("text-[11px]", isMultiDay ? "text-[#007FFF]" : "text-zinc-600")} style={{ fontWeight: 500 }}>
                      {isMultiDay ? "Multi-Day Booking" : "Single-Day Booking"}
                    </span>
                  </div>
                  <div className={cn(
                    "h-4 w-7 rounded-full transition-colors relative",
                    isMultiDay ? "bg-[#007FFF]" : "bg-zinc-300"
                  )}>
                    <div className={cn(
                      "absolute top-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-transform",
                      isMultiDay ? "translate-x-3.5" : "translate-x-0.5"
                    )} />
                  </div>
                </button>

                {/* Date + Time row — Equipment uses call-sheet UI; all others use free-form time pickers */}
                {isEquipment ? (
                  <div className="space-y-3">
                    {/* Date row */}
                    <div className={cn("grid gap-2.5", isMultiDay ? "grid-cols-2" : "grid-cols-1")}>
                      <div className="space-y-1">
                        <Label className="text-[11px] text-zinc-400">{isMultiDay ? "Start Date *" : "Booking Date *"}</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn("w-full h-9 text-[12px] rounded-lg justify-start gap-1.5", !bookingDate && "text-zinc-400")}
                            >
                              <CalendarIcon className="h-3 w-3" />
                              {bookingDate
                                ? bookingDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                                : "Select date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 z-[300]" align="start">
                            <Calendar
                              mode="single"
                              selected={bookingDate}
                              onSelect={(d) => {
                                setBookingDate(d);
                                if (isMultiDay && bookingEndDate && d && d >= bookingEndDate) setBookingEndDate(undefined);
                              }}
                              disabled={(date) => date < new Date("2026-03-14")}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                      {isMultiDay && (
                        <div className="space-y-1">
                          <Label className="text-[11px] text-zinc-400">End Date *</Label>
                          <Popover>
                            <PopoverTrigger asChild>
                              <Button
                                variant="outline"
                                className={cn("w-full h-9 text-[12px] rounded-lg justify-start gap-1.5", !bookingEndDate && "text-zinc-400")}
                              >
                                <CalendarIcon className="h-3 w-3" />
                                {bookingEndDate
                                  ? bookingEndDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                                  : "End date"}
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0 z-[300]" align="start">
                              <Calendar
                                mode="single"
                                selected={bookingEndDate}
                                onSelect={setBookingEndDate}
                                disabled={(date) => !bookingDate || date <= bookingDate}
                                initialFocus
                              />
                            </PopoverContent>
                          </Popover>
                        </div>
                      )}
                    </div>

                    {/* ── Call Sheet — Work Shift (required for Equipment) ── */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-[11px] text-zinc-700" style={{ fontWeight: 600 }}>
                          Call Sheet — Work Shift *
                        </Label>
                        <span className="text-[10px] text-zinc-400">Film industry standard shooting shifts</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2.5">
                        {CALL_SHIFTS.map(shift => {
                          const ShiftIcon = shift.icon;
                          const isSel = operatorShift === shift.id;
                          return (
                            <button
                              key={shift.id}
                              type="button"
                              onClick={() => {
                                setOperatorShift(shift.id);
                                setStartTime(shift.start);
                                setEndTime(shift.end);
                              }}
                              className={cn(
                                "flex items-start gap-3 p-3.5 rounded-xl border-2 text-left transition-all duration-200",
                                isSel
                                  ? "border-[#007FFF] bg-blue-50/60 shadow-md shadow-blue-100"
                                  : "border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50"
                              )}
                            >
                              <div className={cn(
                                "h-10 w-10 rounded-xl flex items-center justify-center shrink-0 transition-all",
                                isSel ? "bg-[#007FFF] text-white" : `${shift.bg} ${shift.color}`
                              )}>
                                <ShiftIcon className="h-5 w-5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className={cn("text-[13px]", isSel ? "text-[#007FFF]" : "text-zinc-900")} style={{ fontWeight: 600 }}>
                                  {shift.label}
                                </p>
                                <p className="text-[11px] text-zinc-500 mt-0.5">{shift.time}</p>
                                <p className="text-[10px] text-zinc-400 mt-0.5">{shift.hours} hrs</p>
                              </div>
                              {isSel && <CircleCheck className="h-4.5 w-4.5 text-[#007FFF] shrink-0 mt-0.5" />}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* ── With Operator toggle (optional) ── */}
                    <button
                      type="button"
                      onClick={() => setWithOperator(prev => !prev)}
                      className={cn(
                        "w-full flex items-center justify-between px-3 py-2.5 rounded-xl border transition-all",
                        withOperator
                          ? "border-sky-300 bg-sky-50/60"
                          : "border-zinc-200 bg-zinc-50/30 hover:border-zinc-300"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <UserCog className={cn("h-3.5 w-3.5 shrink-0", withOperator ? "text-sky-600" : "text-zinc-400")} />
                        <div className="text-left">
                          <span className={cn("text-[11px]", withOperator ? "text-sky-700" : "text-zinc-700")} style={{ fontWeight: 600 }}>
                            Include Equipment Operator / Film Worker
                          </span>
                          <p className={cn("text-[10px]", withOperator ? "text-sky-500" : "text-zinc-400")}>
                            Technician operates the equipment on-site during the shift
                          </p>
                        </div>
                      </div>
                      <div className={cn("h-4 w-7 rounded-full transition-colors relative shrink-0", withOperator ? "bg-sky-500" : "bg-zinc-300")}>
                        <div className={cn("absolute top-0.5 h-3 w-3 rounded-full bg-white shadow-sm transition-transform", withOperator ? "translate-x-3.5" : "translate-x-0.5")} />
                      </div>
                    </button>
                  </div>
                ) : (
                  /* Non-Equipment: original free-form date + time selects */
                  <div className={cn("grid gap-2.5", isMultiDay ? "grid-cols-4" : "grid-cols-3")}>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-zinc-400">{isMultiDay ? "Start Date *" : "Booking Date *"}</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            className={cn(
                              "w-full h-9 text-[12px] rounded-lg justify-start gap-1.5",
                              !bookingDate && "text-zinc-400"
                            )}
                          >
                            <CalendarIcon className="h-3 w-3" />
                            {bookingDate
                              ? bookingDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                              : "Select date"}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0 z-[300]" align="start">
                          <Calendar
                            mode="single"
                            selected={bookingDate}
                            onSelect={(d) => {
                              setBookingDate(d);
                              if (isMultiDay && bookingEndDate && d && d >= bookingEndDate) {
                                setBookingEndDate(undefined);
                              }
                            }}
                            disabled={(date) => date < new Date("2026-03-14")}
                            initialFocus
                          />
                        </PopoverContent>
                      </Popover>
                    </div>
                    {isMultiDay && (
                      <div className="space-y-1">
                        <Label className="text-[11px] text-zinc-400">End Date *</Label>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              className={cn(
                                "w-full h-9 text-[12px] rounded-lg justify-start gap-1.5",
                                !bookingEndDate && "text-zinc-400"
                              )}
                            >
                              <CalendarIcon className="h-3 w-3" />
                              {bookingEndDate
                                ? bookingEndDate.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                                : "End date"}
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0 z-[300]" align="start">
                            <Calendar
                              mode="single"
                              selected={bookingEndDate}
                              onSelect={setBookingEndDate}
                              disabled={(date) => !bookingDate || date <= bookingDate}
                              initialFocus
                            />
                          </PopoverContent>
                        </Popover>
                      </div>
                    )}
                    <div className="space-y-1">
                      <Label className="text-[11px] text-zinc-400">{isMultiDay ? "Daily Start *" : "Start Time *"}</Label>
                      <Select value={startTime} onValueChange={setStartTime}>
                        <SelectTrigger className="h-9 text-[12px] rounded-lg">
                          <Clock className="h-3 w-3 mr-1 text-zinc-400" />
                          <SelectValue placeholder="Start" />
                        </SelectTrigger>
                        <SelectContent className="z-[300]">
                          {timeSlots.map(t => (
                            <SelectItem key={t} value={t} className="text-[14px]">{t}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1">
                      <Label className="text-[11px] text-zinc-400">{isMultiDay ? "Daily End *" : "End Time *"}</Label>
                      <Select value={endTime} onValueChange={setEndTime}>
                        <SelectTrigger className="h-9 text-[12px] rounded-lg">
                          <Clock className="h-3 w-3 mr-1 text-zinc-400" />
                          <SelectValue placeholder="End" />
                        </SelectTrigger>
                        <SelectContent className="z-[300]">
                          {timeSlots.filter(t => !startTime || parseTo24(t) > parseTo24(startTime)).map(t => (
                            <SelectItem key={t} value={t} className="text-[14px]">{t}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                )}

                {/* Multi-Day Summary Badge */}
                {isMultiDay && multiDayCount > 0 && (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50/60 rounded-lg border border-blue-100">
                    <CalendarIcon className="h-3 w-3 text-[#007FFF]" />
                    <span className="text-[11px] text-[#007FFF]" style={{ fontWeight: 500 }}>
                      {multiDayCount} day{multiDayCount > 1 ? "s" : ""}: {bookingDate?.toLocaleDateString("en-IN", { day: "numeric", month: "short" })} – {bookingEndDate?.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                    {selectedItems.length > 0 && (
                      <>
                        <span className="text-[11px] text-blue-300">|</span>
                        <span className="text-[11px] text-[#007FFF]" style={{ fontWeight: 500 }}>
                          {isEquipment
                            ? `₹${totalRateNum.toLocaleString("en-IN")}/day × ${multiDayCount} = Est. ₹${autoAmount.toLocaleString("en-IN")}`
                            : (durationHours > 0 ? `${durationHours} hrs/day × ${multiDayCount} days = Est. ₹${autoAmount.toLocaleString("en-IN")}` : "")}
                        </span>
                      </>
                    )}
                  </div>
                )}

                {/* Single-Day summary pill */}
                {!isMultiDay && (isEquipment ? !!bookingDate : (duration && durationHours > 0)) && (
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-blue-50/60 rounded-lg border border-blue-100">
                    {isEquipment
                      ? <CalendarIcon className="h-3 w-3 text-[#007FFF]" />
                      : <Clock className="h-3 w-3 text-[#007FFF]" />}
                    <span className="text-[11px] text-[#007FFF]" style={{ fontWeight: 500 }}>
                      {isEquipment ? "Per-day rental" : `Duration: ${duration}`}
                    </span>
                    {selectedItems.length > 0 && (
                      <>
                        <span className="text-[11px] text-blue-300">|</span>
                        <span className="text-[11px] text-[#007FFF]" style={{ fontWeight: 500 }}>
                          Est. ₹{autoAmount.toLocaleString("en-IN")}
                        </span>
                      </>
                    )}
                  </div>
                )}

                {/* Call sheet confirmation badge (Equipment only) */}
                {isEquipment && operatorShift && (() => {
                  const shift = CALL_SHIFTS.find(s => s.id === operatorShift);
                  if (!shift) return null;
                  const ShiftIcon = shift.icon;
                  return (
                    <div className={cn(
                      "flex items-center gap-2 px-3 py-1.5 rounded-lg border",
                      withOperator ? "bg-sky-50/60 border-sky-200" : "bg-blue-50/60 border-blue-100"
                    )}>
                      <ShiftIcon className={cn("h-3 w-3 shrink-0", withOperator ? "text-sky-600" : "text-[#007FFF]")} />
                      <span className={cn("text-[11px]", withOperator ? "text-sky-700" : "text-[#007FFF]")} style={{ fontWeight: 600 }}>
                        {shift.label} shift
                      </span>
                      <span className={cn("text-[10px]", withOperator ? "text-sky-500" : "text-blue-400")}>{shift.time} · {shift.hours} hrs</span>
                      {withOperator && (
                        <>
                          <span className="text-sky-300">·</span>
                          <UserCog className="h-3 w-3 text-sky-600 shrink-0" />
                          <span className="text-[11px] text-sky-700" style={{ fontWeight: 500 }}>Operator included</span>
                        </>
                      )}
                    </div>
                  );
                })()}

                {/* Project + Engineer + Notes */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="space-y-1">
                    <Label className="text-[11px] text-zinc-400">Project Name *</Label>
                    <div className="relative">
                      <FileText className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-zinc-400" />
                      <Input
                        placeholder="e.g. Feature Film Post — Dharavi Dreams"
                        className="h-9 pl-7 text-[14px] rounded-lg border-zinc-200"
                        value={projectName}
                        onChange={e => setProjectName(e.target.value)}
                      />
                    </div>
                    {!projectName && (
                      <div className="flex flex-wrap gap-1">
                        {projectSuggestions.slice(0, 4).map(p => (
                          <button
                            key={p}
                            onClick={() => setProjectName(p)}
                            className="text-[10px] px-1.5 py-0.5 rounded-md bg-zinc-100 text-zinc-500 hover:bg-zinc-200 transition-colors"
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label className="text-[11px] text-zinc-400">Assign Engineer</Label>
                    <Select value={engineer} onValueChange={setEngineer}>
                      <SelectTrigger className="h-9 text-[12px] rounded-lg border-zinc-200">
                        <SelectValue placeholder="Optional" />
                      </SelectTrigger>
                      <SelectContent className="z-[300]">
                        <SelectItem value="none" className="text-[14px]">None</SelectItem>
                        {engineers.map(e => (
                          <SelectItem key={e} value={e} className="text-[14px]">{e}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-1">
                  <Label className="text-[10px] text-zinc-400">Notes</Label>
                  <Input
                    placeholder="Any special requirements..."
                    className="h-8 text-[12px] rounded-lg border-zinc-200"
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                  />
                </div>
              </div>
            </section>

            <Separator />

            {/* ═══ SECTION 4: PAYMENT ═══ */}
            <section>
              <div className="flex items-center gap-2 mb-3">
                <div className="text-zinc-900 text-[12px]" style={{ fontWeight: 700 }}>4.</div>
                <span className="text-[12px] text-zinc-800 uppercase tracking-wider" style={{ fontWeight: 600 }}>Payment</span>
              </div>

              <div className="space-y-2.5">
                {/* Payment Method — compact inline */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPaymentMethod("Online")}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-xl border-2 transition-all flex-1",
                      paymentMethod === "Online"
                        ? "border-[#007FFF] bg-blue-50/50 shadow-sm shadow-blue-100"
                        : "border-zinc-200 hover:border-zinc-300"
                    )}
                  >
                    <div className={cn(
                      "h-7 w-7 rounded-lg flex items-center justify-center",
                      paymentMethod === "Online" ? "bg-[#007FFF] text-white" : "bg-zinc-100 text-zinc-500"
                    )}>
                      <CreditCard className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <p className={cn("text-[11px]", paymentMethod === "Online" ? "text-[#007FFF]" : "text-zinc-700")} style={{ fontWeight: 600 }}>Online</p>
                      <p className="text-[9px] text-zinc-400">UPI / Card / Net Banking</p>
                    </div>
                  </button>
                  <button
                    onClick={() => setPaymentMethod("Cash")}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-xl border-2 transition-all flex-1",
                      paymentMethod === "Cash"
                        ? "border-orange-400 bg-orange-50/50 shadow-sm shadow-orange-100"
                        : "border-zinc-200 hover:border-zinc-300"
                    )}
                  >
                    <div className={cn(
                      "h-7 w-7 rounded-lg flex items-center justify-center",
                      paymentMethod === "Cash" ? "bg-orange-500 text-white" : "bg-zinc-100 text-zinc-500"
                    )}>
                      <Banknote className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <p className={cn("text-[11px]", paymentMethod === "Cash" ? "text-orange-600" : "text-zinc-700")} style={{ fontWeight: 600 }}>Cash</p>
                      <p className="text-[9px] text-zinc-400">OTP verified flow</p>
                    </div>
                  </button>
                </div>

                {/* Amount */}
                <div className="flex items-center justify-between">
                  <Label className="text-[10px] text-zinc-400">Booking Amount</Label>
                  <button
                    onClick={() => setUseAutoCalc(!useAutoCalc)}
                    className={cn(
                      "text-[9px] px-2 py-0.5 rounded-md transition-colors",
                      useAutoCalc ? "bg-emerald-50 text-emerald-600" : "bg-zinc-100 text-zinc-500"
                    )}
                    style={{ fontWeight: 500 }}
                  >
                    {useAutoCalc ? "Auto-calculated" : "Custom"}
                  </button>
                </div>

                {useAutoCalc ? (
                  <div className="rounded-xl border border-zinc-200/80 overflow-hidden">
                    {/* Per-item breakdown for multi-item orders */}
                    {selectedItems.length > 1 ? (
                      <>
                        <div className="divide-y divide-zinc-100">
                          {selectedItems.map((si, idx) => {
                            const sConf = inventoryCategories.find(c => c.type === si.type)!;
                            const SIcon = sConf.icon;
                            const days = isEquipment ? (isMultiDay && multiDayCount > 0 ? multiDayCount : 1) : 1;
                            const lineTotal = isEquipment
                              ? si.rateNum * days
                              : durationHours > 0 ? Math.round(si.rateNum * durationHours) : si.rateNum;
                            return (
                              <div key={si.id} className="flex items-center gap-2.5 px-3 py-2 bg-zinc-50/60">
                                <div className={cn("h-6 w-6 rounded-md flex items-center justify-center shrink-0", sConf.bg, sConf.color)}>
                                  <SIcon className="h-3 w-3" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-[11px] text-zinc-800 truncate" style={{ fontWeight: 500 }}>{si.name}</p>
                                  <p className="text-[10px] text-zinc-400">{si.rate}</p>
                                </div>
                                <p className="text-[11px] text-zinc-700 shrink-0" style={{ fontWeight: 600 }}>
                                  ₹{lineTotal.toLocaleString("en-IN")}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                        <div className="flex items-center justify-between px-3 py-2 bg-[#007FFF]/[0.05] border-t border-[#007FFF]/15">
                          <span className="text-[11px] text-zinc-500" style={{ fontWeight: 500 }}>
                            {selectedItems.length} items × {isEquipment ? (isMultiDay && multiDayCount > 0 ? `${multiDayCount} days` : "1 day") : (duration || "—")}
                          </span>
                          <p className="text-[16px] text-zinc-900" style={{ fontWeight: 700 }}>₹{autoAmount.toLocaleString("en-IN")}</p>
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center justify-between p-2.5 bg-zinc-50">
                        <div>
                          <p className="text-[#151517] text-[12px]">
                            {selectedItem?.rate || "—"}
                            {" × "}
                            {isEquipment
                              ? (isMultiDay && multiDayCount > 0 ? `${multiDayCount} day${multiDayCount > 1 ? "s" : ""}` : "1 day")
                              : (isMultiDay && multiDayCount > 0 ? `${durationHours > 0 ? `${durationHours} hrs × ` : ""}${multiDayCount} days` : (duration || "—"))
                            }
                          </p>
                          <p className="mt-0.5 text-[#141414] text-[12px]">{selectedItems.length > 0 ? selectedItem?.name : "Select items"}</p>
                        </div>
                        <p className="text-[16px] text-zinc-900" style={{ fontWeight: 700 }}>
                          ₹{autoAmount.toLocaleString("en-IN")}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="relative">
                    <IndianRupee className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400" />
                    <Input
                      placeholder="Enter amount"
                      className="h-8 pl-8 text-[12px] rounded-lg border-zinc-200"
                      style={{ fontWeight: 600 }}
                      value={customAmount}
                      onChange={e => setCustomAmount(e.target.value)}
                    />
                  </div>
                )}

                {/* Discount row */}
                <div className="flex items-center gap-2 px-2.5 py-2 rounded-xl border border-dashed border-zinc-200 bg-zinc-50/60">
                  <div className="flex items-center gap-1.5 flex-1">
                    <div className="h-6 w-6 rounded-lg bg-violet-100 flex items-center justify-center shrink-0">
                      <span className="text-[10px] text-violet-600" style={{ fontWeight: 700 }}>%</span>
                    </div>
                    <span className="text-[11px] text-zinc-600" style={{ fontWeight: 500 }}>Discount</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative w-[72px]">
                      <Input
                        type="number"
                        min={0}
                        max={100}
                        placeholder="0"
                        className="h-7 pr-5 pl-2 text-[12px] rounded-lg border-zinc-200 text-right"
                        style={{ fontWeight: 600 }}
                        value={discountPct === "" ? "" : discountPct}
                        onChange={e => {
                          const v = e.target.value;
                          if (v === "") { setDiscountPct(""); return; }
                          const n = Math.min(100, Math.max(0, Number(v)));
                          setDiscountPct(n);
                        }}
                      />
                      <span className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] text-zinc-400" style={{ fontWeight: 500 }}>%</span>
                    </div>
                    {discountAmount > 0 && (
                      <span className="text-[11px] text-violet-600 shrink-0" style={{ fontWeight: 600 }}>
                        −₹{discountAmount.toLocaleString("en-IN")}
                      </span>
                    )}
                  </div>
                </div>

                {/* Final total after discount */}
                {discountAmount > 0 && (
                  <div className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-[#007FFF]/[0.05] border border-[#007FFF]/20">
                    <span className="text-[11px] text-zinc-500" style={{ fontWeight: 500 }}>Final Total</span>
                    <span className="text-[16px] text-[#007FFF]" style={{ fontWeight: 700 }}>
                      ₹{finalAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                )}

                {paymentMethod === "Cash" && (
                  <div className="p-2.5 bg-orange-50/60 rounded-xl border border-orange-100 flex items-start gap-2">
                    <Sparkles className="h-3.5 w-3.5 text-orange-500 shrink-0 mt-0.5" />
                    <p className="text-[10px] text-orange-600">
                      <span style={{ fontWeight: 600 }}>Cash OTP Flow:</span> Booking OTP + Close OTP will be generated for verification.
                    </p>
                  </div>
                )}

                {paymentMethod === "Online" && (
                  <div className="p-2.5 bg-blue-50/60 rounded-xl border border-blue-100 flex items-start gap-2">
                    <CreditCard className="h-3.5 w-3.5 text-[#007FFF] shrink-0 mt-0.5" />
                    <p className="text-[10px] text-blue-600">
                      <span style={{ fontWeight: 600 }}>Online Payment:</span> A payment link will be sent to the client via UPI/Card/Net Banking.
                    </p>
                  </div>
                )}
              </div>
            </section>

          </div>

          {/* ── Footer ─── */}
          <div className="border-t border-zinc-100 bg-zinc-50/50 shrink-0">
            {/* Cart summary bar — shown when 2+ items selected */}
            {selectedItemIds.length > 1 && (
              <div className="flex items-center gap-3 px-6 py-2 bg-[#007FFF]/[0.04] border-b border-[#007FFF]/10">
                <div className="flex items-center gap-1.5 shrink-0">
                  <Package className="h-3.5 w-3.5 text-[#007FFF]" />
                  <span className="text-[11px] text-[#007FFF]" style={{ fontWeight: 600 }}>
                    {selectedItemIds.length} items in cart
                  </span>
                </div>
                <div className="flex items-center gap-1 flex-wrap flex-1 min-w-0 overflow-hidden">
                  {selectedItems.slice(0, 3).map((si) => {
                    const sConf = inventoryCategories.find(c => c.type === si.type)!;
                    const SIcon = sConf.icon;
                    return (
                      <span key={si.id} className={cn("inline-flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded-md border shrink-0", sConf.bg, sConf.color, sConf.border)} style={{ fontWeight: 500 }}>
                        <SIcon className="h-2.5 w-2.5" />
                        {si.name.split(" ").slice(0, 2).join(" ")}
                      </span>
                    );
                  })}
                  {selectedItems.length > 3 && (
                    <span className="text-[9px] text-zinc-400 shrink-0">+{selectedItems.length - 3} more</span>
                  )}
                </div>
                <span className="text-[12px] text-[#007FFF] shrink-0" style={{ fontWeight: 700 }}>
                  ₹{autoAmount.toLocaleString("en-IN")}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between px-6 py-3">
              <div className="min-w-0">
                {(() => {
                  const missing: string[] = [];
                  if (!selectedCategory || selectedItemIds.length === 0) missing.push("Inventory");
                  if (clientMode === "existing" ? selectedClientIdx === null : !(newClient.name && newClient.phone)) missing.push("Client");
                  const scheduleOk = isEquipment
                    ? (!!bookingDate && !!projectName && (isMultiDay ? (!!bookingEndDate && multiDayCount > 0) : true))
                    : (!!bookingDate && !!startTime && !!endTime && !!projectName && (isMultiDay ? (!!bookingEndDate && multiDayCount > 0) : durationHours > 0));
                  if (!scheduleOk) missing.push("Schedule");
                  if (finalAmount <= 0) missing.push("Amount");
                  return missing.length > 0 && !isSubmitting ? (
                    <p className="text-[10px] text-zinc-400 truncate">
                      Missing: <span className="text-amber-600">{missing.join(", ")}</span>
                    </p>
                  ) : null;
                })()}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 rounded-lg text-[12px] border-zinc-200"
                  onClick={() => { setOpen(false); resetForm(); }}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  className="h-8 text-[12px] rounded-lg gap-1.5 bg-[#007FFF] hover:bg-[#0066CC]"
                  disabled={isSubmitting || !(canNext(1) && canNext(2) && canNext(3) && canNext(4) && canNext(5))}
                  onClick={handleSubmit}
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Create Booking
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}