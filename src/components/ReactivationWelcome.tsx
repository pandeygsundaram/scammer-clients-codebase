"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import toast from "react-hot-toast";
import { CheckCircle2 } from "lucide-react";

/**
 * Shows a one-time "welcome back" toast after a deactivated / pending-deletion
 * account logs back in and is reactivated. The flag is set by the backend at
 * OTP verify and carried on the NextAuth session; we show it once then clear it
 * via a session update so it does not repeat on refresh.
 */
export function ReactivationWelcome() {
  const { data: session, update } = useSession();
  const shown = useRef(false);

  useEffect(() => {
    if ((session as { reactivated?: boolean } | null)?.reactivated && !shown.current) {
      shown.current = true;

      toast.custom(
        (t) => (
          <div
            className={`${t.visible ? "animate-in fade-in slide-in-from-top-2" : "animate-out fade-out"} flex items-start gap-3 bg-white border border-emerald-100 shadow-lg rounded-xl px-4 py-3 max-w-sm`}
          >
            <div className="h-8 w-8 rounded-full bg-emerald-50 flex items-center justify-center shrink-0">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-zinc-900">Welcome back!</p>
              <p className="text-xs text-zinc-500 mt-0.5">
                Your account has been reactivated. Thanks for coming back.
              </p>
            </div>
            <button
              onClick={() => toast.dismiss(t.id)}
              className="ml-1 text-xs text-zinc-400 hover:text-zinc-700 shrink-0"
            >
              Dismiss
            </button>
          </div>
        ),
        { duration: 6000, position: "top-right" }
      );

      // Clear the flag so it does not show again on the next session read.
      update?.({ clearReactivated: true });
    }
  }, [session, update]);

  return null;
}
