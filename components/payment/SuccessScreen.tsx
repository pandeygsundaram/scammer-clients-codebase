import { CircleCheck, ArrowRight, Shield, } from "lucide-react";
import { motion } from "motion/react";
import { Button } from "../ui/button";
import { useRouter } from "next/navigation";

interface Props {
  planName: string;
  amount: number;
  transactionId: string | null;
}

export function SuccessScreen({ planName, amount, transactionId }: Props) {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_#dcfce7_0%,_transparent_60%)] bg-white flex items-center justify-center" style={{ fontFamily: "'Inter', sans-serif" }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="flex flex-col items-center justify-center py-12 px-4 w-full max-w-md mx-auto"
        >
          {/* Success Icon with animated rings */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5, delay: 0.1, type: "spring", stiffness: 200 }}
            className="relative mb-8"
          >
            <motion.div
              initial={{ scale: 1, opacity: 0.5 }}
              animate={{ scale: 1.6, opacity: 0 }}
              transition={{ delay: 0.5, duration: 0.8 }}
              className="absolute inset-0 h-24 w-24 rounded-full bg-emerald-300/40"
            />
            <div className="relative h-24 w-24 rounded-full bg-gradient-to-br from-emerald-100 to-emerald-50 flex items-center justify-center ring-[12px] ring-emerald-100 shadow-lg shadow-emerald-100/40">
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.3, duration: 0.5, type: "spring" }}
              >
                <CircleCheck className="h-12 w-12 text-emerald-500" />
              </motion.div>
            </div>
          </motion.div>

          {/* Success Message */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-center mb-8"
          >
            <h3 className="text-2xl sm:text-3xl text-black mb-3">
              {/* {isTrial ? "Free Trial Activated!" : "Payment Successful!"} */}
              Payment Successful!
            </h3>
            
            <p className="text-sm text-zinc-500 max-w-sm mx-auto leading-relaxed">
              {/* {isTrial
                ? `Your 15-day free trial is now active. Enjoy full access to the ${planName} plan.`
                : `Your subscription to the ${planName} plan is now active. ${isCrewPlan ? "Start showcasing your talent today!" : "Start producing your film today!"}`} */}
                {`Your subscription to the ${planName} plan is now active.`}
            </p>
          </motion.div>

          {/* Transaction Card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className="w-full"
          >
            <div className="rounded-2xl border border-zinc-200 bg-white shadow-sm overflow-hidden mb-5 max-w-sm mx-auto">
              {/* Card Body */}
              <div className="p-5 space-y-1">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <CircleCheck className="h-5 w-5 text-emerald-500" />
                  <span className="text-sm text-emerald-500">Payment Confirmed</span>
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
                    {`₹${amount?.toLocaleString("en-IN")}`}
                  </span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-zinc-400">Transaction ID</span>
                  <span className="text-sm text-black font-medium font-mono">{transactionId}</span>
                </div>
                <div className="flex items-center justify-between py-1">
                  <span className="text-sm text-zinc-400">Status</span>
                  <span className="text-xs text-emerald-500 bg-emerald-50 px-3 py-1 rounded-full">Paid</span>
                </div>
                <div className="flex items-center justify-between py-1">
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
                {/* {isTrial && (
                  <div className="flex items-center justify-between py-1">
                    <span className="text-sm text-zinc-400">Trial Ends</span>
                    <span className="text-sm text-black font-medium">
                      {new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                )} */}
              </div>

              {/* Confirmation Footer */}
              <div className="bg-emerald-50/50 border-t border-emerald-100/60 px-5 py-3 flex items-center gap-2.5">
                <Shield className="h-4 w-4 text-emerald-500 shrink-0" />
                {/* <p className="text-[11px] text-emerald-700">
                  A confirmation email has been sent to <span className="font-medium">{billing.email || "your email"}</span>
                </p> */}
                <p className="text-[11px] text-emerald-700">
                  A confirmation email has been sent to <span className="font-medium">{"your email"}</span>
                </p>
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
              onClick={() => router.push(`/`)}
              className="w-full h-12 text-sm bg-black text-white hover:bg-zinc-800 gap-2.5 shadow-lg shadow-black/10"
              style={{ borderRadius: "12px" }}
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4" />
            </Button>
          </motion.div>
        </motion.div>
      </div>
  );
}