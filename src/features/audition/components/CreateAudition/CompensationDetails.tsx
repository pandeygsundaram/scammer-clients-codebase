"use client";

// import { Shield } from "lucide-react";
// import { useState, useEffect } from "react";
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
// import { Textarea } from "@/components/ui/textarea";
import { DebouncedTextarea } from "@/components/ui/DebouncedForm";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
// import { Button } from "@/components/ui/button";
// import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { ScrollArea } from "@/components/ui/scroll-area";
// import { Separator } from "@/components/ui/separator";
// import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  // Users,
  // Briefcase,
  // FileText,
  // Video,
  // Calendar,
  // MapPin,
  // Shield,
  Info,
  // Plus,
  // Trash2,
  // Edit,
  // Copy,
  // Send,
  // Save,
  // Film,
  // AlertCircle,
  // CheckCircle2,
  Clock,
  // Camera,
  // Clapperboard,
  // Star,
  // Zap,
} from "lucide-react";
// import { api } from "@/lib/api/client";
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

// const OVERTIME_CUSTOM_ID = "1f9aa541-066c-4501-85e0-8d1f6cff088a";
// const HOLIDAY_CUSTOM_ID = "88ada3ba-6f51-43ff-94db-0a21989ca482";
// const ADVANCE_CUSTOM_ID = "0b63721f-d0ac-421f-9388-4f50964a7bbe";
// const BALANCE_CUSTOM_ID = "49258e54-9ce9-4d6a-975d-4e431717aab8";
// const PAYMENT_MADE_IN_ID = "5e0eacad-76b0-4cea-b455-42c8b30b04dd";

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

// const IdForOthers = [];

const getSelectedId = (value: string, list: any[]) => {
  if (!value) return "";
  const cleanVal = String(value).trim();
  const found = list.find((item: any) =>
    item.id === cleanVal ||
    item.name.toLowerCase() === cleanVal.toLowerCase()
  );
  if (found) return found.id;

  const partialFound = list.find((item: any) =>
    item.name.toLowerCase().includes(cleanVal.toLowerCase()) ||
    cleanVal.toLowerCase().includes(item.name.toLowerCase())
  );
  if (partialFound) return partialFound.id;

  return cleanVal;
};

// const ICON_MAP: Record<string, any> = {
//   heart: Heart,
//   banknote: Banknote,
//   creditcard: CreditCard,
//   award: Award,
//   "dollar-sign": DollarSign,
//   indianrupee: IndianRupee,
// };

export const PAYMENT_STRUCTURE = [
  { id: "split_payment", name: "Split Payment" },
  { id: "full_payment", name: "Full Payment" },
];

// type CustomBenefit = {
//   id: string;
//   name: string;
//   details?: string;
//   checked: boolean;
// };

// const PAYMENT_TERMS = [
//   {
//     id: "rateNegotiable",
//     label: "Rate Negotiable",
//     description: "The offered rate is open to negotiation with the artist.",
//   },
//   {
//     id: "tdsApplicable",
//     label: "TDS Applicable (10%)",
//     description: "10% tax deducted at source will be applied on payment.",
//   },
//   {
//     id: "gstBillRequired",
//     label: "GST Bill Required",
//     description: "Artist must provide a GST invoice for payment processing.",
//   },
// ];

// const AddOns = [
//   {
//     id: "fittingFee",
//     label: "Fitting Fee",
//     description: "For Costume Fittings",
//     removable: false,
//   },
//   {
//     id: "rehearsalPay",
//     label: "Rehearsal/Workshop Pay",
//     description: "Separate from shoot days",
//     removable: false,
//   },
// ];

import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

// Component: Compensation Details

