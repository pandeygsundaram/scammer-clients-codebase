"use client";

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DebouncedTextarea } from "@/components/ui/DebouncedForm";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Info,
  Clock,
  Heart,
  Award,
  DollarSign,
  X,
  Plus,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Switch } from "@/components/ui/switch";
import apiClient from "@/lib/api-client";

/**
 * Sentinel Select value used to represent the user-picked "Other" option.
 * Chosen so it cannot collide with a real BE UUID (previously the literal
 * string "Other" was injected next to server-driven UUIDs).
 */
const OTHER_OPTION = "__other__";

/**
 * Payment-master categories the compensation surface fetches. Each returns
 * a list of { id, name } from /audition-projects/payment-master/.
 */
type PaymentMasterCategory =
  | "payment_type"
  | "food_on_set"
  | "transport"
  | "accommodation"
  | "payment_basis"
  | "advance_payment"
  | "balance_payment"
  | "full_payment_schedule"
  | "over_time_rate"
  | "holiday_rate"
  | "travel_allowances"
  | "payment_made_in";

const PAYMENT_MASTER_STALE_MS = 15 * 60 * 1000;

/**
 * Fetch a single payment-master category. Replaces the 12 near-identical
 * useQuery blocks that only differed by category. Bugs fix in one place
 * instead of twelve.
 */
function usePaymentMaster(category: PaymentMasterCategory) {
  return useQuery({
    queryKey: ["payment-master", category] as const,
    queryFn: async () => {
      const { data } = await apiClient.get(
        "/audition-projects/payment-master/",
        { params: { paginate: false, category } },
      );
      return (data?.results || data || []) as Array<{ id: string; name: string }>;
    },
    staleTime: PAYMENT_MASTER_STALE_MS,
  });
}

/**
 * Resolve a stored value (either a UUID or a legacy label) to an option id.
 * Returns "" when there is no value at all. Refuses to fall through to
 * substring matching - "Pay" would otherwise match "Payment", "Other"
 * would match any option containing "other", etc.
 */
const getSelectedId = (value: string, list: any[]): string => {
  if (!value) return "";
  const cleanVal = String(value).trim();
  const found = list.find(
    (item: any) =>
      item.id === cleanVal ||
      item.name?.toLowerCase() === cleanVal.toLowerCase(),
  );
  return found ? found.id : cleanVal;
};

export const PAYMENT_STRUCTURE = [
  { id: "split_payment", name: "Split Payment" },
  { id: "full_payment", name: "Full Payment" },
];

