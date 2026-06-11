"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ChevronDown,
  IndianRupee,
  Building2,
  Info,
  Lightbulb,
  Lock,
  Building as BuildingIcon,
  CreditCard,
  Shield,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { TextField } from "@/features/cast-crew/custom-ui/TextField";
import { SelectField } from "@/features/cast-crew/custom-ui/SelectField";
import { TextareaField } from "@/features/cast-crew/custom-ui/TextareaField";
import { api } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { Check, Plus, X } from "lucide-react";
import { BUSINESS_TYPE_CHOICES } from "./PaymentDetails";
import toast from "react-hot-toast";

interface PaymentDetailsTabProps {
  onRegisterSave: (config: { fn: () => void; isLoading: boolean }) => void;
}

type LookupOption = { id: string; name: string };

type RateMode = "per_project" | "per_day" | "per_month";

interface RateConfig {
  totalFee: string;
  durationDays: string;
  dailyAllowanceEnabled: boolean;
  dailyAllowance: string;
  isNegotiable: boolean;
}

const EMPTY_RATE: RateConfig = {
  totalFee: "",
  durationDays: "",
  dailyAllowanceEnabled: true,
  dailyAllowance: "",
  isNegotiable: true,
};

const PERSONAL_STAFF_SUGGESTIONS = [
  "Personal Spot Boy",
  "Personal Makeup Artist",
  "Personal Hair Stylist",
  "Manager",
  "Costume Assistant",
  "Bodyguards",
];

const FACILITIES_SUGGESTIONS = [
  "Single Vanity Van",
  "Driver + Car",
  "Diet Food",
  "Business Class Travel",
  "5-Star Hotel Stay",
];

// BE enum (per /accounts/payment-details/ schema) is just two values:
//   everyone — visible to all
//   producer — visible to verified producers only
// The legacy FE had a 3rd "Private (Only Me)" option that the BE doesn't
// support, so it's been removed here. Documented in the gaps doc.
const VISIBILITY_OPTIONS: LookupOption[] = [
  { id: "everyone", name: "Everyone" },
  { id: "producer", name: "Verified Producers" },
];

const WORK_TYPE_OPTIONS: LookupOption[] = [
  { id: "full_time", name: "Full-time" },
  { id: "freelance", name: "Freelance" },
  { id: "both", name: "Open to both" },
];

const CURRENCY_OPTIONS: LookupOption[] = [
  { id: "INR", name: "INR (Indian Rupee)" },
  { id: "USD", name: "USD (US Dollar)" },
];

// Master-data is fetched from /audition-projects/payment-master/ on
// mount (see fetchPaymentMaster). No hardcoded fallbacks — the older
// fallback string IDs ("milestone", "after_10_hours", etc.) were NOT
// valid UUIDs and caused the BE to 400 the save when picked. The
// dropdowns just show empty until the API responds (a few hundred ms).

