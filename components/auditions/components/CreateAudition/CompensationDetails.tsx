"use client";

// import { Shield } from "lucide-react";
import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Checkbox } from "../ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { ScrollArea } from "../ui/scroll-area";
import { Separator } from "../ui/separator";
import { Alert, AlertDescription } from "../ui/alert";
import {
  Users,
  Briefcase,
  FileText,
  Video,
  Calendar,
  MapPin,
  DollarSign,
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
  Award,
  Heart,
  Zap,
} from "lucide-react";
import { api } from "@/shared/lib/api/client";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";

// Component: Compensation Details
export default function CompensationDetails({
  formData,
  updateField,
  toggleArrayField,
  roleFor,
  paymentTypes,
  setPaymentTypes,
}: any) {
  const isCast = roleFor === "Cast";
  const isCrew = roleFor === "Crew";
  const [paymentMaster, setPaymentMaster] = useState<any[]>([]);
  const [paymentOptions, setPaymentOptions] = useState<
    Partial<Record<PaymentCategory, any[]>>
  >({});

  const CATEGORY_CHOICES = {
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
    rate_per: "Rate Per",
    payment_schedule: "Payment Schedule",
    additional_compensation: "Additional Compensation",
    daily_allowances: "Daily Allowances",
  } as const;
  type PaymentCategory = keyof typeof CATEGORY_CHOICES;

  useEffect(() => {
    const fetchAllPaymentCategories = async () => {
      try {
        const entries = await Promise.all(
          (Object.keys(CATEGORY_CHOICES) as PaymentCategory[]).map(
            async (category) => {
              const res: any = await api.get(
                `/audition-projects/payment-master/?category=${category}`,
              );
              return [category, res.results || []] as const;
            },
          ),
        );

        setPaymentOptions(Object.fromEntries(entries));
      } catch (err) {
        console.error("Failed to load payment master categories", err);
      }
    };

    fetchAllPaymentCategories();
  }, []);

  useEffect(() => {
    if (paymentTypes.length) return;
    const fetchPaymentTypes = async () => {
      try {
        const res: any = await api.get(
          "/audition-projects/payment-master/?category=payment_type",
        );

        setPaymentTypes(res.results || []);
      } catch (err) {
        console.error("Failed to load payment types", err);
      }
    };

    fetchPaymentTypes();
  }, []);

  const getOptionsByCategory = (category: PaymentCategory) =>
    paymentOptions[category] || [];

  const paymentBasisOption = getOptionsByCategory("payment_basis").find(
    (item) => item.id === formData.paymentBasis,
  );

  const perDiemOption = getOptionsByCategory("travel_allowances").find(
    (item) => {
      return item.id === formData.perDiem;
    },
  );

  return (
    <div className="space-y-6">
      <div className="p-4 bg-emerald-50 border-l-4 border-l-emerald-600 rounded">
        <div className="flex gap-2">
          <DollarSign className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">Compensation & Benefits</p>
            <p className="text-xs text-muted-foreground mt-1">
              {isCrew
                ? "Payment terms, advance, and benefits (Indian film industry standard)"
                : "Payment structure, benefits, and additional perks"}
            </p>
          </div>
        </div>
      </div>

      <div className="p-4 border-2 border-blue-100/20 bg-blue-50/20 rounded-lg">
        <Label className="font-semibold mb-3 block">
          {isCrew ? "Payment Type" : "Compensation Type"}{" "}
          <span className="text-red-500">*</span>
        </Label>

        {/* SINGLE GRID ONLY */}
        <div
          className={`grid w-full ${
            isCrew ? "grid-cols-3" : "grid-cols-3"
          } gap-3`}
        >
          {paymentTypes?.map((type: any) => {
            return (
              <button
                key={type.id}
                onClick={() => updateField("compensationType", type)}
                className={`w-full p-3 rounded-md border text-left transition-all ${
                  formData.compensationType?.id === type.id
                    ? "border-emerald-600 bg-emerald-50 ring-1 ring-emerald-600 shadow-sm"
                    : "border-slate-200 bg-white hover:border-emerald-300"
                }`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <DollarSign
                    className={`w-4 h-4 ${
                      formData.compensationType?.id === type.id
                        ? "text-emerald-600"
                        : "text-slate-400"
                    }`}
                  />
                  <span
                    className={`font-semibold text-sm ${
                      formData.compensationType?.id === type.id
                        ? "text-emerald-700"
                        : "text-slate-700"
                    }`}
                  >
                    {type.name}
                  </span>
                </div>

                {/* <p className="text-[11px] text-muted-foreground leading-tight">
                  {type.description}
                </p> */}
              </button>
            );
          })}
        </div>
      </div>

      <Accordion
        type="single"
        defaultValue="payment"
        collapsible
        className="space-y-4"
      >
        {formData.compensationType?.code === "paid" && (
          <AccordionItem
            value="payment"
            className="border border-slate-200 rounded-lg bg-white shadow-sm"
          >
            <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
              <div className="flex flex-1 items-center justify-between mr-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                  <span className="font-semibold text-slate-800 text-[20px]">
                    Payment Structure
                  </span>
                </div>
              </div>
            </AccordionTrigger>

            <AccordionContent className="px-5 pt-4 pb-5">
              <div className="space-y-5">
                {/* INFO BANNER */}
                <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 mb-4 rounded-r-md">
                  <div className="flex items-start">
                    <Info className="w-5 h-5 text-emerald-600 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-emerald-900 text-sm">
                        Payment Structure
                      </h4>
                      <p className="text-emerald-700 text-sm mt-1 leading-relaxed">
                        Clarify payment terms such as rates, advances, and
                        schedules to ensure transparency with the talent.
                      </p>
                    </div>
                  </div>
                </div>

                {/* PAYMENT BASIS + AMOUNT */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div>
                    <Label className="font-semibold text-sm mb-1.5 block">
                      Payment Basis
                    </Label>
                    <Select
                      value={formData.paymentBasis}
                      onValueChange={(v) => updateField("paymentBasis", v)}
                    >
                      <SelectTrigger className="bg-slate-50">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        {getOptionsByCategory("payment_basis").map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="font-semibold text-sm mb-1.5 block">
                      Total Amount
                    </Label>
                    <Input
                      placeholder="e.g., ₹5,000 or ₹1,50,000"
                      value={formData.rateAmount}
                      onChange={(e) =>
                        updateField("rateAmount", e.target.value)
                      }
                      className="bg-slate-50"
                    />
                  </div>
                </div>

                {/* ADVANCE + BALANCE */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div>
                    <Label className="font-semibold text-sm mb-1.5 block">
                      Advance Payment?
                    </Label>
                    <Select
                      value={formData.advancePayment}
                      onValueChange={(v) => updateField("advancePayment", v)}
                    >
                      <SelectTrigger className="bg-slate-50">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        {getOptionsByCategory("advance_payment").map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="font-semibold text-sm mb-1.5 block">
                      Balance Payment
                    </Label>
                    <Select
                      value={formData.paymentSchedule}
                      onValueChange={(v) => updateField("paymentSchedule", v)}
                    >
                      <SelectTrigger className="bg-slate-50">
                        <SelectValue placeholder="When will balance be paid?" />
                      </SelectTrigger>
                      <SelectContent>
                        {getOptionsByCategory("balance_payment").map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* OVERTIME + HOLIDAY */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div>
                    <Label className="font-semibold text-sm mb-1.5 block">
                      Overtime Rate
                    </Label>
                    <Select
                      value={formData.overtimeRate}
                      onValueChange={(v) => updateField("overtimeRate", v)}
                    >
                      <SelectTrigger className="bg-slate-50">
                        <SelectValue placeholder="Select overtime" />
                      </SelectTrigger>
                      <SelectContent>
                        {getOptionsByCategory("over_time_rate").map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="font-semibold text-sm mb-1.5 block">
                      Holiday / Weekend Rate
                    </Label>
                    <Select
                      value={formData.holidayRate}
                      onValueChange={(v) => updateField("holidayRate", v)}
                    >
                      <SelectTrigger className="bg-slate-50">
                        <SelectValue placeholder="Select rate" />
                      </SelectTrigger>
                      <SelectContent>
                        {getOptionsByCategory("holiday_rate").map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* ADDITIONAL COMPENSATION */}
                {!isCrew && (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg mb-5">
                    <Label className="font-semibold text-sm mb-3 block">
                      Additional Compensation
                    </Label>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[
                        {
                          id: "fittingFee",
                          label: "Fitting Fee (for costume fittings)",
                        },
                        {
                          id: "rehearsalPay",
                          label: "Rehearsal Pay (separate from shoot days)",
                        },
                        {
                          id: "nightShootPremium",
                          label: "Night Shoot Premium",
                        },
                      ].map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center space-x-2 p-2 bg-white rounded border border-slate-200"
                        >
                          <Checkbox
                            id={item.id}
                            checked={formData[item.id]}
                            onCheckedChange={(checked) =>
                              updateField(item.id, checked)
                            }
                          />
                          <label
                            htmlFor={item.id}
                            className="text-sm cursor-pointer font-medium text-slate-700"
                          >
                            {item.label}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* FLAGS */}
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg mb-5">
                  <div className="flex flex-wrap gap-6">
                    {[
                      { id: "rateNegotiable", label: "Rate Negotiable" },
                      { id: "tdsApplicable", label: "TDS Applicable (10%)" },
                      { id: "gstBillRequired", label: "GST Bill Required" },
                    ].map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center space-x-2"
                      >
                        <Checkbox
                          id={item.id}
                          checked={formData[item.id]}
                          onCheckedChange={(checked) =>
                            updateField(item.id, checked)
                          }
                        />
                        <label
                          htmlFor={item.id}
                          className="text-sm cursor-pointer font-medium text-slate-700"
                        >
                          {item.label}
                        </label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* NOTES */}
                <div className="mb-5">
                  <Label className="font-semibold text-sm mb-1.5 block">
                    Payment Terms Description / Notes (Optional)
                  </Label>
                  <Textarea
                    placeholder="Add any additional payment details, terms, or special conditions here..."
                    value={formData.paymentNotes || ""}
                    onChange={(e) =>
                      updateField("paymentNotes", e.target.value)
                    }
                    className="min-h-[80px] bg-slate-50"
                  />
                  <p className="text-xs text-muted-foreground mt-1.5">
                    E.g., payment milestones, bank transfer details, special
                    payment conditions, etc.
                  </p>
                </div>

                {/* PER DIEM */}
                <div>
                  <Label className="font-semibold text-sm mb-1.5 block">
                    Convenience (Daily Travelling Allowance)
                  </Label>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Select
                      value={formData.perDiem}
                      onValueChange={(v) => updateField("perDiem", v)}
                    >
                      <SelectTrigger className="bg-slate-50">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        {getOptionsByCategory("travel_allowances").map(
                          (item) => (
                            <SelectItem key={item.id} value={item.id}>
                              {item.name}
                            </SelectItem>
                          ),
                        )}
                      </SelectContent>
                    </Select>

                    {perDiemOption?.code !== "not_provided" && (
                      <Input
                        placeholder="Amount (e.g., ₹500/day)"
                        value={formData.perDiemAmount || ""}
                        onChange={(e) =>
                          updateField("perDiemAmount", e.target.value)
                        }
                        className="bg-slate-50"
                      />
                    )}
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* / Internship / Learning Opportunity Details */}
        {formData.compensationType?.code === "internship" && (
          <AccordionItem
            value="internship"
            className="border border-slate-200 rounded-lg bg-white shadow-sm"
          >
            <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
              <div className="flex flex-1 items-center justify-between mr-4">
                <div className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-rose-600" />
                  <span className="font-semibold text-slate-800 text-[20px]">
                    Internship / Learning Opportunity Details
                  </span>
                </div>
              </div>
            </AccordionTrigger>

            <AccordionContent className="px-5 pt-4 pb-5">
              <div className="space-y-5">
                {/* INFO BANNER */}
                <div className="bg-rose-50 border-l-4 border-rose-500 p-4 mb-4 rounded-r-md">
                  <div className="flex items-start">
                    <Heart className="w-5 h-5 text-rose-600 mt-0.5 mr-3 flex-shrink-0" />
                    <div>
                      <h4 className="font-semibold text-rose-900 text-sm">
                        Internship & Learning Program
                      </h4>
                      <p className="text-rose-700 text-sm mt-1 leading-relaxed">
                        Clearly define learning outcomes, mentorship, and
                        certification to attract serious candidates.
                      </p>
                    </div>
                  </div>
                </div>

                {/* FIELDS */}
                <div className="space-y-4">
                  <div>
                    <Label
                      htmlFor="internshipDuration"
                      className="font-semibold text-sm mb-1.5 block"
                    >
                      Internship Duration
                    </Label>
                    <Input
                      id="internshipDuration"
                      placeholder="e.g., 3 months, 6 weeks"
                      value={formData.internshipDuration}
                      onChange={(e) =>
                        updateField("internshipDuration", e.target.value)
                      }
                      className="bg-slate-50"
                    />
                  </div>

                  <div>
                    <Label
                      htmlFor="learningObjectives"
                      className="font-semibold text-sm mb-1.5 block"
                    >
                      Learning Objectives
                    </Label>
                    <Textarea
                      id="learningObjectives"
                      placeholder="What will the intern learn and experience..."
                      rows={2}
                      value={formData.learningObjectives}
                      onChange={(e) =>
                        updateField("learningObjectives", e.target.value)
                      }
                      className="bg-slate-50"
                    />
                  </div>

                  <div>
                    <Label
                      htmlFor="supervision"
                      className="font-semibold text-sm mb-1.5 block"
                    >
                      Supervision / Mentorship
                    </Label>
                    <Input
                      id="supervision"
                      placeholder="Who will mentor and supervise the intern"
                      value={formData.supervision}
                      onChange={(e) =>
                        updateField("supervision", e.target.value)
                      }
                      className="bg-slate-50"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-2 p-3 border rounded bg-slate-50">
                      <Checkbox
                        id="certificateProvided"
                        checked={formData.certificateProvided}
                        onCheckedChange={(checked) =>
                          updateField("certificateProvided", checked)
                        }
                      />
                      <label
                        htmlFor="certificateProvided"
                        className="text-sm cursor-pointer font-medium"
                      >
                        Certificate Provided
                      </label>
                    </div>

                    <div className="flex items-center space-x-2 p-3 border rounded bg-slate-50">
                      <Checkbox
                        id="collegeCredit"
                        checked={formData.collegeCredit}
                        onCheckedChange={(checked) =>
                          updateField("collegeCredit", checked)
                        }
                      />
                      <label
                        htmlFor="collegeCredit"
                        className="text-sm cursor-pointer font-medium"
                      >
                        College Credit Available
                      </label>
                    </div>
                  </div>
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {formData.compensationType?.code === "non_monetary" && (
          <div className="p-4 border rounded bg-amber-50">
            <div className="flex items-center space-x-2 mb-3">
              <Checkbox
                id="deferredPayment"
                checked={formData.deferredPayment}
                onCheckedChange={(checked) =>
                  updateField("deferredPayment", checked)
                }
              />
              <label
                htmlFor="deferredPayment"
                className="text-sm cursor-pointer font-medium"
              >
                Deferred Payment (paid after revenue/distribution)
              </label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="profitParticipation"
                checked={formData.profitParticipation}
                onCheckedChange={(checked) =>
                  updateField("profitParticipation", checked)
                }
              />
              <label
                htmlFor="profitParticipation"
                className="text-sm cursor-pointer font-medium"
              >
                Profit Participation / Revenue Share
              </label>
            </div>
          </div>
        )}

        <AccordionItem
          value="benefits"
          className="border border-slate-200 rounded-lg bg-white shadow-sm"
        >
          <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-blue-600" />
                <span className="font-semibold text-slate-800 text-[20px]">
                  {isCrew
                    ? "Essential Benefits (Standard in Indian Film Industry)"
                    : "Benefits & Perks"}
                </span>
              </div>
            </div>
          </AccordionTrigger>

          <AccordionContent className="px-5 pt-4 pb-5">
            <div className="space-y-5">
              {/* INFO BANNER */}
              <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 mb-4 rounded-r-md">
                <div className="flex items-start">
                  <Info className="w-5 h-5 text-emerald-600 mt-0.5 mr-3 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-emerald-900 text-sm">
                      Benefits & Inclusions
                    </h4>
                    <p className="text-emerald-700 text-sm mt-1 leading-relaxed">
                      Highlight key benefits like food, travel, and
                      accommodation to attract the right talent.
                    </p>
                  </div>
                </div>
              </div>

              {/* SELECT FIELDS */}
              <div className={`grid grid-cols-1 md:grid-cols-3 gap-5 mb-5`}>
                <div>
                  <Label
                    htmlFor="meals"
                    className="font-semibold text-sm mb-1.5 block"
                  >
                    Food on Set
                  </Label>
                  <Select
                    value={formData.meals}
                    onValueChange={(v) => updateField("meals", v)}
                  >
                    <SelectTrigger id="meals" className="bg-slate-50">
                      <SelectValue placeholder="Select meal" />
                    </SelectTrigger>
                    <SelectContent>
                      {getOptionsByCategory("food_on_set").map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label
                    htmlFor="transportation"
                    className="font-semibold text-sm mb-1.5 block"
                  >
                    Transport
                  </Label>
                  <Select
                    value={formData.transportation || ""}
                    onValueChange={(v) => updateField("transportation", v)}
                  >
                    <SelectTrigger id="transportation" className="bg-slate-50">
                      <SelectValue placeholder="Select transport" />
                    </SelectTrigger>
                    <SelectContent className="min-w-[--radix-select-trigger-width]">
                      {getOptionsByCategory("transport").map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label
                    htmlFor="accommodation"
                    className="font-semibold text-sm mb-1.5 block"
                  >
                    Accommodation
                  </Label>
                  <Select
                    value={formData.accommodation}
                    onValueChange={(v) => updateField("accommodation", v)}
                  >
                    <SelectTrigger id="accommodation" className="bg-slate-50">
                      <SelectValue placeholder="Select accomodation" />
                    </SelectTrigger>
                    <SelectContent>
                      {getOptionsByCategory("accommodation").map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* CHECKBOX ROW */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-2 p-3 border rounded bg-slate-50">
                  <Checkbox
                    id="travelExpenses"
                    checked={formData.travelExpenses}
                    onCheckedChange={(checked) =>
                      updateField("travelExpenses", checked)
                    }
                  />
                  <label
                    htmlFor="travelExpenses"
                    className="text-sm cursor-pointer font-medium"
                  >
                    Outstation Travel Covered
                  </label>
                </div>

                <div className="flex items-center space-x-2 p-3 border rounded bg-slate-50">
                  <Checkbox
                    id="insuranceProvided"
                    checked={formData.insuranceProvided}
                    onCheckedChange={(checked) =>
                      updateField("insuranceProvided", checked)
                    }
                  />
                  <label
                    htmlFor="insuranceProvided"
                    className="text-sm cursor-pointer font-medium"
                  >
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
