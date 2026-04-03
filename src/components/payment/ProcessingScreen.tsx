import { Loader2 } from "lucide-react";
import { motion } from "motion/react";

interface Props {
  progress: number;
}

export function ProcessingScreen({ progress }: Props) {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center" style={{ fontFamily: "'Inter', sans-serif" }}>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center justify-center py-20 px-4"
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          className="mb-6"
        >
          <Loader2 className="h-12 w-12 text-black" />
        </motion.div>
        <h3 className="text-xl text-black mb-2">Processing Your Payment</h3>
        <p className="text-sm text-zinc-500 mb-8 text-center max-w-sm">
          Please wait while we securely process your transaction. Do not close this window.
        </p>
        <div className="w-full max-w-xs">
          <div className="h-2 bg-zinc-100 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-blue-500 to-violet-500 rounded-full"
              style={{ width: `${Math.min(progress, 100)}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="text-xs text-zinc-400">
              {progress < 30
                ? "Validating details..."
                : progress < 60
                  ? "Authenticating payment..."
                  : progress < 90
                    ? "Confirming transaction..."
                    : "Almost done..."}
            </span>
            <span className="text-xs text-zinc-500">{Math.min(Math.round(progress), 100)}%</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