export function PaymentDetailsTab({
  onRegisterSave,
}: PaymentDetailsTabProps) {
  /* ---- Section open/close ---- */
  const [isOpenCommercials, setIsOpenCommercials] = useState(true);

  /* ---- Visibility ---- */
  const [visibility, setVisibility] = useState("everyone");

  /* ---- Standard Rates ---- */
  // Only Per Project is enabled by default. Per Day / Per Month start
  // as "+ Add" pills — clicking them adds the mode AND makes it active.
  // Clicking the × on an active pill removes it from `enabledModes`
  // (data per mode is preserved so re-adding restores the values).
  const [activeMode, setActiveMode] = useState<RateMode>("per_project");
  const [enabledModes, setEnabledModes] = useState<RateMode[]>([
    "per_project",
  ]);
  const [rates, setRates] = useState<Record<RateMode, RateConfig>>({
    per_project: { ...EMPTY_RATE },
    per_day: { ...EMPTY_RATE, durationDays: "" },
    per_month: { ...EMPTY_RATE },
  });

  /* ---- Entourage & Logistics ---- */
  const [entourageItems, setEntourageItems] = useState<string[]>([]);
  const [newEntourageItem, setNewEntourageItem] = useState("");

  /* ---- Additional notes ---- */
  const [additionalNotes, setAdditionalNotes] = useState("");

  /* ---- Work Preferences ---- */
  const [openToUnpaid, setOpenToUnpaid] = useState<"yes" | "no">("no");

  /* ---- Payment Preferences ---- */
  const [currency, setCurrency] = useState("INR");
  const [paymentCycle, setPaymentCycle] = useState("");
  const [otPolicy, setOtPolicy] = useState("");
  const [taxation, setTaxation] = useState("");
  const [cancellationTerms, setCancellationTerms] = useState("");

  /* ---- Receiving Details: Bank Account ---- */
  const [bankEnabled, setBankEnabled] = useState(true);
  const [bankForm, setBankForm] = useState({
    accountHolderName: "",
    bankName: "",
    accountType: "savings",
    accountNumber: "",
    confirmAccountNumber: "",
    ifscCode: "",
    branchName: "",
  });

  /* ---- Receiving Details: UPI ---- */
  const [upiEnabled, setUpiEnabled] = useState(true);
  const [upiId, setUpiId] = useState("");
  const [upiQrFile, setUpiQrFile] = useState<File | null>(null);
  const [upiQrPreview, setUpiQrPreview] = useState<string | null>(null);

  /* ---- Receiving Details: Gateways ---- */
  const [gatewaysEnabled, setGatewaysEnabled] = useState(true);
  const [gatewayForm, setGatewayForm] = useState({
    phonepe: "",
    paytm: "",
    paypal: "",
    razorpay: "",
  });

  /* ---- Invoice & Billing Preferences ---- */
  const [taxEnabled, setTaxEnabled] = useState(true);
  const [taxForm, setTaxForm] = useState({
    billingName: "",
    panNumber: "",
    gstNumber: "",
    tdsType: "yes",
    businessType: "individual",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    pincode: "",
    country: "India",
    billingEmail: "",
    invoiceFormat: "standard_invoice",
  });
  const [paymentMethods, setPaymentMethods] = useState({
    bankTransfer: true,
    upi: true,
    cheque: false,
    cash: false,
  });

  /* ---- Lookups (populated from /audition-projects/payment-master/) ---- */
  const [paymentCycles, setPaymentCycles] = useState<LookupOption[]>([]);
  const [otPolicies, setOtPolicies] = useState<LookupOption[]>([]);
  const [taxations, setTaxations] = useState<LookupOption[]>([]);

  /* ---- Save state ---- */
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadLookups();
    loadExistingPaymentDetails();
  }, []);

  /* ---- GET existing /accounts/payment-details/ on mount ----
     Maps the BE schema back into the per-section FE state. Bill rates
     come as an array of { billing_type, ...mode-specific fields } — we
     fan that out into the per-mode `rates` map and seed `enabledModes`
     so the user lands on whichever modes they had previously saved. */
  const loadExistingPaymentDetails = async () => {
    try {
      const res: any = await api.get("/accounts/payment-details/");
      const data = res?.data ?? res;
      const payment = data?.payment_details ?? {};
      const billing = data?.billing_details ?? {};

      if (payment.visibility) setVisibility(payment.visibility);
      if (typeof payment.open_to_unpaid_internship === "boolean") {
        setOpenToUnpaid(payment.open_to_unpaid_internship ? "yes" : "no");
      }
      if (payment.preferred_currency) setCurrency(payment.preferred_currency);
      if (payment.cancellation_terms)
        setCancellationTerms(payment.cancellation_terms);
      if (payment.payment_cycle) setPaymentCycle(payment.payment_cycle);
      if (payment.crew_ot_policy) setOtPolicy(payment.crew_ot_policy);
      if (payment.crew_taxation) setTaxation(payment.crew_taxation);

      const bills: any[] = Array.isArray(payment.bill_rates)
        ? payment.bill_rates
        : [];
      if (bills.length) {
        const modes: RateMode[] = [];
        const nextRates: Record<RateMode, RateConfig> = {
          per_project: { ...EMPTY_RATE },
          per_day: { ...EMPTY_RATE },
          per_month: { ...EMPTY_RATE },
        };
        for (const br of bills) {
          if (br.billing_type === "per_project") {
            modes.push("per_project");
            nextRates.per_project = {
              totalFee: br.total_project_fee?.toString() ?? "",
              durationDays:
                br.duration_days != null ? String(br.duration_days) : "",
              dailyAllowanceEnabled: br.has_daily_allowance ?? true,
              dailyAllowance: br.daily_allowance?.toString() ?? "",
              isNegotiable: br.open_to_negotation ?? true,
            };
          } else if (br.billing_type === "per_day") {
            modes.push("per_day");
            nextRates.per_day = {
              totalFee: br.daily_rate?.toString() ?? "",
              durationDays: "",
              dailyAllowanceEnabled: br.has_daily_allowance ?? true,
              dailyAllowance: br.daily_allowance?.toString() ?? "",
              isNegotiable: br.rate_is_negotiable ?? false,
            };
          } else if (br.billing_type === "per_month") {
            modes.push("per_month");
            nextRates.per_month = {
              totalFee: br.monthly_retainer?.toString() ?? "",
              durationDays: "",
              dailyAllowanceEnabled: br.has_daily_allowance ?? true,
              dailyAllowance: br.monthly_daily_allowance?.toString() ?? "",
              isNegotiable: br.retainer_is_negotiable ?? false,
            };
          }
        }
        if (modes.length) {
          setEnabledModes(modes);
          setActiveMode(modes[0]);
        }
        setRates(nextRates);
      }

      // billing_details → bank/UPI/tax sub-forms
      setBankForm((prev) => ({
        ...prev,
        accountHolderName: billing.account_holder_name ?? "",
        bankName: billing.bank_name ?? "",
        accountType: BANK_ACCOUNT_TYPE_FROM_BE(billing.account_type),
        accountNumber: billing.account_number ?? "",
        confirmAccountNumber: billing.account_number ?? "",
        ifscCode: billing.ifsc_code ?? "",
        branchName: billing.bank_branch ?? "",
      }));
      if (billing.upi_id) setUpiId(billing.upi_id);
      if (billing.qr_code) setUpiQrPreview(billing.qr_code);

      setTaxForm((prev) => ({
        ...prev,
        billingName: billing.billing_name ?? "",
        panNumber: billing.pan_number ?? "",
        gstNumber: billing.gst_number ?? "",
        tdsType: billing.tds_type ?? prev.tdsType,
        businessType: billing.business_type ?? prev.businessType,
        addressLine1: billing.address ?? "",
        // BE has a single `address` string; no Address Line 2 column,
        // so the FE keeps Address Line 2 as a separate UX-only field
        // (documented in docs/backend-api-gaps.md §9.18.X).
        city: billing.city ?? "",
        state: billing.state ?? "",
        pincode: billing.pincode ?? "",
        billingEmail: billing.billing_email ?? "",
      }));
    } catch (err) {
      // 404 on first visit is fine — the user hasn't saved details yet.
      console.warn("payment-details GET failed (likely first-time user)", err);
    }
  };

  // Maps BE enum (current_account / savings_account / overdraft) → FE
  // shorthand used by the SelectField options (current / savings / overdraft).
  const BANK_ACCOUNT_TYPE_FROM_BE = (val: string | undefined): string => {
    if (val === "current_account") return "current";
    if (val === "overdraft") return "overdraft";
    return "savings";
  };

  // Inverse — FE shorthand → BE enum, for the PATCH body.
  const BANK_ACCOUNT_TYPE_TO_BE = (val: string): string => {
    if (val === "current") return "current_account";
    if (val === "overdraft") return "overdraft";
    return "savings_account";
  };

  const unwrap = (res: any): any[] => {
    if (Array.isArray(res?.data?.results)) return res.data.results;
    if (Array.isArray(res?.results)) return res.results;
    if (Array.isArray(res?.data)) return res.data;
    if (Array.isArray(res)) return res;
    return [];
  };

  // Master-data for payment_cycle / crew_ot_policy / crew_taxation lives
  // behind a single endpoint that takes a `category` query parameter:
  //   GET /audition-projects/payment-master/?paginate=False&category=<key>
  // Response wraps the rows under data.results (handled by `unwrap`).
  // Each row exposes { id (UUID), name, code, ... } — we ship the UUID
  // back on PATCH, so name is just for the label.
  const fetchPaymentMaster = async (category: string) => {
    try {
      return await api.get(
        `/audition-projects/payment-master/?paginate=False&category=${category}`,
      );
    } catch (err) {
      console.warn(`[payment-master:${category}] failed`, err);
      return null;
    }
  };

  const loadLookups = async () => {
    const [pcRes, otRes, taxRes] = await Promise.all([
      fetchPaymentMaster("crew_payment_cycle"),
      fetchPaymentMaster("crew_ot_policy"),
      fetchPaymentMaster("crew_taxation"),
    ]);
    const pcList = unwrap(pcRes);
    const otList = unwrap(otRes);
    const taxList = unwrap(taxRes);
    if (pcList.length > 0)
      setPaymentCycles(pcList.map((x: any) => ({ id: x.id, name: x.name })));
    if (otList.length > 0)
      setOtPolicies(otList.map((x: any) => ({ id: x.id, name: x.name })));
    if (taxList.length > 0)
      setTaxations(taxList.map((x: any) => ({ id: x.id, name: x.name })));
  };

  /* ---- Rate helpers ---- */

  const setRateField = <K extends keyof RateConfig>(
    mode: RateMode,
    field: K,
    value: RateConfig[K],
  ) => {
    setRates((prev) => ({
      ...prev,
      [mode]: { ...prev[mode], [field]: value },
    }));
  };

  const addMode = (mode: RateMode) => {
    setEnabledModes((prev) =>
      prev.includes(mode) ? prev : [...prev, mode],
    );
    setActiveMode(mode);
  };

  const removeMode = (mode: RateMode) => {
    setEnabledModes((prev) => prev.filter((m) => m !== mode));
    if (activeMode === mode) {
      const next = enabledModes.find((m) => m !== mode);
      if (next) setActiveMode(next);
    }
  };

  // Total billing per mode:
  //   Per Project — fee + (durationDays × allowance)
  //   Per Day     — fee + allowance       (allowance is per single day)
  //   Per Month   — fee + (allowance × 30) (assumes a 30-day month)
  const totalEstimated = useMemo(() => {
    const rate = rates[activeMode];
    const fee = Number(rate.totalFee) || 0;
    const allowance = rate.dailyAllowanceEnabled
      ? Number(rate.dailyAllowance) || 0
      : 0;
    if (activeMode === "per_project") {
      const days = Number(rate.durationDays) || 0;
      return fee + days * allowance;
    }
    if (activeMode === "per_day") return fee + allowance;
    return fee + allowance * 30;
  }, [rates, activeMode]);

  /* ---- Entourage helpers ---- */

  const addEntourage = (raw: string) => {
    const name = raw.trim();
    if (!name) return;
    if (entourageItems.some((x) => x.toLowerCase() === name.toLowerCase()))
      return;
    setEntourageItems((prev) => [...prev, name]);
    setNewEntourageItem("");
  };

  const removeEntourage = (name: string) =>
    setEntourageItems((prev) => prev.filter((x) => x !== name));

  const availableStaffSuggestions = PERSONAL_STAFF_SUGGESTIONS.filter(
    (s) => !entourageItems.some((x) => x.toLowerCase() === s.toLowerCase()),
  );
  const availableFacilitySuggestions = FACILITIES_SUGGESTIONS.filter(
    (s) => !entourageItems.some((x) => x.toLowerCase() === s.toLowerCase()),
  );

  /* ---- Save handler (FE-only stub for now — BE shape TBD) ---- */

  // Build the bill_rates array per BE schema. Each entry has the same
  // shape but only fills the mode-specific fields the BE expects:
  //   per_project → total_project_fee + duration_days + daily_allowance
  //   per_day     → daily_rate + daily_allowance
  //   per_month   → monthly_retainer + monthly_daily_allowance
  // The negotiable boolean also lives on a different key per mode.
  const buildBillRates = () =>
    enabledModes.map((mode) => {
      const r = rates[mode];
      const base = {
        billing_type: mode,
        has_daily_allowance: !!r.dailyAllowanceEnabled,
      };
      if (mode === "per_project") {
        return {
          ...base,
          total_project_fee: r.totalFee || null,
          duration_days: r.durationDays ? Number(r.durationDays) : null,
          daily_allowance: r.dailyAllowanceEnabled
            ? r.dailyAllowance || null
            : null,
          open_to_negotation: !!r.isNegotiable,
        };
      }
      if (mode === "per_day") {
        return {
          ...base,
          daily_rate: r.totalFee || null,
          daily_allowance: r.dailyAllowanceEnabled
            ? r.dailyAllowance || null
            : null,
          rate_is_negotiable: !!r.isNegotiable,
        };
      }
      return {
        ...base,
        monthly_retainer: r.totalFee || null,
        monthly_daily_allowance: r.dailyAllowanceEnabled
          ? r.dailyAllowance || null
          : null,
        retainer_is_negotiable: !!r.isNegotiable,
      };
    });

  const handleSubmit = async () => {
    setIsSaving(true);
    try {
      const paymentDetailsBody = {
        bill_rates: buildBillRates(),
        open_to_unpaid_internship: openToUnpaid === "yes",
        preferred_currency: currency,
        cancellation_terms: cancellationTerms || null,
        payment_cycle: paymentCycle || null,
        crew_ot_policy: otPolicy || null,
        crew_taxation: taxation || null,
        visibility: visibility === "private" ? "producer" : visibility,
      };

      const billingDetailsBody = {
        billing_name: taxForm.billingName || null,
        gst_number: taxForm.gstNumber || null,
        pan_number: taxForm.panNumber || null,
        tds_type: taxForm.tdsType === "yes_standard" ? "yes" : taxForm.tdsType,
        business_type: taxForm.businessType || null,
        billing_email: taxForm.billingEmail || null,
        bank_name: bankForm.bankName || null,
        account_holder_name: bankForm.accountHolderName || null,
        account_number: bankForm.accountNumber || null,
        ifsc_code: bankForm.ifscCode || null,
        account_type: BANK_ACCOUNT_TYPE_TO_BE(bankForm.accountType),
        address: taxForm.addressLine1 || null,
        bank_branch: bankForm.branchName || null,
        city: taxForm.city || null,
        pincode: taxForm.pincode || null,
        state: taxForm.state || null,
        upi_id: upiId || null,
      };

      // If a new QR file was picked, send everything as multipart so the
      // file rides along under `billing_details[qr_code]`. Otherwise JSON
      // PATCH is enough and avoids the boundary parsing overhead.
      if (upiQrFile) {
        const fd = new FormData();
        // payment_details — flatten + bracket bill_rates array
        Object.entries(paymentDetailsBody).forEach(([k, v]) => {
          if (k === "bill_rates" && Array.isArray(v)) {
            v.forEach((row: any, i) => {
              Object.entries(row).forEach(([rk, rv]) => {
                if (rv === null || rv === undefined) return;
                fd.append(
                  `payment_details[bill_rates][${i}][${rk}]`,
                  String(rv),
                );
              });
            });
            return;
          }
          if (v === null || v === undefined) return;
          fd.append(`payment_details[${k}]`, String(v));
        });
        // billing_details
        Object.entries(billingDetailsBody).forEach(([k, v]) => {
          if (v === null || v === undefined) return;
          fd.append(`billing_details[${k}]`, String(v));
        });
        fd.append("billing_details[qr_code]", upiQrFile);
        await api.uploadPatch("/accounts/payment-details/", fd);
      } else {
        await api.patch("/accounts/payment-details/", {
          payment_details: paymentDetailsBody,
          billing_details: billingDetailsBody,
        });
      }

      toast.success("Payment details saved");
    } catch (err: any) {
      console.error("payment-details PATCH failed", err);
      const message =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        "Couldn't save payment details. Try again.";
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    onRegisterSave({ fn: handleSubmit, isLoading: isSaving });
  }, [
    isSaving,
    visibility,
    enabledModes,
    rates,
    entourageItems,
    additionalNotes,
    openToUnpaid,
    currency,
    paymentCycle,
    otPolicy,
    taxation,
    cancellationTerms,
    bankEnabled,
    bankForm,
    upiEnabled,
    upiId,
    upiQrFile,
    gatewaysEnabled,
    gatewayForm,
    taxEnabled,
    taxForm,
    paymentMethods,
  ]);

  /* ============================================================== */

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left & Middle Columns — main form */}
      <div className="lg:col-span-2 space-y-6">
      {/* Commercials & Rates card */}
      <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
        <div className="px-6 py-5 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setIsOpenCommercials((v) => !v)}
            className="flex items-center gap-3 min-w-0 hover:opacity-80 transition-opacity"
          >
            <span className="w-10 h-10 shrink-0 rounded-full bg-blue-50 flex items-center justify-center text-[#007FFF]">
              <IndianRupee className="w-5 h-5" />
            </span>
            <div className="text-left">
              <h3 className="text-lg font-bold text-zinc-900 tracking-tight">
                Commercials &amp; Rates
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Manage billing rates and payment terms
              </p>
            </div>
          </button>
          <div className="flex items-center gap-3">
            <span className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500">
              Visibility
            </span>
            <div className="w-44">
              <VisibilitySelect
                value={visibility}
                onChange={setVisibility}
                options={VISIBILITY_OPTIONS}
              />
            </div>
            <button
              type="button"
              onClick={() => setIsOpenCommercials((v) => !v)}
              aria-label="Toggle section"
              className="p-1 text-zinc-400 hover:text-zinc-700"
            >
              <ChevronDown
                className={cn(
                  "w-5 h-5 transition-transform duration-200",
                  isOpenCommercials ? "rotate-180" : "rotate-0",
                )}
              />
            </button>
          </div>
        </div>

        {isOpenCommercials && (
          <>
            <Separator className="bg-zinc-100" />
            <div className="px-6 py-6 space-y-7">
              {/* Standard Rates */}
              <section>
                <h4 className="text-sm font-bold text-zinc-900 mb-3">
                  Standard Rates
                </h4>

                {/* Rate-mode pills. Three states per mode:
                    - not added: dashed "+ Add X" pill — click to add + activate
                    - added + inactive: white pill — click to activate
                    - added + active: solid blue pill with × — click × to remove */}
                <div className="flex flex-wrap gap-2 mb-5">
                  {(["per_project", "per_day", "per_month"] as RateMode[]).map(
                    (mode) => {
                      const enabled = enabledModes.includes(mode);
                      const isActive = enabled && activeMode === mode;
                      const fullLabel =
                        mode === "per_project"
                          ? "Per Project"
                          : mode === "per_day"
                            ? "Per Day"
                            : "Per Month";
                      const addLabel =
                        mode === "per_project"
                          ? "Add Project"
                          : mode === "per_day"
                            ? "Add Daily"
                            : "Add Monthly";

                      if (!enabled) {
                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => addMode(mode)}
                            className="h-10 rounded-xl px-4 text-sm font-semibold border-2 border-dashed border-zinc-200 bg-transparent text-zinc-500 hover:border-zinc-300 hover:text-zinc-700 transition-colors inline-flex items-center gap-1.5"
                          >
                            <Plus className="w-4 h-4" />
                            {addLabel}
                          </button>
                        );
                      }

                      return (
                        <div key={mode} className="relative">
                          <button
                            type="button"
                            onClick={() => setActiveMode(mode)}
                            className={cn(
                              "h-10 rounded-xl px-4 text-sm font-semibold transition-colors",
                              isActive
                                ? "bg-[#2D6BE3] text-white"
                                : "bg-white border border-zinc-200 text-zinc-900 hover:bg-zinc-50",
                            )}
                          >
                            {fullLabel}
                          </button>
                          {/* × shows only when the pill is active so
                              the user has one clear "remove this mode"
                              affordance on the currently-edited tab. */}
                          {isActive && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeMode(mode);
                              }}
                              aria-label={`Remove ${fullLabel}`}
                              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-white border border-zinc-200 shadow-sm text-zinc-500 hover:text-zinc-700 flex items-center justify-center"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      );
                    },
                  )}
                </div>

                {/* Per-mode fields. Labels & layout differ per active
                    mode (Per Project = 2-col with Duration; Per Day &
                    Per Month = 3-col with Total inline on the right). */}
                <RateModeForm
                  mode={activeMode}
                  rate={rates[activeMode]}
                  setRateField={setRateField}
                  totalEstimated={totalEstimated}
                />
              </section>

              {/* Entourage & Logistics sub-card */}
              <section>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500 mb-2">
                  Entourage &amp; Logistics
                </p>
                <Card className="border-zinc-200 rounded-2xl border-dashed bg-zinc-50/40 shadow-none p-5">
                  <div className="flex items-start justify-between gap-4 mb-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h5 className="text-sm font-bold text-zinc-900">
                          Entourage &amp; Logistics
                        </h5>
                        <span className="inline-flex items-center text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 uppercase">
                          Rider
                        </span>
                      </div>
                      <p className="text-xs text-zinc-500 mt-1">
                        Define your team and on-set requirements (Per Diem/Batta
                        applies).
                      </p>
                    </div>
                    <span className="text-[11px] font-semibold text-zinc-600 px-2.5 py-1 rounded-full bg-white border border-zinc-200 shrink-0">
                      {entourageItems.length} Added
                    </span>
                  </div>

                  {/* Add custom requirement input */}
                  <div className="flex gap-2 mb-4">
                    <div className="relative flex-1 min-w-0">
                      <Plus className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
                      <input
                        type="text"
                        value={newEntourageItem}
                        onChange={(e) => setNewEntourageItem(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addEntourage(newEntourageItem);
                          }
                        }}
                        placeholder="Add custom requirement..."
                        className="w-full h-11 pl-9 pr-3 rounded-xl border border-zinc-200 bg-white text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10"
                      />
                    </div>
                    <Button
                      type="button"
                      onClick={() => addEntourage(newEntourageItem)}
                      className="h-11 bg-[#2D6BE3] hover:bg-[#245AC4] text-white font-semibold rounded-xl px-5"
                    >
                      Add
                    </Button>
                  </div>

                  {/* Chip list */}
                  {entourageItems.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-5">
                      {entourageItems.map((name) => (
                        <span
                          key={name}
                          className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm"
                        >
                          <span className="text-zinc-900">{name}</span>
                          <button
                            type="button"
                            onClick={() => removeEntourage(name)}
                            className="ml-2 p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                            aria-label={`Remove ${name}`}
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Personal Staff suggestions */}
                  {availableStaffSuggestions.length > 0 && (
                    <div className="mb-4">
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500 mb-2">
                        Personal Staff
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {availableStaffSuggestions.map((s) => (
                          <SuggestionPill
                            key={s}
                            label={s}
                            onClick={() => addEntourage(s)}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Facilities suggestions */}
                  {availableFacilitySuggestions.length > 0 && (
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500 mb-2">
                        Facilities &amp; Logistics
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {availableFacilitySuggestions.map((s) => (
                          <SuggestionPill
                            key={s}
                            label={s}
                            onClick={() => addEntourage(s)}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </Card>
              </section>

              {/* Additional Notes */}
              <section>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-zinc-500 mb-2">
                  Additional Notes
                </p>
                <TextareaField
                  label=""
                  placeholder="Any specific requirements regarding shooting days, travel, etc..."
                  value={additionalNotes}
                  onChange={(e) => setAdditionalNotes(e.target.value)}
                />
              </section>

              {/* Work Preferences on Internship — header uses the same
                  icon-chip pattern as every other sub-section (small
                  blue-50 chip + bold title + zinc-500 subtitle). */}
              <Separator className="bg-zinc-100" />
              <section>
                <div className="flex items-center gap-3 mb-4">
                  <BuildingIcon className="w-6 h-6 p-1 text-[#007FFF] bg-blue-50 rounded-md shrink-0" />
                  <div className="min-w-0">
                    <h4 className="text-base font-bold text-zinc-900 tracking-tight">
                      Work Preferences on Internship
                    </h4>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Set your flexibility regarding budget and remuneration
                      types
                    </p>
                  </div>
                </div>
                {/* Light-blue tinted shell when the user has opted IN
                    (Yes). The ACTIVE badge and the warning note both
                    only render when active. */}
                <Card
                  className={cn(
                    "rounded-xl border-dashed shadow-none p-5 transition-colors",
                    openToUnpaid === "yes"
                      ? "border-blue-200 bg-blue-50/40"
                      : "border-zinc-200 bg-zinc-50/40",
                  )}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h5 className="text-sm font-bold text-zinc-900">
                          Open to Unpaid / Internship Projects?
                        </h5>
                        {openToUnpaid === "yes" && (
                          <span className="inline-flex items-center text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-blue-50 text-[#2D6BE3] border border-blue-200 uppercase">
                            Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-zinc-500 mt-1">
                        Indicates availability for{" "}
                        <span className="font-semibold">non-paid work</span>{" "}
                        (e.g., Student Films, Festival Shorts).
                      </p>
                    </div>
                    <YesNoToggle
                      value={openToUnpaid}
                      onChange={setOpenToUnpaid}
                    />
                  </div>

                  {openToUnpaid === "yes" && (
                    <div className="mt-4 pt-4 border-t border-blue-100">
                      <div className="flex gap-2 rounded-xl bg-white border border-blue-100 p-3">
                        <Info className="w-4 h-4 text-[#2D6BE3] shrink-0 mt-0.5" />
                        <p className="text-xs text-zinc-700 leading-relaxed">
                          <span className="font-bold text-zinc-900">Note: </span>
                          Selecting "Yes" waives your professional fee.
                          However, standard industry practice requires
                          Production to{" "}
                          <span className="font-semibold">
                            cover all logistics
                          </span>{" "}
                          (Travel, Food &amp; Accommodation).
                        </p>
                      </div>
                    </div>
                  )}
                </Card>
              </section>

              {/* Payment Preferences (merged into the same card per design) */}
              <Separator className="bg-zinc-100" />
              <section>
                <h4 className="text-base font-bold text-zinc-900 tracking-tight mb-4">
                  Payment Preferences
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                  <div>
                    <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                      Preferred Currency
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400">
                        ₹
                      </span>
                      <div className="h-11 pl-9 pr-16 rounded-xl border border-zinc-200 bg-zinc-50/50 text-sm font-medium text-zinc-900 flex items-center">
                        {CURRENCY_OPTIONS.find((c) => c.id === currency)
                          ?.name ?? "INR (Indian Rupee)"}
                      </div>
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold tracking-wider text-zinc-500 px-2 py-0.5 rounded-md bg-zinc-100">
                        ONLY
                      </span>
                    </div>
                  </div>
                  <SelectField
                    label="Payment Cycle"
                    options={paymentCycles}
                    value={paymentCycle}
                    onValueChange={setPaymentCycle}
                    placeholder="Select cycle"
                  />
                  <SelectField
                    label="Overtime (OT) Policy"
                    options={otPolicies}
                    value={otPolicy}
                    onValueChange={setOtPolicy}
                    placeholder="Select policy"
                  />
                  <SelectField
                    label="Taxation (GST)"
                    options={taxations}
                    value={taxation}
                    onValueChange={setTaxation}
                    placeholder="Select taxation"
                  />
                  <div className="sm:col-span-2">
                    <TextareaField
                      label="Cancellation & Additional Terms"
                      placeholder="Mention cancellation fees, travel/stay requirements (if outstation), food preferences, or specific payment milestones..."
                      value={cancellationTerms}
                      onChange={(e) => setCancellationTerms(e.target.value)}
                    />
                  </div>
                </div>
              </section>
            </div>
          </>
        )}
      </Card>

      {/* Receiving Details — heading + horizontal divider matches
          the design's section-title pattern (title, thin zinc line,
          then stacked sub-cards). */}
      <div>
        <h3 className="text-lg font-bold text-zinc-900 tracking-tight pb-3 border-b border-zinc-200 px-1">
          Receiving Details
        </h3>
        <div className="space-y-5 mt-5">
          <BankAccountCard
            enabled={bankEnabled}
            setEnabled={setBankEnabled}
            form={bankForm}
            setForm={setBankForm}
          />
          <UpiQrCard
            enabled={upiEnabled}
            setEnabled={setUpiEnabled}
            upiId={upiId}
            setUpiId={setUpiId}
            qrFile={upiQrFile}
            setQrFile={setUpiQrFile}
            qrPreview={upiQrPreview}
            setQrPreview={setUpiQrPreview}
          />
          <PaymentGatewaysCard
            enabled={gatewaysEnabled}
            setEnabled={setGatewaysEnabled}
            form={gatewayForm}
            setForm={setGatewayForm}
          />
        </div>
      </div>

      {/* Invoice & Billing Preferences — same section-title pattern. */}
      <div>
        <h3 className="text-lg font-bold text-zinc-900 tracking-tight pb-3 border-b border-zinc-200 px-1">
          Invoice &amp; Billing Preferences
        </h3>
        <div className="space-y-5 mt-5">
          <TaxBillingCard
            enabled={taxEnabled}
            setEnabled={setTaxEnabled}
            form={taxForm}
            setForm={setTaxForm}
            paymentMethods={paymentMethods}
            setPaymentMethods={setPaymentMethods}
          />
        </div>
      </div>
      </div>

      {/* Right Column — summary panel.
          PaymentSummaryCard sticks to the top while the user scrolls the
          long left column (Commercials → Receiving → Tax & Billing).
          Tips & Security stay in normal flow and scroll behind the
          sticky summary as the user scrolls down. */}
      <div className="lg:col-span-1 flex flex-col gap-5">
        <div className="lg:sticky lg:top-20">
          <PaymentSummaryCard
            currentRate={rates[activeMode].totalFee}
            durationDays={rates[activeMode].durationDays}
            negotiable={rates[activeMode].isNegotiable}
            visibility={visibility}
          />
        </div>
        <PaymentTipsCard />
        <SecurityNoticeCard />
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------- */
/* Right-column cards */
/* -------------------------------------------------------------------- */

function PaymentSummaryCard({
  currentRate,
  durationDays,
  negotiable,
  visibility,
}: {
  currentRate: string;
  durationDays: string;
  negotiable: boolean;
  visibility: string;
}) {
  const rateNum = Number(currentRate) || 0;
  const days = Number(durationDays) || 0;
  // Profile-completion placeholder until BE wires the actual percent
  // for the payment-details slice. The cast/crew right column already
  // shows overall profile %; this one is dialect for the payment tab.
  const profilePct = 85;

  const visibilityLabel =
    visibility === "private"
      ? "Hidden"
      : visibility === "verified_producers"
        ? "Producers Only"
        : "Visible";

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      <div className="px-5 py-5 space-y-4">
        <div className="flex items-center gap-2">
          <IndianRupee className="w-5 h-5 text-[#2D6BE3]" />
          <h3 className="text-base font-bold text-zinc-900 tracking-tight">
            Payment Summary
          </h3>
        </div>

        {/* Current Rate hero card */}
        <div className="rounded-xl p-5 bg-[#2D6BE3] text-white">
          <p className="text-xs font-medium text-white/80">Current Rate</p>
          <p className="text-3xl font-bold tracking-tight mt-1">
            ₹{rateNum.toLocaleString("en-IN")}
          </p>
          <p className="text-xs text-white/80 mt-2">
            {days > 0 ? `${days} days project` : "No duration set"}
          </p>
        </div>

        <SummaryReadOnlyField
          label="Negotiable"
          value={negotiable ? "Yes" : "No"}
        />
        <SummaryReadOnlyField label="Show to Director" value={visibilityLabel} />

        {/* Profile Completion */}
        <div className="pt-4 border-t border-zinc-100 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-zinc-600">
              Profile Completion
            </span>
            <span className="text-base font-bold text-emerald-500">
              {profilePct}%
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-zinc-100 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(100, Math.max(0, profilePct))}%` }}
            />
          </div>
        </div>
      </div>
    </Card>
  );
}

function SummaryReadOnlyField({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl bg-zinc-50 px-4 py-3">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="text-base font-bold text-zinc-900 mt-0.5">{value}</p>
    </div>
  );
}

function PaymentTipsCard() {
  const tips = [
    "Set clear payment structures to avoid confusion",
    'Use "Show to director" to control rate visibility',
    "Negotiate rates based on project budget and duration",
    "Add shooting day specifics to clarify requirements",
    "Keep bank and UPI details updated for quick payments",
  ];
  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      <div className="px-5 py-5 space-y-3">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 inline-flex items-center justify-center text-amber-400">
            <Lightbulb className="w-5 h-5" />
          </span>
          <h3 className="text-base font-bold text-zinc-900 tracking-tight">
            Payment Tips
          </h3>
        </div>
        <ul className="space-y-2.5 pl-1">
          {tips.map((tip) => (
            <li key={tip} className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 mt-2 rounded-full bg-[#2D6BE3] shrink-0" />
              <span className="text-sm text-zinc-700 leading-relaxed">
                {tip}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </Card>
  );
}

function SecurityNoticeCard() {
  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white">
      <div className="px-5 py-5 space-y-2">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 inline-flex items-center justify-center text-zinc-700">
            <Lock className="w-4 h-4" />
          </span>
          <h3 className="text-base font-bold text-zinc-900 tracking-tight">
            Security Notice
          </h3>
        </div>
        <p className="text-sm text-zinc-600 leading-relaxed">
          Your financial information is encrypted using bank-grade security.
          Payment details are only shared with production houses you
          explicitly approve after contract verification.
        </p>
      </div>
    </Card>
  );
}

/* -------------------------------------------------------------------- */
/* Per-mode rate form — labels + layout differ per active mode */
/* -------------------------------------------------------------------- */

function RateModeForm({
  mode,
  rate,
  setRateField,
  totalEstimated,
}: {
  mode: RateMode;
  rate: RateConfig;
  setRateField: <K extends keyof RateConfig>(
    mode: RateMode,
    field: K,
    value: RateConfig[K],
  ) => void;
  totalEstimated: number;
}) {
  // Resolve per-mode labels + the negotiable-checkbox copy in one block
  // so adding a new mode in future is a single-touch change.
  const copy =
    mode === "per_project"
      ? {
          rateLabel: "Total Project Fee",
          allowanceLabel: "Daily Allowance",
          totalLabel: "Total Estimated Billing",
          negotiableLabel: "Open to negotiation based on project scope",
        }
      : mode === "per_day"
        ? {
            rateLabel: "Daily Rate",
            allowanceLabel: "Allowance / Convenience",
            totalLabel: "Total Billing Per Day",
            negotiableLabel: "Rate is negotiable",
          }
        : {
            rateLabel: "Monthly Retainer",
            allowanceLabel: "Daily Allowance",
            totalLabel: "Total Estimated Monthly",
            negotiableLabel: "Retainer is negotiable based on duration",
          };

  const TotalDisplay = (
    <div className="h-11 px-4 rounded-xl border border-zinc-200 bg-zinc-50/50 text-base font-bold text-zinc-900 flex items-center">
      <span className="text-zinc-400 mr-2 font-normal">₹</span>
      {totalEstimated.toLocaleString("en-IN")}
    </div>
  );

  const AllowanceWithToggle = (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-sm font-semibold text-zinc-700">
          {copy.allowanceLabel}
        </label>
        <SwitchToggle
          checked={rate.dailyAllowanceEnabled}
          onChange={(v) => setRateField(mode, "dailyAllowanceEnabled", v)}
        />
      </div>
      <RupeeField
        label=""
        value={rate.dailyAllowance}
        onChange={(v) => setRateField(mode, "dailyAllowance", v)}
        placeholder="0"
        disabled={!rate.dailyAllowanceEnabled}
      />
    </div>
  );

  return (
    <>
      {mode === "per_project" ? (
        // Per Project — 2-col grid (Rate + Duration on row 1, Allowance
        // + Total on row 2). Duration is project-specific so it only
        // shows here.
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
          <RupeeField
            label={copy.rateLabel}
            value={rate.totalFee}
            onChange={(v) => setRateField(mode, "totalFee", v)}
            placeholder="0"
          />
          <TextField
            label="Duration (Days)"
            type="number"
            placeholder="0"
            value={rate.durationDays}
            onChange={(e) => setRateField(mode, "durationDays", e.target.value)}
          />
          {AllowanceWithToggle}
          <div>
            <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
              {copy.totalLabel}
            </label>
            {TotalDisplay}
          </div>
        </div>
      ) : (
        // Per Day / Per Month — 3-col single-row grid (Rate + Allowance
        // + Total inline). No Duration field. Per Month adds a small
        // "*Based on 30 days" caption under the Total column.
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-8 gap-y-5">
          <RupeeField
            label={copy.rateLabel}
            value={rate.totalFee}
            onChange={(v) => setRateField(mode, "totalFee", v)}
            placeholder="0"
          />
          {AllowanceWithToggle}
          <div>
            <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
              {copy.totalLabel}
            </label>
            {TotalDisplay}
            {mode === "per_month" && (
              <p className="text-xs text-zinc-400 mt-1.5 text-right">
                *Based on 30 days
              </p>
            )}
          </div>
        </div>
      )}

      <div className="mt-5">
        <BlueCheckbox
          checked={rate.isNegotiable}
          onChange={(v) => setRateField(mode, "isNegotiable", v)}
          label={copy.negotiableLabel}
        />
      </div>
    </>
  );
}

/* -------------------------------------------------------------------- */
/* Helpers */
/* -------------------------------------------------------------------- */

function RupeeField({
  label,
  value,
  onChange,
  placeholder,
  disabled,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  disabled?: boolean;
}) {
  return (
    <div>
      {label && (
        <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        <span
          className={cn(
            "absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none",
            disabled ? "text-zinc-300" : "text-zinc-400",
          )}
        >
          ₹
        </span>
        <input
          type="number"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={cn(
            "w-full h-11 pl-8 pr-3 rounded-xl border border-zinc-200 bg-zinc-50/50 text-sm text-zinc-900 placeholder:text-zinc-400",
            "focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10 focus:bg-white transition-all",
            disabled && "opacity-60 cursor-not-allowed",
          )}
        />
      </div>
    </div>
  );
}

function SwitchToggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      aria-pressed={checked}
      className={cn(
        "relative w-9 h-5 rounded-full transition-colors",
        checked ? "bg-[#2D6BE3]" : "bg-zinc-300",
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform",
          checked ? "translate-x-4" : "translate-x-0",
        )}
      />
    </button>
  );
}

function BlueCheckbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="w-fit flex items-center gap-3 group"
    >
      <span
        className={cn(
          "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
          checked
            ? "bg-[#2D6BE3] border-[#2D6BE3] text-white"
            : "bg-white border-zinc-300 group-hover:border-zinc-400",
        )}
      >
        {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
      <span className="text-sm font-medium text-zinc-900 text-left">
        {label}
      </span>
    </button>
  );
}

function SuggestionPill({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-zinc-700 bg-white border border-zinc-200 rounded-md hover:bg-zinc-50 hover:border-zinc-300 transition-colors"
    >
      <Plus className="w-3 h-3 mr-1" />
      {label}
    </button>
  );
}

function YesNoToggle({
  value,
  onChange,
}: {
  value: "yes" | "no";
  onChange: (v: "yes" | "no") => void;
}) {
  // iOS-style segmented control: subtle zinc-100 container, selected
  // pill stands out via white bg + shadow + zinc border. Matches the
  // design ref (no solid-blue active state — kept blue for the rest of
  // the system, but this toggle reads cleaner segmented).
  return (
    <div className="inline-flex rounded-xl border border-zinc-200 bg-zinc-100/60 p-0.5 shrink-0">
      {(["yes", "no"] as const).map((opt) => (
        <button
          key={opt}
          type="button"
          onClick={() => onChange(opt)}
          aria-pressed={value === opt}
          className={cn(
            "px-5 h-8 text-xs font-semibold rounded-lg transition-all",
            value === opt
              ? "bg-white text-zinc-900 shadow-sm border border-zinc-200"
              : "text-zinc-500 hover:text-zinc-700",
          )}
        >
          {opt === "yes" ? "Yes" : "No"}
        </button>
      ))}
    </div>
  );
}

function VisibilitySelect({
  value,
  onChange,
  options,
}: {
  value: string;
  onChange: (v: string) => void;
  options: LookupOption[];
}) {
  return (
    <div className="relative">
      <Building2 className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none w-full h-9 pl-9 pr-8 rounded-xl border border-zinc-200 bg-white text-sm font-medium text-zinc-900 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10"
      >
        {options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.name}
          </option>
        ))}
      </select>
      <ChevronDown className="w-4 h-4 absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
    </div>
  );
}

// Keep exported so unused-import lints stay quiet if a future consumer
// wants to extend this list.
export { WORK_TYPE_OPTIONS };

/* -------------------------------------------------------------------- */
/* Receiving Details sub-cards */
/* -------------------------------------------------------------------- */

function ReceivingCardHeader({
  icon,
  title,
  subtitle,
  enabled,
  onToggle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  enabled: boolean;
  onToggle: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3 mb-5">
      <div className="flex items-center gap-3 min-w-0">
        <span className="w-10 h-10 shrink-0 rounded-full bg-blue-50 flex items-center justify-center text-[#2D6BE3]">
          {icon}
        </span>
        <div className="min-w-0">
          <h4 className="text-base font-bold text-zinc-900 tracking-tight">
            {title}
          </h4>
          <p className="text-xs text-zinc-500 mt-0.5">{subtitle}</p>
        </div>
      </div>
      <SwitchToggle checked={enabled} onChange={onToggle} />
    </div>
  );
}

function BankAccountCard({
  enabled,
  setEnabled,
  form,
  setForm,
}: {
  enabled: boolean;
  setEnabled: (v: boolean) => void;
  form: {
    accountHolderName: string;
    bankName: string;
    accountType: string;
    accountNumber: string;
    confirmAccountNumber: string;
    ifscCode: string;
    branchName: string;
  };
  setForm: React.Dispatch<React.SetStateAction<typeof form>>;
}) {
  const upd = <K extends keyof typeof form>(k: K, v: string) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white p-6">
      <ReceivingCardHeader
        icon={<BuildingIcon className="w-5 h-5" />}
        title="Bank Account Details"
        subtitle="Link your primary bank account for payouts"
        enabled={enabled}
        onToggle={setEnabled}
      />

      {enabled && (
        <>
          <div className="space-y-5">
            <TextField
              label="Account Holder Name"
              required
              placeholder="Full name as per bank records"
              value={form.accountHolderName}
              onChange={(e) => upd("accountHolderName", e.target.value)}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
              <TextField
                label="Bank Name"
                required
                placeholder="e.g., HDFC Bank, ICICI Bank"
                value={form.bankName}
                onChange={(e) => upd("bankName", e.target.value)}
              />
              <SelectField
                label="Account Type"
                options={[
                  { id: "savings", name: "Savings" },
                  { id: "current", name: "Current" },
                ]}
                value={form.accountType}
                onValueChange={(v) => upd("accountType", v)}
                placeholder="Select account type"
              />
              <TextField
                label="Account Number"
                required
                placeholder="Enter account number"
                value={form.accountNumber}
                onChange={(e) => upd("accountNumber", e.target.value)}
              />
              <TextField
                label="Confirm Account Number"
                required
                placeholder="Re-enter account number"
                value={form.confirmAccountNumber}
                onChange={(e) =>
                  upd("confirmAccountNumber", e.target.value)
                }
              />
              <TextField
                label="IFSC Code"
                required
                placeholder="e.g., HDFC0001234"
                value={form.ifscCode}
                onChange={(e) =>
                  upd("ifscCode", e.target.value.toUpperCase())
                }
              />
              <TextField
                label="Branch Name"
                placeholder="e.g., Bandra West"
                value={form.branchName}
                onChange={(e) => upd("branchName", e.target.value)}
              />
            </div>
          </div>

          <div className="mt-5 rounded-xl bg-blue-50/70 border border-blue-100 p-4">
            <div className="flex gap-3">
              <Shield className="w-5 h-5 text-[#2D6BE3] shrink-0 mt-0.5" />
              <p className="text-sm text-zinc-700 leading-relaxed">
                <span className="font-bold text-[#2D6BE3]">
                  Secure Storage:{" "}
                </span>
                Your bank details are encrypted and stored securely. They
                will only be shared with verified production houses after
                contract signing.
              </p>
            </div>
          </div>
        </>
      )}
    </Card>
  );
}

function UpiQrCard({
  enabled,
  setEnabled,
  upiId,
  setUpiId,
  qrFile,
  setQrFile,
  qrPreview,
  setQrPreview,
}: {
  enabled: boolean;
  setEnabled: (v: boolean) => void;
  upiId: string;
  setUpiId: (v: string) => void;
  qrFile: File | null;
  setQrFile: (f: File | null) => void;
  qrPreview: string | null;
  setQrPreview: (s: string | null) => void;
}) {
  const handleFile = (file: File | null) => {
    setQrFile(file);
    if (file) setQrPreview(URL.createObjectURL(file));
    else setQrPreview(null);
  };

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white p-6">
      <ReceivingCardHeader
        icon={<CreditCard className="w-5 h-5" />}
        title="UPI & QR Code"
        subtitle="For quick small payments and daily allowances"
        enabled={enabled}
        onToggle={setEnabled}
      />

      {enabled && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
          <div>
            <TextField
              label="UPI ID"
              placeholder="artist@paytm"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
            />
            <p className="text-xs text-zinc-500 mt-2 leading-relaxed">
              Enter your VPA (Virtual Payment Address) for direct UPI
              transfers.
            </p>
          </div>

          <div>
            <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
              UPI QR Code
            </label>
            <label className="aspect-3/4 sm:aspect-auto sm:h-32 group relative flex flex-col items-center justify-center text-center p-4 border-2 border-dashed border-zinc-200 rounded-xl bg-zinc-50/40 hover:border-[#2D6BE3] hover:bg-blue-50/40 transition-all cursor-pointer">
              <input
                type="file"
                accept="image/png,image/jpeg"
                className="hidden"
                onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
              />
              {qrPreview ? (
                <img
                  src={qrPreview}
                  alt="UPI QR Preview"
                  className="max-h-full object-contain"
                />
              ) : (
                <>
                  <span className="w-10 h-10 mb-2 rounded-full bg-blue-50 inline-flex items-center justify-center text-[#2D6BE3]">
                    <CreditCard className="w-5 h-5" />
                  </span>
                  <span className="text-sm font-bold text-zinc-900">
                    Upload QR Code
                  </span>
                  <span className="text-xs text-zinc-500 mt-0.5">
                    PNG or JPG
                  </span>
                </>
              )}
            </label>
          </div>
        </div>
      )}
    </Card>
  );
}

function PaymentGatewaysCard({
  enabled,
  setEnabled,
  form,
  setForm,
}: {
  enabled: boolean;
  setEnabled: (v: boolean) => void;
  form: {
    phonepe: string;
    paytm: string;
    paypal: string;
    razorpay: string;
  };
  setForm: React.Dispatch<React.SetStateAction<typeof form>>;
}) {
  const upd = <K extends keyof typeof form>(k: K, v: string) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white p-6">
      <ReceivingCardHeader
        icon={<CreditCard className="w-5 h-5" />}
        title="Payment Gateways & Wallets"
        subtitle="Alternative payment methods"
        enabled={enabled}
        onToggle={setEnabled}
      />

      {enabled && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
            <TextField
              label="PhonePe / GPay Number"
              placeholder="+91 98765 43210"
              value={form.phonepe}
              onChange={(e) => upd("phonepe", e.target.value)}
            />
            <TextField
              label="Paytm Number"
              placeholder="+91 98765 43210"
              value={form.paytm}
              onChange={(e) => upd("paytm", e.target.value)}
            />
            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                PayPal Email{" "}
                <span className="text-zinc-400 font-medium">(Optional)</span>
              </label>
              <input
                type="email"
                value={form.paypal}
                onChange={(e) => upd("paypal", e.target.value)}
                placeholder="email@example.com"
                className="w-full h-11 px-4 rounded-xl border border-zinc-200 bg-zinc-50/50 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10 focus:bg-white transition-all"
              />
            </div>
            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                Razorpay Linked Account{" "}
                <span className="text-zinc-400 font-medium">(Optional)</span>
              </label>
              <input
                type="text"
                value={form.razorpay}
                onChange={(e) => upd("razorpay", e.target.value)}
                placeholder="Account ID"
                className="w-full h-11 px-4 rounded-xl border border-zinc-200 bg-zinc-50/50 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10 focus:bg-white transition-all"
              />
            </div>
          </div>
          <p className="text-xs text-zinc-500 mt-4">
            Digital payment options for quick advances or international
            payments.
          </p>
        </>
      )}
    </Card>
  );
}

/* -------------------------------------------------------------------- */
/* Invoice & Billing Preferences — Tax & Billing Information card */
/* -------------------------------------------------------------------- */

// BE schema only has two options for tds_type: yes / no. The legacy
// FE had four ("Yes - Standard TDS", "Yes - Reduced TDS", "No", "Exempt")
// — collapsed to BE-supported values here. Documented in the gaps doc.
const TDS_OPTIONS: LookupOption[] = [
  { id: "yes", name: "Yes - TDS Applicable" },
  { id: "no", name: "No - TDS Not Applicable" },
];

const INDIAN_STATES: LookupOption[] = [
  { id: "andhra_pradesh", name: "Andhra Pradesh" },
  { id: "arunachal_pradesh", name: "Arunachal Pradesh" },
  { id: "assam", name: "Assam" },
  { id: "bihar", name: "Bihar" },
  { id: "chhattisgarh", name: "Chhattisgarh" },
  { id: "goa", name: "Goa" },
  { id: "gujarat", name: "Gujarat" },
  { id: "haryana", name: "Haryana" },
  { id: "himachal_pradesh", name: "Himachal Pradesh" },
  { id: "jharkhand", name: "Jharkhand" },
  { id: "karnataka", name: "Karnataka" },
  { id: "kerala", name: "Kerala" },
  { id: "madhya_pradesh", name: "Madhya Pradesh" },
  { id: "maharashtra", name: "Maharashtra" },
  { id: "manipur", name: "Manipur" },
  { id: "meghalaya", name: "Meghalaya" },
  { id: "mizoram", name: "Mizoram" },
  { id: "nagaland", name: "Nagaland" },
  { id: "odisha", name: "Odisha" },
  { id: "punjab", name: "Punjab" },
  { id: "rajasthan", name: "Rajasthan" },
  { id: "sikkim", name: "Sikkim" },
  { id: "tamil_nadu", name: "Tamil Nadu" },
  { id: "telangana", name: "Telangana" },
  { id: "tripura", name: "Tripura" },
  { id: "uttar_pradesh", name: "Uttar Pradesh" },
  { id: "uttarakhand", name: "Uttarakhand" },
  { id: "west_bengal", name: "West Bengal" },
  { id: "delhi", name: "Delhi" },
  { id: "puducherry", name: "Puducherry" },
];

const INVOICE_FORMATS: LookupOption[] = [
  { id: "standard_invoice", name: "Standard Invoice" },
  { id: "gst_invoice", name: "GST Invoice" },
  { id: "proforma_invoice", name: "Proforma Invoice" },
];

const PAYMENT_METHOD_LABELS: Array<{
  key: keyof PaymentMethodFlags;
  label: string;
}> = [
  { key: "bankTransfer", label: "Bank Transfer / NEFT / RTGS" },
  { key: "upi", label: "UPI" },
  { key: "cheque", label: "Cheque" },
  { key: "cash", label: "Cash (Small Advances)" },
];

type PaymentMethodFlags = {
  bankTransfer: boolean;
  upi: boolean;
  cheque: boolean;
  cash: boolean;
};

function TaxBillingCard({
  enabled,
  setEnabled,
  form,
  setForm,
  paymentMethods,
  setPaymentMethods,
}: {
  enabled: boolean;
  setEnabled: (v: boolean) => void;
  form: {
    billingName: string;
    panNumber: string;
    gstNumber: string;
    tdsType: string;
    businessType: string;
    addressLine1: string;
    addressLine2: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    billingEmail: string;
    invoiceFormat: string;
  };
  setForm: React.Dispatch<React.SetStateAction<typeof form>>;
  paymentMethods: PaymentMethodFlags;
  setPaymentMethods: React.Dispatch<React.SetStateAction<PaymentMethodFlags>>;
}) {
  const upd = <K extends keyof typeof form>(k: K, v: string) =>
    setForm((prev) => ({ ...prev, [k]: v }));

  const togglePayment = (k: keyof PaymentMethodFlags) =>
    setPaymentMethods((prev) => ({ ...prev, [k]: !prev[k] }));

  return (
    <Card className="border-zinc-200 rounded-2xl shadow-sm overflow-hidden bg-white p-6">
      <div className="flex items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-10 h-10 shrink-0 rounded-full bg-blue-50 flex items-center justify-center text-[#2D6BE3]">
            <BuildingIcon className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="text-base font-bold text-zinc-900 tracking-tight">
                Tax &amp; Billing Information
              </h4>
              {/* Required pill — matches the amber RIDER badge style we
                  use in the Entourage & Logistics sub-card. */}
              <span className="inline-flex items-center text-[10px] font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 uppercase">
                Required
              </span>
            </div>
          </div>
        </div>
        <SwitchToggle checked={enabled} onChange={setEnabled} />
      </div>

      {enabled && (
        <>
          {/* Info banner — same blue-tinted shell we use for Documents'
              Upload Guidelines and the Secure Storage notice. */}
          <div className="rounded-xl bg-blue-50/70 border-l-4 border-l-[#2D6BE3] border-y border-r border-blue-100 p-4 mb-5">
            <div className="flex gap-3">
              <Info className="w-5 h-5 text-[#2D6BE3] shrink-0 mt-0.5" />
              <p className="text-sm text-[#2D6BE3] leading-relaxed">
                Accurate tax and address information is required for legal
                payments and invoicing. Incorrect details may delay
                payments.
              </p>
            </div>
          </div>

          <div className="space-y-5">
            <TextField
              label="Billing Name"
              required
              placeholder="Registered Name for Billing"
              value={form.billingName}
              onChange={(e) => upd("billingName", e.target.value)}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
              <TextField
                label="PAN Number"
                required
                placeholder="ABCDE1234F"
                value={form.panNumber}
                onChange={(e) =>
                  upd("panNumber", e.target.value.toUpperCase())
                }
              />
              <TextField
                label="GST Number (if registered)"
                placeholder="22AAAAA0000A1Z5"
                value={form.gstNumber}
                onChange={(e) =>
                  upd("gstNumber", e.target.value.toUpperCase())
                }
              />
              <SelectField
                label="TDS Deduction Applicable?"
                options={TDS_OPTIONS}
                value={form.tdsType}
                onValueChange={(v) => upd("tdsType", v)}
                placeholder="Select TDS type"
              />
              <SelectField
                label="Business Type"
                options={BUSINESS_TYPE_CHOICES}
                value={form.businessType}
                onValueChange={(v) => upd("businessType", v)}
                placeholder="Select business type"
              />
            </div>
            <TextField
              label="Address Line 1"
              required
              placeholder="Building, Street, Area"
              value={form.addressLine1}
              onChange={(e) => upd("addressLine1", e.target.value)}
            />
            <TextField
              label="Address Line 2"
              placeholder="Landmark, etc."
              value={form.addressLine2}
              onChange={(e) => upd("addressLine2", e.target.value)}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
              <TextField
                label="City"
                required
                placeholder="Mumbai"
                value={form.city}
                onChange={(e) => upd("city", e.target.value)}
              />
              <SelectField
                label="State"
                required
                options={INDIAN_STATES}
                value={form.state}
                onValueChange={(v) => upd("state", v)}
                placeholder="Select state"
              />
              <TextField
                label="Pincode"
                required
                placeholder="400001"
                value={form.pincode}
                onChange={(e) => upd("pincode", e.target.value)}
              />
              {/* Country is read-only for now per design (locked to India) */}
              <div>
                <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                  Country
                </label>
                <input
                  type="text"
                  value={form.country}
                  disabled
                  className="w-full h-11 px-4 rounded-xl border border-zinc-200 bg-zinc-50 text-sm text-zinc-500 cursor-not-allowed"
                />
              </div>
            </div>
          </div>

          {/* Soft dashed divider between Address block and Invoice block */}
          <div className="my-6 border-t border-dashed border-zinc-200" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
            <div>
              <label className="text-sm font-semibold text-zinc-700 block mb-1.5">
                Billing Email
              </label>
              <input
                type="email"
                value={form.billingEmail}
                onChange={(e) => upd("billingEmail", e.target.value)}
                placeholder="billing@example.com"
                className="w-full h-11 px-4 rounded-xl border border-zinc-200 bg-zinc-50/50 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-[#007FFF] focus:ring-2 focus:ring-[#007FFF]/10 focus:bg-white transition-all"
              />
            </div>
            <SelectField
              label="Invoice Format"
              options={INVOICE_FORMATS}
              value={form.invoiceFormat}
              onValueChange={(v) => upd("invoiceFormat", v)}
              placeholder="Select format"
            />
          </div>

          {/* Payment Method Preferences — 2x2 checkbox card grid */}
          <div className="mt-6">
            <h5 className="text-sm font-bold text-zinc-900 mb-3">
              Payment Method Preferences
            </h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_METHOD_LABELS.map(({ key, label }) => {
                const checked = paymentMethods[key];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => togglePayment(key)}
                    className={cn(
                      "w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-colors",
                      checked
                        ? "bg-blue-50/40 border-blue-200"
                        : "bg-white border-zinc-200 hover:border-zinc-300",
                    )}
                  >
                    <span
                      className={cn(
                        "inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors",
                        checked
                          ? "bg-[#2D6BE3] border-[#2D6BE3] text-white"
                          : "bg-white border-zinc-300",
                      )}
                    >
                      {checked && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                    </span>
                    <span className="text-sm font-semibold text-zinc-900">
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </Card>
  );
}