export default function CompensationDetails({ formData, updateField, toggleArrayField, roleFor }: any) {
  // Controlled state for the "add other benefit" name/details inputs.
  // Replaces the previous document.getElementById + imperative
  // .value = '' pattern, which broke SSR, collided with sibling instances,
  // and made the form untestable.
  const [customBenefitName, setCustomBenefitName] = useState("");
  const [customBenefitDetails, setCustomBenefitDetails] = useState("");

  const handleAddCustomBenefit = () => {
    const name = customBenefitName.trim();
    if (!name) return;
    const details = customBenefitDetails.trim();
    // crypto.randomUUID is stable across rapid Enter presses; the previous
    // Date.now().toString() collided if two adds landed in the same
    // millisecond and later remove-by-id deleted the wrong row.
    const id =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const current = formData.customBenefits || [];
    updateField("customBenefits", [...current, { id, name, details }]);
    setCustomBenefitName("");
    setCustomBenefitDetails("");
  };

  /**
   * Amount input sanitiser.
   *
   * Rules:
   *  - Digits only, optionally one decimal point, optionally two decimals.
   *  - Empty is allowed (user can clear the field).
   *  - No leading zeros (except a single lone "0" or "0.xxx").
   *  - Rejects "1.2.3", "000123", "abc", etc.
   */
  const handleAmountChange = (field: string, val: string) => {
    if (val === "") {
      updateField(field, "");
      return;
    }
    // Strip anything that is not a digit or dot first so paste-junk cannot
    // sneak in via a partial regex match.
    const raw = val.replace(/[^0-9.]/g, "");
    // Then enforce the actual shape.
    if (!/^\d*(\.\d{0,2})?$/.test(raw)) return;
    // Normalise leading zeros: "007" -> "7", but keep "0.xx" and lone "0".
    const normalised = raw.replace(/^0+(?=\d)/, "");
    updateField(field, normalised);
  };

  const { data: paymentTypes = [] } = usePaymentMaster("payment_type");
  const { data: foodOnSetList = [] } = usePaymentMaster("food_on_set");
  const { data: transportList = [] } = usePaymentMaster("transport");
  const { data: accommodationList = [] } = usePaymentMaster("accommodation");
  const { data: ratePerList = [] } = usePaymentMaster("payment_basis");
  const { data: advancePaymentList = [] } = usePaymentMaster("advance_payment");
  const { data: balancePaymentList = [] } = usePaymentMaster("balance_payment");
  const { data: fullPaymentScheduleList = [] } = usePaymentMaster(
    "full_payment_schedule",
  );
  const { data: overtimeRateList = [] } = usePaymentMaster("over_time_rate");
  const { data: holidayRateList = [] } = usePaymentMaster("holiday_rate");
  const { data: travelAllowancesList = [] } = usePaymentMaster(
    "travel_allowances",
  );
  const { data: paymentMadeInList = [] } = usePaymentMaster("payment_made_in");

  // Memoise the 'well-known' option lookups so they don't re-walk their
  // lists on every keystroke. Each depends only on the fetched list, so
  // React re-uses the id across renders until the list identity changes.
  const paidId = useMemo(
    () =>
      paymentTypes.find((p: any) => p.name?.toLowerCase().includes("paid"))?.id ??
      "",
    [paymentTypes],
  );
  const nonMonetaryId = useMemo(
    () =>
      paymentTypes.find((p: any) => p.name?.toLowerCase().includes("non"))?.id ??
      "",
    [paymentTypes],
  );
  const internshipId = useMemo(
    () =>
      paymentTypes.find((p: any) => p.name?.toLowerCase().includes("intern"))
        ?.id ?? "",
    [paymentTypes],
  );

  const defaultMealsId = useMemo(
    () =>
      foodOnSetList.find((f: any) => f.name?.toLowerCase().includes("provided"))
        ?.id ?? "",
    [foodOnSetList],
  );
  const defaultTransportId = useMemo(
    () =>
      transportList.find(
        (t: any) =>
          t.name?.toLowerCase().includes("provided") ||
          t.name?.toLowerCase().includes("pick-up"),
      )?.id ?? "",
    [transportList],
  );
  const defaultAccommodationId = useMemo(
    () =>
      accommodationList.find((a: any) => a.name?.toLowerCase().includes("not"))
        ?.id ?? "",
    [accommodationList],
  );
  const defaultAdvanceId = useMemo(
    () =>
      advancePaymentList.find((a: any) => a.name?.toLowerCase().includes("no"))
        ?.id ?? "",
    [advancePaymentList],
  );
  const defaultBalanceId = useMemo(
    () =>
      balancePaymentList.find(
        (b: any) =>
          b.name?.toLowerCase().includes("shooting") ||
          b.name?.toLowerCase().includes("completion"),
      )?.id ?? "",
    [balancePaymentList],
  );

  const showPerDiemAmount = useMemo(() => {
    const selected = travelAllowancesList.find(
      (item: any) =>
        item.id === formData.perDiem || item.name === formData.perDiem,
    );
    if (selected) {
      const n = selected.name?.toLowerCase() ?? "";
      return (
        !n.includes("not provided") &&
        !n.includes("not applicable") &&
        !n.includes("no ") &&
        n !== "no"
      );
    }
    return (
      formData.perDiem === "Provided" || formData.perDiem === "Reimbursed"
    );
  }, [travelAllowancesList, formData.perDiem]);

  // Compare the stored compensationType against the resolved UUIDs from the
  // API, not against display labels. Previous version accepted 'paid',
  // 'copy/credit/meals', 'non-monetary', 'internship' and 'internship/unpaid'
  // as valid matches - all brittle to BE renames. When the API hasn't loaded
  // yet (empty id), we fall back to the label-check so the initial render
  // isn't blank.
  const compType = String(formData.compensationType || "");
  const isPaid = paidId ? compType === paidId : /paid/i.test(compType);
  const isNonMonetary = nonMonetaryId
    ? compType === nonMonetaryId
    : /non/i.test(compType);
  const isInternship = internshipId
    ? compType === internshipId
    : /intern/i.test(compType);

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
          <AccordionItem value="payment-structure" className="border rounded-lg px-0 shadow-sm border-b-4 last:border-b-4 border-b-emerald-500 overflow-hidden bg-white">
            <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
              <div className="flex flex-1 items-center justify-between mr-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="w-5 h-5 text-emerald-600" />
                  <span className="text-base font-semibold text-slate-800 text-[20px]">
                    Payment Structure
                  </span>
                </div>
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
                      placeholder="e.g. 50000"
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

                  {(!formData.paymentStructure || formData.paymentStructure === 'split') && (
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
                        <Select value={getSelectedId(formData.paymentSchedule || defaultBalanceId, balancePaymentList)} onValueChange={(v) => { updateField('paymentSchedule', v); if (v !== OTHER_OPTION) updateField('paymentScheduleOther', ''); }}>
                          <SelectTrigger id="paymentSchedule" className="bg-slate-50">
                            <SelectValue placeholder="When will balance be paid?" />
                          </SelectTrigger>
                          <SelectContent>
                            {balancePaymentList.map((item: any) => (
                              <SelectItem key={item.id} value={item.id}>
                                {item.name}
                              </SelectItem>
                            ))}
                            <SelectItem value={OTHER_OPTION}>Other</SelectItem>
                          </SelectContent>
                        </Select>
                        {formData.paymentSchedule === OTHER_OPTION && (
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
                        if (v !== OTHER_OPTION) updateField('payment_made_in_custom', '');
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
                    {formData.payment_made_in === OTHER_OPTION && (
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
                    <Select value={getSelectedId(formData.overtimeRate, overtimeRateList)} onValueChange={(v) => { updateField('overtimeRate', v); if (v !== OTHER_OPTION) updateField('overtimeRateOther', ''); }}>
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
                    {formData.overtimeRate === OTHER_OPTION && (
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
                        {(formData.customBenefits || []).map((benefit: any) => (
                          <span
                            key={benefit.id}
                            className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 text-sm bg-blue-50 text-blue-700 border border-blue-200 rounded-full"
                          >
                            <span>{benefit.name}{benefit.details ? ` - ${benefit.details}` : ""}</span>
                            <button
                              type="button"
                              onClick={() => {
                                const updated = (formData.customBenefits || []).filter((b: any) => b.id !== benefit.id);
                                updateField('customBenefits', updated);
                              }}
                              className="p-0.5 rounded-full hover:bg-blue-200/60 text-blue-400 hover:text-red-500 transition-colors"
                              title="Remove"
                              aria-label="Remove custom benefit"
                            >
                              <X size={14} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    {roleFor === "Cast" && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="flex items-center space-x-2 p-2 bg-white rounded border border-slate-200">
                          <Checkbox
                            id="fittingFee"
                            checked={!!formData.fittingFee}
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
                            checked={!!formData.rehearsalPay}
                            onCheckedChange={(checked) => updateField('rehearsalPay', checked)}
                          />
                          <label htmlFor="rehearsalPay" className="cursor-pointer">
                            <span className="text-sm font-medium text-slate-700">Rehearsal/Workshop Pay</span>
                            <span className="block text-slate-400" style={{ fontSize: '12px' }}>Separate from shoot days</span>
                          </label>
                        </div>
                      </div>
                    )}

                    {/* "Others" - controlled inputs + Enter shortcut. */}
                    <div className="pt-1">
                      {roleFor === "Cast" && (
                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2 block">
                          Others
                        </label>
                      )}
                      <div className="flex items-end gap-2">
                        <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="Other benefit name (e.g., Night Shoot Premium)"
                            value={customBenefitName}
                            onChange={(e) => setCustomBenefitName(e.target.value)}
                            maxLength={100}
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all placeholder:text-slate-400"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleAddCustomBenefit();
                              }
                            }}
                          />
                          <input
                            type="text"
                            placeholder="Details (optional)"
                            value={customBenefitDetails}
                            onChange={(e) => setCustomBenefitDetails(e.target.value)}
                            maxLength={200}
                            className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 transition-all placeholder:text-slate-400"
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleAddCustomBenefit();
                              }
                            }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={handleAddCustomBenefit}
                          disabled={!customBenefitName.trim()}
                          className="flex-shrink-0 flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#4880FF] hover:bg-[#3a6ce8] rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                          aria-label="Add custom benefit"
                        >
                          <Plus size={14} />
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
                        className="data-[state=unchecked]:bg-slate-200 data-[state=checked]:bg-[#4880FF]"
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
                        // Stored as boolean; the RoleData type still declares
                        // this as string (legacy) so consumers coerce with !!.
                        checked={!!formData.tdsApplicable}
                        onCheckedChange={(checked) =>
                          updateField("tdsApplicable", !!checked)
                        }
                        className="data-[state=unchecked]:bg-slate-200 data-[state=checked]:bg-[#4880FF]"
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
                        // Accept the legacy "yes"/"no" strings AND real booleans
                        // so drafts saved under either format render correctly.
                        // The onCheckedChange stores a boolean going forward;
                        // the utils layer converts to whatever the BE expects.
                        checked={
                          formData.gstBillRequired === true ||
                          formData.gstBillRequired === "yes"
                        }
                        onCheckedChange={(checked) =>
                          updateField("gstBillRequired", !!checked)
                        }
                        className="data-[state=unchecked]:bg-slate-200 data-[state=checked]:bg-[#4880FF]"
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
          <AccordionItem value="internship" className="border rounded-lg px-0 shadow-sm border-b-4 last:border-b-4 border-b-rose-500 overflow-hidden bg-white">
            <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
              <div className="flex flex-1 items-center justify-between mr-4">
                <div className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-rose-500" />
                  <span className="text-base font-semibold text-slate-800 text-[20px]">
                    Internship / Learning Opportunity Details
                  </span>
                </div>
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
                            checked={!!formData.certificateProvided}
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
                            checked={!!formData.collegeCredit}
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

        <AccordionItem value="benefits" className="border rounded-lg px-0 shadow-sm border-b-4 last:border-b-4 border-b-blue-500 overflow-hidden bg-white">
          <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50/50 border-b border-slate-200 shadow-sm">
            <div className="flex flex-1 items-center justify-between mr-4">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-blue-600" />
                <span className="text-base font-semibold text-slate-800 text-[20px]">
                  Essential Benefits (As per Standard)
                </span>
              </div>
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
                    checked={!!formData.travelExpenses}
                    onCheckedChange={(checked) => updateField('travelExpenses', checked)}
                  />
                  <label htmlFor="travelExpenses" className="text-sm cursor-pointer font-medium">
                    Outstation Travel Covered
                  </label>
                </div>

                <div className="flex items-center space-x-2 p-3 border rounded bg-slate-50">
                  <Checkbox
                    id="insuranceProvided"
                    checked={!!formData.insuranceProvided}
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
