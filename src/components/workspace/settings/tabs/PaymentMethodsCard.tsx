"use client";

import React, { useEffect, useState } from "react";
import { CreditCard, Loader2, ShieldCheck, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { paymentMethodsAPI, type PaymentMethod } from "@/lib/api/paymentMethods";
import { loadRazorpay, resolveRazorpayKey } from "@/lib/scripts/razorPay";

/**
 * Saved payment methods, fetched from the API. Cards are tokenized by Razorpay
 * during a real payment (the token is captured on verify), so there is no raw
 * card form here. The user can set a default and remove a method - removing the
 * default is blocked until another is promoted.
 */
export function PaymentMethodsCard({ onChange }: { onChange?: () => void } = {}) {
  const [methods, setMethods] = useState<PaymentMethod[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [promptDefaultFor, setPromptDefaultFor] = useState<PaymentMethod | null>(null);
  const [adding, setAdding] = useState(false);
  const [confirmAdd, setConfirmAdd] = useState(false);

  const load = () => {
    setLoading(true);
    paymentMethodsAPI
      .list()
      .then(setMethods)
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleSetDefault = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      await paymentMethodsAPI.setDefault(id);
      load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  // Add a card ahead of time: a nominal validation charge tokenizes the card
  // (Razorpay has no zero-amount setup), captured on verify and auto-refunded.
  // Confirmed via a dialog first so the user knows about the Rs 2 charge.
  const startAddCard = async () => {
    setConfirmAdd(false);
    setAdding(true);
    setError(null);
    try {
      const order = await paymentMethodsAPI.startSetup();

      const ok = await loadRazorpay();
      if (!ok) {
        setError("Payment library failed to load. Please refresh and try again.");
        return;
      }

      await new Promise<void>((resolve) => {
        const rzp = new window.Razorpay({
          key: resolveRazorpayKey(order),
          amount: order.amount,
          currency: order.currency,
          order_id: order.order_id,
          customer_id: order.customer_id,
          save: 1,
          name: "CineArtery",
          description: "Save a payment method",
          image: "/mainlogo.svg",
          theme: { color: "#007FFF" },
          handler: async (response: {
            razorpay_order_id: string;
            razorpay_payment_id: string;
            razorpay_signature: string;
          }) => {
            try {
              await paymentMethodsAPI.verifySetup({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              });
              load();
              // The setup records a transaction - refresh the billing history.
              onChange?.();
            } catch (e) {
              setError((e as Error).message);
            } finally {
              resolve();
            }
          },
          modal: { ondismiss: () => resolve() },
        });
        rzp.open();
      });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (method: PaymentMethod) => {
    // A default can't be removed while others exist - promote another first.
    // The list endpoint only returns active (non-deleted) methods.
    if (method.is_default && methods.length > 1) {
      setPromptDefaultFor(method);
      return;
    }
    setBusyId(method.id);
    setError(null);
    try {
      await paymentMethodsAPI.remove(method.id);
      load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <Card className="overflow-hidden h-full flex flex-col">
      <div className="border-b border-zinc-100 bg-zinc-50/30 px-6 py-5">
        <div className="flex items-center justify-between gap-3">
          <div className="space-y-1">
            <h3 className="settings-section-heading">Payment Methods</h3>
            <p className="settings-section-subheading">Add a card once and reuse it at checkout and renewal.</p>
          </div>
          <button
            onClick={() => setConfirmAdd(true)}
            disabled={adding}
            className="shrink-0 inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#007FFF] text-white text-xs font-semibold hover:bg-[#0066CC] transition-colors disabled:opacity-60"
          >
            {adding
              ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Opening…</>
              : <><Plus className="w-3.5 h-3.5" /> Add Payment Method</>}
          </button>
        </div>
      </div>

      <CardContent className="pt-5 space-y-3 flex-1">
        {loading ? (
          <div className="flex items-center gap-2 py-8 justify-center text-sm text-zinc-400">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading…
          </div>
        ) : methods.length === 0 ? (
          <div className="rounded-lg border border-dashed border-zinc-200 p-6 text-center">
            <ShieldCheck className="w-6 h-6 text-zinc-300 mx-auto mb-2" />
            <p className="text-sm text-zinc-600 font-medium">No saved payment methods</p>
            <p className="text-xs text-zinc-400 mt-1 mb-3">
              Add a card now, or choose &quot;save this card&quot; on your next payment.
            </p>
            <button
              onClick={() => setConfirmAdd(true)}
              disabled={adding}
              className="inline-flex items-center gap-1.5 h-9 px-4 rounded-lg bg-[#007FFF] text-white text-xs font-semibold hover:bg-[#0066CC] transition-colors disabled:opacity-60"
            >
              {adding
                ? <><Loader2 className="w-3.5 h-3.5 animate-spin" /> Opening…</>
                : <><Plus className="w-3.5 h-3.5" /> Add Payment Method</>}
            </button>
          </div>
        ) : (
          methods.map((m) => (
            <div
              key={m.id}
              className="flex items-center justify-between p-4 rounded-lg border border-zinc-200 bg-white shadow-sm hover:border-zinc-300 transition-all"
            >
              <div className="flex items-center gap-4 min-w-0">
                <div className="h-10 w-16 bg-zinc-100 border border-zinc-200 rounded flex items-center justify-center shrink-0">
                  <CreditCard className="h-5 w-5 text-zinc-500" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-sm text-zinc-900 truncate">{m.label}</p>
                    {m.is_default && (
                      <span className="text-[10px] font-medium bg-zinc-100 text-zinc-600 border border-zinc-200 px-2 h-5 inline-flex items-center rounded-full shrink-0">
                        Default
                      </span>
                    )}
                  </div>
                  {m.method_type === "card" && m.expiry_month && m.expiry_year && (
                    <p className="text-xs text-zinc-500 mt-0.5">Expires {m.expiry_month}/{m.expiry_year}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {!m.is_default && (
                  <>
                    <button
                      onClick={() => handleSetDefault(m.id)}
                      disabled={busyId === m.id}
                      className="text-xs font-medium text-zinc-500 hover:text-zinc-900 px-3 py-1.5 rounded-lg hover:bg-zinc-50 transition-colors disabled:opacity-50"
                    >
                      Set as Default
                    </button>
                    <div className="h-4 w-px bg-zinc-200" />
                  </>
                )}
                <button
                  onClick={() => handleRemove(m)}
                  disabled={busyId === m.id}
                  className="text-xs font-medium text-zinc-400 hover:text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-colors disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            </div>
          ))
        )}

        {error && <p className="text-xs text-red-600">{error}</p>}
      </CardContent>

      {/* Confirm the nominal validation charge before opening the popup, so the
          user understands why Rs 2 is charged and that it is refunded. */}
      {confirmAdd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onMouseDown={() => setConfirmAdd(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-[440px] max-w-[calc(100vw-2rem)] p-6" onMouseDown={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center shrink-0">
                <ShieldCheck className="h-5 w-5 text-[#007FFF]" />
              </div>
              <h3 className="text-lg font-bold text-zinc-900">Add a payment method</h3>
            </div>
            <p className="text-sm text-zinc-600 mt-3 leading-relaxed">
              To securely save your card, a small verification charge of{" "}
              <span className="font-semibold text-zinc-900">&#8377;2</span> will be made. This is{" "}
              <span className="font-semibold text-zinc-900">automatically refunded</span> once your card is
              saved successfully. If for any reason it is not refunded instantly, it will be reversed to your
              account shortly. This charge will appear in your transaction history.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setConfirmAdd(false)}
                className="h-9 px-4 rounded-lg border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
              >
                Cancel
              </button>
              <button
                onClick={startAddCard}
                className="h-9 px-5 rounded-lg bg-[#007FFF] text-white text-sm font-semibold hover:bg-[#0066CC] transition-colors"
              >
                Continue
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Promote-another-default prompt: shown when removing the default while
          other methods exist. */}
      {promptDefaultFor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onMouseDown={() => setPromptDefaultFor(null)}>
          <div className="bg-white rounded-2xl shadow-2xl w-[440px] max-w-[calc(100vw-2rem)] p-6" onMouseDown={(e) => e.stopPropagation()}>
            <h3 className="text-lg font-bold text-zinc-900">Choose a new default first</h3>
            <p className="text-sm text-zinc-500 mt-1">
              &quot;{promptDefaultFor.label}&quot; is your default. Pick another method to make default,
              then you can remove this one.
            </p>
            <div className="mt-4 space-y-2">
              {methods
                .filter((m) => m.id !== promptDefaultFor.id)
                .map((m) => (
                  <button
                    key={m.id}
                    onClick={async () => {
                      await handleSetDefault(m.id);
                      setPromptDefaultFor(null);
                    }}
                    className="w-full flex items-center gap-3 rounded-lg border border-zinc-200 px-4 py-3 text-left hover:bg-zinc-50 transition-colors"
                  >
                    <CreditCard className="h-4 w-4 text-zinc-400 shrink-0" />
                    <span className="text-sm text-zinc-800">{m.label}</span>
                    <span className="ml-auto text-xs font-medium text-[#007FFF]">Make default</span>
                  </button>
                ))}
            </div>
            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setPromptDefaultFor(null)}
                className="h-9 px-4 rounded-lg border border-zinc-200 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
