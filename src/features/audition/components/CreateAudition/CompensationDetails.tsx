"use client";

// import { Shield } from "lucide-react";
import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Users,
  Briefcase,
  FileText,
  Video,
  Calendar,
  MapPin,
  Shield,
  Info,
  Plus,
  Trash2,
  Edit,
  Copy,
  Send,
  Save,
  Film,
  AlertCircle,
  CheckCircle2,
  Clock,
  Camera,
  Clapperboard,
  Star,
  Zap,
} from "lucide-react";
import { api } from "@/lib/api/client";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Switch } from "@/components/ui/switch";
import {
  Heart,
  Award,
  DollarSign,
  Banknote,
  CreditCard,
  IndianRupee,
} from "lucide-react";
// import { Award, DollarSign, Heart } from "lucide-react";

<Award />;

const OVERTIME_CUSTOM_ID = "1f9aa541-066c-4501-85e0-8d1f6cff088a";
const HOLIDAY_CUSTOM_ID = "88ada3ba-6f51-43ff-94db-0a21989ca482";
const ADVANCE_CUSTOM_ID = "0b63721f-d0ac-421f-9388-4f50964a7bbe";
const BALANCE_CUSTOM_ID = "49258e54-9ce9-4d6a-975d-4e431717aab8";
const PAYMENT_MADE_IN_ID = "5e0eacad-76b0-4cea-b455-42c8b30b04dd";

export const CATEGORY_CHOICES = {
  payment_basis: "Payment Basis",
  advance_payment: "Advance Payment",
  balance_payment: "Balance Payment",
  travel_allowances: "Travel Allowances",
  food_on_set: "Food On Set",
  holiday_rate: "Holiday Rate",
  over_time_rate: "Over Time Rate",
  transport: "Transport",
  accommodation: "Accommodation",
  payment_type: "Payment Type",
  payment_made_in: "Payment Made In",
  rate_per: "Rate Per",
  payment_schedule: "Payment Schedule",
  additional_compensation: "Additional Compensation",
  daily_allowances: "Daily Allowances",
} as const;

const IdForOthers = [];

const ICON_MAP: Record<string, any> = {
  heart: Heart,
  banknote: Banknote,
  creditcard: CreditCard,
  award: Award,
  "dollar-sign": DollarSign,
  indianrupee: IndianRupee,
};

export const PAYMENT_STRUCTURE = [
  { id: "split_payment", name: "Split Payment" },
  { id: "full_payment", name: "Full Payment" },
];

type CustomBenefit = {
  id: string;
  name: string;
  details?: string;
  checked: boolean;
};

const PAYMENT_TERMS = [
  {
    id: "rateNegotiable",
    label: "Rate Negotiable",
    description: "The offered rate is open to negotiation with the artist.",
  },
  {
    id: "tdsApplicable",
    label: "TDS Applicable (10%)",
    description: "10% tax deducted at source will be applied on payment.",
  },
  {
    id: "gstBillRequired",
    label: "GST Bill Required",
    description: "Artist must provide a GST invoice for payment processing.",
  },
];

const AddOns = [
  {
    id: "fittingFee",
    label: "Fitting Fee",
    description: "For Costume Fittings",
    removable: false,
  },
  {
    id: "rehearsalPay",
    label: "Rehearsal/Workshop Pay",
    description: "Separate from shoot days",
    removable: false,
  },
];

import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

