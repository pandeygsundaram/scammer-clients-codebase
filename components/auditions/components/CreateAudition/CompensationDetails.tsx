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
import { api } from "@/shared/lib/api/client";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "../ui/accordion";
import { Switch } from "../ui/switch";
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
    label: "TDS Applicable (2%)",
    description: "2% Tax Deducted at Source will be applied on payment.",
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
    description:
      "Compensation for time spent on costume fittings, separate from shooting days.",
    removable: false,
  },
  {
    id: "rehearsalPay",
    label: "Rehearsal Pay",
    description:
      "Payment for attending rehearsals, distinct from actual shoot days.",
    removable: false,
  },
];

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
  const [customBenefitName, setCustomBenefitName] = useState("");
  const [customBenefitDetails, setCustomBenefitDetails] = useState("");
  const [customAddOns, setCustomAddOns] = useState(AddOns);

  function toCamelCaseKey(label: string) {
    return label
      .toLowerCase()
      .replace(/[^a-z0-9 ]+/g, "") // remove special chars
      .trim()
      .replace(/\s+(.)/g, (_, c) => c.toUpperCase());
  }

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
            const ICON = ICON_MAP[type.icon_name];
            console.log("ICON", type);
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
                  {ICON && (
                    <ICON
                      className={`w-4 h-4 ${
                        formData.compensationType?.id === type.id
                          ? "text-emerald-600"
                          : "text-slate-400"
                      }`}
                    />
                  )}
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

                <p className="text-[11px] text-muted-foreground leading-tight">
                  {type.description}
                </p>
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
                <div className="p-4 bg-emerald-50 mt-2 border-l-4 border-l-emerald-600 rounded mb-6">
                  <div className="flex gap-2">
                    <Info className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-sm text-blue-900">
                        Payment Structure
                      </p>
                      <p className="text-xs text-emerald-700 mt-1">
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
                      type="number"
                      placeholder="e.g., ₹5,000 or ₹1,50,000"
                      value={formData.rateAmount}
                      onChange={(e) =>
                        updateField("rateAmount", e.target.value)
                      }
                      className="bg-slate-50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div className="md:col-span-2">
                    <Label className="font-semibold text-sm mb-1.5 block">
                      Payment Structure
                    </Label>

                    <div className="grid grid-cols-2 gap-4 mt-1">
                      {PAYMENT_STRUCTURE.map((item) => {
                        const isActive = formData.paymentStructure === item.id;

                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() =>
                              updateField("paymentStructure", item.id)
                            }
                            className={`px-3 py-2.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                              isActive
                                ? "border-[#4880FF] bg-white shadow-sm"
                                : "border-slate-200 bg-slate-50 hover:border-slate-300"
                            }`}
                          >
                            <span
                              className={`block font-semibold ${
                                isActive ? "text-[#4880FF]" : "text-slate-700"
                              }`}
                            >
                              {item.name}
                            </span>

                            <span className="text-xs text-slate-400 mt-0.5 block">
                              {item.id === "split_payment"
                                ? "Advance + Balance"
                                : "After Completion"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {formData.paymentStructure === "full_payment" ? (
                    <div className="md:col-span-2">
                      <Label
                        htmlFor="fullPaymentSchedule"
                        className="font-semibold text-sm mb-1.5 block"
                      >
                        When Will Payment Be Made?
                      </Label>
                      <Select
                        value={formData.payment_made_in}
                        onValueChange={(v) => updateField("payment_made_in", v)}
                      >
                        <SelectTrigger className="bg-slate-50">
                          <SelectValue placeholder="Select" />
                        </SelectTrigger>
                        <SelectContent>
                          {getOptionsByCategory("payment_made_in").map(
                            (item) => (
                              <SelectItem key={item.id} value={item.id}>
                                {item.name}
                              </SelectItem>
                            ),
                          )}
                        </SelectContent>
                      </Select>
                      {formData.payment_made_in === PAYMENT_MADE_IN_ID && (
                        <div className="mt-2">
                          <Input
                            id="paymentMadeInCustom"
                            placeholder="Please specify payment terms..."
                            value={formData.payment_made_in_custom || ""}
                            onChange={(e) =>
                              updateField(
                                "payment_made_in_custom",
                                e.target.value,
                              )
                            }
                            className="bg-slate-50"
                          />
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 col-span-2 gap-5">
                      {/* ADVANCE */}
                      <div>
                        <Label className="font-semibold text-sm mb-1.5 block">
                          Advance Payment?
                        </Label>
                        <Select
                          value={formData.advancePayment}
                          onValueChange={(v) =>
                            updateField("advancePayment", v)
                          }
                        >
                          <SelectTrigger className="bg-slate-50">
                            <SelectValue placeholder="Select" />
                          </SelectTrigger>
                          <SelectContent>
                            {getOptionsByCategory("advance_payment").map(
                              (item) => (
                                <SelectItem key={item.id} value={item.id}>
                                  {item.name}
                                </SelectItem>
                              ),
                            )}
                          </SelectContent>
                        </Select>
                        {formData.advancePayment === ADVANCE_CUSTOM_ID && (
                          <div className="mt-2">
                            <Input
                              id="advancePaymentCustom"
                              placeholder="Please specify advance payment rate..."
                              value={formData.advance_payment_custom || ""}
                              onChange={(e) =>
                                updateField(
                                  "advance_payment_custom",
                                  e.target.value,
                                )
                              }
                              className="bg-slate-50"
                            />
                          </div>
                        )}
                      </div>

                      {/* BALANCE */}
                      <div>
                        <Label className="font-semibold text-sm mb-1.5 block">
                          Balance Payment
                        </Label>
                        <Select
                          value={formData.paymentSchedule}
                          onValueChange={(v) =>
                            updateField("paymentSchedule", v)
                          }
                        >
                          <SelectTrigger className="bg-slate-50">
                            <SelectValue placeholder="When will balance be paid?" />
                          </SelectTrigger>
                          <SelectContent>
                            {getOptionsByCategory("balance_payment").map(
                              (item) => (
                                <SelectItem key={item.id} value={item.id}>
                                  {item.name}
                                </SelectItem>
                              ),
                            )}
                          </SelectContent>
                        </Select>

                        {formData.paymentSchedule === BALANCE_CUSTOM_ID && (
                          <div className="mt-2">
                            <Input
                              id="paymentScheduleCustom"
                              placeholder="Please specify balance payment terms..."
                              value={formData.payment_schedule_custom || ""}
                              onChange={(e) =>
                                updateField(
                                  "payment_schedule_custom",
                                  e.target.value,
                                )
                              }
                              className="bg-slate-50"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  )}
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

                    {/* 👇 Show custom input when "Other" selected */}
                    {formData.overtimeRate === OVERTIME_CUSTOM_ID && (
                      <div className="mt-2">
                        <Input
                          id="overTimeRateCustom"
                          placeholder="Please specify overtime rate..."
                          value={formData.over_time_rate_custom || ""}
                          onChange={(e) =>
                            updateField("over_time_rate_custom", e.target.value)
                          }
                          className="bg-slate-50"
                        />
                      </div>
                    )}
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

                    {/* 👇 Show custom input when "Other" selected */}
                    {formData.holidayRate === HOLIDAY_CUSTOM_ID && (
                      <div className="mt-2">
                        <Input
                          id="holidayRateCustom"
                          placeholder="Please specify holiday/weekend rate..."
                          value={formData.holiday_rate_custom || ""}
                          onChange={(e) =>
                            updateField("holiday_rate_custom", e.target.value)
                          }
                          className="bg-slate-50"
                        />
                      </div>
                    )}
                  </div>

                  {/* PER DIEM */}
                  <div className="grid col-span-2">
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

                {/* ADDITIONAL COMPENSATION */}
                {!isCrew && (
                  <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg mb-5">
                    <Label className="font-semibold text-sm mb-3 block">
                      Additional Compensation
                    </Label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {customAddOns.map((item) => (
                        <div
                          key={item.id}
                          className="relative flex flex-col p-3 bg-white rounded border border-slate-200 hover:shadow-sm transition"
                        >
                          {/* Delete Button (only for removable ones) */}
                          {item.removable && (
                            <button
                              type="button"
                              onClick={() =>
                                removeCustomCompensation(item.label)
                              }
                              className="absolute top-2 right-2 text-slate-400 hover:text-red-500 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}

                          <div className="flex items-center space-x-2">
                            <Checkbox
                              id={item.id}
                              checked={
                                formData.custom_additional_compensations?.find(
                                  (comp: any) => comp.name === item.label,
                                )?.is_active || false
                              }
                              onCheckedChange={(checked) => {
                                const updated =
                                  formData.custom_additional_compensations?.map(
                                    (comp: any) =>
                                      comp.name === item.label
                                        ? { ...comp, is_active: !!checked }
                                        : comp,
                                  ) || [];

                                updateField(
                                  "custom_additional_compensations",
                                  updated,
                                );
                              }}
                            />
                            <label
                              htmlFor={item.id}
                              className="text-sm cursor-pointer font-medium text-slate-700"
                            >
                              {item.label}
                            </label>
                          </div>

                          <span className="text-xs font-extralight ml-6 text-slate-500">
                            {item.description}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Other's sub-heading and inline add form */}
                    <div className="pt-4">
                      <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 block">
                        {"Other's"}
                      </label>
                      <div className="flex items-end gap-2">
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="Other benefit name (e.g., Travel Allowance)"
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all placeholder:text-slate-400"
                            value={customBenefitName}
                            onChange={(e) =>
                              setCustomBenefitName(e.target.value)
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addCustomBenefit();
                              }
                            }}
                          />

                          <input
                            type="text"
                            placeholder="Details (optional)"
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all placeholder:text-slate-400"
                            value={customBenefitDetails}
                            onChange={(e) =>
                              setCustomBenefitDetails(e.target.value)
                            }
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                addCustomBenefit();
                              }
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={addCustomBenefit}
                          className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#4880FF] hover:bg-[#3a6ce8] rounded-lg transition-colors shadow-sm"
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="14"
                            height="14"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          >
                            <path d="M12 5v14" />
                            <path d="M5 12h14" />
                          </svg>
                          Add
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* FLAGS */}
                {/* <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg mb-5">
                  <div className="flex flex-wrap gap-6">
                    {[
                      { id: "rateNegotiable", label: "Rate Negotiable" },
                      { id: "tdsApplicable", label: "TDS Applicable (2%)" },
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
                </div> */}

                <div className="rounded-xl border border-slate-200 overflow-hidden mb-5">
                  <div className="px-4 py-3 bg-gradient-to-r from-slate-100 to-slate-50 border-b border-slate-200">
                    <h4 className="font-semibold text-sm text-slate-800">
                      Additional Payment Terms
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Toggle the terms that apply to this {"project's"} payment
                      structure.
                    </p>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {PAYMENT_TERMS.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between px-4 py-3.5 hover:bg-slate-50/60 transition-colors"
                      >
                        <div className="flex-1 pr-4">
                          <label
                            htmlFor={item.id}
                            className="text-sm cursor-pointer font-medium text-slate-700"
                          >
                            {item.label}
                          </label>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {item.description}
                          </p>
                        </div>

                        <Switch
                          className="data-[state=checked]:bg-[#007FFF] data-[state=unchecked]:bg-[#000000]"
                          id={item.id}
                          checked={!!formData[item.id]}
                          onCheckedChange={(checked) =>
                            updateField(item.id, checked)
                          }
                        />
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

            <AccordionContent className="px-5 pb-5">
              <div className="space-y-6 pt-2">
                {/* INFO BANNER */}
                <div className="p-4 bg-red-50 mt-4 border-l-4 border-l-red-500 rounded mb-6">
                  <div className="flex gap-2">
                    <Heart className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-sm text-red-900">
                        Internship & Learning Program
                      </p>
                      <p className="text-xs text-red-700 mt-1">
                        Clearly define learning outcomes, mentorship, and
                        certification to attract serious candidates.
                      </p>
                    </div>
                  </div>
                </div>

                {/* INTERNSHIP CATEGORY */}
                <div className="mb-6">
                  <Label className="text-sm font-semibold text-slate-700 mb-2 block">
                    Internship Category
                  </Label>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Institutional */}
                    <button
                      type="button"
                      onClick={() =>
                        updateField("employmentClassification", "institutional")
                      }
                      className={`p-4 rounded-xl border-2 transition-all text-left ${
                        formData.employmentClassification === "institutional" ||
                        !formData.employmentClassification
                          ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div
                        className={`font-semibold text-base ${
                          formData.employmentClassification ===
                            "institutional" ||
                          !formData.employmentClassification
                            ? "text-blue-700"
                            : "text-slate-700"
                        }`}
                      >
                        Institutional
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        College / Institute
                      </div>
                    </button>

                    {/* Fresher */}
                    <button
                      type="button"
                      onClick={() =>
                        updateField("employmentClassification", "new_comer")
                      }
                      className={`p-4 rounded-xl border-2 transition-all text-left ${
                        formData.employmentClassification === "new_comer"
                          ? "border-blue-600 bg-blue-50/50 ring-1 ring-blue-600"
                          : "border-slate-200 bg-white hover:border-slate-300"
                      }`}
                    >
                      <div
                        className={`font-semibold text-base ${
                          formData.employmentClassification === "new_comer"
                            ? "text-blue-700"
                            : "text-slate-700"
                        }`}
                      >
                        New Comer / Fresher
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Convenience Only
                      </div>
                    </button>
                  </div>
                </div>

                <div className="space-y-5">
                  {/* INTERNSHIP DURATION */}
                  <div className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                    <Label
                      htmlFor="internshipDuration"
                      className="text-sm font-semibold text-slate-700"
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
                      className="mt-2 border-slate-200 bg-white"
                    />
                  </div>

                  {/* INSTITUTIONAL CONTENT */}
                  {(formData.employmentClassification === "institutional" ||
                    !formData.employmentClassification) && (
                    <>
                      {/* Learning Objectives */}
                      <div>
                        <Label
                          htmlFor="learningObjectives"
                          className="text-sm font-semibold text-slate-700"
                        >
                          Learning Objectives
                        </Label>

                        <Textarea
                          id="learningObjectives"
                          placeholder="What will the intern learn and experience..."
                          rows={3}
                          value={formData.learningObjectives}
                          onChange={(e) =>
                            updateField("learningObjectives", e.target.value)
                          }
                          className="mt-2 bg-slate-50 border-slate-200"
                        />
                      </div>

                      {/* Supervision */}
                      <div>
                        <Label
                          htmlFor="supervision"
                          className="text-sm font-semibold text-slate-700"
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
                          className="mt-2 bg-slate-50 border-slate-200"
                        />
                      </div>

                      {/* Checkboxes */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                        {/* Certificate */}
                        <div className="flex items-center space-x-3 p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                          <Checkbox
                            id="certificateProvided"
                            checked={formData.certificateProvided}
                            onCheckedChange={(checked) =>
                              updateField("certificateProvided", checked)
                            }
                            className="data-[state=checked]:bg-blue-600"
                          />

                          <label
                            htmlFor="certificateProvided"
                            className="text-sm font-medium text-slate-700 cursor-pointer select-none"
                          >
                            Certificate Provided
                          </label>
                        </div>

                        {/* College Credit */}
                        <div className="flex items-center space-x-3 p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors">
                          <Checkbox
                            id="collegeCredit"
                            checked={formData.collegeCredit}
                            onCheckedChange={(checked) =>
                              updateField("collegeCredit", checked)
                            }
                            className="data-[state=checked]:bg-blue-600"
                          />

                          <label
                            htmlFor="collegeCredit"
                            className="text-sm font-medium text-slate-700 cursor-pointer select-none"
                          >
                            College Credit Available
                          </label>
                        </div>
                      </div>
                    </>
                  )}

                  {/* FRESHER CONTENT */}
                  {formData.employmentClassification === "new_comer" && (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-5">
                      <div className="mb-4">
                        <Label
                          htmlFor="perDiemAmount"
                          className="text-amber-900 font-semibold flex items-center gap-2 mb-2"
                        >
                          <DollarSign className="w-4 h-4" />
                          Daily Travelling Allowance (Convenience)
                        </Label>

                        <Input
                          id="perDiemAmount"
                          placeholder="e.g. ₹200/day"
                          value={formData.perDiemAmount || ""}
                          onChange={(e) =>
                            updateField("perDiemAmount", e.target.value)
                          }
                          className="border-amber-200 focus-visible:ring-amber-500 bg-white"
                        />
                      </div>

                      <div className="flex gap-3 text-sm text-amber-900 bg-amber-100/60 p-4 rounded-lg border border-amber-100">
                        <Info className="w-5 h-5 flex-shrink-0 mt-0.5 text-amber-700" />

                        <p className="leading-relaxed">
                          For New Comer / Fresher internships, the producer
                          provides
                          <span className="font-bold text-amber-950">
                            {" "}
                            only convenience (travel allowance)
                          </span>
                          . No other compensation or academic credit is
                          typically involved.
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* {formData.compensationType?.code === "non_monetary" && (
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
        )} */}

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
              <div className="p-4 bg-blue-50 mt-2 border-l-4 border-l-blue-600 rounded mb-6">
                <div className="flex gap-2">
                  <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-sm text-blue-900">
                      Benefits & Inclusions
                    </p>
                    <p className="text-xs text-blue-700 mt-1">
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
