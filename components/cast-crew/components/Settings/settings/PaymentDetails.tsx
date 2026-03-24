"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Input } from "@/components/cast-crew/ui/input";
import { Label } from "@/components/cast-crew/ui/label";
import { Textarea } from "@/components/cast-crew/ui/textarea";
import { Button } from "@/components/cast-crew/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/cast-crew/ui/select";
import { Card } from "@/components/cast-crew/ui/card";
import { Switch } from "@/components/cast-crew/ui/switch";
import { Checkbox } from "@/components/cast-crew/ui/checkbox";
import {
  CreditCard,
  Building2,
  IndianRupee,
  Shield,
  AlertCircle,
  X,
  Plus,
} from "lucide-react";
import { api } from "@/shared/lib/api/client";
import { SelectField } from "@/components/cast-crew/lib/custom-ui/SelectField";
import {
  savePayments,
  saveVisibility,
} from "@/components/cast-crew/lib/hooks/hooks";
import Image from "next/image";
import toast from "react-hot-toast";

const VISIBILITY_OPTIONS = [
  {
    id: "everyone",
    name: "Everyone",
    icon: Building2,
  },
  {
    id: "producer",
    name: "Producer",
    icon: Shield,
  },
] as const;

export const BUSINESS_TYPE_CHOICES = [
  { id: "individual", name: "Individual / Freelancer" },
  { id: "partnership", name: "Partnership" },
  { id: "private_limited", name: "Private Limited" },
  { id: "public_limited", name: "Public Limited" },
  { id: "llp", name: "Limited Liability Partnership" },
  { id: "sole_proprietorship", name: "Sole Proprietorship" },
];