export default function CompensationDetails({ formData, updateField, toggleArrayField, roleFor }: any) {

  const handleAmountChange = (field: string, val: string) => {
    const cleanVal = val.replace(/[^0-9.]/g, '');
    const parts = cleanVal.split('.');
    const sanitized = parts.length > 1 ? parts[0] + '.' + parts.slice(1).join('') : cleanVal;
    updateField(field, sanitized);
  };

  const { data: paymentTypes = [] } = useQuery({
    queryKey: ["payment-type-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/audition-projects/payment-master/", {
        params: { paginate: false, category: "payment_type" }
      });
      return data?.results || data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: foodOnSetList = [] } = useQuery({
    queryKey: ["food-on-set-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/audition-projects/payment-master/", {
        params: { paginate: false, category: "food_on_set" }
      });
      return data?.results || data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: transportList = [] } = useQuery({
    queryKey: ["transport-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/audition-projects/payment-master/", {
        params: { paginate: false, category: "transport" }
      });
      return data?.results || data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: accommodationList = [] } = useQuery({
    queryKey: ["accommodation-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/audition-projects/payment-master/", {
        params: { paginate: false, category: "accommodation" }
      });
      return data?.results || data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: ratePerList = [] } = useQuery({
    queryKey: ["rate-per-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/audition-projects/payment-master/", {
        params: { paginate: false, category: "payment_basis" }
      });
      return data?.results || data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: advancePaymentList = [] } = useQuery({
    queryKey: ["advance-payment-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/audition-projects/payment-master/", {
        params: { paginate: false, category: "advance_payment" }
      });
      return data?.results || data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: balancePaymentList = [] } = useQuery({
    queryKey: ["balance-payment-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/audition-projects/payment-master/", {
        params: { paginate: false, category: "balance_payment" }
      });
      return data?.results || data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: fullPaymentScheduleList = [] } = useQuery({
    queryKey: ["full-payment-schedule-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/audition-projects/payment-master/", {
        params: { paginate: false, category: "full_payment_schedule" }
      });
      return data?.results || data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: overtimeRateList = [] } = useQuery({
    queryKey: ["overtime-rate-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/audition-projects/payment-master/", {
        params: { paginate: false, category: "over_time_rate" }
      });
      return data?.results || data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: holidayRateList = [] } = useQuery({
    queryKey: ["holiday-rate-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/audition-projects/payment-master/", {
        params: { paginate: false, category: "holiday_rate" }
      });
      return data?.results || data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: travelAllowancesList = [] } = useQuery({
    queryKey: ["travel-allowances-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/audition-projects/payment-master/", {
        params: { paginate: false, category: "travel_allowances" }
      });
      return data?.results || data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const { data: paymentMadeInList = [] } = useQuery({
    queryKey: ["payment-made-in-list"],
    queryFn: async () => {
      const { data } = await apiClient.get("/audition-projects/payment-master/", {
        params: { paginate: false, category: "payment_made_in" }
      });
      return data?.results || data || [];
    },
    staleTime: 15 * 60 * 1000,
  });

  const paidItem = paymentTypes.find((p: any) => p.name.toLowerCase().includes('paid'));
  const nonMonetaryItem = paymentTypes.find((p: any) => p.name.toLowerCase().includes('non'));
  const internshipItem = paymentTypes.find((p: any) => p.name.toLowerCase().includes('intern'));

  const paidId = paidItem?.id || 'Paid';
  const nonMonetaryId = nonMonetaryItem?.id || 'Non-Monetary';
  const internshipId = internshipItem?.id || 'Internship';

  const defaultMealsItem = foodOnSetList.find((f: any) => f.name.toLowerCase().includes('provided'));
  const defaultMealsId = defaultMealsItem?.id || '';

  const defaultTransportItem = transportList.find((t: any) => t.name.toLowerCase().includes('provided') || t.name.toLowerCase().includes('pick-up'));
  const defaultTransportId = defaultTransportItem?.id || '';

  const defaultAccommodationItem = accommodationList.find((a: any) => a.name.toLowerCase().includes('not'));
  const defaultAccommodationId = defaultAccommodationItem?.id || '';

  const defaultRatePerItem = ratePerList.find((r: any) => r.name.toLowerCase().includes('day'));
  const defaultRatePerId = defaultRatePerItem?.id || '';

  const defaultAdvanceItem = advancePaymentList.find((a: any) => a.name.toLowerCase().includes('no'));
  const defaultAdvanceId = defaultAdvanceItem?.id || '';

  const defaultBalanceItem = balancePaymentList.find((b: any) => b.name.toLowerCase().includes('shooting') || b.name.toLowerCase().includes('completion'));
  const defaultBalanceId = defaultBalanceItem?.id || '';

  const selectedTravelAllowance = travelAllowancesList.find(
    (item: any) => item.id === formData.perDiem || item.name === formData.perDiem
  );
  const showPerDiemAmount = selectedTravelAllowance
    ? !selectedTravelAllowance.name.toLowerCase().includes("not provided") &&
    !selectedTravelAllowance.name.toLowerCase().includes("not applicable") &&
    !selectedTravelAllowance.name.toLowerCase().includes("no ") &&
    selectedTravelAllowance.name.toLowerCase() !== "no"
    : (formData.perDiem === "Provided" || formData.perDiem === "Reimbursed");

  // Normalize compensationType for case-insensitive comparison
  const compType = (formData.compensationType || "").toLowerCase();
  const isPaid = compType === 'paid' || compType === paidId.toLowerCase();
  const isNonMonetary = compType === 'copy/credit/meals' || compType === 'non-monetary' || compType === nonMonetaryId.toLowerCase();
  const isInternship = compType === 'internship/unpaid' || compType === 'internship' || compType === internshipId.toLowerCase();

  console.log("CompensationDetails formData:", formData.compensationType, "Normalized:", compType);

  return (
    <div className="space-y-6">
      <div className="p-4 bg-emerald-50 border-l-4 border-l-emerald-600 rounded">
        <div className="flex gap-2">
          <DollarSign className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">Compensation & Benefits</p>
            <p className="text-xs text-muted-foreground mt-1">
              Payment terms, advance, and benefits (Indian film industry standard)
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 border border-slate-200 bg-slate-50/50 rounded-lg">
        <div className="mb-3">
          <Label className="font-semibold text-sm">
            Compensation Model <span className="text-red-500">*</span>
          </Label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={() => updateField('compensationType', paidId)}
            className={`p-3 rounded-lg border text-left transition-all ${isPaid
                ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600 shadow-sm'
                : 'border-slate-200 bg-white hover:border-emerald-300'
              }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className={`w-4 h-4 ${isPaid ? 'text-emerald-600' : 'text-slate-400'}`} />
              <span className={`font-semibold text-sm ${isPaid ? 'text-emerald-700' : 'text-slate-700'}`}>
                Paid
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-tight">
              Monetary payment with advance & tax options
            </p>
          </button>

          <button
            onClick={() => updateField('compensationType', nonMonetaryId)}
            className={`p-3 rounded-lg border text-left transition-all ${isNonMonetary
                ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600 shadow-sm'
                : 'border-slate-200 bg-white hover:border-blue-300'
              }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Award className={`w-4 h-4 ${isNonMonetary ? 'text-blue-600' : 'text-slate-400'}`} />
              <span className={`font-semibold text-sm ${isNonMonetary ? 'text-blue-700' : 'text-slate-700'}`}>
                Non-Monetary
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-tight">
              Credits, meals, or travel coverage only
            </p>
          </button>

          <button
            onClick={() => updateField('compensationType', internshipId)}
            className={`p-3 rounded-lg border text-left transition-all ${isInternship
                ? 'border-rose-600 bg-rose-50 ring-1 ring-rose-600 shadow-sm'
                : 'border-slate-200 bg-white hover:border-rose-300'
              }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <Heart className={`w-4 h-4 ${isInternship ? 'text-rose-600' : 'text-slate-400'}`} />
              <span className={`font-semibold text-sm ${isInternship ? 'text-rose-700' : 'text-slate-700'}`}>
                Internship
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground leading-tight">
              Learning opportunity for students or newcomers
            </p>
          </button>
        </div>
      </div>

      <Accordion type="multiple" defaultValue={['payment-structure', 'benefits']} className="space-y-4">
        {isPaid && (
          <AccordionItem value="payment-structure" className="border border-slate-200 rounded-lg bg-white shadow-sm">
            <AccordionTrigger className="px-5 py-4 hover:no-underline">
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-emerald-600" />
                <span className="font-semibold text-slate-800 text-[20px]">Payment Structure</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5">
              <div className="space-y-5 pt-2">

                <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 mb-4 rounded-r-md">
                  <div className="flex items-start">
                    <Info className="w-5 h-5 text-emerald-600 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-emerald-900 text-sm">Payment Structure</h4>
                      <p className="text-emerald-700 text-sm mt-1 leading-relaxed">
                        Clarify payment terms such as rates, advances, and schedules to ensure transparency with the talent.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div>
                    <Label htmlFor="ratePer" className="font-semibold text-sm mb-1.5 block">Payment Basis</Label>
                    <Select value={getSelectedId(formData.ratePer, ratePerList)} onValueChange={(v) => updateField('ratePer', v)}>
                      <SelectTrigger id="ratePer" className="bg-slate-50">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        {ratePerList.map((item: any) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="rateAmount" className="font-semibold text-sm mb-1.5 block">Total Amount</Label>
                    <Input
                      id="rateAmount"
                      placeholder="e.g., ₹5,000 or ₹1,50,000"
                      value={formData.rateAmount}
                      onChange={(e) => handleAmountChange('rateAmount', e.target.value)}
                      className="bg-slate-50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div className="md:col-span-2">
                    <Label className="font-semibold text-sm mb-1.5 block">Payment Structure</Label>
                    <div className="grid grid-cols-2 gap-4 mt-1">
                      <button
                        type="button"
                        onClick={() => updateField('paymentStructure', 'split')}
                        className={`px-3 py-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${(!formData.paymentStructure || formData.paymentStructure === 'split')
                            ? 'border-[#4880FF] bg-white shadow-sm'
                            : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                          }`}
                      >
                        <span className={`block font-semibold ${(!formData.paymentStructure || formData.paymentStructure === 'split')
                            ? 'text-[#4880FF]' : 'text-slate-700'
                          }`}>Split Payment</span>
                        <span className="text-xs text-slate-400 mt-0.5 block">Advance + Balance</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => updateField('paymentStructure', 'full_after')}
                        className={`px-3 py-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${formData.paymentStructure === 'full_after'
                            ? 'border-[#4880FF] bg-white shadow-sm'
                            : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                          }`}
                      >
                        <span className={`block font-semibold ${formData.paymentStructure === 'full_after'
                            ? 'text-[#4880FF]' : 'text-slate-700'
                          }`}>Full Payment</span>
                        <span className="text-xs text-slate-400 mt-0.5 block">After Completion</span>
                      </button>
                    </div>
                  </div>

                  {formData.paymentStructure === 'full_after' ? (
                    <div className="md:col-span-2">
                      <Label htmlFor="fullPaymentSchedule" className="font-semibold text-sm mb-1.5 block">When Will Payment Be Made?</Label>
                      <Select value={getSelectedId(formData.fullPaymentSchedule || '', fullPaymentScheduleList)} onValueChange={(v) => { updateField('fullPaymentSchedule', v); if (v !== 'Other') updateField('fullPaymentScheduleOther', ''); }}>
                        <SelectTrigger id="fullPaymentSchedule" className="bg-slate-50">
                          <SelectValue placeholder="Select payment timeline" />
                        </SelectTrigger>
                        <SelectContent>
                          {fullPaymentScheduleList.map((item: any) => (
                            <SelectItem key={item.id} value={item.id}>
                              {item.name}
                            </SelectItem>
                          ))}
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      {formData.fullPaymentSchedule === 'Other' && (
                        <div className="mt-2">
                          <Input
                            id="fullPaymentScheduleOther"
                            placeholder="Please specify payment terms..."
                            value={formData.fullPaymentScheduleOther || ''}
                            onChange={(e) => updateField('fullPaymentScheduleOther', e.target.value)}
                            className="bg-slate-50"
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      <div>
                        <Label className="font-semibold text-sm mb-1.5 block">Advance Payment?</Label>
                        <Select value={getSelectedId(formData.advancePayment || defaultAdvanceId, advancePaymentList)} onValueChange={(v) => updateField('advancePayment', v)}>
                          <SelectTrigger className="bg-slate-50">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            {advancePaymentList.map((item: any) => (
                              <SelectItem key={item.id} value={item.id}>
                                {item.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="paymentSchedule" className="font-semibold text-sm mb-1.5 block">Balance Payment</Label>
                        <Select value={getSelectedId(formData.paymentSchedule || defaultBalanceId, balancePaymentList)} onValueChange={(v) => { updateField('paymentSchedule', v); if (v !== 'Other') updateField('paymentScheduleOther', ''); }}>
                          <SelectTrigger id="paymentSchedule" className="bg-slate-50">
                            <SelectValue placeholder="When will balance be paid?" />
                          </SelectTrigger>
                          <SelectContent>
                            {balancePaymentList.map((item: any) => (
                              <SelectItem key={item.id} value={item.id}>
                                {item.name}
                              </SelectItem>
                            ))}
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        {formData.paymentSchedule === 'Other' && (
                          <div className="mt-2">
                            <Input
                              id="paymentScheduleOther"
                              placeholder="Please specify balance payment terms..."
                              value={formData.paymentScheduleOther || ''}
                              onChange={(e) => updateField('paymentScheduleOther', e.target.value)}
                              className="bg-slate-50"
                            />
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </div>

                <div className="mb-5">
                  <Label htmlFor="payment_made_in" className="font-semibold text-sm mb-1.5 block">Final Payment Made In</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Select
                      value={getSelectedId(formData.payment_made_in, paymentMadeInList)}
                      onValueChange={(v) => {
                        updateField('payment_made_in', v);
                        if (v !== 'Other') updateField('payment_made_in_custom', '');
                      }}
                    >
                      <SelectTrigger id="payment_made_in" className="bg-slate-50">
                        <SelectValue placeholder="Select payment method" />
                      </SelectTrigger>
                      <SelectContent>
                        {paymentMadeInList.map((item: any) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    {formData.payment_made_in === 'Other' && (
                      <Input
                        id="payment_made_in_custom"
                        placeholder="Specify payment method..."
                        value={formData.payment_made_in_custom || ''}
                        onChange={(e) => updateField('payment_made_in_custom', e.target.value)}
                        className="bg-slate-50"
                      />
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div>
                    <Label htmlFor="overtimeRate" className="font-semibold text-sm mb-1.5 block">Overtime Rate</Label>
                    <Select value={getSelectedId(formData.overtimeRate, overtimeRateList)} onValueChange={(v) => { updateField('overtimeRate', v); if (v !== 'Other') updateField('overtimeRateOther', ''); }}>
                      <SelectTrigger id="overtimeRate" className="bg-slate-50">
                        <SelectValue placeholder="Select overtime" />
                      </SelectTrigger>
                      <SelectContent>
                        {overtimeRateList.map((item: any) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                    {formData.overtimeRate === 'Other' && (
                      <div className="mt-2">
                        <Input
                          id="overtimeRateOther"
                          placeholder="Please specify overtime rate..."
                          value={formData.overtimeRateOther || ''}
                          onChange={(e) => updateField('overtimeRateOther', e.target.value)}
                          className="bg-slate-50"
                        />
                      </div>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="holidayRate" className="font-semibold text-sm mb-1.5 block">Holiday/Weekend Rate</Label>
                    <Select value={getSelectedId(formData.holidayRate, holidayRateList)} onValueChange={(v) => updateField('holidayRate', v)}>
                      <SelectTrigger id="holidayRate" className="bg-slate-50">
                        <SelectValue placeholder="Select rate" />
                      </SelectTrigger>
                      <SelectContent>
                        {holidayRateList.map((item: any) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="mb-5">
                  <Label htmlFor="perDiem" className="font-semibold text-sm mb-1.5 block">Convenience (Daily Travelling Allowance)</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Select value={getSelectedId(formData.perDiem || 'Not Provided', travelAllowancesList)} onValueChange={(v) => updateField('perDiem', v)}>
                      <SelectTrigger id="perDiem" className="bg-slate-50">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        {travelAllowancesList.map((item: any) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    {showPerDiemAmount && (
                      <Input
                        placeholder="Amount (e.g., 500)"
                        value={formData.perDiemAmount || ''}
                        onChange={(e) => handleAmountChange('perDiemAmount', e.target.value)}
                        className="bg-slate-50"
                      />
                    )}
                  </div>
                </div>

                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg mb-5">
                  <Label className="font-semibold text-sm mb-3 block">Additional Compensation</Label>
                  <div className="space-y-3">
                    {/* Saved custom benefits as tags - shown above checkboxes */}
                    {(formData.customBenefits || []).length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {(formData.customBenefits || []).map((benefit:any) => (
                          <span
                            key={benefit.id}
                            className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 text-sm bg-blue-50 text-blue-700 border border-blue-200 rounded-full"
                          >
                            <span>{benefit.name}{benefit.details ? ` — ${benefit.details}` : ''}</span>
                            <button
                              type="button"
                              onClick={() => {
                                const updated = (formData.customBenefits || []).filter((b:any) => b.id !== benefit.id);
                                updateField('customBenefits', updated);
                              }}
                              className="p-0.5 rounded-full hover:bg-blue-200/60 text-blue-400 hover:text-red-500 transition-colors"
                              title="Remove"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 12 12" /></svg>
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center space-x-2 p-2 bg-white rounded border border-slate-200">
                        <Checkbox
                          id="fittingFee"
                          checked={formData.fittingFee}
                          onCheckedChange={(checked) => updateField('fittingFee', checked)}
                        />
                        <label htmlFor="fittingFee" className="cursor-pointer">
                          <span className="text-sm font-medium text-slate-700">Fitting Fee</span>
                          <span className="block text-slate-400" style={{ fontSize: '12px' }}>For Costume Fittings</span>
                        </label>
                      </div>

                      <div className="flex items-center space-x-2 p-2 bg-white rounded border border-slate-200">
                        <Checkbox
                          id="rehearsalPay"
                          checked={formData.rehearsalPay}
                          onCheckedChange={(checked) => updateField('rehearsalPay', checked)}
                        />
                        <label htmlFor="rehearsalPay" className="cursor-pointer">
                          <span className="text-sm font-medium text-slate-700">Rehearsal/Workshop Pay</span>
                          <span className="block text-slate-400" style={{ fontSize: '12px' }}>Separate from shoot days</span>
                        </label>
                      </div>
                    </div>

                    {/* Other's sub-heading and inline add form */}
                    <div className="pt-1">
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 block">Others</label>
                      <div className="flex items-end gap-2">
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2">
                          <input
                            type="text"
                            id="customBenefitNameInput"
                            placeholder="Other benefit name (e.g., Night Shoot Premium)"
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all placeholder:text-slate-400"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                const nameInput = document.getElementById('customBenefitNameInput') as HTMLInputElement;
                                const detailsInput = document.getElementById('customBenefitDetailsInput') as HTMLInputElement;
                                const name = nameInput?.value?.trim();
                                if (!name) return;
                                const details = detailsInput?.value?.trim() || '';
                                const current = formData.customBenefits || [];
                                updateField('customBenefits', [...current, { id: Date.now().toString(), name, details }]);
                                nameInput.value = '';
                                detailsInput.value = '';
                                nameInput.focus();
                              }
                            }}
                          />
                          <input
                            type="text"
                            id="customBenefitDetailsInput"
                            placeholder="Details (optional)"
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all placeholder:text-slate-400"
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                const nameInput = document.getElementById('customBenefitNameInput') as HTMLInputElement;
                                const detailsInput = document.getElementById('customBenefitDetailsInput') as HTMLInputElement;
                                const name = nameInput?.value?.trim();
                                if (!name) return;
                                const details = detailsInput?.value?.trim() || '';
                                const current = formData.customBenefits || [];
                                updateField('customBenefits', [...current, { id: Date.now().toString(), name, details }]);
                                nameInput.value = '';
                                detailsInput.value = '';
                                nameInput.focus();
                              }
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const nameInput = document.getElementById('customBenefitNameInput') as HTMLInputElement;
                            const detailsInput = document.getElementById('customBenefitDetailsInput') as HTMLInputElement;
                            const name = nameInput?.value?.trim();
                            if (!name) return;
                            const details = detailsInput?.value?.trim() || '';
                            const current = formData.customBenefits || [];
                            updateField('customBenefits', [...current, { id: Date.now().toString(), name, details }]);
                            nameInput.value = '';
                            detailsInput.value = '';
                            nameInput.focus();
                          }}
                          className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#4880FF] hover:bg-[#3a6ce8] rounded-lg transition-colors shadow-sm"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5v14" /><path d="M5 12h14" /></svg>
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-200 overflow-hidden mb-5">
                  <div className="px-4 py-3 bg-gradient-to-r from-slate-100 to-slate-50 border-b border-slate-200">
                    <h4 className="font-semibold text-sm text-slate-800">Additional Payment Terms</h4>
                    <p className="text-xs text-slate-500 mt-0.5">Toggle the terms that apply to this project&apos;s payment structure.</p>
                  </div>
                  <div className="divide-y divide-slate-100">
                    <div className="flex items-center justify-between px-4 py-3.5 hover:bg-slate-50/60 transition-colors">
                      <div className="flex-1 pr-4">
                        <label htmlFor="rateNegotiable" className="text-sm cursor-pointer font-medium text-slate-700">
                          Rate Negotiable
                        </label>
                        <p className="text-xs text-slate-400 mt-0.5">The offered rate is open to negotiation with the artist.</p>
                      </div>
                      <Switch
                        id="rateNegotiable"
                        checked={!!formData.rateNegotiable}
                        onCheckedChange={(checked) => updateField('rateNegotiable', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between px-4 py-3.5 hover:bg-slate-50/60 transition-colors">
                      <div className="flex-1 pr-4">
                        <label htmlFor="tdsApplicable" className="text-sm cursor-pointer font-medium text-slate-700">
                          TDS Applicable (10%)
                        </label>
                        <p className="text-xs text-slate-400 mt-0.5">10% Tax Deducted at Source will be applied on payment.</p>
                      </div>
                      <Switch
                        id="tdsApplicable"
                        checked={!!formData.tdsApplicable}
                        onCheckedChange={(checked) => updateField('tdsApplicable', checked)}
                      />
                    </div>

                    <div className="flex items-center justify-between px-4 py-3.5 hover:bg-slate-50/60 transition-colors">
                      <div className="flex-1 pr-4">
                        <label htmlFor="gstBillRequired" className="text-sm cursor-pointer font-medium text-slate-700">
                          GST Bill Required
                        </label>
                        <p className="text-xs text-slate-400 mt-0.5">Artist must provide a GST invoice for payment processing.</p>
                      </div>
                      <Switch
                        id="gstBillRequired"
                        checked={!!formData.gstBillRequired}
                        onCheckedChange={(checked) => updateField('gstBillRequired', checked)}
                      />
                    </div>
                  </div>
                </div>

                <div className="mb-5">
                  <Label htmlFor="paymentNotes" className="font-semibold text-sm mb-1.5 block">Payment Terms Description/Notes (Optional)</Label>
                  <DebouncedTextarea
                    id="paymentNotes"
                    placeholder="Add any additional payment details, terms, or special conditions here..."
                    value={formData.paymentNotes || ''}
                    onChange={(val) => updateField('paymentNotes', val)}
                    className="min-h-[80px] bg-slate-50"
                  />
                  <p className="text-xs text-muted-foreground mt-1.5">
                    E.g., payment milestones, bank transfer details, special payment conditions, etc.
                  </p>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        )}


        {/* Internship Section */}
        {isInternship && (
          <AccordionItem value="internship" className="border border-slate-200 rounded-lg bg-white shadow-sm">
            <AccordionTrigger className="px-5 py-4 hover:no-underline">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-rose-500" />
                <span className="font-semibold text-slate-800 text-[20px]">Internship / Learning Opportunity Details</span>
              </div>
            </AccordionTrigger>
            <AccordionContent className="px-5 pb-5">
              <div className="space-y-5 pt-2">

                <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 mb-4 rounded-r-md">
                  <div className="flex items-start">
                    <Info className="w-5 h-5 text-emerald-600 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-emerald-900 text-sm">Internship Program Details</h4>
                      <p className="text-emerald-700 text-sm mt-1 leading-relaxed">
                        Define the learning scope, duration, and type of internship to set clear expectations for candidates.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Internship Category Selection */}
                <div className="mb-6">
                  <Label className="text-sm font-semibold text-slate-700 mb-2 block">Internship Category</Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <button
                      onClick={() => updateField('employmentClassification', 'Institutional')}
                      className={`p-4 rounded-xl border-2 transition-all text-left ${formData.employmentClassification === 'Institutional' || !formData.employmentClassification
                          ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                    >
                      <div className={`font-semibold text-base ${formData.employmentClassification === 'Institutional' || !formData.employmentClassification ? 'text-blue-700' : 'text-slate-700'}`}>
                        Institutional
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">College / Institute</div>
                    </button>

                    <button
                      onClick={() => updateField('employmentClassification', 'Fresher')}
                      className={`p-4 rounded-xl border-2 transition-all text-left ${formData.employmentClassification === 'Fresher'
                          ? 'border-blue-600 bg-blue-50/50 ring-1 ring-blue-600'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                    >
                      <div className={`font-semibold text-base ${formData.employmentClassification === 'Fresher' ? 'text-blue-700' : 'text-slate-700'}`}>
                        New Comer / Fresher
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">Convenience Only</div>
                    </button>
                  </div>
                </div>

                <div className="space-y-5">
                  {/* Duration - Always Visible */}
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <Label htmlFor="internshipDuration" className="text-sm font-semibold text-slate-700">Internship Duration</Label>
                    <Input
                      id="internshipDuration"
                      placeholder="e.g., 3 months, 6 weeks"
                      value={formData.internshipDuration}
                      onChange={(e) => updateField('internshipDuration', e.target.value)}
                      className="mt-2 border-slate-200 bg-white"
                    />
                  </div>

                  {/* Institutional Content */}
                  {(formData.employmentClassification === 'Institutional' || !formData.employmentClassification) && (
                    <>
                      <div>
                        <Label htmlFor="learningObjectives" className="text-sm font-semibold text-slate-700">Learning Objectives</Label>
                        <DebouncedTextarea
                          id="learningObjectives"
                          placeholder="What will the intern learn and experience..."
                          rows={3}
                          value={formData.learningObjectives}
                          onChange={(val) => updateField('learningObjectives', val)}
                          className="mt-2 bg-slate-50 border-slate-200"
                        />
                      </div>

                      <div>
                        <Label htmlFor="supervision" className="text-sm font-semibold text-slate-700">Supervision / Mentorship</Label>
                        <Input
                          id="supervision"
                          placeholder="Who will mentor and supervise the intern"
                          value={formData.supervision}
                          onChange={(e) => updateField('supervision', e.target.value)}
                          className="mt-2 bg-slate-50 border-slate-200"
                        />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        <div className="flex items-center space-x-3 p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                          <Checkbox
                            id="certificateProvided"
                            checked={formData.certificateProvided}
                            onCheckedChange={(checked) => updateField('certificateProvided', checked)}
                            className="data-[state=checked]:bg-blue-600"
                          />
                          <label htmlFor="certificateProvided" className="text-sm font-medium text-slate-700 cursor-pointer select-none">
                            Certificate Provided
                          </label>
                        </div>

                        <div className="flex items-center space-x-3 p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                          <Checkbox
                            id="collegeCredit"
                            checked={formData.collegeCredit}
                            onCheckedChange={(checked) => updateField('collegeCredit', checked)}
                            className="data-[state=checked]:bg-blue-600"
                          />
                          <label htmlFor="collegeCredit" className="text-sm font-medium text-slate-700 cursor-pointer select-none">
                            College Credit Available
                          </label>
                        </div>
                      </div>
                    </>
                  )}

                  {/* Fresher Content */}
                  {formData.employmentClassification === 'Fresher' && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
                      <div className="mb-4">
                        <Label htmlFor="perDiemAmount" className="text-amber-900 font-semibold flex items-center gap-2 mb-2">
                          <DollarSign className="w-4 h-4" />
                          Daily Travelling Allowance (Convenience)
                        </Label>
                        <Input
                          id="perDiemAmount"
                          placeholder="e.g. 200"
                          value={formData.perDiemAmount}
                          onChange={(e) => handleAmountChange('perDiemAmount', e.target.value)}
                          className="border-amber-200 focus-visible:ring-amber-500 bg-white"
                        />
                      </div>

                      <div className="flex gap-3 text-sm text-amber-900 bg-amber-100/60 p-4 rounded-lg border border-amber-100">
                        <Info className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-700" />
                        <p className="leading-relaxed">
                          For New Comer / Fresher internships, the producer provides <span className="font-bold text-amber-950">only convenience (travel allowance)</span>. No other compensation or academic credit is typically involved.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        <AccordionItem value="benefits" className="border border-slate-200 rounded-lg bg-white shadow-sm">
          <AccordionTrigger className="px-5 py-4 hover:no-underline">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-blue-600" />
              <span className="font-semibold text-slate-800 text-[20px]">Essential Benefits (As per Standard)</span>
            </div>
          </AccordionTrigger>
          <AccordionContent className="px-5 pb-5">
            <div className="space-y-5 pt-2">

              <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 mb-4 rounded-r-md">
                <div className="flex items-start">
                  <Info className="w-5 h-5 text-emerald-600 mt-0.5 mr-3 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-emerald-900 text-sm">Benefits & Inclusions</h4>
                    <p className="text-emerald-700 text-sm mt-1 leading-relaxed">
                      Highlight key benefits like food, travel, and accommodation to attract the right talent.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-5">
                <div>
                  <Label htmlFor="meals" className="font-semibold text-sm mb-1.5 block">Food on Set</Label>
                  <Select value={formData.meals || defaultMealsId} onValueChange={(v) => updateField('meals', v)}>
                    <SelectTrigger id="meals" className="bg-slate-50">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {foodOnSetList.map((item: any) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="transportation" className="font-semibold text-sm mb-1.5 block">Transport</Label>
                  <Select value={formData.transportation || defaultTransportId} onValueChange={(v) => updateField('transportation', v)}>
                    <SelectTrigger id="transportation" className="bg-slate-50">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {transportList.map((item: any) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="accommodation" className="font-semibold text-sm mb-1.5 block">Accommodation</Label>
                  <Select value={formData.accommodation || defaultAccommodationId} onValueChange={(v) => updateField('accommodation', v)}>
                    <SelectTrigger id="accommodation" className="bg-slate-50">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent>
                      {accommodationList.map((item: any) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-2 p-3 border rounded bg-slate-50">
                  <Checkbox
                    id="travelExpenses"
                    checked={formData.travelExpenses}
                    onCheckedChange={(checked) => updateField('travelExpenses', checked)}
                  />
                  <label htmlFor="travelExpenses" className="text-sm cursor-pointer font-medium">
                    Outstation Travel Covered
                  </label>
                </div>

                <div className="flex items-center space-x-2 p-3 border rounded bg-slate-50">
                  <Checkbox
                    id="insuranceProvided"
                    checked={formData.insuranceProvided}
                    onCheckedChange={(checked) => updateField('insuranceProvided', checked)}
                  />
                  <label htmlFor="insuranceProvided" className="text-sm cursor-pointer font-medium">
                    Insurance Provided
                  </label>
                </div>
              </div>
            </div>
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </div>
  );
}
