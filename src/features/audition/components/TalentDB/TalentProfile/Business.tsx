import {
  Briefcase,
  CheckCircle,
  CheckCircle2,
  Copy,
  Mail,
  Phone,
  Plus,
  Star,
  Truck,
  CreditCard,
  Clock,
  Calendar,
  ShoppingCart,
  UserCog,
  Wallet,
  List,
} from "lucide-react";
import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import { Dialog, DialogContent, DialogTrigger, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { cartAPI } from "@/lib/api/cart";
import { useCartStore } from "@/store/useCartStore";
import { format, addDays } from "date-fns";
import { cn } from "@/lib/utils";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useBudgetStore } from "@/store/useBudgetStore";

// Negotiable / Fixed shown as plain bold-italic text just above the
// Convenience box. Driven by the rate's negotiable flag from the cast
// settings (replaces the old pill that sat under the card title).
function RateTypeText({ negotiable }: { negotiable?: boolean }) {
  return (
    <div className="text-[13px] font-bold italic text-zinc-700 mb-2">
      {negotiable ? "Negotiable" : "Fixed"}
    </div>
  );
}

// Large amounts (e.g. ₹1,00,00,000) overflow the fixed-width rate card at
// the base 4xl size, so step the font down as the digit count grows.
function amountTextSize(amount?: number): string {
  const len = (amount || 0).toLocaleString("en-IN").length;
  if (len <= 7) return "text-4xl";
  if (len <= 10) return "text-3xl";
  return "text-2xl";
}