// Component: Compensation Details
export default function CompensationDetails({
  formData,
  updateField,
  toggleArrayField,
  roleFor,
  paymentTypes: initialPaymentTypes,
  setPaymentTypes,
}: any) {
  const isCast = roleFor === "Cast";
  const isCrew = roleFor === "Crew";

  // Queries
  const { data: paymentOptions = {} } = useQuery({
    queryKey: ["payment-options"],
    queryFn: async () => {
      const categories = Object.keys(CATEGORY_CHOICES) as PaymentCategory[];
      const entries = await Promise.all(
        categories.map(async (category) => {
          const { data } = await apiClient.get<any>(
            `/audition-projects/payment-master/?category=${category}`,
          );
          return [category, data.results || []] as const;
        }),
      );
      return Object.fromEntries(entries);
    },
  });

  const { data: paymentTypes = [] } = useQuery({
    queryKey: ["payment-types"],
    queryFn: async () => {
      const { data } = await apiClient.get<any>(
        "/audition-projects/payment-master/?category=payment_type",
      );
      const results = data.results || [];
      if (setPaymentTypes) setPaymentTypes(results);
      return results;
    },
    initialData: initialPaymentTypes,
  });

  const [customBenefitName, setCustomBenefitName] = useState("");
  const [customBenefitDetails, setCustomBenefitDetails] = useState("");
  const [customAddOns, setCustomAddOns] = useState(AddOns);

  type PaymentCategory = keyof typeof CATEGORY_CHOICES;

  console.log("COMPENS", paymentTypes);

  const addCustomBenefit = () => {
    const name = customBenefitName.trim();
    if (!name) return;

    const newItem = {
      name,
      description: customBenefitDetails.trim(),
      is_active: true,
    };

    // UI list
    setCustomAddOns((prev: any) => [
      ...prev,
      {
        id: name,
        label: name,
        description: customBenefitDetails.trim(),
        removable: true,
      },
    ]);

    const existing = formData.custom_additional_compensations || [];

    updateField("custom_additional_compensations", [...existing, newItem]);

    setCustomBenefitName("");
    setCustomBenefitDetails("");
  };

  const removeCustomCompensation = (label: string) => {
    // Remove from UI list
    setCustomAddOns((prev: any) =>
      prev.filter((item: any) => item.label !== label),
    );

    // Remove from form data
    const updated =
      formData.custom_additional_compensations?.filter(
        (comp: any) => comp.name !== label,
      ) || [];

    updateField("custom_additional_compensations", updated);
  };

  const getOptionsByCategory = (category: PaymentCategory) =>
    (paymentOptions as any)[category] || [];

  const paymentBasisOption = getOptionsByCategory("payment_basis").find(
    (item) => item.id === formData.paymentBasis,
  );

  const perDiemOption = getOptionsByCategory("travel_allowances").find(
    (item) => {
      return item.id === formData.perDiem;
    },
  );

  useEffect(() => {
    if (!formData.custom_additional_compensations?.length) {
      const initial = customAddOns.map((item) => ({
        id: item.id,
        name: item.label,
        description: item.description,
        is_active: false,
      }));

      updateField("custom_additional_compensations", initial);
    }
  }, []);

  return (
    <div className="space-y-6">
      {/* MAIN HEADER */}
      <div className="p-4 bg-[#F2FFF9] border-l-[4px] border-l-[#10B981] rounded-sm">
        <div className="flex gap-2">
          <DollarSign className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-sm text-[#111827]">Compensation & Benefits</p>
            <p className="text-xs text-[#6B7280] mt-0.5">
              Payment terms, advance, and benefits (Indian film industry standard)
            </p>
          </div>
        </div>
      </div>

      {/* COMPENSATION MODEL SELECTION */}
      <div className="space-y-3">
        <Label className="text-[13px] font-bold text-[#111827]">
          Compensation Model <span className="text-red-500">*</span>
        </Label>

        <div className="grid grid-cols-3 gap-3">
          {paymentTypes?.map((type: any) => {
            const ICON = ICON_MAP[type.icon_name];
            const isSelected = formData.compensationType?.id === type.id;
            return (
              <button
                key={type.id}
                onClick={() => updateField("compensationType", type)}
                className={`flex flex-col p-4 rounded-xl border-2 text-left transition-all ${
                  isSelected
                    ? "border-[#10B981] bg-[#F2FFF9] shadow-sm"
                    : "border-zinc-100 bg-white hover:border-zinc-200"
                }`}
              >
                <div className="flex items-center gap-2 mb-2">
                  <div className={`p-2 rounded-lg ${isSelected ? "bg-[#10B981]/10" : "bg-slate-50"}`}>
                    {ICON && (
                      <ICON
                        className={`w-4 h-4 ${
                          isSelected ? "text-[#10B981]" : "text-[#9CA3AF]"
                        }`}
                      />
                    )}
                  </div>
                  <span
                    className={`font-bold text-sm ${
                      isSelected ? "text-[#065F46]" : "text-[#374151]"
                    }`}
                  >
                    {type.name}
                  </span>
                </div>
                <p className={`text-[11px] leading-relaxed ${isSelected ? "text-[#047857]" : "text-[#6B7280]"}`}>
                  {type.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <Accordion
        type="multiple"
        defaultValue={["payment", "benefits"]}
        className="space-y-4"
      >
        {formData.compensationType?.code === "paid" && (
          <AccordionItem
            value="payment"
            className="border border-zinc-200 rounded-2xl bg-white shadow-sm overflow-hidden"
          >
            <AccordionTrigger className="hover:no-underline px-6 py-4 bg-slate-50/50 border-b border-zinc-100">
              <div className="flex flex-1 items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 bg-[#10B981]/10 rounded-lg">
                    <DollarSign className="w-5 h-5 text-[#10B981]" />
                  </div>
                  <span className="font-bold text-[#111827] text-lg tracking-tight">
                    Payment Structure
                  </span>
                </div>
              </div>
            </AccordionTrigger>

            <AccordionContent className="px-5 pt-6 pb-6 space-y-6">
              {/* INFO BANNER */}
              <div className="p-4 bg-[#F2FFF9] border-l-[3px] border-l-[#10B981] rounded-sm">
                <div className="flex gap-2">
                  <Info className="w-5 h-5 text-[#10B981] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[13px] text-[#065F46]">
                      Payment Structure
                    </p>
                    <p className="text-[11.5px] text-[#047857] mt-0.5 leading-relaxed">
                      Clarify payment terms such as rates, advances, and schedules to ensure transparency with the talent.
                    </p>
                  </div>
                </div>
              </div>

              {/* BASIS & AMOUNT */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label className="text-[13px] font-bold text-[#111827]">Payment Basis</Label>
                  <Select
                    value={formData.paymentBasis}
                    onValueChange={(v) => updateField("paymentBasis", v)}
                  >
                    <SelectTrigger className="h-[44px] bg-[#F9FAFB] border-zinc-200 rounded-xl">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {getOptionsByCategory("payment_basis").map((item) => (
                        <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-[13px] font-bold text-[#111827]">Total Amount <span className="text-red-500">*</span></Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">₹</span>
                    <Input
                      type="number"
                      placeholder="e.g. 5,000 or 1,50,000"
                      value={formData.rateAmount}
                      onChange={(e) => updateField("rateAmount", e.target.value)}
                      className="h-[44px] pl-7 bg-[#F9FAFB] border-zinc-200 rounded-xl"
                    />
                  </div>
                </div>
              </div>

              {/* STRUCTURE SELECTION */}
              <div className="space-y-3">
                <Label className="text-[13px] font-bold text-[#111827]">Payment Structure</Label>
                <div className="grid grid-cols-2 gap-4">
                  {PAYMENT_STRUCTURE.map((item) => {
                    const isActive = formData.paymentStructure === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => updateField("paymentStructure", item.id)}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${
                          isActive
                            ? "border-[#4880FF] bg-white shadow-sm"
                            : "border-zinc-50 bg-[#F9FAFB] hover:border-zinc-200"
                        }`}
                      >
                        <span className={`block font-bold text-sm ${isActive ? "text-[#4880FF]" : "text-[#374151]"}`}>
                          {item.name}
                        </span>
                        <span className={`text-[11px] mt-1 block ${isActive ? "text-[#4880FF]/70" : "text-[#9CA3AF]"}`}>
                          {item.id === "split_payment" ? "Advance + Balance" : "After Completion"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ADVANCE & BALANCE (Conditional) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {formData.paymentStructure === "split_payment" ? (
                  <>
                    <div className="space-y-2">
                      <Label className="text-[13px] font-bold text-[#111827]">Advance Payment?</Label>
                      <Select
                        value={formData.advancePayment}
                        onValueChange={(v) => updateField("advancePayment", v)}
                      >
                        <SelectTrigger className="h-[44px] bg-[#F9FAFB] border-zinc-200 rounded-xl">
                          <SelectValue placeholder="No Advance" />
                        </SelectTrigger>
                        <SelectContent>
                          {getOptionsByCategory("advance_payment").map((item) => (
                            <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {formData.advancePayment === ADVANCE_CUSTOM_ID && (
                        <Input
                          placeholder="Specify advance payment..."
                          value={formData.advance_payment_custom || ""}
                          onChange={(e) => updateField("advance_payment_custom", e.target.value)}
                          className="mt-2 bg-[#F9FAFB] rounded-xl"
                        />
                      )}
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[13px] font-bold text-[#111827]">Balance Payment</Label>
                      <Select
                        value={formData.paymentSchedule}
                        onValueChange={(v) => updateField("paymentSchedule", v)}
                      >
                        <SelectTrigger className="h-[44px] bg-[#F9FAFB] border-zinc-200 rounded-xl">
                          <SelectValue placeholder="When will balance be paid?" />
                        </SelectTrigger>
                        <SelectContent>
                          {getOptionsByCategory("balance_payment").map((item) => (
                            <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {formData.paymentSchedule === BALANCE_CUSTOM_ID && (
                        <Input
                          placeholder="Specify balance terms..."
                          value={formData.payment_schedule_custom || ""}
                          onChange={(e) => updateField("payment_schedule_custom", e.target.value)}
                          className="mt-2 bg-[#F9FAFB] rounded-xl"
                        />
                      )}
                    </div>
                  </>
                ) : (
                  <div className="md:col-span-2 space-y-2">
                    <Label className="text-[13px] font-bold text-[#111827]">When Will Payment Be Made?</Label>
                    <Select
                      value={formData.payment_made_in}
                      onValueChange={(v) => updateField("payment_made_in", v)}
                    >
                      <SelectTrigger className="h-[44px] bg-[#F9FAFB] border-zinc-200 rounded-xl">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        {getOptionsByCategory("payment_made_in").map((item) => (
                          <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {formData.payment_made_in === PAYMENT_MADE_IN_ID && (
                      <Input
                        placeholder="Specify payment terms..."
                        value={formData.payment_made_in_custom || ""}
                        onChange={(e) => updateField("payment_made_in_custom", e.target.value)}
                        className="mt-2 bg-[#F9FAFB] rounded-xl"
                      />
                    )}
                  </div>
                )}
              </div>

              {/* OVERTIME & HOLIDAY */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2">
                  <Label className="text-[13px] font-bold text-[#111827]">Overtime Rate</Label>
                  <Select
                    value={formData.overtimeRate}
                    onValueChange={(v) => updateField("overtimeRate", v)}
                  >
                    <SelectTrigger className="h-[44px] bg-[#F9FAFB] border-zinc-200 rounded-xl">
                      <SelectValue placeholder="Select overtime" />
                    </SelectTrigger>
                    <SelectContent>
                      {getOptionsByCategory("over_time_rate").map((item) => (
                        <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {formData.overtimeRate === OVERTIME_CUSTOM_ID && (
                    <Input
                      placeholder="Specify overtime rate..."
                      value={formData.over_time_rate_custom || ""}
                      onChange={(e) => updateField("over_time_rate_custom", e.target.value)}
                      className="mt-2 bg-[#F9FAFB] rounded-xl"
                    />
                  )}
                </div>
                <div className="space-y-2">
                  <Label className="text-[13px] font-bold text-[#111827]">Holiday / Weekend Rate</Label>
                  <Select
                    value={formData.holidayRate}
                    onValueChange={(v) => updateField("holidayRate", v)}
                  >
                    <SelectTrigger className="h-[44px] bg-[#F9FAFB] border-zinc-200 rounded-xl">
                      <SelectValue placeholder="Select rate" />
                    </SelectTrigger>
                    <SelectContent>
                      {getOptionsByCategory("holiday_rate").map((item) => (
                        <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {formData.holidayRate === HOLIDAY_CUSTOM_ID && (
                    <Input
                      placeholder="Specify holiday rate..."
                      value={formData.holiday_rate_custom || ""}
                      onChange={(e) => updateField("holiday_rate_custom", e.target.value)}
                      className="mt-2 bg-[#F9FAFB] rounded-xl"
                    />
                  )}
                </div>
              </div>

              {/* CONVENIENCE */}
              <div className="space-y-2">
                <Label className="text-[13px] font-bold text-[#111827]">Convenience (Daily Travelling Allowance)</Label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Select
                    value={formData.perDiem}
                    onValueChange={(v) => updateField("perDiem", v)}
                  >
                    <SelectTrigger className="h-[44px] bg-[#F9FAFB] border-zinc-200 rounded-xl">
                      <SelectValue placeholder="Not Provided" />
                    </SelectTrigger>
                    <SelectContent>
                      {getOptionsByCategory("travel_allowances").map((item) => (
                        <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {perDiemOption?.code !== "not_provided" && (
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 text-sm">₹</span>
                      <Input
                        placeholder="Amount (e.g., 500/day)"
                        value={formData.perDiemAmount || ""}
                        onChange={(e) => updateField("perDiemAmount", e.target.value)}
                        className="h-[44px] pl-7 bg-[#F9FAFB] border-zinc-200 rounded-xl"
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* ADDITIONAL COMPENSATION (Cast Only) */}
              {isCast && (
                <div className="space-y-3">
                  <Label className="text-[13px] font-bold text-[#111827]">Additional Compensation</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {customAddOns.map((item) => (
                      <div
                        key={item.id}
                        className="relative flex flex-col p-4 bg-white rounded-xl border border-zinc-100 hover:shadow-sm transition group"
                      >
                        {item.removable && (
                          <button
                            type="button"
                            onClick={() => removeCustomCompensation(item.label)}
                            className="absolute top-2 right-2 text-zinc-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <div className="flex items-start gap-3">
                          <Checkbox
                            id={item.id}
                            checked={formData.custom_additional_compensations?.find((comp: any) => comp.name === item.label)?.is_active || false}
                            onCheckedChange={(checked) => {
                              const updated = formData.custom_additional_compensations?.map((comp: any) =>
                                comp.name === item.label ? { ...comp, is_active: !!checked } : comp
                              ) || [];
                              updateField("custom_additional_compensations", updated);
                            }}
                            className="w-5 h-5 rounded-md border-zinc-300 data-[state=checked]:bg-[#4880FF] mt-0.5"
                          />
                          <div>
                            <label htmlFor={item.id} className="text-[13px] cursor-pointer font-bold text-[#374151]">
                              {item.label}
                            </label>
                            <p className="text-[11px] text-[#9CA3AF] mt-0.5">{item.description}</p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* OTHERS ADDITION */}
                  <div className="p-4 bg-slate-50/50 rounded-xl border border-dashed border-zinc-200">
                    <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider mb-2">Other&apos;s</p>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Other benefit name (e.g., Night Shoot Bonus)"
                        value={customBenefitName}
                        onChange={(e) => setCustomBenefitName(e.target.value)}
                        className="h-[40px] bg-white border-zinc-200 rounded-lg text-sm"
                      />
                      <Input
                        placeholder="Details (optional)"
                        value={customBenefitDetails}
                        onChange={(e) => setCustomBenefitDetails(e.target.value)}
                        className="h-[40px] bg-white border-zinc-200 rounded-lg text-sm"
                      />
                      <Button
                        type="button"
                        onClick={addCustomBenefit}
                        className="h-[40px] px-4 bg-[#4880FF] hover:bg-blue-600 rounded-lg shadow-sm"
                      >
                        <Plus className="w-4 h-4 mr-1" /> Add
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* ADDITIONAL PAYMENT TERMS */}
              <div className="rounded-xl border border-zinc-100 overflow-hidden bg-white shadow-sm">
                <div className="px-5 py-3.5 bg-slate-50/50 border-b border-zinc-100">
                  <h4 className="font-bold text-sm text-[#111827]">Additional Payment Terms</h4>
                  <p className="text-[11px] text-[#6B7280]">Toggle the terms that apply to this project&apos;s payment structure.</p>
                </div>
                <div className="divide-y divide-zinc-100">
                  {PAYMENT_TERMS.map((item) => (
                    <div key={item.id} className="flex items-center justify-between px-5 py-4 hover:bg-zinc-50/50 transition-colors">
                      <div className="pr-4">
                        <label htmlFor={item.id} className="text-[13px] cursor-pointer font-bold text-[#374151]">{item.label}</label>
                        <p className="text-[11px] text-[#9CA3AF] mt-0.5">{item.description}</p>
                      </div>
                      <Switch
                        id={item.id}
                        checked={!!formData[item.id]}
                        onCheckedChange={(checked) => updateField(item.id, checked)}
                        className="data-[state=checked]:bg-[#111827]"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* NOTES */}
              <div className="space-y-2">
                <Label className="text-[13px] font-bold text-[#111827]">Payment Terms Description/Notes (Optional)</Label>
                <Textarea
                  placeholder="Add any additional payment details, terms, or special conditions here..."
                  value={formData.paymentNotes || ""}
                  onChange={(e) => updateField("paymentNotes", e.target.value)}
                  className="min-h-[100px] bg-[#F9FAFB] border-zinc-200 rounded-xl"
                />
                <p className="text-[10px] text-zinc-400">e.g., payment milestones, bank transfer details, special payment conditions, etc.</p>
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* INTERNSHIP DETAILS */}
        {formData.compensationType?.code === "internship" && (
          <AccordionItem
            value="internship"
            className="border border-zinc-200 rounded-2xl bg-white shadow-sm overflow-hidden"
          >
            <AccordionTrigger className="hover:no-underline px-6 py-4 bg-slate-50/50 border-b border-zinc-100">
              <div className="flex flex-1 items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-1.5 bg-rose-100 rounded-lg">
                    <Heart className="w-5 h-5 text-rose-600" />
                  </div>
                  <span className="font-bold text-[#111827] text-lg tracking-tight">
                    Internship Details
                  </span>
                </div>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-5 pt-6 pb-6 space-y-6">
              <div className="p-4 bg-rose-50 border-l-[3px] border-l-rose-500 rounded-sm">
                <div className="flex gap-2">
                  <Heart className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-[13px] text-rose-900">Internship & Learning Program</p>
                    <p className="text-[11.5px] text-rose-700 mt-0.5 leading-relaxed">
                      Clearly define learning outcomes, mentorship, and certification to attract serious candidates.
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-[13px] font-bold text-[#111827]">Internship Category</Label>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { id: "institutional", label: "Institutional", desc: "College / Institute" },
                    { id: "new_comer", label: "New Comer / Fresher", desc: "Convenience Only" }
                  ].map((cat) => {
                    const isActive = formData.employmentClassification === cat.id || (!formData.employmentClassification && cat.id === "institutional");
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => updateField("employmentClassification", cat.id)}
                        className={`p-4 rounded-xl border-2 text-left transition-all ${
                          isActive ? "border-blue-600 bg-blue-50/30" : "border-zinc-100 bg-white hover:border-zinc-200"
                        }`}
                      >
                        <span className={`block font-bold text-sm ${isActive ? "text-blue-700" : "text-[#374151]"}`}>{cat.label}</span>
                        <span className="text-[11px] text-muted-foreground mt-0.5">{cat.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[13px] font-bold text-[#111827]">Internship Duration</Label>
                  <Input
                    placeholder="e.g., 3 months, 6 weeks"
                    value={formData.internshipDuration}
                    onChange={(e) => updateField("internshipDuration", e.target.value)}
                    className="h-[44px] bg-[#F9FAFB] border-zinc-200 rounded-xl"
                  />
                </div>

                {formData.employmentClassification !== "new_comer" ? (
                  <>
                    <div className="space-y-2">
                      <Label className="text-[13px] font-bold text-[#111827]">Learning Objectives</Label>
                      <Textarea
                        placeholder="What will the intern learn and experience..."
                        rows={3}
                        value={formData.learningObjectives}
                        onChange={(e) => updateField("learningObjectives", e.target.value)}
                        className="bg-[#F9FAFB] border-zinc-200 rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[13px] font-bold text-[#111827]">Supervision / Mentorship</Label>
                      <Input
                        placeholder="Who will mentor and supervise the intern"
                        value={formData.supervision}
                        onChange={(e) => updateField("supervision", e.target.value)}
                        className="h-[44px] bg-[#F9FAFB] border-zinc-200 rounded-xl"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <label className="flex items-center gap-3 p-4 bg-[#F9FAFB] border border-zinc-100 rounded-xl hover:bg-white hover:shadow-sm transition cursor-pointer">
                        <Checkbox
                          checked={formData.certificateProvided}
                          onCheckedChange={(c) => updateField("certificateProvided", c)}
                          className="data-[state=checked]:bg-blue-600"
                        />
                        <span className="text-[13px] font-bold text-[#374151]">Certificate Provided</span>
                      </label>
                      <label className="flex items-center gap-3 p-4 bg-[#F9FAFB] border border-zinc-100 rounded-xl hover:bg-white hover:shadow-sm transition cursor-pointer">
                        <Checkbox
                          checked={formData.collegeCredit}
                          onCheckedChange={(c) => updateField("collegeCredit", c)}
                          className="data-[state=checked]:bg-blue-600"
                        />
                        <span className="text-[13px] font-bold text-[#374151]">College Credit Available</span>
                      </label>
                    </div>
                  </>
                ) : (
                  <div className="p-5 bg-amber-50 border border-amber-200 rounded-xl space-y-4">
                    <div className="space-y-2">
                      <Label className="text-amber-900 font-bold flex items-center gap-2">
                        <DollarSign className="w-4 h-4" /> Daily Travelling Allowance (Convenience)
                      </Label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-amber-500 text-sm">₹</span>
                        <Input
                          placeholder="e.g. 200/day"
                          value={formData.perDiemAmount || ""}
                          onChange={(e) => updateField("perDiemAmount", e.target.value)}
                          className="h-[44px] pl-7 border-amber-200 focus-visible:ring-amber-500 bg-white rounded-xl"
                        />
                      </div>
                    </div>
                    <div className="flex gap-3 text-xs text-amber-800 leading-relaxed">
                      <Info className="w-4 h-4 shrink-0 text-amber-600" />
                      <p>For New Comer / Fresher internships, the producer typically provides only convenience. No other compensation or academic credit is involved.</p>
                    </div>
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* ESSENTIAL BENEFITS */}
        <AccordionItem
          value="benefits"
          className="border border-zinc-200 rounded-2xl bg-white shadow-sm overflow-hidden"
        >
          <AccordionTrigger className="hover:no-underline px-6 py-4 bg-slate-50/50 border-b border-zinc-100">
            <div className="flex flex-1 items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-1.5 bg-blue-100 rounded-lg">
                  <Shield className="w-5 h-5 text-[#4880FF]" />
                </div>
                <span className="font-bold text-[#111827] text-lg tracking-tight">
                  Essential Benefits (As per Standard)
                </span>
              </div>
            </div>
          </AccordionTrigger>

          <AccordionContent className="px-5 pt-6 pb-6 space-y-6">
            {/* INFO BANNER */}
            <div className="p-4 bg-[#F0F7FF] border-l-[3px] border-l-[#4880FF] rounded-sm">
              <div className="flex gap-2">
                <Info className="w-5 h-5 text-[#4880FF] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[13px] text-[#1E40AF]">Benefits & Inclusions</p>
                  <p className="text-[11.5px] text-[#3B82F6] mt-0.5 leading-relaxed">
                    Highlight key benefits like food, travel, and accommodation to attract the right talent.
                  </p>
                </div>
              </div>
            </div>

            {/* BENEFITS GRID */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="space-y-2">
                <Label className="text-[13px] font-bold text-[#111827]">Food on Set</Label>
                <Select
                  value={formData.meals}
                  onValueChange={(v) => updateField("meals", v)}
                >
                  <SelectTrigger className="h-[44px] bg-[#F9FAFB] border-zinc-200 rounded-xl">
                    <SelectValue placeholder="Provided (Standard)" />
                  </SelectTrigger>
                  <SelectContent>
                    {getOptionsByCategory("food_on_set").map((item) => (
                      <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-[13px] font-bold text-[#111827]">Transport</Label>
                <Select
                  value={formData.transportation || ""}
                  onValueChange={(v) => updateField("transportation", v)}
                >
                  <SelectTrigger className="h-[44px] bg-[#F9FAFB] border-zinc-200 rounded-xl">
                    <SelectValue placeholder="Pick-up/Drop" />
                  </SelectTrigger>
                  <SelectContent>
                    {getOptionsByCategory("transport").map((item) => (
                      <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-[13px] font-bold text-[#111827]">Accommodation</Label>
                <Select
                  value={formData.accommodation}
                  onValueChange={(v) => updateField("accommodation", v)}
                >
                  <SelectTrigger className="h-[44px] bg-[#F9FAFB] border-zinc-200 rounded-xl">
                    <SelectValue placeholder="Not Provided" />
                  </SelectTrigger>
                  <SelectContent>
                    {getOptionsByCategory("accommodation").map((item) => (
                      <SelectItem key={item.id} value={item.id}>{item.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* CHECKBOXES */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <label className="flex items-center gap-3 p-4 bg-[#F9FAFB] border border-zinc-100 rounded-xl hover:bg-white hover:shadow-sm transition cursor-pointer">
                <Checkbox
                  id="travelExpenses"
                  checked={formData.travelExpenses}
                  onCheckedChange={(c) => updateField("travelExpenses", c)}
                  className="w-5 h-5 rounded-md border-zinc-300 data-[state=checked]:bg-[#4880FF]"
                />
                <span className="text-[13px] font-bold text-[#374151]">Outstation Travel Covered</span>
              </label>
              <label className="flex items-center gap-3 p-4 bg-[#F9FAFB] border border-zinc-100 rounded-xl hover:bg-white hover:shadow-sm transition cursor-pointer">
                <Checkbox
                  id="insuranceProvided"
                  checked={formData.insuranceProvided}
                  onCheckedChange={(c) => updateField("insuranceProvided", c)}
                  className="w-5 h-5 rounded-md border-zinc-300 data-[state=checked]:bg-[#4880FF]"
                />
                <span className="text-[13px] font-bold text-[#374151]">Insurance Provided</span>
              </label>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}

