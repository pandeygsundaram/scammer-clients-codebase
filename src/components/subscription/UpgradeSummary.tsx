"use client";

/**
 * Shows what a plan change costs before the user commits, then runs the
 * prorated checkout. Upgrades apply immediately; downgrades are scheduled for
 * the end of the period already paid for.
 */

import React, { useEffect, useState } from "react";
import { ArrowUpRight, CalendarClock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  subscriptionUpgradeAPI,
  type UpgradeQuote,
} from "@/lib/api/subscriptionUpgrade";
import { resolveRazorpayKey } from "@/lib/scripts/razorPay";

const inr = (value: string | number) =>
  `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const formatDate = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })
    : null;

export function UpgradeSummary({
  priceId,
  planName,
  onDone,
}: {
  priceId: string;
  planName?: string;
  onDone?: () => void;
}) {
  const [quote, setQuote] = useState<UpgradeQuote | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    subscriptionUpgradeAPI
      .quote(priceId)
      .then((q) => { if (active) { setQuote(q); setError(null); } })
      .catch((e: Error) => { if (active) setError(e.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [priceId]);

  const handleChange = async () => {
    setBusy(true);
    setError(null);
    try {
      const started = await subscriptionUpgradeAPI.start(priceId);

      // Credit covered it, or it is a scheduled downgrade: nothing to pay.
      if (!("payment_required" in started) || started.payment_required === false) {
        onDone?.();
        return;
      }

      if (!window.Razorpay) {
        setError("Payment library failed to load. Please refresh and try again.");
        return;
      }

      // Offer "save this card" when the backend provisioned a customer; the
      // token is captured on verify (VerifyUpgradePaymentAPI).
      const startedWithCustomer = started as { customer_id?: string; save_card?: boolean };
      const saveCardOpts =
        startedWithCustomer.customer_id && startedWithCustomer.save_card
          ? { customer_id: startedWithCustomer.customer_id, save: 1 }
          : {};

      const checkout = new window.Razorpay({
        key: resolveRazorpayKey(started),
        amount: started.amount,
        currency: started.currency,
        order_id: started.order_id,
        ...saveCardOpts,
        name: "CineArtery",
        description: planName ? `Upgrade to ${planName}` : "Plan upgrade",
        handler: async (response: Record<string, string>) => {
          try {
            await subscriptionUpgradeAPI.verify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            onDone?.();
          } catch (e) {
            setError((e as Error).message);
          }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      checkout.open();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-500 py-4">
        <Loader2 className="w-4 h-4 animate-spin" /> Working out your price…
      </div>
    );
  }

  if (error && !quote) {
    return <p className="text-sm text-red-600 py-3">{error}</p>;
  }

  if (!quote) return null;

  const isUpgrade = quote.is_upgrade;
  const credit = Number(quote.credit || 0);

  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5">
      <div className="flex items-center gap-2 mb-4">
        {isUpgrade ? (
          <ArrowUpRight className="w-4 h-4 text-blue-500" />
        ) : (
          <CalendarClock className="w-4 h-4 text-gray-400" />
        )}
        <h3 className="text-sm font-bold text-gray-900">
          {isUpgrade ? "Upgrade takes effect immediately" : "Change scheduled for your renewal date"}
        </h3>
      </div>

      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-gray-500">New plan</dt>
          <dd className="font-medium text-gray-900">{inr(quote.new_amount)}</dd>
        </div>

        {isUpgrade && credit > 0 && (
          <div className="flex justify-between">
            <dt className="text-gray-500">Unused time on your current plan</dt>
            <dd className="font-medium text-green-600">- {inr(quote.credit)}</dd>
          </div>
        )}

        <div className="flex justify-between border-t border-gray-100 pt-2">
          <dt className="font-semibold text-gray-900">Due today</dt>
          <dd className="font-bold text-gray-900">{inr(quote.amount_due_now)}</dd>
        </div>
      </dl>

      <p className="text-xs text-gray-500 mt-3">
        {isUpgrade ? (
          <>
            You keep your existing renewal date
            {formatDate(quote.current_period_end) ? ` of ${formatDate(quote.current_period_end)}` : ""}.
          </>
        ) : (
          <>
            You keep your current plan until
            {formatDate(quote.effective_date) ? ` ${formatDate(quote.effective_date)}` : " your renewal date"},
            then move to the new one. Nothing is charged today.
          </>
        )}
      </p>

      {error && <p className="text-sm text-red-600 mt-3">{error}</p>}

      <Button variant="brand" className="w-full mt-4" onClick={handleChange} disabled={busy}>
        {busy ? "Working…" : isUpgrade ? `Pay ${inr(quote.amount_due_now)} and upgrade` : "Schedule change"}
      </Button>
    </div>
  );
}