// Convenience (daily allowance) box. INCLUDED (green) when the talent's
// daily allowance is part of the package, EXCLUDED (red) otherwise; amount
// comes from the cast settings. `perDay` appends a "day" suffix.
function ConvenienceBox({
  included,
  amount,
  perDay,
}: {
  included?: boolean;
  amount?: number;
  perDay?: boolean;
}) {
  return (
    <div className="bg-zinc-50 rounded-2xl p-2 mb-2 flex items-center justify-between">
      <div>
        <div className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">
          Convenience
        </div>
        <Badge
          className={cn(
            "text-[9px] font-bold px-2 py-0.5",
            included
              ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100 border-[1px solid #A4F4CF]"
              : "bg-red-100 text-red-700 hover:bg-red-100 border-[1px solid #FFC9C9]",
          )}
        >
          {included ? "INCLUDED" : "EXCLUDED"}
        </Badge>
      </div>
      <div className="text-[17px] font-bold text-zinc-900 flex items-baseline gap-0.5">
        <span className="text-sm">₹</span>
        {(amount || 0).toLocaleString("en-IN")}
        {perDay && <span className="text-[10px] text-zinc-400 ml-0.5">day</span>}
      </div>
    </div>
  );
}

export default function Business({
  userData, 
  setIsBookingModalOpen, 
  setSelectedBookingType, 
  setSelectedRateData 
}: any) {
  const [addToCart, setAddToCart] = useState<any>("daily");
  const [isInCart, seIsInCart] = useState<any>(null);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const { addCastCrewToCart } = useCartStore();
  const [isAddingToCart, setIsAddingToCart] = useState<"daily" | "monthly" | "project" | null>(null);

  // Budget lists come from the shared store (same data the sidebar /
  // dashboard cards / TalentProfile picker use). Previously this used the
  // legacy `useBudgetDetails` hook which hit `/api/budget/` and returned a
  // different shape - that surfaced as "dummy" / stale data in the popover.
  const { lists: budgetLists, addCastCrewToBudget } = useBudgetStore();
  // Per-card pending state: only the popover whose action is in-flight
  // shows "Adding...". Mirrors the existing pattern for `isAddingToCart`.
  const [isAddingToBudget, setIsAddingToBudget] = useState<"daily" | "monthly" | "project" | null>(null);
  const [budgetPopoverOpen, setBudgetPopoverOpen] = useState<"daily" | "monthly" | "project" | null>(null);

  const handleAddToCartDirect = async (type: "daily" | "monthly" | "project") => {
    const rateId = userData?.payment_details?.bill_rates?.find((r: any) => {
        if (type === "daily") return r.billing_type === "per_day";
        if (type === "monthly") return r.billing_type === "per_month";
        if (type === "project") return r.billing_type === "per_project";
        return false;
    })?.id;

    if (!rateId) {
      toast.error("Billing rate not found");
      return;
    }

    setIsAddingToCart(type);
    try {
      const today = new Date();
      const tomorrow = addDays(today, 1);
      
      await addCastCrewToCart({
        item_type: "cast_crew",
        user_account: userData?.user_account_id || userData?.id,
        billing_rate: rateId,
        from_date: format(today, "yyyy-MM-dd"),
        to_date: format(tomorrow, "yyyy-MM-dd"),
        talent_name: userData?.user?.full_name || userData?.screen_name
      });
    } catch (error: any) {
      // Error handled in store
    } finally {
      setIsAddingToCart(null);
    }
  };

  // BE today stores the user's entourage selections as a flat array on
  // `payment_details.logistics`. The design splits them across two
  // columns (Personal Staff vs Facilities & Logistics), so we classify
  // each item by matching against the known suggestion lists shipped by
  // PaymentDetailsTab. Unknown items default to Personal Staff so they
  // never get silently dropped. Once the BE returns a structured shape
  // (e.g. separate `logistics` and `logistics_personal`), this falls
  // back to that automatically.
  const PERSONAL_STAFF_SUGGESTIONS = [
    "Personal Spot Boy",
    "Personal Makeup Artist",
    "Personal Hair Stylist",
    "Manager",
    "Costume Assistant",
    "Bodyguards",
    "Makeup Artist",
    "Hair Stylist",
  ];
  const FACILITIES_SUGGESTIONS = [
    "Single Vanity Van",
    "Driver + Car",
    "Diet Food",
    "Business Class Travel",
    "5-Star Hotel Stay",
  ];

  const rawLogistics: string[] = Array.isArray(
    userData?.payment_details?.logistics,
  )
    ? userData.payment_details.logistics
    : [];
  const rawPersonal: string[] = Array.isArray(
    userData?.payment_details?.logistics_personal,
  )
    ? userData.payment_details.logistics_personal
    : [];

  const isFacility = (s: string) =>
    FACILITIES_SUGGESTIONS.some(
      (f) => f.toLowerCase() === s.toLowerCase(),
    );

  const entourage = {
    personalStaff: [
      ...rawPersonal,
      ...rawLogistics.filter((s) => !isFacility(s)),
    ],
    facilitiesLogistics: rawLogistics.filter(isFacility),
  };
  void PERSONAL_STAFF_SUGGESTIONS;

  const normalizedRates = (userData?.payment_details?.bill_rates || []).reduce(
    (acc: any, rate: any) => {
      if (rate.billing_type === "per_day") {
        acc.daily = {
          rate: Number(rate.daily_rate || 0),
          allowance: Number(rate.daily_allowance || 0),
          // `has_daily_allowance` ON means a separate daily allowance is
          // charged on top of the rate → EXCLUDED. OFF means it's already
          // baked into the rate → INCLUDED. (Inverse of the flag.)
          conveniencesIncluded: !rate.has_daily_allowance,
          negotiable: !!rate.rate_is_negotiable,
        };
      }

      if (rate.billing_type === "per_month") {
        acc.monthly = {
          total: Number(rate.monthly_retainer || 0),
          days: rate.duration_days || 30,
          allowance: Number(rate.monthly_daily_allowance || 0),
          // `has_daily_allowance` ON means a separate daily allowance is
          // charged on top of the rate → EXCLUDED. OFF means it's already
          // baked into the rate → INCLUDED. (Inverse of the flag.)
          conveniencesIncluded: !rate.has_daily_allowance,
          negotiable: !!rate.retainer_is_negotiable,
        };
      }

      if (rate.billing_type === "per_project") {
        acc.project = {
          total: Number(rate.total_project_fee || 0),
          days: rate.duration_days || 45,
          allowance: Number(rate.daily_allowance || 0),
          // `has_daily_allowance` ON means a separate daily allowance is
          // charged on top of the rate → EXCLUDED. OFF means it's already
          // baked into the rate → INCLUDED. (Inverse of the flag.)
          conveniencesIncluded: !rate.has_daily_allowance,
          negotiable: !!rate.rate_is_negotiable,
        };
      }

      return acc;
    },
    {} as {
      daily?: any;
      monthly?: any;
      project?: any;
    },
  );

  // Talents with `user: null` exist in the talent database but have no
  // linked User account, so the marketing-budget POST has no valid UUID
  // to send for `cast_crew.user`. Disable the Add-to-Budget actions for
  // these records - backend would reject anyway.
  const hasLinkedUser = !!userData?.user?.id;

  // UPI numbers shown in the Digital Payment column. GPay comes from
  // `gpay_number`; PhonePe has no dedicated BE column yet, so we fall back
  // to `paytm_number` (the only other gateway number today).
  // Single consolidated UPI number (the settings' PhonePe/GPay/Paytm
  // gateway fields were merged into one `upi_number`). Legacy per-wallet
  // columns are still probed as a fallback for older records.
  const upiNumber =
    userData?.billing_details?.upi_number ??
    userData?.billing_details?.gpay_number ??
    userData?.billing_details?.phonepe_number ??
    userData?.billing_details?.paytm_number;

  // Section visibility - hide a whole section when it has no real data (per
  // the Talent DB "don't render empty sections" rule).
  const hasAnyRate = !!(
    normalizedRates?.daily ||
    normalizedRates?.monthly ||
    normalizedRates?.project
  );
  const showCompensation =
    hasAnyRate || !!userData?.payment_details?.open_to_unpaid_internship;

  const bd = userData?.billing_details;
  const hasPaymentData = !!(
    bd &&
    (bd.bank_name ||
      bd.account_number ||
      bd.ifsc_code ||
      bd.upi_id ||
      bd.gst_number ||
      upiNumber ||
      bd.qr_code)
  );

  const handleAddToBudgetDirect = async (
    type: "daily" | "monthly" | "project",
    list: { id: string; name: string },
  ) => {
    const rateId = userData?.payment_details?.bill_rates?.find((r: any) => {
      if (type === "daily") return r.billing_type === "per_day";
      if (type === "monthly") return r.billing_type === "per_month";
      if (type === "project") return r.billing_type === "per_project";
      return false;
    })?.id;

    if (!rateId) {
      toast.error(`This talent has no ${type} rate configured`);
      return;
    }

    const userId = userData?.user?.id;
    if (!userId) {
      toast.error(
        "This talent isn't linked to a registered user yet - can't add to a budget list",
      );
      return;
    }

    // Duration defaults match the card type - daily=1, monthly=~30,
    // project=~45 - unless the rate explicitly carries a `duration_days`
    // value, in which case we honour it (same logic the legacy mutation
    // had inline; preserved here so behaviour doesn't drift).
    const duration =
      type === "daily"
        ? 1
        : type === "monthly"
          ? normalizedRates?.monthly?.days || 30
          : normalizedRates?.project?.days || 45;

    setBudgetPopoverOpen(null);
    setIsAddingToBudget(type);
    const toastId = toast.loading("Adding to budget list...");

    try {
      const ok = await addCastCrewToBudget(
        String(userId),
        String(rateId),
        String(list.id),
        { duration },
      );
      if (ok) {
        toast.success(`Successfully added to ${list.name}`, { id: toastId });
      } else {
        toast.error("Failed to add to budget list", { id: toastId });
      }
    } catch {
      toast.error("An unexpected error occurred", { id: toastId });
    } finally {
      setIsAddingToBudget(null);
    }
  };

  return (
      <div className="space-y-10">
          {/* Work Preferences & Compensation */}
          {showCompensation && (
          <section id="compensation">
              <h3 className="text-lg font-bold text-zinc-900 mb-3 flex items-center gap-2">
                  <Star className="w-5 h-5 text-zinc-700" />
                  Work Preferences & Rates
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 mt-4">
                  {/* Daily Hire */}
                  <div className="bg-white border border-zinc-300 rounded-[20px] p-6 px-4 shadow-sm hover:shadow-md transition-all duration-300">
                      <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2 min-w-0">
                              <div className="w-1.5 h-5 bg-blue-600 rounded-full shrink-0" />
                              <span className="text-[15px] font-bold text-zinc-900 uppercase tracking-tight truncate">
                                  Daily Hire
                              </span>
                          </div>
                          <Clock className="w-5 h-5 text-zinc-400 shrink-0" />
                      </div>

                      <div className="mb-6">
                          <div className="flex items-baseline gap-1 min-w-0">
                              <span className="text-xl font-bold text-zinc-400 shrink-0">
                                  ₹
                              </span>
                              <span
                                  className={cn(
                                      "font-bold text-zinc-900 truncate",
                                      amountTextSize(
                                          normalizedRates?.daily?.rate,
                                      ),
                                  )}
                              >
                                  {(
                                      normalizedRates?.daily?.rate || 0
                                  ).toLocaleString("en-IN")}
                              </span>
                          </div>
                          <div className="text-[12px] font-bold text-zinc-400 mt-1 uppercase tracking-wider whitespace-nowrap">
                              Per Day
                          </div>
                      </div>

                      <RateTypeText
                          negotiable={normalizedRates?.daily?.negotiable}
                      />

                      <ConvenienceBox
                          included={
                              normalizedRates?.daily?.conveniencesIncluded
                          }
                          amount={normalizedRates?.daily?.allowance}
                      />

                      <div className="space-y-3">
                          <Button
                              onClick={() => handleAddToCartDirect("daily")}
                              disabled={!!isAddingToCart}
                              className="w-full h-12 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl font-bold text-sm gap-2"
                          >
                              <ShoppingCart className="w-4 h-4" />
                              {isAddingToCart === "daily"
                                  ? "Adding..."
                                  : "Add to Cart"}
                          </Button>
                          <Button
                              variant="outline"
                              onClick={() => {
                                  setSelectedBookingType("daily");
                                  setSelectedRateData({
                                      ...normalizedRates.daily,
                                      id: userData?.payment_details?.bill_rates?.find(
                                          (r: any) =>
                                              r.billing_type === "per_day",
                                      )?.id,
                                  });
                                  setIsBookingModalOpen(true);
                              }}
                              className="w-full h-12 border-[#007FFF] text-[#007FFF] hover:bg-blue-50 rounded-xl font-bold text-sm gap-2"
                          >
                              <Wallet className="w-4 h-4" />
                              Book Now
                          </Button>
                          <Popover
                              open={budgetPopoverOpen === "daily"}
                              onOpenChange={(open) =>
                                  setBudgetPopoverOpen(open ? "daily" : null)
                              }
                          >
                              <PopoverTrigger asChild>
                                  {/* Disabled when this talent doesn't have a `per_day`
                      billing rate - otherwise the click would silently
                      bail in the handler since there's no rateId to send. */}
                                  <Button
                                      disabled={
                                          !!isAddingToBudget ||
                                          !normalizedRates?.daily ||
                                          !hasLinkedUser
                                      }
                                      variant="outline"
                                      className="w-full h-12 border-zinc-300 text-zinc-500 hover:bg-zinc-50 rounded-xl font-bold text-sm gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                      <List className="w-4 h-4" />
                                      {isAddingToBudget === "daily"
                                          ? "Adding..."
                                          : !hasLinkedUser
                                            ? "Talent not linked to a user"
                                            : !normalizedRates?.daily
                                              ? "No daily rate set"
                                              : "Add to Budget List"}
                                  </Button>
                              </PopoverTrigger>
                              <PopoverContent
                                  align="start"
                                  side="top"
                                  className="w-[320px] p-4 rounded-xl shadow-xl border-zinc-100 bg-white"
                              >
                                  <div className="space-y-3">
                                      <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                                          Select Budget List
                                      </div>
                                      {budgetLists.length === 0 ? (
                                          <div className="text-sm text-zinc-400 p-2 text-center">
                                              No budget lists for this project
                                              yet
                                          </div>
                                      ) : (
                                          <div className="space-y-1">
                                              {budgetLists.map((list) => (
                                                  <div
                                                      key={list.id}
                                                      onClick={() =>
                                                          handleAddToBudgetDirect(
                                                              "daily",
                                                              {
                                                                  id: list.id,
                                                                  name: list.name,
                                                              },
                                                          )
                                                      }
                                                      className="flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all hover:bg-zinc-50 text-zinc-900 group"
                                                  >
                                                      <span className="text-sm font-bold">
                                                          {list.name}
                                                      </span>
                                                      <Plus className="h-4 w-4 text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                  </div>
                                              ))}
                                          </div>
                                      )}
                                  </div>
                              </PopoverContent>
                          </Popover>
                      </div>
                  </div>

                  {/* Monthly Package */}
                  <div className="bg-white border border-zinc-300 rounded-[20px] p-6 px-4 shadow-sm hover:shadow-md transition-all duration-300">
                      <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2 min-w-0">
                              <div className="w-1.5 h-5 bg-blue-600 rounded-full shrink-0" />
                              <span className="text-[15px] font-bold text-zinc-900 uppercase tracking-tight truncate">
                                  Monthly Package
                              </span>
                          </div>
                          <Calendar className="w-5 h-5 text-zinc-400 shrink-0" />
                      </div>

                      <div className="mb-6">
                          <div className="flex items-baseline gap-1 min-w-0">
                              <span className="text-xl font-bold text-zinc-400 shrink-0">
                                  ₹
                              </span>
                              <span
                                  className={cn(
                                      "font-bold text-zinc-900 truncate",
                                      amountTextSize(
                                          normalizedRates?.monthly?.total,
                                      ),
                                  )}
                              >
                                  {(
                                      normalizedRates?.monthly?.total || 0
                                  ).toLocaleString("en-IN")}
                              </span>
                          </div>
                          <div className="text-[12px] font-bold text-zinc-400 mt-1 uppercase tracking-wider whitespace-nowrap">
                              For{" "}
                              <span className="text-zinc-900">
                                  {normalizedRates?.monthly?.days || 30} Days
                              </span>{" "}
                              (₹
                              {Math.round(
                                  (normalizedRates?.monthly?.total || 0) /
                                      (normalizedRates?.monthly?.days || 30),
                              ).toLocaleString("en-IN")}
                              /day)
                          </div>
                      </div>

                      <RateTypeText
                          negotiable={normalizedRates?.monthly?.negotiable}
                      />

                      <ConvenienceBox
                          included={
                              normalizedRates?.monthly?.conveniencesIncluded
                          }
                          amount={normalizedRates?.monthly?.allowance}
                          perDay
                      />

                      <div className="space-y-3">
                          <Button
                              onClick={() => handleAddToCartDirect("monthly")}
                              disabled={!!isAddingToCart}
                              className="w-full h-12 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl font-bold text-sm gap-2"
                          >
                              <ShoppingCart className="w-4 h-4" />
                              {isAddingToCart === "monthly"
                                  ? "Adding..."
                                  : "Add to Cart"}
                          </Button>
                          <Button
                              variant="outline"
                              onClick={() => {
                                  setSelectedBookingType("monthly");
                                  setSelectedRateData({
                                      ...normalizedRates.monthly,
                                      id: userData?.payment_details?.bill_rates?.find(
                                          (r: any) =>
                                              r.billing_type === "per_month",
                                      )?.id,
                                  });
                                  setIsBookingModalOpen(true);
                              }}
                              className="w-full h-12 border-[#007FFF] text-[#007FFF] hover:bg-blue-50 rounded-xl font-bold text-sm gap-2"
                          >
                              <Wallet className="w-4 h-4" />
                              Book Now
                          </Button>
                          <Popover
                              open={budgetPopoverOpen === "monthly"}
                              onOpenChange={(open) =>
                                  setBudgetPopoverOpen(open ? "monthly" : null)
                              }
                          >
                              <PopoverTrigger asChild>
                                  <Button
                                      disabled={
                                          !!isAddingToBudget ||
                                          !normalizedRates?.monthly ||
                                          !hasLinkedUser
                                      }
                                      variant="outline"
                                      className="w-full h-12 border-zinc-300 text-zinc-500 hover:bg-zinc-50 rounded-xl font-bold text-sm gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                      <List className="w-4 h-4" />
                                      {isAddingToBudget === "monthly"
                                          ? "Adding..."
                                          : !hasLinkedUser
                                            ? "Talent not linked to a user"
                                            : !normalizedRates?.monthly
                                              ? "No monthly rate set"
                                              : "Add to Budget List"}
                                  </Button>
                              </PopoverTrigger>
                              <PopoverContent
                                  align="start"
                                  side="top"
                                  className="w-[320px] p-4 rounded-xl shadow-xl border-zinc-100 bg-white"
                              >
                                  <div className="space-y-3">
                                      <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                                          Select Budget List
                                      </div>
                                      {budgetLists.length === 0 ? (
                                          <div className="text-sm text-zinc-400 p-2 text-center">
                                              No budget lists for this project
                                              yet
                                          </div>
                                      ) : (
                                          <div className="space-y-1">
                                              {budgetLists.map((list) => (
                                                  <div
                                                      key={list.id}
                                                      onClick={() =>
                                                          handleAddToBudgetDirect(
                                                              "monthly",
                                                              {
                                                                  id: list.id,
                                                                  name: list.name,
                                                              },
                                                          )
                                                      }
                                                      className="flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all hover:bg-zinc-50 text-zinc-900 group"
                                                  >
                                                      <span className="text-sm font-bold">
                                                          {list.name}
                                                      </span>
                                                      <Plus className="h-4 w-4 text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                  </div>
                                              ))}
                                          </div>
                                      )}
                                  </div>
                              </PopoverContent>
                          </Popover>
                      </div>
                  </div>

                  {/* Complete Project */}
                  <div className="bg-white border border-zinc-300 rounded-[20px] p-6 px-4 shadow-sm hover:shadow-md transition-all duration-300">
                      <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2 min-w-0">
                              <div className="w-1.5 h-5 bg-blue-600 rounded-full shrink-0" />
                              <span className="text-[15px] font-bold text-zinc-900 uppercase tracking-tight truncate">
                                  Complete Project
                              </span>
                          </div>
                          <Briefcase className="w-5 h-5 text-zinc-400 shrink-0" />
                      </div>

                      <div className="mb-6">
                          <div className="flex items-baseline gap-1 min-w-0">
                              <span className="text-xl font-bold text-zinc-400 shrink-0">
                                  ₹
                              </span>
                              <span
                                  className={cn(
                                      "font-bold text-zinc-900 truncate",
                                      amountTextSize(
                                          normalizedRates?.project?.total,
                                      ),
                                  )}
                              >
                                  {(
                                      normalizedRates?.project?.total || 0
                                  ).toLocaleString("en-IN")}
                              </span>
                          </div>
                          <div className="text-[12px] font-bold text-zinc-400 mt-1 uppercase tracking-wider whitespace-nowrap">
                              For{" "}
                              <span className="text-zinc-900">
                                  {normalizedRates?.project?.days || 45} Days
                              </span>{" "}
                              (₹
                              {Math.round(
                                  (normalizedRates?.project?.total || 0) /
                                      (normalizedRates?.project?.days || 45),
                              ).toLocaleString("en-IN")}
                              /day)
                          </div>
                      </div>

                      <RateTypeText
                          negotiable={normalizedRates?.project?.negotiable}
                      />

                      <ConvenienceBox
                          included={
                              normalizedRates?.project?.conveniencesIncluded
                          }
                          amount={normalizedRates?.project?.allowance}
                          perDay
                      />

                      <div className="space-y-3">
                          <Button
                              onClick={() => handleAddToCartDirect("project")}
                              disabled={!!isAddingToCart}
                              className="w-full h-12 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl font-bold text-sm gap-2"
                          >
                              <ShoppingCart className="w-4 h-4" />
                              {isAddingToCart === "project"
                                  ? "Adding..."
                                  : "Add to Cart"}
                          </Button>
                          <Button
                              variant="outline"
                              onClick={() => {
                                  setSelectedBookingType("project");
                                  setSelectedRateData({
                                      ...normalizedRates.project,
                                      id: userData?.payment_details?.bill_rates?.find(
                                          (r: any) =>
                                              r.billing_type === "per_project",
                                      )?.id,
                                  });
                                  setIsBookingModalOpen(true);
                              }}
                              className="w-full h-12 border-[#007FFF] text-[#007FFF] hover:bg-blue-50 rounded-xl font-bold text-sm gap-2"
                          >
                              <Wallet className="w-4 h-4" />
                              Book Now
                          </Button>
                          <Popover
                              open={budgetPopoverOpen === "project"}
                              onOpenChange={(open) =>
                                  setBudgetPopoverOpen(open ? "project" : null)
                              }
                          >
                              <PopoverTrigger asChild>
                                  <Button
                                      disabled={
                                          !!isAddingToBudget ||
                                          !normalizedRates?.project ||
                                          !hasLinkedUser
                                      }
                                      variant="outline"
                                      className="w-full h-12 border-zinc-300 text-zinc-500 hover:bg-zinc-50 rounded-xl font-bold text-sm gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                      <List className="w-4 h-4" />
                                      {isAddingToBudget === "project"
                                          ? "Adding..."
                                          : !hasLinkedUser
                                            ? "Talent not linked to a user"
                                            : !normalizedRates?.project
                                              ? "No project rate set"
                                              : "Add to Budget List"}
                                  </Button>
                              </PopoverTrigger>
                              <PopoverContent
                                  align="start"
                                  side="top"
                                  className="w-[320px] p-4 rounded-xl shadow-xl border-zinc-100 bg-white"
                              >
                                  <div className="space-y-3">
                                      <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest block">
                                          Select Budget List
                                      </div>
                                      {budgetLists.length === 0 ? (
                                          <div className="text-sm text-zinc-400 p-2 text-center">
                                              No budget lists for this project
                                              yet
                                          </div>
                                      ) : (
                                          <div className="space-y-1">
                                              {budgetLists.map((list) => (
                                                  <div
                                                      key={list.id}
                                                      onClick={() =>
                                                          handleAddToBudgetDirect(
                                                              "project",
                                                              {
                                                                  id: list.id,
                                                                  name: list.name,
                                                              },
                                                          )
                                                      }
                                                      className="flex items-center justify-between p-3 rounded-lg cursor-pointer transition-all hover:bg-zinc-50 text-zinc-900 group"
                                                  >
                                                      <span className="text-sm font-bold">
                                                          {list.name}
                                                      </span>
                                                      <Plus className="h-4 w-4 text-emerald-600 opacity-0 group-hover:opacity-100 transition-opacity" />
                                                  </div>
                                              ))}
                                          </div>
                                      )}
                                  </div>
                              </PopoverContent>
                          </Popover>
                      </div>
                  </div>
              </div>

              {/* Internship Note */}
              {userData?.payment_details?.open_to_unpaid_internship && (
                  <div className="mt-4 bg-white border border-zinc-300 rounded-[20px] p-6 shadow-sm relative overflow-hidden">
                      <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-amber-500"></div>
                      <div className="flex items-start gap-4">
                          <div>
                              <div className="text-[16px] font-bold text-zinc-900 mb-1">
                                  Internship Opportunity
                              </div>
                              <div className="text-sm text-zinc-500 leading-relaxed font-medium">
                                  Available for unpaid internships or student
                                  projects if production covers logistics
                                  (Travel, Food & Accommodation).
                              </div>
                          </div>
                          <div className="w-18 h-18 rounded-full flex items-center justify-center flex-shrink-0">
                              <Briefcase className="w-18 h-18 text-amber-200" />
                          </div>
                      </div>
                  </div>
              )}
          </section>
          )}

          {(entourage.personalStaff.length > 0 ||
              entourage.facilitiesLogistics.length > 0 ||
              !!userData?.payment_details?.additional_note) && (
              <section id="entourage">
                  <h3 className="text-lg font-bold text-zinc-900 mb-3 flex items-center gap-2">
                      <UserCog className="w-5 h-5 text-zinc-700" />
                      Entourage &amp; Logistics
                  </h3>

                  <Card className="border-slate-200 shadow-sm mt-4 rounded-2xl overflow-hidden">
                      <div className="grid md:grid-cols-2 divide-x divide-slate-100">
                          {/* Personal Staff */}
                          <div className="p-6">
                              <h4 className="text-[15px] font-bold text-slate-600 mb-4">
                                  Personal Staff
                              </h4>

                              <div className="flex flex-wrap gap-2">
                                  {entourage.personalStaff.length ? (
                                      entourage.personalStaff.map(
                                          (staff: string, i: number) => (
                                              <Badge
                                                  key={i}
                                                  variant="outline"
                                                  className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50 px-4 py-1.5 text-[13px] font-semibold rounded-[10px]"
                                              >
                                                  {staff}
                                              </Badge>
                                          ),
                                      )
                                  ) : (
                                      <span className="text-sm text-slate-400 italic">
                                          No staff specified
                                      </span>
                                  )}
                              </div>
                          </div>

                          {/* Facilities & Logistics */}
                          <div className="p-6">
                              <h4 className="text-[15px] font-bold text-slate-600 mb-4">
                                  Facilities & Logistics
                              </h4>

                              <div className="flex flex-wrap gap-2">
                                  {entourage.facilitiesLogistics.length ? (
                                      entourage.facilitiesLogistics.map(
                                          (item: string, i: number) => (
                                              <Badge
                                                  key={i}
                                                  variant="outline"
                                                  className="bg-white border-slate-200 text-slate-700 hover:bg-slate-50 px-4 py-1.5 text-[13px] font-semibold rounded-[10px]"
                                              >
                                                  {item}
                                              </Badge>
                                          ),
                                      )
                                  ) : (
                                      <span className="text-sm text-slate-400 italic">
                                          No facilities listed
                                      </span>
                                  )}
                              </div>
                          </div>
                      </div>

                      {/* Additional Notes — free-text from the talent's
                          payment settings. */}
                      {userData?.payment_details?.additional_note && (
                          <div className="px-6 pb-6 pt-0">
                              <h4 className="text-[15px] font-bold text-slate-600 mb-2">
                                  Additional Notes
                              </h4>
                              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                                  {userData.payment_details.additional_note}
                              </p>
                          </div>
                      )}
                  </Card>
              </section>
          )}

          {/* Payment Receiving Details */}
          {hasPaymentData && (
          <section id="payment">
              <h3 className="text-lg font-bold text-zinc-900 mb-3 flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-zinc-700" />
                  Payment Receiving Details
              </h3>

              <Card className="border-zinc-300 shadow-sm mt-4 rounded-2xl overflow-hidden">
                  <CardContent className="p-0">
                      <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-zinc-100">
                          {/* Bank Info */}
                          <div className="p-5 space-y-4">
                              <h4 className="text-[13px] font-bold uppercase text-zinc-400 tracking-wider">
                                  Bank Account Details
                              </h4>

                              <div className="space-y-2.5">
                                  <div className="flex justify-between items-center">
                                      <span className="text-[14px] font-medium text-zinc-500">
                                          Account Name
                                      </span>
                                      <span className="text-[14px] font-semibold text-zinc-900">
                                          {userData?.user?.full_name || "-"}
                                      </span>
                                  </div>

                                  <div className="flex justify-between items-center">
                                      <span className="text-[14px] font-medium text-zinc-500">
                                          Bank Name
                                      </span>
                                      <span className="text-[14px] font-semibold text-zinc-900">
                                          {userData?.billing_details
                                              ?.bank_name || "-"}
                                      </span>
                                  </div>

                                  <div className="flex justify-between items-center">
                                      <span className="text-[14px] font-medium text-zinc-500">
                                          Account No.
                                      </span>
                                      <span className="text-[14px] font-semibold font-mono bg-zinc-50 px-3 py-1 rounded-lg border border-zinc-100">
                                          {userData?.billing_details
                                              ?.account_number
                                              ? String(
                                                    userData.billing_details
                                                        .account_number,
                                                )
                                                    .replace(/\s+/g, "")
                                                    .replace(
                                                        /(\d{4})(?=\d)/g,
                                                        "$1 ",
                                                    )
                                              : "-"}
                                      </span>
                                  </div>

                                  <div className="flex justify-between items-center">
                                      <span className="text-[14px] font-medium text-zinc-500">
                                          IFSC Code
                                      </span>
                                      <span className="text-[14px] font-semibold text-zinc-900">
                                          {userData?.billing_details
                                              ?.ifsc_code || "-"}
                                      </span>
                                  </div>
                              </div>

                              <div className="pt-4 border-t border-zinc-100 border-dashed">
                                  <div className="flex items-center justify-between">
                                      <span className="text-[14px] font-medium text-zinc-500">
                                          GST Billing
                                      </span>

                                      {userData?.billing_details?.gst_number ? (
                                          <Badge
                                              variant="outline"
                                              className="border-emerald-200 bg-emerald-50 text-emerald-700 font-bold px-3 py-1 rounded-lg"
                                          >
                                              Available
                                          </Badge>
                                      ) : (
                                          <Badge
                                              variant="outline"
                                              className="border-red-200 bg-red-50 text-red-700 font-bold px-3 py-1 rounded-lg"
                                          >
                                              Not Available
                                          </Badge>
                                      )}
                                  </div>
                              </div>
                          </div>

                          {/* Digital Payment */}
                          <div className="p-5 flex flex-col justify-between">
                              <div className="space-y-4">
                                  <h4 className="text-[13px] font-bold uppercase text-zinc-400 tracking-wider">
                                      Digital Payment
                                  </h4>

                                  {/* UPI */}
                                  <div>
                                      <span className="text-[13px] text-zinc-500 block mb-2 font-bold uppercase tracking-tight">
                                          UPI ID
                                      </span>

                                      <div className="flex items-center gap-2">
                                          <code className="bg-zinc-50 px-3 py-2 rounded-xl text-sm font-bold font-mono flex-1 border border-zinc-200 text-zinc-900">
                                              {userData?.billing_details
                                                  ?.upi_id ||
                                                  `${userData?.user?.email?.split("@")[0]}@okhdfcbank`}
                                          </code>

                                          <Button
                                              size="icon"
                                              variant="outline"
                                              className="h-10 w-10 rounded-xl border-zinc-200 hover:bg-zinc-50 shadow-sm"
                                              onClick={() => {
                                                  const upiId =
                                                      userData?.billing_details
                                                          ?.upi_id ||
                                                      `${userData?.user?.email?.split("@")[0]}@okhdfcbank`;

                                                  navigator.clipboard.writeText(
                                                      upiId,
                                                  );
                                                  toast.success(
                                                      "UPI ID copied to clipboard!",
                                                  );
                                              }}
                                          >
                                              <Copy className="w-4.5 h-4.5 text-zinc-500" />
                                          </Button>
                                      </div>
                                  </div>

                                  {/* UPI Number — the single consolidated
                                      PhonePe / GPay / Paytm number. */}
                                  <div>
                                      <span className="text-[13px] text-zinc-500 block mb-2 font-bold uppercase tracking-tight">
                                          UPI Number
                                      </span>

                                      {upiNumber ? (
                                          <div className="flex items-center gap-2">
                                              <code className="bg-zinc-50 px-3 py-2 rounded-xl text-sm font-semibold font-mono flex-1 border border-zinc-200 text-zinc-900">
                                                  {upiNumber}
                                              </code>
                                              <Button
                                                  size="icon"
                                                  variant="outline"
                                                  className="h-10 w-10 rounded-xl border-zinc-200 hover:bg-zinc-50 shadow-sm"
                                                  onClick={() => {
                                                      navigator.clipboard.writeText(
                                                          String(upiNumber),
                                                      );
                                                      toast.success(
                                                          "UPI number copied to clipboard!",
                                                      );
                                                  }}
                                              >
                                                  <Copy className="w-4.5 h-4.5 text-zinc-500" />
                                              </Button>
                                          </div>
                                      ) : (
                                          <span className="text-[13px] text-zinc-400">
                                              Not provided
                                          </span>
                                      )}
                                  </div>
                              </div>

                              {/* QR */}
                              {userData?.billing_details?.qr_code && (
                                  <div className="mt-5 pt-4 border-t border-zinc-100 border-dashed flex items-center gap-4">
                                      <Dialog
                                          open={isQrOpen}
                                          onOpenChange={setIsQrOpen}
                                      >
                                          <DialogTrigger asChild>
                                              <button
                                                  type="button"
                                                  className="w-16 h-16 bg-white border border-zinc-300 rounded-xl flex items-center justify-center cursor-zoom-in hover:shadow-md transition-all p-1"
                                              >
                                                  <Image
                                                      src={
                                                          userData
                                                              ?.billing_details
                                                              ?.qr_code
                                                      }
                                                      alt="UPI QR Code"
                                                      width={112}
                                                      height={112}
                                                      className="h-full w-full object-cover rounded-lg"
                                                  />
                                              </button>
                                          </DialogTrigger>

                                          <DialogContent className="max-w-[90vw] sm:max-w-md p-0 bg-white border-none shadow-2xl rounded-3xl overflow-hidden">
                                              <DialogHeader className="sr-only">
                                                  <DialogTitle>
                                                      Payment QR Code
                                                  </DialogTitle>
                                              </DialogHeader>
                                              <div className="p-8 space-y-6">
                                                  <div className="flex justify-center">
                                                      <Image
                                                          src={
                                                              userData
                                                                  ?.billing_details
                                                                  ?.qr_code
                                                          }
                                                          alt="UPI QR Code Large"
                                                          width={600}
                                                          height={600}
                                                          className="w-full h-auto object-contain rounded-2xl"
                                                      />
                                                  </div>
                                                  <div className="text-center">
                                                      <div className="text-lg font-bold text-zinc-900">
                                                          Scan to Pay
                                                      </div>
                                                      <div className="text-sm text-zinc-500 font-medium">
                                                          Use any UPI app to
                                                          scan and pay instantly
                                                      </div>
                                                  </div>
                                              </div>
                                          </DialogContent>
                                      </Dialog>

                                      <div className="text-[13px] text-zinc-500 font-medium leading-tight">
                                          Scan QR Code for
                                          <br />
                                          <span className="font-bold text-zinc-900">
                                              Instant Payment
                                          </span>
                                      </div>
                                  </div>
                              )}
                          </div>
                      </div>
                  </CardContent>
              </Card>
          </section>
          )}
      </div>
  );
}
