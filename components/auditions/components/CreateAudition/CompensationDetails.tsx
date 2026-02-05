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
// import { getSavedProjectData, type ProjectData } from "../ProjectSetup";
import { useAppSelector } from "@/shared/store/hooks";
import { api } from "@/shared/lib/api/client";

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

      {formData.compensationType?.code === "paid" && (
        <>
          {/* UNIFIED PAYMENT STRUCTURE FOR CAST & CREW */}
          <div className="border-2 border-slate-300 p-5 rounded-lg bg-white">
            <h4 className="font-semibold mb-4 text-slate-800 border-b pb-2">
              Payment Structure
            </h4>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label htmlFor="ratePer" className="font-semibold">
                  Payment Basis
                </Label>

                <Select
                  value={formData.paymentBasis}
                  onValueChange={(id) => updateField("paymentBasis", id)}
                >
                  <SelectTrigger className="mt-2">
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
                <Label htmlFor="rateAmount" className="font-semibold">
                  Total Amount
                </Label>
                <Input
                  id="rateAmount"
                  placeholder="e.g., ₹5,000 or ₹1,50,000"
                  value={formData.rateAmount}
                  onChange={(e) => updateField("rateAmount", e.target.value)}
                  className="mt-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label className="font-semibold block mb-2">
                  Advance Payment?
                </Label>
                <Select
                  value={formData.advancePayment}
                  onValueChange={(v) => updateField("advancePayment", v)}
                >
                  <SelectTrigger className="mt-2">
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
                <Label htmlFor="paymentSchedule" className="font-semibold">
                  Balance Payment
                </Label>
                <Select
                  value={formData.paymentSchedule}
                  onValueChange={(v) => updateField("paymentSchedule", v)}
                >
                  <SelectTrigger className="mt-2">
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

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label htmlFor="overtimeRate" className="text-sm font-semibold">
                  Overtime Rate
                </Label>
                <Select
                  value={formData.overtimeRate}
                  onValueChange={(v) => updateField("overtimeRate", v)}
                >
                  <SelectTrigger className="mt-2">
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
                <Label htmlFor="holidayRate" className="text-sm font-semibold">
                  Holiday/Weekend Rate
                </Label>
                <Select
                  value={formData.holidayRate}
                  onValueChange={(v) => updateField("holidayRate", v)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select holiday rate" />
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

            <div className="p-3 bg-slate-50 border border-slate-200 rounded">
              <div className="grid grid-cols-3 gap-3">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="rateNegotiable"
                    checked={formData.rateNegotiable}
                    onCheckedChange={(checked) =>
                      updateField("rateNegotiable", checked)
                    }
                  />
                  <label
                    htmlFor="rateNegotiable"
                    className="text-sm cursor-pointer font-medium"
                  >
                    Rate Negotiable
                  </label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="tdsApplicable"
                    checked={formData.tdsApplicable}
                    onCheckedChange={(checked) =>
                      updateField("tdsApplicable", checked)
                    }
                  />
                  <label
                    htmlFor="tdsApplicable"
                    className="text-sm cursor-pointer font-medium"
                  >
                    TDS Applicable (10%)
                  </label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="gstBillRequired"
                    checked={formData.gstBillRequired}
                    onCheckedChange={(checked) =>
                      updateField("gstBillRequired", checked)
                    }
                  />
                  <label
                    htmlFor="gstBillRequired"
                    className="text-sm cursor-pointer font-medium"
                  >
                    GST Bill Required
                  </label>
                </div>
              </div>
            </div>

            <div className="mt-4">
              <Label htmlFor="paymentNotes" className="font-semibold">
                Payment Terms Description/Notes (Optional)
              </Label>
              <textarea
                id="paymentNotes"
                placeholder="Add any additional payment details, terms, or special conditions here..."
                value={formData.paymentNotes || ""}
                onChange={(e) => updateField("paymentNotes", e.target.value)}
                className="w-full mt-2 p-3 border border-slate-300 rounded-md min-h-[80px] text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all"
              />
              <p className="text-xs text-slate-500 mt-1">
                E.g., payment milestones, bank transfer details, special payment
                conditions, etc.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 mt-4">
              <div>
                <Label htmlFor="perDiem" className="font-semibold">
                  Convenience (Daily Travelling Allowance)
                </Label>
                <Select
                  value={formData.perDiem}
                  onValueChange={(v) => {
                    updateField("perDiem", v);

                    const selected = getOptionsByCategory(
                      "daily_allowances",
                    ).find((i) => i.id === v);

                    if (selected?.code === "not_provided") {
                      updateField("perDiemAmount", "");
                    }
                  }}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select per diem" />
                  </SelectTrigger>

                  <SelectContent>
                    {getOptionsByCategory("travel_allowances").map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {perDiemOption?.code !== "not_provided" && (
                <div>
                  <Label htmlFor="perDiemAmount" className="font-semibold">
                    Daily Allowance Amount
                  </Label>
                  <Input
                    id="perDiemAmount"
                    placeholder="e.g., ₹500/day, ₹1000/day"
                    value={formData.perDiemAmount || ""}
                    onChange={(e) =>
                      updateField("perDiemAmount", e.target.value)
                    }
                    className="mt-2"
                  />
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* / Internship / Learning Opportunity Details */}
      {formData.compensationType?.code === "internship" && (
        <div className="p-4 border-2 border-slate-300 bg-white rounded-lg">
          <h4 className="font-semibold mb-3 flex items-center gap-2">
            <Heart className="w-4 h-4 text-slate-600" />
            Internship / Learning Opportunity Details
          </h4>

          <div className="space-y-4">
            <div>
              <Label htmlFor="internshipDuration" className="text-sm">
                Internship Duration
              </Label>
              <Input
                id="internshipDuration"
                placeholder="e.g., 3 months, 6 weeks"
                value={formData.internshipDuration}
                onChange={(e) =>
                  updateField("internshipDuration", e.target.value)
                }
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="learningObjectives" className="text-sm">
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
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="supervision" className="text-sm">
                Supervision / Mentorship
              </Label>
              <Input
                id="supervision"
                placeholder="Who will mentor and supervise the intern"
                value={formData.supervision}
                onChange={(e) => updateField("supervision", e.target.value)}
                className="mt-2"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center space-x-2 p-3 border rounded">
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

              <div className="flex items-center space-x-2 p-3 border rounded">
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

      <Separator />

      {!isCrew && (
        <div>
          <h4 className="font-semibold mb-3">Additional Compensation</h4>

          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="flex items-center space-x-2 p-3 border rounded">
              <Checkbox
                id="fittingFee"
                checked={formData.fittingFee}
                onCheckedChange={(checked) =>
                  updateField("fittingFee", checked)
                }
              />
              <label
                htmlFor="fittingFee"
                className="text-sm cursor-pointer font-medium"
              >
                Fitting Fee (for costume fittings)
              </label>
            </div>

            <div className="flex items-center space-x-2 p-3 border rounded">
              <Checkbox
                id="rehearsalPay"
                checked={formData.rehearsalPay}
                onCheckedChange={(checked) =>
                  updateField("rehearsalPay", checked)
                }
              />
              <label
                htmlFor="rehearsalPay"
                className="text-sm cursor-pointer font-medium"
              >
                Rehearsal Pay (separate from shoot days)
              </label>
            </div>

            <div className="flex items-center space-x-2 p-3 border rounded">
              <Checkbox
                id="nightShootPremium"
                checked={formData.nightShootPremium}
                onCheckedChange={(checked) =>
                  updateField("nightShootPremium", checked)
                }
              />
              <label
                htmlFor="nightShootPremium"
                className="text-sm cursor-pointer font-medium"
              >
                Night Shoot Premium
              </label>
            </div>

            {/* <div className="flex items-center space-x-2 p-3 border rounded">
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
                Travel Expenses Covered
              </label>
            </div> */}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="equipmentRental" className="text-sm">
                Equipment Rental Fee (for crew)
              </Label>
              <Input
                id="equipmentRental"
                placeholder="e.g., ₹5,000/day"
                value={formData.equipmentRental}
                onChange={(e) => updateField("equipmentRental", e.target.value)}
                className="mt-2"
              />
            </div>
            <div>
              <Label htmlFor="kitFee" className="text-sm">
                Kit Fee / Box Rental
              </Label>
              <Input
                id="kitFee"
                placeholder="e.g., ₹2,000/week"
                value={formData.kitFee}
                onChange={(e) => updateField("kitFee", e.target.value)}
                className="mt-2"
              />
            </div>
          </div>
        </div>
      )}

      <div className="border-2 border-slate-300 p-5 rounded-lg bg-white">
        <h4 className="font-semibold mb-4 text-slate-800 border-b pb-2">
          {isCrew
            ? "Essential Benefits (Standard in Indian Film Industry)"
            : "Benefits & Perks"}
        </h4>

        {isCrew ? (
          // SIMPLIFIED INDIAN CREW BENEFITS - SINGLE COLOR THEME
          <>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <Label htmlFor="meals" className="text-sm font-semibold">
                  Food on Set
                </Label>
                <Select
                  value={formData.meals}
                  onValueChange={(v) => updateField("meals", v)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select" />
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
                  className="text-sm font-semibold"
                >
                  Transport
                </Label>
                <Select
                  value={formData.transportation || "Provided"}
                  onValueChange={(v) => updateField("transportation", v)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select transportation" />
                  </SelectTrigger>

                  <SelectContent>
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
                  className="text-sm font-semibold"
                >
                  Accommodation
                </Label>
                <Select
                  value={formData.accommodation}
                  onValueChange={(v) => updateField("accommodation", v)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select" />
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

            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-2 p-3 border rounded">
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

              <div className="flex items-center space-x-2 p-3 border rounded">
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
          </>
        ) : (
          // ORIGINAL CAST BENEFITS
          <>
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label
                  htmlFor="accommodation"
                  className="text-sm font-semibold"
                >
                  Accommodation
                </Label>
                <Select
                  value={formData.accommodation}
                  onValueChange={(v) => updateField("accommodation", v)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select" />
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

              <div>
                <Label htmlFor="meals" className="text-sm">
                  Meals
                </Label>
                <Select
                  value={formData.meals}
                  onValueChange={(v) => updateField("meals", v)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select" />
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
                  className="text-sm font-semibold"
                >
                  Transport
                </Label>
                <Select
                  value={formData.transportation || "Provided"}
                  onValueChange={(v) => updateField("transportation", v)}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select transportation" />
                  </SelectTrigger>

                  <SelectContent>
                    {getOptionsByCategory("transport").map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* <div>
                <Label htmlFor="perDiem" className="text-sm">
                  Per Diem (Daily Allowance)
                </Label>
                <Select
                  value={formData.perDiem}
                  onValueChange={(v) => updateField("perDiem", v)}
                >
                  <SelectTrigger id="perDiem" className="mt-2">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Provided">Provided</SelectItem>
                    <SelectItem value="Not Provided">Not Provided</SelectItem>
                  </SelectContent>
                </Select>
              </div> */}
            </div>

            {/* {formData.perDiem === "Provided" && (
              <div>
                <Label htmlFor="perDiemAmount" className="text-sm">
                  Per Diem Amount
                </Label>
                <Input
                  id="perDiemAmount"
                  placeholder="e.g., ₹1,500/day"
                  value={formData.perDiemAmount}
                  onChange={(e) => updateField("perDiemAmount", e.target.value)}
                  className="mt-2"
                />
              </div>
            )} */}

            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="flex items-center space-x-2 p-3 border rounded">
                <Checkbox
                  id="parkingProvided"
                  checked={formData.parkingProvided}
                  onCheckedChange={(checked) =>
                    updateField("parkingProvided", checked)
                  }
                />
                <label
                  htmlFor="parkingProvided"
                  className="text-sm cursor-pointer font-medium"
                >
                  Parking Provided
                </label>
              </div>

              <div className="flex items-center space-x-2 p-3 border rounded">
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
          </>
        )}
      </div>
    </div>
  );
}