export function PaymentDetails({
  onRegisterSave,
}: {
  onRegisterSave?: (config: {
    fn: () => Promise<void>;
    isLoading: boolean;
  }) => void;
}) {
  const [paymentMode, setPaymentMode] = useState<
    "per-project" | "per-day" | "per-month"
  >("per-project");
  const [showPerMonth, setShowPerMonth] = useState(true);
  const [showPerDay, setShowPerDay] = useState(true);
  // const [showDailyAllowance, setShowDailyAllowance] = useState(true);
  const [showToDirector, setShowToDirector] = useState("");
  const [negotiableProject, setNegotiableProject] = useState(true);
  const [negotiableDay, setNegotiableDay] = useState(false);
  const [internshipOpen, setInternshipOpen] = useState(false);
  const [paymentCycles, setPaymentCycles] = useState<any>([]);
  const [otPolicies, setOtPolicies] = useState<any>([]);
  const [taxations, setTaxations] = useState<any>([]);
  const [upiQrFile, setUpiQrFile] = useState<File | null>(null); // only for upload
  const [upiQrUrl, setUpiQrUrl] = useState<string | null>(null); // backend image URL
  const [upiQrPreview, setUpiQrPreview] = useState<string | null>(null); // local preview
  const upiInputRef = useRef<HTMLInputElement | null>(null);

  // Tracks the values as loaded from the server — used to diff on save
  const initialState = useRef<Record<string, any>>({});

  const fetchPaymentMaster = async (category: string) => {
    const res: any = await api.get(
      `/audition-projects/payment-master/?paginate=False&category=${category}`,
    );
    return res.results;
  };

  const [states, setStates] = useState([]);

  useEffect(() => {
    return () => {
      if (upiQrPreview) URL.revokeObjectURL(upiQrPreview);
    };
  }, [upiQrPreview]);

  useEffect(() => {
    const loadMasters = async () => {
      try {
        const [paymentCycleData, otPolicyData, taxationData, states]: any =
          await Promise.all([
            fetchPaymentMaster("crew_payment_cycle"),
            fetchPaymentMaster("crew_ot_policy"),
            fetchPaymentMaster("crew_taxation"),
            api.get("/hoarding/state-list/"),
          ]);

        setPaymentCycles(paymentCycleData);
        setOtPolicies(otPolicyData);
        setTaxations(taxationData);
        setStates(states.results);
      } catch (err) {
        console.error("Failed to load payment masters", err);
      }
    };

    loadMasters();
  }, []);

  useEffect(() => {
    async function loadPaymentDetails() {
      const res: any = await api.get("/accounts/payment-details/");
      const data = res;
      if (!data) return;

      const payment = data.payment_details ?? {};
      const billing = data.billing_details ?? {};

      /* ================= BILL RATES ================= */
      const perProject = payment.bill_rates.find(
        (r: any) => r.billing_type === "per_project",
      );
      const perDay = payment.bill_rates.find(
        (r: any) => r.billing_type === "per_day",
      );
      const perMonth = payment.bill_rates.find(
        (r: any) => r.billing_type === "per_month",
      );

      if (perProject) {
        setProjectAmount(perProject.total_project_fee ?? "");
        setProjectDays(perProject.duration_days ?? "");
        setProjectAllowance({
          enabled: perProject.has_daily_allowance,
          amount: perProject.daily_allowance_amount ?? "",
        });
        setNegotiableProject(perProject.rate_is_negotiable);
        setPaymentMode("per-project");
      }

      if (perDay) {
        setShowPerDay(true);
        setPerDayRate(perDay.daily_rate ?? "");
        setNegotiableDay(perDay.rate_is_negotiable);
      } else {
        setShowPerDay(false);
      }

      if (perMonth) {
        setShowPerMonth(true);
        setMonthlyRate(perMonth.monthly_retainer ?? "");
        setNegotiableProject(perMonth.retainer_is_negotiable);
      } else {
        setShowPerMonth(false);
      }

      /* ================= LOGISTICS ================= */
      const lp = payment.logistics_personal ?? {};
      const logisticsTags = (lp.logistics ?? []).map((item: string) => ({
        label: item,
        category: "logistics",
      }));
      const personalTags = (lp.personal_staff ?? []).map((item: string) => ({
        label: item,
        category: "personal_staff",
      }));
      setShootingDayTags([...logisticsTags, ...personalTags]);

      /* ================= WORK PREFERENCES ================= */
      setInternshipOpen(payment.open_to_unpaid_internship);

      // Usage
      setShowToDirector(payment.visibility);
      setUpiQrUrl(billing.qr_code || null);
      setUpiQrPreview(null);
      setUpiQrFile(null);

      /* ================= PAYMENT TERMS ================= */
      setForm((prev) => ({
        ...prev,
        paymentCycle: payment.payment_cycle?.id ?? "",
        otPolicy: payment.crew_ot_policy?.id ?? "",
        taxation: payment.crew_taxation?.id ?? "",
        cancellationTerms: payment.cancellation_terms ?? "",

        // billing
        billingName: billing.billing_name ?? "",
        panNumber: billing.pan_number ?? "",
        gstNumber: billing.gst_number ?? "",
        tanNumber: billing.tan_number ?? "",
        tdsType: billing.tds_type ?? "yes",
        businessType: billing.business_type ?? "",

        // address
        addressLine1: billing.address ?? "",
        city: billing.city ?? "",
        state: billing.state ?? "",
        pincode: billing.pincode ?? "",

        // bank
        bankName: billing.bank_name ?? "",
        accountNumber: billing.account_number ?? "",
        ifscCode: billing.ifsc_code ?? "",

        // upi
        upiId: billing.upi_id ?? "",
      }));

      /* ================= SNAPSHOT FOR DIRTY TRACKING ================= */
      initialState.current = {
        projectAmount: String(perProject?.total_project_fee ?? ""),
        projectDays: String(perProject?.duration_days ?? ""),
        projectAllowanceEnabled: perProject?.has_daily_allowance ?? true,
        projectAllowanceAmount: String(perProject?.daily_allowance_amount ?? ""),
        negotiableProject: perProject?.rate_is_negotiable ?? true,
        showPerDay: !!perDay,
        perDayRate: String(perDay?.daily_rate ?? ""),
        negotiableDay: perDay?.rate_is_negotiable ?? false,
        showPerMonth: !!perMonth,
        monthlyRate: String(perMonth?.monthly_retainer ?? ""),
        shootingDayTags: JSON.stringify([...logisticsTags, ...personalTags]),
        internshipOpen: payment.open_to_unpaid_internship ?? false,
        additionalRequirements: payment.additional_note ?? "",
        paymentCycle: payment.payment_cycle?.id ?? "",
        otPolicy: payment.crew_ot_policy?.id ?? "",
        taxation: payment.crew_taxation?.id ?? "",
        cancellationTerms: payment.cancellation_terms ?? "",
        billingName: billing.billing_name ?? "",
        panNumber: billing.pan_number ?? "",
        gstNumber: billing.gst_number ?? "",
        tanNumber: billing.tan_number ?? "",
        tdsType: billing.tds_type ?? "yes",
        businessType: billing.business_type ?? "",
        addressLine1: billing.address ?? "",
        city: billing.city ?? "",
        state: billing.state ?? "",
        pincode: billing.pincode ?? "",
        bankName: billing.bank_name ?? "",
        accountNumber: billing.account_number ?? "",
        ifscCode: billing.ifsc_code ?? "",
        upiId: billing.upi_id ?? "",
      };
    }

    loadPaymentDetails();
  }, []);

  // Toggle states for Receiving Details sections
  const [showBankDetails, setShowBankDetails] = useState(true);
  const [showUpiDetails, setShowUpiDetails] = useState(true);
  const [showGatewayDetails, setShowGatewayDetails] = useState(true);

  // Toggle state for Tax & Billing Information
  const [showTaxBilling, setShowTaxBilling] = useState(true);

  // Per-project values
  const [projectAmount, setProjectAmount] = useState("");
  const [projectDays, setProjectDays] = useState("");

  // Per-month values
  const [monthlyRate, setMonthlyRate] = useState("");

  // Per-day breakdown
  const [perDayRate, setPerDayRate] = useState("");
  // const [convenienceFee, setConvenienceFee] = useState("");

  const [projectAllowance, setProjectAllowance] = useState({
    enabled: true,
    amount: "",
  });

  const [dayAllowance, setDayAllowance] = useState({
    enabled: true,
    amount: "",
  });

  const [monthAllowance, setMonthAllowance] = useState({
    enabled: true,
    amount: "",
  });

  // Shooting day specifics
  const [shootingDayTags, setShootingDayTags] = useState<{ label: string; category: string }[]>([]);
  const [newTag, setNewTag] = useState("");
  const [newTagCategory, setNewTagCategory] = useState("personal_staff");
  const newTagInputRef = useRef<HTMLInputElement | null>(null);
  const [additionalRequirements, setAdditionalRequirements] = useState("");

  const addTag = () => {
    if (newTag.trim() && !shootingDayTags.find((t) => t.label === newTag.trim())) {
      setShootingDayTags((prev) => [...prev, { label: newTag.trim(), category: newTagCategory }]);
      setNewTag("");
    }
  };

  const removeTag = (label: string) => {
    setShootingDayTags((prev) => prev.filter((t) => t.label !== label));
  };

  const totalDayAmount =
    parseInt(perDayRate || "0") +
    (dayAllowance.enabled ? parseInt(dayAllowance.amount || "0") : 0);

  const [form, setForm] = useState({
    // payment
    paymentCycle: "",
    otPolicy: "",
    taxation: "",
    cancellationTerms: "",

    // billing
    billingName: "",
    panNumber: "",
    gstNumber: "",
    tanNumber: "",
    tdsType: "yes",
    businessType: "",
    billingEmail: "",
    invoiceFormat: "standard_invoice",

    // address
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",

    // bank
    bankName: "",
    accountNumber: "",
    ifscCode: "",

    // upi
    upiId: "",
  });

  const updateForm = (key: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // Payment method preferences (mapped to root-level / billing flags)
  const [preferredBankTransfer, setPreferredBankTransfer] = useState(true);
  const [preferredUpi, setPreferredUpi] = useState(true);
  const [preferredCheque, setPreferredCheque] = useState(false);
  const [preferredCash, setPreferredCash] = useState(false);

  /* ===============================
     SUBMIT HANDLER
  ================================ */
  const handleSubmit = useCallback(async () => {
    const fd = new FormData();
    const init = initialState.current;

    // Helper: only append if value changed from initial
    const changed = (key: string, current: any) =>
      String(current) !== String(init[key] ?? "");

    /* ---- BILL RATES ---- */
    const billRates: any[] = [];

    const perProjectChanged =
      changed("projectAmount", projectAmount) ||
      changed("projectDays", projectDays) ||
      changed("projectAllowanceEnabled", projectAllowance.enabled) ||
      changed("projectAllowanceAmount", projectAllowance.amount) ||
      changed("negotiableProject", negotiableProject);

    if (perProjectChanged && (projectAmount || projectDays)) {
      billRates.push({
        billing_type: "per_project",
        total_project_fee: projectAmount,
        duration_days: projectDays,
        has_daily_allowance: projectAllowance.enabled,
        daily_allowance_amount: projectAllowance.amount,
        rate_is_negotiable: negotiableProject,
      });
    }

    const perDayChanged =
      changed("showPerDay", showPerDay) ||
      changed("perDayRate", perDayRate) ||
      changed("negotiableDay", negotiableDay);

    if (perDayChanged && showPerDay && perDayRate) {
      billRates.push({
        billing_type: "per_day",
        daily_rate: perDayRate,
        has_daily_allowance: dayAllowance.enabled,
        daily_allowance_amount: dayAllowance.amount,
        rate_is_negotiable: negotiableDay,
      });
    }

    const perMonthChanged =
      changed("showPerMonth", showPerMonth) ||
      changed("monthlyRate", monthlyRate);

    if (perMonthChanged && showPerMonth && monthlyRate) {
      billRates.push({
        billing_type: "per_month",
        monthly_retainer: monthlyRate,
        has_daily_allowance: monthAllowance.enabled,
        daily_allowance_amount: monthAllowance.amount,
        retainer_is_negotiable: negotiableProject,
      });
    }

    billRates.forEach((rate, i) => {
      Object.entries(rate).forEach(([k, v]) => {
        if (v !== undefined && v !== "") {
          fd.append(`payment_details[bill_rates][${i}][${k}]`, String(v));
        }
      });
    });

    /* ---- LOGISTICS ---- */
    const currentTagsJson = JSON.stringify(shootingDayTags);
    if (changed("shootingDayTags", currentTagsJson)) {
      const logisticsPersonal = {
        logistics: shootingDayTags
          .filter((t) => t.category === "logistics")
          .map((t) => t.label),
        personal_staff: shootingDayTags
          .filter((t) => t.category === "personal_staff")
          .map((t) => t.label),
      };
      fd.append(
        "payment_details[logistics_personal]",
        JSON.stringify(logisticsPersonal)
      );
    }

    /* ---- PAYMENT DETAILS ---- */
    if (changed("internshipOpen", internshipOpen))
      fd.append("payment_details[open_to_unpaid_internship]", String(internshipOpen));

    if (changed("cancellationTerms", form.cancellationTerms))
      fd.append("payment_details[cancellation_terms]", form.cancellationTerms);

    if (changed("paymentCycle", form.paymentCycle))
      fd.append("payment_details[payment_cycle]", form.paymentCycle);

    if (changed("otPolicy", form.otPolicy))
      fd.append("payment_details[crew_ot_policy]", form.otPolicy);

    if (changed("taxation", form.taxation))
      fd.append("payment_details[crew_taxation]", form.taxation);

    if (changed("additionalRequirements", additionalRequirements))
      fd.append("payment_details[additional_note]", additionalRequirements);

    // UPI QR image — always send if a new file was picked
    if (upiQrFile) {
      fd.append("billing_details[qr_code]", upiQrFile);
    }

    /* ---- BILLING DETAILS ---- */
    if (changed("billingName", form.billingName))
      fd.append("billing_details[billing_name]", form.billingName);

    if (changed("panNumber", form.panNumber))
      fd.append("billing_details[pan_number]", form.panNumber);

    if (changed("gstNumber", form.gstNumber))
      fd.append("billing_details[gst_number]", form.gstNumber);

    if (changed("tanNumber", form.tanNumber))
      fd.append("billing_details[tan_number]", form.tanNumber);

    if (changed("tdsType", form.tdsType))
      fd.append("billing_details[tds_type]", form.tdsType);

    if (changed("businessType", form.businessType))
      fd.append("billing_details[business_type]", form.businessType);

    if (form.billingEmail)
      fd.append("billing_details[billing_email]", form.billingEmail);

    if (form.invoiceFormat)
      fd.append("billing_details[invoice_format]", form.invoiceFormat);

    if (changed("addressLine1", form.addressLine1)) {
      const composedAddress = `${form.addressLine1}${form.addressLine2 ? "\n" + form.addressLine2 : ""}`;
      fd.append("billing_details[address]", composedAddress);
    }

    if (changed("city", form.city))
      fd.append("billing_details[city]", form.city);

    if (changed("state", form.state))
      fd.append("billing_details[state]", form.state);

    if (changed("pincode", form.pincode))
      fd.append("billing_details[pincode]", form.pincode);

    if (changed("bankName", form.bankName))
      fd.append("billing_details[bank_name]", form.bankName);

    if (changed("accountNumber", form.accountNumber))
      fd.append("billing_details[account_number]", form.accountNumber);

    if (changed("ifscCode", form.ifscCode))
      fd.append("billing_details[ifsc_code]", form.ifscCode);

    if (changed("upiId", form.upiId))
      fd.append("billing_details[upi_id]", form.upiId);

    // Only send derived flags if their source fields changed
    if (changed("gstNumber", form.gstNumber)) {
      fd.append("billing_details[is_gst_verified]", String(Boolean(form.gstNumber)));
      fd.append("billing_details[is_registered]", String(Boolean(form.gstNumber)));
    }
    if (changed("panNumber", form.panNumber))
      fd.append("billing_details[is_pan_verified]", String(Boolean(form.panNumber)));
    if (changed("tanNumber", form.tanNumber))
      fd.append("billing_details[is_tan_verified]", String(Boolean(form.tanNumber)));

    fd.append("is_preferred_bank_transfer", String(preferredBankTransfer));

    // Nothing changed — skip the API call
    if ([...fd.entries()].length === 1) {
      toast("No changes to save.");
      return;
    }

    const res = await savePayments(fd);
    if (res.id) {
      toast.success("Payment details updated successfully");
      // Update snapshot so subsequent saves are diffed against the new state
      initialState.current = {
        ...init,
        projectAmount: String(projectAmount),
        projectDays: String(projectDays),
        projectAllowanceEnabled: projectAllowance.enabled,
        projectAllowanceAmount: String(projectAllowance.amount),
        negotiableProject,
        showPerDay,
        perDayRate: String(perDayRate),
        negotiableDay,
        showPerMonth,
        monthlyRate: String(monthlyRate),
        shootingDayTags: currentTagsJson,
        internshipOpen,
        additionalRequirements,
        paymentCycle: form.paymentCycle,
        otPolicy: form.otPolicy,
        taxation: form.taxation,
        cancellationTerms: form.cancellationTerms,
        billingName: form.billingName,
        panNumber: form.panNumber,
        gstNumber: form.gstNumber,
        tanNumber: form.tanNumber,
        tdsType: form.tdsType,
        businessType: form.businessType,
        addressLine1: form.addressLine1,
        city: form.city,
        state: form.state,
        pincode: form.pincode,
        bankName: form.bankName,
        accountNumber: form.accountNumber,
        ifscCode: form.ifscCode,
        upiId: form.upiId,
      };
    }
  }, [
    projectAmount,
    projectDays,
    projectAllowance,
    negotiableProject,
    showPerDay,
    perDayRate,
    dayAllowance,
    negotiableDay,
    showPerMonth,
    monthlyRate,
    monthAllowance,
    shootingDayTags,
    internshipOpen,
    form,
    upiQrFile,
    additionalRequirements,
    showToDirector,
    preferredBankTransfer,
  ]);

  useEffect(() => {
    onRegisterSave?.({ fn: handleSubmit, isLoading: false });
  }, [onRegisterSave, handleSubmit]);

  async function handleVisibility(val: string) {
    const fd = new FormData();
    fd.append("payment_details[visibility]", val);
    await saveVisibility(fd);
    setShowToDirector(val);
  }

  return (
    <div className="grid grid-cols-3 gap-6">
      {/* Left & Middle Columns - Form Fields */}
      <div className="col-span-2 space-y-8">
        {/* SECTION 1: Commercials & Work Preferences */}
        <Card className="rounded-xl border border-[#E5E7EB] shadow-sm overflow-hidden ">
          <details className="group" open>
            <summary className="flex items-center justify-between p-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden  hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-[#007FFF]/10 flex items-center justify-center text-[#007FFF]">
                  <IndianRupee className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-[#111827] font-semibold text-base text-[18px]">
                    Commercials & Rates
                  </h3>
                  <p className="text-xs text-zinc-500 font-medium mt-0.5">
                    Manage billing rates and payment terms
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div
                  className="flex items-center gap-2"
                  onClick={(e) => e.preventDefault()}
                >
                  <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wide hidden sm:block">
                    Visibility
                  </span>
                  <Select
                    value={showToDirector}
                    onValueChange={(val) => {
                      handleVisibility(val);
                    }}
                  >
                    <SelectTrigger className="h-8 w-35 rounded-md border-zinc-200 text-xs font-medium focus:ring-[#007FFF]/10 focus:border-[#007FFF] shadow-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {VISIBILITY_OPTIONS.map((option) => {
                        const Icon = option.icon;

                        return (
                          <SelectItem key={option.id} value={option.id}>
                            <div className="flex items-center gap-2">
                              <Icon className="w-3.5 h-3.5 text-zinc-500" />
                              <span>{option.name}</span>
                            </div>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
                <div className="text-gray-400 group-open:rotate-180 transition-transform duration-200">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </div>
              </div>
            </summary>

            <div className="px-6 pb-6 pt-2 border-t border-zinc-100 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="space-y-8">
                {/* SECTION 1: RATE CARD */}
                <div className="space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-zinc-100">
                    <h4 className="text-[#111827] font-semibold text-sm">
                      Standard Rates
                    </h4>
                  </div>

                  <div className="space-y-6">
                    {/* Payment Mode Toggles */}
                    <div className="flex flex-wrap gap-2 items-center">
                      <button
                        onClick={() => setPaymentMode("per-project")}
                        className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all border ${
                          paymentMode === "per-project"
                            ? "bg-[#007FFF] border-[#007FFF] text-white shadow-sm"
                            : " border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
                        }`}
                      >
                        Per Project
                      </button>

                      {showPerDay ? (
                        <div className="relative group">
                          <button
                            onClick={() => setPaymentMode("per-day")}
                            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all border ${
                              paymentMode === "per-day"
                                ? "bg-[#007FFF] border-[#007FFF] text-white shadow-sm"
                                : " border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
                            }`}
                          >
                            Per Day
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowPerDay(false);
                              if (paymentMode === "per-day")
                                setPaymentMode("per-project");
                            }}
                            className="absolute -top-2 -right-1.5  bg-white  text-zinc-400 hover:text-red-500 rounded-full p-0.5 border border-zinc-200 shadow-sm transition-all z-10 hover:scale-110"
                            title="Remove Per Day option"
                          >
                            <X className="w-3 h-3 bg-white" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setShowPerDay(true);
                            setPaymentMode("per-day");
                          }}
                          className="px-4 py-2 text-xs font-semibold rounded-lg border border-dashed border-zinc-300 text-zinc-500 hover:border-[#007FFF] hover:text-[#007FFF] hover:bg-[#007FFF]/5 transition-all flex items-center gap-1.5"
                        >
                          <Plus className="w-3 h-3" />
                          Add Daily
                        </button>
                      )}

                      {showPerMonth ? (
                        <div className="relative group">
                          <button
                            onClick={() => setPaymentMode("per-month")}
                            className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all border ${
                              paymentMode === "per-month"
                                ? "bg-[#007FFF] border-[#007FFF] text-white shadow-sm"
                                : " border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50"
                            }`}
                          >
                            Per Month
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setShowPerMonth(false);
                              if (paymentMode === "per-month")
                                setPaymentMode("per-project");
                            }}
                            className="absolute bg-white -top-2 -right-1.5  text-zinc-400 hover:text-red-500 rounded-full p-0.5 border border-zinc-200 shadow-sm transition-all z-10 hover:scale-110"
                            title="Remove Per Month option"
                          >
                            <X className="w-3 h-3 bg-white" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setShowPerMonth(true);
                            setPaymentMode("per-month");
                          }}
                          className="px-4 py-2 text-xs font-semibold rounded-lg border border-dashed border-zinc-300 text-zinc-500 hover:border-[#007FFF] hover:text-[#007FFF] hover:bg-[#007FFF]/5 transition-all flex items-center gap-1.5"
                        >
                          <Plus className="w-3 h-3" />
                          Add Monthly
                        </button>
                      )}
                    </div>

                    {/* Per Project Inputs */}
                    {paymentMode === "per-project" && (
                      <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                          <div className="space-y-2">
                            <Label className="text-zinc-700 font-medium text-sm">
                              Total Project Fee
                            </Label>
                            <div className="relative group">
                              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-[#007FFF] transition-colors" />
                              <Input
                                type="number"
                                value={projectAmount}
                                onChange={(e) =>
                                  setProjectAmount(e.target.value)
                                }
                                placeholder=""
                                className="pl-9 h-10  border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-all font-semibold rounded-lg text-zinc-900 placeholder:text-zinc-400 shadow-sm hover:border-zinc-300"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Label className="text-zinc-700 font-medium text-sm">
                              Duration (Days)
                            </Label>
                            <Input
                              type="number"
                              value={projectDays}
                              onChange={(e) => setProjectDays(e.target.value)}
                              placeholder="Days"
                              className="h-10  border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-all font-semibold rounded-lg text-zinc-900 placeholder:text-zinc-400 shadow-sm hover:border-zinc-300"
                            />
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label className="text-zinc-700 font-medium text-sm">
                                Daily Allowance
                              </Label>
                              <Switch
                                className="data-[state=checked]:bg-[#007FFF] data-[state=unchecked]:bg-[#000000]"
                                checked={projectAllowance.enabled}
                                onCheckedChange={(v) =>
                                  setProjectAllowance((p) => ({
                                    ...p,
                                    enabled: v,
                                  }))
                                }
                              />
                            </div>
                            {projectAllowance.enabled ? (
                              <div className="relative group">
                                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-[#007FFF] transition-colors" />
                                <Input
                                  type="number"
                                  className="pl-9 h-10  border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-all font-semibold rounded-lg text-zinc-900 placeholder:text-zinc-400 shadow-sm hover:border-zinc-300"
                                  value={projectAllowance.amount}
                                  onChange={(e) =>
                                    setProjectAllowance((p) => ({
                                      ...p,
                                      amount: e.target.value,
                                    }))
                                  }
                                />
                              </div>
                            ) : (
                              <div className="pl-9 h-10 border border-dashed border-zinc-200 rounded-lg bg-zinc-50 flex items-center justify-center text-xs text-zinc-400 select-none font-medium">
                                Not Applicable
                              </div>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label className="text-zinc-700 font-medium text-sm">
                              Total Estimated Billing
                            </Label>
                            <div className="relative">
                              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                              <div className="pl-9 h-10 bg-zinc-50 border border-zinc-200 rounded-lg flex items-center font-bold text-zinc-900">
                                {(
                                  parseInt(projectAmount || "0") +
                                  (projectAllowance.enabled
                                    ? parseInt(projectAllowance.amount || "0") *
                                      parseInt(projectDays || "0")
                                    : 0)
                                ).toLocaleString()}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <Checkbox
                            id="negotiable-project"
                            checked={negotiableProject}
                            onCheckedChange={(c) =>
                              setNegotiableProject(c === true)
                            }
                            className="data-[state=checked]:bg-[#007FFF] border-zinc-300 rounded"
                          />
                          <Label
                            htmlFor="negotiable-project"
                            className="text-sm text-zinc-600 cursor-pointer select-none font-medium"
                          >
                            Open to negotiation based on project scope
                          </Label>
                        </div>
                      </div>
                    )}

                    {/* Per Month Inputs */}
                    {paymentMode === "per-month" && (
                      <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                          <div className="space-y-2">
                            <Label className="text-zinc-700 font-medium text-sm">
                              Monthly Retainer
                            </Label>
                            <div className="relative group">
                              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-[#007FFF] transition-colors" />
                              <Input
                                type="number"
                                value={monthlyRate}
                                onChange={(e) => setMonthlyRate(e.target.value)}
                                placeholder="0"
                                className="pl-9 h-10  border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-all font-semibold rounded-lg text-zinc-900 placeholder:text-zinc-400 shadow-sm hover:border-zinc-300"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label className="text-zinc-700 font-medium text-sm">
                                Daily Allowance
                              </Label>
                              <Switch
                                className="data-[state=checked]:bg-[#007FFF] data-[state=unchecked]:bg-[#000000]"
                                checked={dayAllowance.enabled}
                                onCheckedChange={(v) =>
                                  setDayAllowance((p) => ({ ...p, enabled: v }))
                                }
                              />
                            </div>
                            {monthAllowance.enabled ? (
                              <div className="relative group">
                                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                                <Input
                                  className="pl-9 h-10  border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-all font-semibold rounded-lg text-zinc-900 placeholder:text-zinc-400 shadow-sm hover:border-zinc-300"
                                  type="number"
                                  value={monthAllowance.amount}
                                  onChange={(e) =>
                                    setMonthAllowance((p) => ({
                                      ...p,
                                      amount: e.target.value,
                                    }))
                                  }
                                />
                              </div>
                            ) : (
                              <div className="h-10 border border-dashed border-zinc-200 rounded-lg bg-zinc-50 flex items-center justify-center text-xs text-zinc-400">
                                Not Applicable
                              </div>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label className="text-zinc-700 font-medium text-sm">
                              Total Estimated Monthly
                            </Label>
                            <div className="relative">
                              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                              <div className="pl-9 h-10 bg-zinc-50 border border-zinc-200 rounded-lg flex items-center font-bold text-zinc-900">
                                {(
                                  parseInt(monthlyRate || "0") +
                                  (monthAllowance.enabled
                                    ? parseInt(monthAllowance.amount || "0") *
                                      30
                                    : 0)
                                ).toLocaleString()}
                              </div>
                            </div>
                            <p className="text-[10px] text-zinc-400 font-medium text-right pt-0.5">
                              *Based on 30 days
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <Checkbox
                            id="negotiable-month"
                            checked={negotiableProject}
                            onCheckedChange={(c) =>
                              setNegotiableProject(c === true)
                            }
                            className="data-[state=checked]:bg-[#007FFF] border-zinc-300 rounded"
                          />
                          <Label
                            htmlFor="negotiable-month"
                            className="text-sm text-zinc-600 cursor-pointer select-none font-medium"
                          >
                            Retainer is negotiable based on duration
                          </Label>
                        </div>
                      </div>
                    )}

                    {/* Per Day Inputs */}
                    {paymentMode === "per-day" && (
                      <div className="space-y-6 animate-in fade-in duration-300">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                          <div className="space-y-2">
                            <Label className="text-zinc-700 font-medium text-sm">
                              Daily Rate
                            </Label>
                            <div className="relative group">
                              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-[#007FFF] transition-colors" />
                              <Input
                                type="number"
                                value={perDayRate}
                                onChange={(e) => setPerDayRate(e.target.value)}
                                placeholder="0"
                                className="pl-9 h-10  border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-all font-semibold rounded-lg text-zinc-900 placeholder:text-zinc-400 shadow-sm hover:border-zinc-300"
                              />
                            </div>
                          </div>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between">
                              <Label className="text-zinc-700 font-medium text-sm">
                                Allowance / Convenience
                              </Label>
                              <Switch
                                checked={monthAllowance.enabled}
                                onCheckedChange={(v) =>
                                  setMonthAllowance((p) => ({
                                    ...p,
                                    enabled: v,
                                  }))
                                }
                              />
                            </div>
                            {dayAllowance.enabled ? (
                              <div className="relative group">
                                <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                                <Input
                                  className="pl-9 h-10  border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-all font-semibold rounded-lg text-zinc-900 placeholder:text-zinc-400 shadow-sm hover:border-zinc-300"
                                  type="number"
                                  value={dayAllowance.amount}
                                  onChange={(e) =>
                                    setDayAllowance((p) => ({
                                      ...p,
                                      amount: e.target.value,
                                    }))
                                  }
                                />
                              </div>
                            ) : (
                              <div className="h-10 border border-dashed border-zinc-200 rounded-lg bg-zinc-50 flex items-center justify-center text-xs text-zinc-400">
                                Not Applicable
                              </div>
                            )}
                          </div>
                          <div className="space-y-2">
                            <Label className="text-zinc-700 font-medium text-sm">
                              Total Billing Per Day
                            </Label>
                            <div className="relative">
                              <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
                              <div className="pl-9 h-10 bg-zinc-50 border border-zinc-200 rounded-lg flex items-center font-bold text-zinc-900">
                                {totalDayAmount.toLocaleString()}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pt-1">
                          <Checkbox
                            id="negotiable-day"
                            checked={negotiableDay}
                            onCheckedChange={(c) =>
                              setNegotiableDay(c === true)
                            }
                            className="data-[state=checked]:bg-[#007FFF] border-zinc-300 rounded"
                          />
                          <Label
                            htmlFor="negotiable-day"
                            className="text-sm text-zinc-600 cursor-pointer select-none font-medium"
                          >
                            Rate is negotiable
                          </Label>
                        </div>
                      </div>
                    )}

                    {/* Shooting Requirements */}
                    <div className="pt-4 border-t border-zinc-100">
                      <Label className="text-xs font-bold text-zinc-500 uppercase tracking-wider block mb-3">
                        {/* Entourage & Logistics */}
                      </Label>
                      <div className="bg-zinc-50 rounded-xl border border-dashed border-zinc-200 p-5 transition-all hover:border-[#007FFF]/30 hover:bg-[#007FFF]/5">
                        {/* Header with Counter */}
                        <div className="flex items-start justify-between mb-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <Label className="text-sm font-bold text-[#111827]">
                                Entourage & Logistics
                              </Label>
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                RIDER
                              </span>
                            </div>
                            <p className="text-xs text-zinc-500 max-w-[90%] font-medium">
                              Define your team and on-set requirements (Per
                              Diem/Batta applies).
                            </p>
                          </div>
                          <div className="px-2 py-1  rounded-md border border-zinc-200 text-[10px] font-semibold text-zinc-500 shadow-sm">
                            {shootingDayTags.length} Added
                          </div>
                        </div>

                        {/* Active Tags Grid */}
                        {shootingDayTags.length > 0 && (
                          <div className="flex flex-wrap gap-2 mb-6 animate-in fade-in slide-in-from-top-1 duration-200">
                            {shootingDayTags.map((tag) => (
                              <div
                                key={tag.label}
                                className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm group hover:border-zinc-300 transition-colors"
                              >
                                <span className={`mr-1.5 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${tag.category === "personal_staff" ? "bg-blue-100 text-blue-700" : "bg-amber-100 text-amber-700"}`}>
                                  {tag.category === "personal_staff" ? "Staff" : "Logistics"}
                                </span>
                                <span className="font-medium text-zinc-900">
                                  {tag.label}
                                </span>
                                <button
                                  onClick={() => removeTag(tag.label)}
                                  className="ml-2 p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                                >
                                  <X className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Input with Icon */}
                        <div className="flex gap-2 mb-4">
                          <div className="relative flex-1 group">
                            <Plus className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400 group-focus-within:text-[#007FFF] transition-colors" />
                            <Input
                              ref={newTagInputRef}
                              value={newTag}
                              onChange={(e) => setNewTag(e.target.value)}
                              onKeyPress={(e) =>
                                e.key === "Enter" &&
                                (e.preventDefault(), addTag())
                              }
                              placeholder="Add custom requirement..."
                              className=" pl-9 h-10 border-zinc-200 focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-all shadow-sm rounded-lg text-zinc-900 placeholder:text-zinc-400 hover:border-zinc-300"
                            />
                          </div>
                          <Select value={newTagCategory} onValueChange={setNewTagCategory}>
                            <SelectTrigger className="w-[150px] h-10 border-zinc-200 shadow-sm rounded-lg text-xs font-medium">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="personal_staff">Personal Staff</SelectItem>
                              <SelectItem value="logistics">Logistics</SelectItem>
                            </SelectContent>
                          </Select>
                          <Button
                            onClick={addTag}
                            className="bg-zinc-900 text-white h-10 hover:bg-black px-5 shadow-sm rounded-lg font-semibold"
                          >
                            Add
                          </Button>
                        </div>

                        {/* Categorized Suggestions */}
                        <div className="space-y-4 pt-2 border-t border-zinc-200/60">
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                            {/* Column 1: Staff */}
                            <div className="space-y-2">
                              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                                Personal Staff
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {[
                                  "Personal Spot Boy",
                                  "Personal Makeup Artist",
                                  "Personal Hair Stylist",
                                  "Manager",
                                  "Costume Assistant",
                                  "Bodyguards",
                                ]
                                  .filter((t) => !shootingDayTags.find((x) => x.label === t))
                                  .map((suggestion) => (
                                    <button
                                      key={suggestion}
                                      onClick={() => {
                                        setNewTag(suggestion);
                                        setNewTagCategory("personal_staff");
                                        newTagInputRef.current?.focus();
                                      }}
                                      className="px-2.5 py-1  border border-zinc-200 rounded-md text-xs font-medium text-zinc-600 hover:border-[#007FFF] hover:text-[#007FFF] hover:shadow-sm hover:-translate-y-0.5 active:translate-y-0 transition-all"
                                    >
                                      + {suggestion}
                                    </button>
                                  ))}
                              </div>
                            </div>

                            {/* Column 2: Logistics */}
                            <div className="space-y-2">
                              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                                Facilities & Logistics
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {[
                                  "Single Vanity Van",
                                  "Driver + Car",
                                  "Diet Food",
                                  "Business Class Travel",
                                  "5-Star Hotel Stay",
                                ]
                                  .filter((t) => !shootingDayTags.find((x) => x.label === t))
                                  .map((suggestion) => (
                                    <button
                                      key={suggestion}
                                      onClick={() => {
                                        setNewTag(suggestion);
                                        setNewTagCategory("logistics");
                                        newTagInputRef.current?.focus();
                                      }}
                                      className="px-2.5 py-1  border border-zinc-200 rounded-md text-xs font-medium text-zinc-600 hover:border-[#007FFF] hover:text-[#007FFF] hover:shadow-sm hover:-translate-y-0.5 active:translate-y-0 transition-all"
                                    >
                                      + {suggestion}
                                    </button>
                                  ))}
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Additional Notes */}
                    <div className="space-y-2">
                      <Label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">
                        Additional Notes
                      </Label>
                      <Textarea
                        value={additionalRequirements}
                        onChange={(e) =>
                          setAdditionalRequirements(e.target.value)
                        }
                        placeholder="Any specific requirements regarding shooting days, travel, etc..."
                        className="rounded-lg border-zinc-200 min-h-[80px] text-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10 shadow-sm hover:border-zinc-300 placeholder:text-zinc-400 text-zinc-900"
                      />
                    </div>
                  </div>
                </div>

                {/* SECTION 2: WORK PREFERENCES */}
                <div className="space-y-4 pt-4 border-t border-zinc-100">
                  <div className="flex items-center gap-2 pb-2 border-b border-zinc-100">
                    <h4 className="text-[#111827] font-semibold text-sm">
                      Work Preferences
                    </h4>
                  </div>

                  <div className="space-y-6">
                    {/* Internship */}
                    <div
                      className={`p-5 rounded-xl border transition-all duration-200 ${internshipOpen ? "bg-[#007FFF]/5 border-[#007FFF]/30 shadow-sm" : " border-zinc-200"}`}
                    >
                      {/* Header Row: Title & Toggle */}
                      <div className="flex items-start justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#111827]">
                              Open to Unpaid / Internship Projects?
                            </span>
                            {internshipOpen && (
                              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#007FFF]/10 text-[#007FFF] border border-[#007FFF]/20">
                                ACTIVE
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-zinc-500 leading-relaxed max-w-lg font-medium">
                            Indicates availability for{" "}
                            <span className="font-semibold text-zinc-700">
                              non-paid work
                            </span>{" "}
                            (e.g., Student Films, Festival Shorts).
                          </p>
                        </div>

                        <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-lg shrink-0">
                          <button
                            onClick={() => setInternshipOpen(true)}
                            className={`px-5 py-2 text-xs font-bold rounded-md transition-all shadow-sm ${
                              internshipOpen
                                ? " text-[#007FFF] bg-white ring-1 ring-black/5"
                                : "text-zinc-500 hover:text-zinc-700 hover:bg-zinc-200/50 shadow-none"
                            }`}
                          >
                            Yes
                          </button>
                          <button
                            onClick={() => setInternshipOpen(false)}
                            className={`px-5 py-2 text-xs font-bold rounded-md transition-all shadow-sm ${
                              !internshipOpen
                                ? " text-zinc-900 bg-white ring-1 ring-black/5"
                                : "text-zinc-500 hover:text-zinc-700 hover:bg-zinc-200/50 shadow-none"
                            }`}
                          >
                            No
                          </button>
                        </div>
                      </div>

                      {/* Full Width Note */}
                      {internshipOpen && (
                        <div className="mt-4 pt-4 border-t border-[#007FFF]/20 animate-in fade-in slide-in-from-top-2">
                          <div className="flex items-start gap-3 /60 p-3 rounded-lg border border-[#007FFF]/20">
                            <AlertCircle className="w-5 h-5 text-[#007FFF] shrink-0 mt-0.5" />
                            <div className="text-sm text-zinc-700 font-medium text-[12px]">
                              <span className="font-bold text-[#007FFF]">
                                Note:
                              </span>{" "}
                              Selecting &quot;Yes&quot; waives your professional
                              fee. However, standard industry practice requires
                              Production to{" "}
                              <span className="font-bold text-[#111827]">
                                cover all logistics
                              </span>{" "}
                              (Travel, Food & Accommodation).
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* SECTION 3: PAYMENT TERMS */}
                <div className="space-y-4 pt-4 border-t border-zinc-100">
                  <div className="flex items-center gap-2 pb-2 border-b border-zinc-100">
                    <h4 className="text-[#111827] font-semibold text-sm">
                      Payment Preferences
                    </h4>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label className="text-zinc-700 font-medium text-sm">
                        Preferred Currency
                      </Label>
                      <div className="h-10 bg-zinc-50 border border-zinc-200 rounded-lg flex items-center px-3 text-sm font-medium text-zinc-500 cursor-not-allowed select-none">
                        <IndianRupee className="w-4 h-4 mr-2 text-zinc-400" />
                        <span>INR (Indian Rupee)</span>
                        <span className="ml-auto text-[10px] bg-zinc-200 px-1.5 py-0.5 rounded text-zinc-500 font-bold">
                          ONLY
                        </span>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label className="text-zinc-700 font-medium text-sm">
                        Payment Cycle
                      </Label>
                      <Select
                        value={form.paymentCycle}
                        onValueChange={(v) => updateForm("paymentCycle", v)}
                      >
                        <SelectTrigger className="h-10 rounded-lg border-zinc-200  font-medium">
                          <SelectValue placeholder="Select terms" />
                        </SelectTrigger>

                        <SelectContent>
                          {paymentCycles.map((item: any) => (
                            <SelectItem key={item.id} value={item.id}>
                              {item.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-zinc-700 font-medium text-sm">
                        Overtime (OT) Policy
                      </Label>
                      <Select
                        value={form.otPolicy}
                        onValueChange={(v) => updateForm("otPolicy", v)}
                      >
                        <SelectTrigger className="h-10 rounded-lg border-zinc-200  font-medium">
                          <SelectValue placeholder="Select OT policy" />
                        </SelectTrigger>

                        <SelectContent>
                          {otPolicies.map((item: any) => (
                            <SelectItem key={item.id} value={item.id}>
                              {item.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-zinc-700 font-medium text-sm">
                        Taxation (GST)
                      </Label>
                      <Select
                        value={form.taxation}
                        onValueChange={(v) => updateForm("taxation", v)}
                      >
                        <SelectTrigger className="h-10 rounded-lg border-zinc-200  font-medium">
                          <SelectValue placeholder="Select tax status" />
                        </SelectTrigger>

                        <SelectContent>
                          {taxations.map((item: any) => (
                            <SelectItem key={item.id} value={item.id}>
                              {item.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="col-span-1 sm:col-span-2 space-y-2">
                      <Label className="text-zinc-700 font-medium text-sm">
                        Cancellation & Additional Terms
                      </Label>
                      <Textarea
                        id="paymentNotes"
                        value={form.cancellationTerms}
                        onChange={(e) =>
                          updateForm("cancellationTerms", e.target.value)
                        }
                        placeholder="Mention cancellation fees, travel/stay requirements (if outstation), food preferences, or specific payment milestones..."
                        className="rounded-lg border-zinc-200 min-h-[80px] text-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-shadow  text-zinc-900 placeholder:text-zinc-400 hover:border-zinc-300 shadow-sm"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </details>
        </Card>

        {/* SECTION 2: Receiving Details */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
            <h2 className="text-lg font-bold text-gray-900">
              Receiving Details
            </h2>
          </div>

          <Card className="rounded-xl border border-zinc-200 shadow-sm  overflow-hidden">
            <div className="divide-y divide-zinc-100">
              {/* Bank Account Details Section */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#007FFF]/10 flex items-center justify-center text-[#007FFF]">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-zinc-900 font-bold text-base">
                        Bank Account Details
                      </h3>
                      <p className="text-xs text-zinc-500 font-medium mt-0.5">
                        Link your primary bank account for payouts
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={showBankDetails}
                    onCheckedChange={setShowBankDetails}
                    className="data-[state=checked]:bg-[#007FFF] data-[state=unchecked]:bg-[#000000]"
                  />
                </div>

                {showBankDetails && (
                  <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="col-span-1 md:col-span-2 space-y-2">
                        <Label
                          htmlFor="accountHolderName"
                          className="text-zinc-700 text-sm font-medium"
                        >
                          Account Holder Name{" "}
                          <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="accountHolderName"
                          value={form.billingName}
                          onChange={(e) =>
                            updateForm("billingName", e.target.value)
                          }
                          placeholder="Full name as per bank records"
                          className="rounded-lg border-zinc-200 h-10  text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-shadow"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="bankName"
                          className="text-zinc-700 text-sm font-medium"
                        >
                          Bank Name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="bankName"
                          value={form.bankName}
                          onChange={(e) =>
                            updateForm("bankName", e.target.value)
                          }
                          placeholder="e.g., HDFC Bank, ICICI Bank"
                          className="rounded-lg border-zinc-200 h-10  text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-shadow"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="accountNumber"
                          className="text-zinc-700 text-sm font-medium"
                        >
                          Account Number <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="accountNumber"
                          type="text"
                          value={form.accountNumber}
                          onChange={(e) =>
                            updateForm("accountNumber", e.target.value)
                          }
                          placeholder="Enter account number"
                          className="rounded-lg border-zinc-200 h-10  text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-shadow"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="confirmAccount"
                          className="text-zinc-700 text-sm font-medium"
                        >
                          Confirm Account Number{" "}
                          <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="confirmAccount"
                          type="text"
                          placeholder="Re-enter account number"
                          className="rounded-lg border-zinc-200 h-10  text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-shadow"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="ifscCode"
                          className="text-zinc-700 text-sm font-medium"
                        >
                          IFSC Code <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id="ifscCode"
                          value={form.ifscCode}
                          onChange={(e) =>
                            updateForm("ifscCode", e.target.value)
                          }
                          placeholder="e.g., HDFC0001234"
                          className="rounded-lg border-zinc-200 h-10  text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-shadow"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="branchName"
                          className="text-zinc-700 text-sm font-medium"
                        >
                          Branch Name
                        </Label>
                        <Input
                          id="branchName"
                          placeholder="e.g., Bandra West"
                          className="rounded-lg border-zinc-200 h-10  text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-shadow"
                        />
                      </div>
                    </div>

                    <div className="mt-6 p-4 bg-[#007FFF]/5 border border-[#007FFF]/20 rounded-lg flex items-start gap-3">
                      <Shield className="w-5 h-5 text-[#007FFF] mt-0.5 flex-shrink-0" />
                      <p className="text-sm text-zinc-700">
                        <span className="font-semibold text-[#007FFF]">
                          Secure Storage:
                        </span>{" "}
                        Your bank details are encrypted and stored securely.
                        They will only be shared with verified production houses
                        after contract signing.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* UPI & QR Code Section */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#007FFF]/10 flex items-center justify-center text-[#007FFF]">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-zinc-900 font-bold text-base">
                        UPI & QR Code
                      </h3>
                      <p className="text-xs text-zinc-500 font-medium mt-0.5">
                        For quick small payments and daily allowances
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={showUpiDetails}
                    onCheckedChange={setShowUpiDetails}
                    className="data-[state=checked]:bg-[#007FFF] data-[state=unchecked]:bg-[#5a3333]"
                  />
                </div>

                {showUpiDetails && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="space-y-2">
                      <Label
                        htmlFor="upiId"
                        className="text-zinc-700 text-sm font-medium"
                      >
                        UPI ID
                      </Label>
                      <Input
                        id="upiId"
                        placeholder="username@bank"
                        value={form.upiId}
                        onChange={(e) => updateForm("upiId", e.target.value)}
                        className="rounded-lg border-zinc-200 h-10  text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-shadow"
                      />
                      <p className="text-xs text-zinc-500 font-medium">
                        Enter your VPA (Virtual Payment Address) for direct UPI
                        transfers.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-zinc-700 text-sm font-medium">
                        UPI QR Code
                      </Label>

                      <div
                        onClick={() => upiInputRef.current?.click()}
                        className={`border border-dashed rounded-xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all group ${
                          upiQrPreview || upiQrUrl
                            ? "border-zinc-300 bg-white"
                            : "border-zinc-300 hover:bg-zinc-50 hover:border-[#007FFF]/50"
                        }`}
                      >
                        {!upiQrPreview && !upiQrUrl ? (
                          <>
                            <div className="w-12 h-12 bg-zinc-50 rounded-full flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                              <CreditCard className="w-6 h-6 text-[#007FFF]" />
                            </div>
                            <span className="text-sm font-semibold text-zinc-900">
                              Upload QR Code
                            </span>
                            <span className="text-xs text-zinc-500 font-medium mt-1">
                              PNG or JPG
                            </span>
                          </>
                        ) : (
                          <div className="relative w-full max-w-[160px]">
                            <Image
                              src={upiQrPreview || upiQrUrl!}
                              alt="UPI QR Preview"
                              width={160}
                              height={160}
                              unoptimized
                              className="rounded-lg border border-zinc-200 object-contain mx-auto"
                            />

                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (upiQrPreview)
                                  URL.revokeObjectURL(upiQrPreview);
                                setUpiQrPreview(null);
                                setUpiQrFile(null);
                                setUpiQrUrl(null);
                                if (upiInputRef.current)
                                  upiInputRef.current.value = "";
                              }}
                              className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow hover:bg-zinc-100"
                            >
                              <X className="w-4 h-4 text-zinc-600" />
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Hidden file input */}
                      <Input
                        ref={upiInputRef}
                        type="file"
                        accept="image/png, image/jpeg"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;

                          if (file.size > 2 * 1024 * 1024) {
                            alert("Max file size is 2MB");
                            return;
                          }

                          const previewUrl = URL.createObjectURL(file);

                          setUpiQrFile(file);
                          setUpiQrPreview(previewUrl);
                          setUpiQrUrl(null); // hide backend image when new upload
                        }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Payment Gateways & Wallets Section */}
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#007FFF]/10 flex items-center justify-center text-[#007FFF]">
                      <CreditCard className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-zinc-900 font-bold text-base">
                        Payment Gateways & Wallets
                      </h3>
                      <p className="text-xs text-zinc-500 font-medium mt-0.5">
                        Alternative payment methods
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={showGatewayDetails}
                    onCheckedChange={setShowGatewayDetails}
                    className="data-[state=checked]:bg-[#007FFF] data-[state=unchecked]:bg-[#000000]"
                  />
                </div>

                {showGatewayDetails && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="space-y-2">
                      <Label
                        htmlFor="phonePayNumber"
                        className="text-zinc-700 text-sm font-medium"
                      >
                        PhonePe / GPay Number
                      </Label>
                      <Input
                        id="phonePayNumber"
                        placeholder="+91 98765 43210"
                        className="rounded-lg border-zinc-200 h-10  text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-shadow"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="paytmNumber"
                        className="text-zinc-700 text-sm font-medium"
                      >
                        Paytm Number
                      </Label>
                      <Input
                        id="paytmNumber"
                        placeholder="+91 98765 43210"
                        className="rounded-lg border-zinc-200 h-10  text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-shadow"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="paypalEmail"
                        className="text-zinc-700 text-sm font-medium"
                      >
                        PayPal Email{" "}
                        <span className="text-zinc-400 font-normal">
                          (Optional)
                        </span>
                      </Label>
                      <Input
                        id="paypalEmail"
                        type="email"
                        placeholder="email@example.com"
                        className="rounded-lg border-zinc-200 h-10  text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-shadow"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="razorpayId"
                        className="text-zinc-700 text-sm font-medium"
                      >
                        Razorpay Linked Account{" "}
                        <span className="text-zinc-400 font-normal">
                          (Optional)
                        </span>
                      </Label>
                      <Input
                        id="razorpayId"
                        placeholder="Account ID"
                        className="rounded-lg border-zinc-200 h-10  text-zinc-900 shadow-sm focus:border-[#007FFF] focus:ring-[#007FFF]/10 transition-shadow"
                      />
                    </div>

                    <div className="col-span-1 md:col-span-2">
                      <p className="text-xs text-zinc-500 font-medium">
                        Digital payment options for quick advances or
                        international payments.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </Card>
        </div>

        {/* SECTION 3: Billing & Invoicing */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 pb-2 border-b border-gray-200">
            <h2 className="text-lg font-bold text-gray-900">
              Invoice & Billing Preferences
            </h2>
          </div>

          <Card className="rounded-xl border border-[#E5E7EB] shadow-sm overflow-hidden ">
            <div
              className="flex items-center justify-between p-6 cursor-pointer  hover:bg-gray-50/50 transition-colors"
              onClick={() => setShowTaxBilling(!showTaxBilling)}
            >
              <div className="flex items-center gap-3">
                <Building2 className="w-5 h-5 text-[#4880FF]" />
                <div className="flex items-center gap-2">
                  <h3 className="text-[#111827] font-semibold text-base text-[20px]">
                    Tax & Billing Information
                  </h3>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-medium border border-amber-100">
                    Required
                  </span>
                </div>
              </div>
              <Switch
                checked={showTaxBilling}
                onCheckedChange={setShowTaxBilling}
                className="data-[state=checked]:bg-[#007FFF] data-[state=unchecked]:bg-[#000000]"
              />
            </div>

            {showTaxBilling && (
              <div className="px-6 pb-6 pt-0 border-t border-gray-100 animate-in fade-in slide-in-from-top-1 duration-200">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  {/* Alert Info Box */}
                  <div className="col-span-1 md:col-span-2 flex items-start gap-3 p-3 bg-[#EFF6FF] border-l-4 border-[#2563EB] rounded-r-lg shadow-sm">
                    <AlertCircle className="w-5 h-5 text-[#2563EB] flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-[#1E40AF]">
                      Accurate tax and address information is required for legal
                      payments and invoicing. Incorrect details may delay
                      payments.
                    </p>
                  </div>

                  {/* Billing Name */}
                  <div className="col-span-1 md:col-span-2 space-y-2">
                    <Label
                      htmlFor="billingName"
                      className="text-zinc-900 font-semibold text-sm"
                    >
                      Billing Name *
                    </Label>
                    <Input
                      id="billingName"
                      value={form.billingName}
                      onChange={(e) =>
                        updateForm("billingName", e.target.value)
                      }
                      placeholder="Registered Name for Billing"
                      className="rounded-lg border-zinc-200 h-10  text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                    />
                  </div>

                  {/* Tax Fields */}
                  <div className="space-y-2">
                    <Label
                      htmlFor="panNumber"
                      className="text-zinc-900 font-semibold text-sm"
                    >
                      PAN Number *
                    </Label>
                    <Input
                      id="panNumber"
                      value={form.panNumber}
                      onChange={(e) => updateForm("panNumber", e.target.value)}
                      placeholder="ABCDE1234F"
                      className="rounded-lg border-zinc-200 h-10  text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="gstNumber"
                      className="text-zinc-900 font-semibold text-sm"
                    >
                      GST Number (if registered)
                    </Label>
                    <Input
                      id="gstNumber"
                      value={form.gstNumber}
                      onChange={(e) => updateForm("gstNumber", e.target.value)}
                      placeholder="22AAAAA0000A1Z5"
                      className="rounded-lg border-zinc-200 h-10  text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="gstNumber"
                      className="text-zinc-900 font-semibold text-sm"
                    >
                      TAN Number
                    </Label>
                    <Input
                      id="tanNumber"
                      value={form.tanNumber}
                      onChange={(e) => updateForm("tanNumber", e.target.value)}
                      placeholder="PDES03028F"
                      className="rounded-lg border-zinc-200 h-10  text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="tdsApplicable"
                      className="text-zinc-900 font-semibold text-sm"
                    >
                      TDS Deduction Applicable?
                    </Label>
                    <Select
                      value={form.tdsType}
                      onValueChange={(v) => updateForm("tdsType", v)}
                    >
                      <SelectTrigger className="rounded-lg border-zinc-200 h-10  text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-lg border-zinc-200">
                        <SelectItem value="yes">Yes - Standard TDS</SelectItem>
                        <SelectItem value="no">No - Exempt</SelectItem>
                        <SelectItem value="lower">
                          Lower TDS (Certificate Available)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="businessType"
                      className="text-zinc-900 font-semibold text-sm"
                    >
                      Business Type
                    </Label>
                    <Select
                      value={form.businessType}
                      onValueChange={(v) => updateForm("businessType", v)}
                    >
                      <SelectTrigger className="rounded-lg border-zinc-200 h-10  text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                        <SelectValue placeholder="Select business type" />
                      </SelectTrigger>

                      <SelectContent className="rounded-lg border-zinc-200">
                        {BUSINESS_TYPE_CHOICES.map((item) => (
                          <SelectItem key={item.id} value={item.id}>
                            {item.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Address Fields */}
                  <div className="col-span-1 md:col-span-2 space-y-2">
                    <Label
                      htmlFor="addressLine1"
                      className="text-zinc-900 font-semibold text-sm"
                    >
                      Address Line 1 *
                    </Label>
                    <Input
                      id="addressLine1"
                      value={form.addressLine1}
                      onChange={(e) =>
                        updateForm("addressLine1", e.target.value)
                      }
                      placeholder="Building, Street, Area"
                      className="rounded-lg border-zinc-200 h-10  text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                    />
                  </div>

                  <div className="col-span-1 md:col-span-2 space-y-2">
                    <Label
                      htmlFor="addressLine2"
                      className="text-zinc-900 font-semibold text-sm"
                    >
                      Address Line 2
                    </Label>
                    <Input
                      id="addressLine2"
                      value={form.addressLine2}
                      onChange={(e) =>
                        updateForm("addressLine2", e.target.value)
                      }
                      placeholder="Landmark, etc."
                      className="rounded-lg border-zinc-200 h-10  text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="city"
                      className="text-zinc-900 font-semibold text-sm"
                    >
                      City *
                    </Label>
                    <Input
                      id="city"
                      value={form.city}
                      onChange={(e) => updateForm("city", e.target.value)}
                      placeholder="Mumbai"
                      className="rounded-lg border-zinc-200 h-10  text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                    />
                  </div>

                  <div className="space-y-2">
                    <SelectField
                      label="State"
                      options={states}
                      value={form.state}
                      onValueChange={(value) => updateForm("state", value)}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="pincode"
                      className="text-zinc-900 font-semibold text-sm"
                    >
                      Pincode *
                    </Label>
                    <Input
                      id="pincode"
                      value={form.pincode}
                      onChange={(e) => updateForm("pincode", e.target.value)}
                      placeholder="400001"
                      className="rounded-lg border-zinc-200 h-10  text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="country"
                      className="text-zinc-900 font-semibold text-sm"
                    >
                      Country
                    </Label>
                    <Input
                      id="country"
                      defaultValue="India"
                      disabled
                      className="rounded-lg border-zinc-200 h-10 bg-gray-50 text-zinc-500"
                    />
                  </div>

                  {/* Divider */}
                  <div className="col-span-1 md:col-span-2 border-t border-dashed border-gray-200"></div>

                  {/* Invoice Preferences (Merged) */}
                  <div className="space-y-2">
                    <Label
                      htmlFor="billingEmail"
                      className="text-zinc-900 font-semibold text-sm"
                    >
                      Billing Email
                    </Label>
                    <Input
                      id="billingEmail"
                      type="email"
                      value={form.billingEmail}
                      onChange={(e) =>
                        updateForm("billingEmail", e.target.value)
                      }
                      placeholder="billing@example.com"
                      className="rounded-lg border-zinc-200 h-10  text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="invoiceFormat"
                      className="text-zinc-900 font-semibold text-sm"
                    >
                      Invoice Format
                    </Label>
                    <Select
                      value={form.invoiceFormat}
                      onValueChange={(v) => updateForm("invoiceFormat", v)}
                    >
                      <SelectTrigger className="rounded-lg border-zinc-200 h-10  text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-lg border-zinc-200">
                        <SelectItem value="standard">
                          Standard Invoice
                        </SelectItem>
                        <SelectItem value="gst">GST Invoice</SelectItem>
                        <SelectItem value="proforma">
                          Proforma Invoice
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* <div className="col-span-1 md:col-span-2 space-y-3">
                    <Label className="text-zinc-900 font-semibold text-sm">
                      Payment Method Preferences
                    </Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <label className="flex items-center gap-2 text-sm p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors">
                        <input
                          type="checkbox"
                          className="w-4 h-4 rounded border-gray-300 text-[#007FFF] focus:ring-[#007FFF]"
                          checked={preferredBankTransfer}
                          onChange={(e) =>
                            setPreferredBankTransfer(e.target.checked)
                          }
                        />
                        <span className="text-gray-700 font-medium">
                          Bank Transfer / NEFT / RTGS
                        </span>
                      </label>
                    </div>
                  </div> */}
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Right Column - Summary & Tips */}
      <div className="col-span-1">
        <div className="sticky top-6 space-y-6">
          <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
            <div className="flex items-center gap-2 mb-4">
              <IndianRupee className="w-5 h-5 text-[#4880FF]" />
              <h3 className="text-[#111827] font-semibold text-base">
                Payment Summary
              </h3>
            </div>
            <div className="space-y-3">
              <div className="p-3 bg-gradient-to-br from-[#4880FF] to-[#3D6FE6] rounded-lg text-white">
                <p className="text-xs mb-1 opacity-90">Current Rate</p>
                <p className="text-2xl font-bold">
                  {paymentMode === "per-project" &&
                    `₹${parseInt(projectAmount || "0").toLocaleString()}`}
                  {paymentMode === "per-month" &&
                    `₹${parseInt(monthlyRate || "0").toLocaleString()}/mo`}
                  {paymentMode === "per-day" &&
                    `₹${totalDayAmount.toLocaleString()}/day`}
                </p>
                <p className="text-xs mt-1 opacity-75">
                  {paymentMode === "per-project" &&
                    `${projectDays} days project`}
                  {paymentMode === "per-month" && `Monthly Retainer`}
                  {paymentMode === "per-day" && `Includes Daily Allowance`}
                </p>
              </div>
              <div className="p-3 bg-[#F9FAFB] rounded-lg">
                <p className="text-xs text-[#6B7280] mb-1">Negotiable</p>
                <p className="text-sm font-semibold text-[#111827]">
                  {paymentMode === "per-day"
                    ? negotiableDay
                      ? "Yes"
                      : "No"
                    : negotiableProject
                      ? "Yes"
                      : "No"}
                </p>
              </div>
              <div className="p-3 bg-[#F9FAFB] rounded-lg">
                <p className="text-xs text-[#6B7280] mb-1">Show to Director</p>
                <p className="text-sm font-semibold text-[#111827]">
                  {showToDirector ? "Visible" : "Hidden"}
                </p>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-[#E5E7EB]">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-[#6B7280]">Profile Completion</span>
                <span className="text-[#10B981] font-medium">85%</span>
              </div>
              <div className="w-full bg-[#E5E7EB] rounded-full h-2">
                <div
                  className="bg-[#10B981] h-2 rounded-full"
                  style={{ width: "85%" }}
                ></div>
              </div>
            </div>
          </Card>

          <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm  sticky top-32">
            <h3 className="text-[#111827] font-semibold text-sm mb-3">
              💡 Payment Tips
            </h3>
            <ul className="space-y-2 text-xs text-[#6B7280]">
              <li className="flex gap-2">
                <span className="text-[#4880FF]">•</span>
                <span>Set clear payment structures to avoid confusion</span>
              </li>
              <li className="flex gap-2">
                <span>
                  Use &quot;Show to director&quot; to control rate visibility
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#4880FF]">•</span>
                <span>
                  Negotiate rates based on project budget and duration
                </span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#4880FF]">•</span>
                <span>Add shooting day specifics to clarify requirements</span>
              </li>
              <li className="flex gap-2">
                <span className="text-[#4880FF]">•</span>
                <span>
                  Keep bank and UPI details updated for quick payments
                </span>
              </li>
            </ul>
          </Card>

          <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm  sticky top-6">
            <h3 className="text-[#111827] font-semibold text-sm mb-3">
              🔒 Security Notice
            </h3>
            <p className="text-xs text-[#6B7280] leading-relaxed">
              Your financial information is encrypted using bank-grade security.
              Payment details are only shared with production houses you
              explicitly approve after contract verification.
            </p>
          </Card>
        </div>
      </div>
      {/* <Button className="col-span-1" onClick={handleSubmit}>
        Save Payment Details
      </Button> */}
    </div>
  );
}
