import { XCircle, RotateCcw, AlertTriangle, ArrowLeft, Lock, Shield } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "../ui/button";

interface Props {
  planName: string;
  amount: number;
  onRetry: () => void;
  onBack: () => void;
}

export function FailureScreen({ planName, amount, onRetry, onBack }: Props & { planName: string; amount: number }) {
  const txnId = `TXN${Date.now().toString().slice(-8)}`;
  return (
    <div className="min-h-screen bg-gradient-to-b from-red-50/40 via-white to-white flex items-center justify-center" style={{ fontFamily: "'Inter', sans-serif" }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col items-center justify-center py-12 px-4 w-full max-w-sm mx-auto"
        >
          {/* Failure Icon with animated rings */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1, type: "spring", stiffness: 200 }}
            className="relative mb-6"
          >
            <div className="absolute inset-0 h-24 w-24 rounded-full bg-red-100/50 animate-ping" style={{ animationDuration: "2s" }} />
            <div className="relative h-24 w-24 rounded-full bg-gradient-to-br from-red-100 to-red-50 flex items-center justify-center ring-[12px] ring-red-50/50 shadow-lg shadow-red-100/40">
              <motion.div
                initial={{ rotate: 0 }}
                animate={{ rotate: [0, -10, 10, -5, 5, 0] }}
                transition={{ delay: 0.6, duration: 0.5 }}
              >
                <XCircle className="h-12 w-12 text-red-500" />
              </motion.div>
            </div>
          </motion.div>

          {/* Failure Message */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-center mb-6"
          >
            <h3 className="text-2xl sm:text-3xl text-black mb-2">Payment Failed</h3>
            
            <p className="text-sm text-zinc-500 leading-relaxed">
              Your bank declined the transaction. Please contact your bank or try a different payment method.
            </p>
          </motion.div>

          {/* Transaction Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="w-full mb-4"
          >
            <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm overflow-hidden">
              {/* Card Body */}
              <div className="p-5 space-y-1">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <AlertTriangle className="h-5 w-5 text-red-500" />
                  <span className="text-sm text-red-500">Transaction Declined</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-zinc-400">Plan</span>
                  <span className="text-sm text-black font-medium">{planName}</span>
                </div>
                {/* <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-zinc-400">{isCrewPlan ? "Project" : "Film"}</span>
                  <span className="text-sm text-black font-medium">{billing.filmName || "My Film"}</span>
                </div> */}
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-zinc-400">Amount</span>
                  <span className="text-sm text-black font-medium">
                    {/* {isTrial ? "₹0 (Trial)" : `₹${totalAmount.toLocaleString("en-IN")}`} */}
                    {`₹${amount?.toLocaleString("en-IN") || "0"}`}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-zinc-400">Transaction ID</span>
                  <span className="text-sm text-black font-medium font-mono">{txnId}</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-zinc-400">Status</span>
                  <span className="text-xs text-red-500 bg-red-50 px-3 py-1 rounded-full">Failed</span>
                </div>
                <div className="flex items-center justify-between py-1" suppressHydrationWarning>
                  <span className="text-sm text-zinc-400">Date & Time</span>
                  <span className="text-sm text-black font-medium">
                    {new Date().toLocaleDateString("en-IN", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}{" "}
                    {new Date().toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>

              {/* Reassurance */}
              <div className="bg-emerald-50/50 border-t border-emerald-100/60 px-5 py-3 flex items-center gap-2.5">
                <Shield className="h-4 w-4 text-emerald-500 shrink-0" />
                <p className="text-[11px] text-emerald-700">No amount has been debited from your account.</p>
              </div>
            </div>
          </motion.div>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            className="w-full space-y-3"
          >
            <Button
              onClick={onRetry}
              className="w-full h-12 text-sm bg-blue-500 text-white hover:bg-blue-600 gap-2.5 shadow-lg shadow-blue-500/10 cursor-pointer"
              style={{ borderRadius: "12px" }}
            >
              <RotateCcw className="h-4 w-4" />
              Retry Payment
            </Button>

            <Button
              onClick={onBack}
              variant="outline"
              className="w-full h-11 text-sm gap-2 border-zinc-200 text-zinc-500 hover:bg-zinc-50 hover:text-zinc-700 cursor-pointer"
              style={{ borderRadius: "12px" }}
            >
              <ArrowLeft className="h-4 w-4" />
              Change Plan
            </Button>

            <div className="flex items-center justify-center gap-1.5 pt-2">
              <Lock className="h-3 w-3 text-zinc-300" />
              <p className="text-zinc-400 text-[12px]">
                Need help? <span className="text-blue-500 hover:underline cursor-pointer">support@cineartery.com</span>
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
  );
}
